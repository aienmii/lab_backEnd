import "dotenv/config";
import { createHmac, randomBytes, randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { Client } from "pg";

/**
 * HTTP-level A/B check against a running production build (`npm run start`).
 *
 * Start the server with DATABASE_URL pointing at the *_test database, e.g.
 *   DATABASE_URL="$DATABASE_URL_TEST" npm run start
 * then run `npm run verify:ab`. The script creates two fictional users with
 * real session rows, replays the browser's own Server Action request with
 * altered input and prints what the database contains afterwards.
 */
const baseUrl = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
const databaseUrl = process.env.DATABASE_URL_TEST;
const secret = process.env.BETTER_AUTH_SECRET;
if (!databaseUrl || !secret) {
  throw new Error("DATABASE_URL_TEST and BETTER_AUTH_SECRET must be set.");
}
const databaseName = decodeURIComponent(new URL(databaseUrl).pathname.slice(1));
if (!/^[a-zA-Z0-9_]+_test$/.test(databaseName) || databaseUrl === process.env.DATABASE_URL) {
  throw new Error("Refusing to run: the server and this script must use a dedicated *_test database.");
}

const manifest = JSON.parse(await readFile(".next/server/server-reference-manifest.json", "utf8"));
const actionIds = Object.fromEntries(
  Object.entries<{ exportedName: string }>(manifest.node).map(([id, action]) => [action.exportedName, id]),
);
const cookieName = baseUrl.startsWith("https://") ? "__Secure-better-auth.session_token" : "better-auth.session_token";

const db = new Client({ connectionString: databaseUrl });
await db.connect();

const ids = { a: "http-ab-user-a", b: "http-ab-user-b", p1: 2_147_479_001, p2: 2_147_479_002 };
const results: Array<{ scenario: string; ok: boolean; detail: string }> = [];

function record(scenario: string, ok: boolean, detail: string) {
  results.push({ scenario, ok, detail });
}

async function cleanup() {
  await db.query(`DELETE FROM "User" WHERE id = ANY($1)`, [[ids.a, ids.b]]);
  await db.query(`DELETE FROM "Product" WHERE id = ANY($1)`, [[ids.p1, ids.p2]]);
}

async function createSession(userId: string): Promise<{ cookie: string; token: string }> {
  const token = randomBytes(24).toString("base64url");
  await db.query(
    `INSERT INTO "Session"(id, "expiresAt", token, "updatedAt", "userId")
     VALUES ($1, now() + interval '1 hour', $2, now(), $3)`,
    [randomUUID(), token, userId],
  );
  const signature = createHmac("sha256", secret!).update(token).digest("base64");
  return { token, cookie: `${cookieName}=${encodeURIComponent(`${token}.${signature}`)}` };
}

async function cartOf(userId: string): Promise<Record<number, number>> {
  const { rows } = await db.query(
    `SELECT ci."productId", ci.quantity FROM "CartItem" ci JOIN "Cart" c ON c.id = ci."cartId" WHERE c."userId" = $1`,
    [userId],
  );
  return Object.fromEntries(rows.map((row) => [row.productId, row.quantity]));
}

/** Replays the request the browser sends for `action(previousState, formData)`. */
async function callAction(
  name: "addProductAction" | "updateCartItemAction" | "checkoutAction",
  fields: Record<string, string>,
  { cookie, origin = baseUrl }: { cookie?: string; origin?: string } = {},
) {
  // Same layout as React's encodeReply: parts first (prefix "_<id>_"), root model "0" last.
  const body = new FormData();
  for (const [key, value] of Object.entries(fields)) body.append(`_1_${key}`, value);
  body.append("0", JSON.stringify([{}, "$K1"]));
  const response = await fetch(`${baseUrl}/basket`, {
    method: "POST",
    headers: {
      "Next-Action": actionIds[name],
      Accept: "text/x-component",
      Origin: origin,
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body,
  });
  const text = await response.text();
  const message = /"(?:error|success)":"([^"]+)"/.exec(text)?.[1] ?? "";
  return { status: response.status, kind: /"success":/.test(text) ? "success" : "denied", message };
}

try {
  await cleanup();
  for (const [id, label] of [[ids.a, "A"], [ids.b, "B"]]) {
    await db.query(
      `INSERT INTO "User"(id, name, email, "updatedAt") VALUES ($1, $2, $3, now())`,
      [id, `Użytkownik ${label}`, `${id}@example.invalid`],
    );
  }
  for (const [index, id] of [ids.p1, ids.p2].entries()) {
    await db.query(
      `INSERT INTO "Product"(id, code, name, description, image, price, amount, date, "nameSortKey", "categoryCode")
       VALUES ($1, $2, $3, 'Produkt do prób HTTP', '/images/products/cpu.webp', $4, 20, now(), $5, 'cpu')`,
      [id, `HTTPAB000${index + 1}`, `Produkt HTTP ${index + 1}`, 1000 * (index + 1), `produkt http ${index + 1}`],
    );
  }
  const a = await createSession(ids.a);
  const b = await createSession(ids.b);
  const sameQuantities = (actual: Record<number, number>, expected: Record<number, number>) =>
    JSON.stringify(actual) === JSON.stringify(expected);

  let r = await callAction("addProductAction", { productId: String(ids.p1) });
  record("no cookie: add", r.kind === "denied" && sameQuantities(await cartOf(ids.a), {}), r.message);

  r = await callAction("addProductAction", { productId: String(ids.p1) }, { cookie: `${cookieName}=forged.value` });
  record("forged cookie: add", r.kind === "denied" && sameQuantities(await cartOf(ids.a), {}), r.message);

  r = await callAction(
    "addProductAction",
    { productId: String(ids.p1), userId: ids.b, cartId: "someone-else", price: "1" },
    { cookie: a.cookie },
  );
  record(
    "A adds P1 with injected userId/cartId/price",
    r.kind === "success" && sameQuantities(await cartOf(ids.a), { [ids.p1]: 1 }) && sameQuantities(await cartOf(ids.b), {}),
    r.message,
  );

  await callAction("addProductAction", { productId: String(ids.p2) }, { cookie: b.cookie });
  await callAction("addProductAction", { productId: String(ids.p2) }, { cookie: b.cookie });
  record("B adds P2 twice", sameQuantities(await cartOf(ids.b), { [ids.p2]: 2 }), "B: P2 x2");

  for (const intent of ["set", "increase", "decrease", "remove"]) {
    r = await callAction(
      "updateCartItemAction",
      { productId: String(ids.p2), intent, quantity: "1", userId: ids.b },
      { cookie: a.cookie },
    );
    record(
      `A ${intent} on B's item (P2)`,
      r.kind === "denied" && sameQuantities(await cartOf(ids.b), { [ids.p2]: 2 }),
      r.message,
    );
  }

  for (const quantity of ["0", "-1", "1.5", "100", "abc", "1e2", "9999999999999999999"]) {
    r = await callAction("updateCartItemAction", { productId: String(ids.p1), intent: "set", quantity }, { cookie: a.cookie });
    record(`A set own item to ${quantity}`, r.kind === "denied" && sameQuantities(await cartOf(ids.a), { [ids.p1]: 1 }), r.message);
  }
  r = await callAction("addProductAction", { productId: "0" }, { cookie: a.cookie });
  record("A add product 0", r.kind === "denied", r.message);
  r = await callAction("addProductAction", { productId: "2147483646" }, { cookie: a.cookie });
  record("A add nonexistent product", r.kind === "denied", r.message);

  r = await callAction(
    "addProductAction",
    { productId: String(ids.p1) },
    { cookie: a.cookie, origin: "https://evil.example" },
  );
  record(
    "cross-origin Server Action request with A's cookie",
    r.kind !== "success" && sameQuantities(await cartOf(ids.a), { [ids.p1]: 1 }),
    `HTTP ${r.status}`,
  );

  await db.query(`DELETE FROM "Session" WHERE token = $1`, [a.token]);
  r = await callAction("addProductAction", { productId: String(ids.p1) }, { cookie: a.cookie });
  record("A's session deleted in database: add", r.kind === "denied" && sameQuantities(await cartOf(ids.a), { [ids.p1]: 1 }), r.message);

  const aAgain = await createSession(ids.a);
  r = await callAction("addProductAction", { productId: String(ids.p1) }, { cookie: aAgain.cookie });
  record("A signs in again: cart restored and usable", r.kind === "success" && sameQuantities(await cartOf(ids.a), { [ids.p1]: 2 }), r.message);
} finally {
  await cleanup();
  await db.end();
}

for (const { scenario, ok, detail } of results) {
  console.log(`${ok ? "PASS" : "FAIL"}  ${scenario}${detail ? `  -> ${detail}` : ""}`);
}
const failed = results.filter((result) => !result.ok).length;
console.log(`\n${results.length - failed}/${results.length} scenarios passed.`);
process.exit(failed === 0 ? 0 : 1);
