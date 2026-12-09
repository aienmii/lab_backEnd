import "dotenv/config";
import { AsyncLocalStorage } from "node:async_hooks";
import { createHmac, randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/lib/generated/prisma/client";

/**
 * Protected-layer tests: real Better Auth (lib/auth.ts), real session rows in
 * PostgreSQL and the real Server Actions. Only the request transport is
 * simulated: `headers()` returns the headers of the "request" that the action
 * is run in. Users A and B are fictional accounts created directly in the
 * dedicated *_test database; no login bypass exists in application code.
 */
const databaseUrl = process.env.DATABASE_URL_TEST;
if (databaseUrl) {
  const name = decodeURIComponent(new URL(databaseUrl).pathname.slice(1));
  if (!/^[a-zA-Z0-9_]+_test$/.test(name)) {
    throw new Error("Session tests may only use a dedicated *_test database.");
  }
}

const requestHeaders = new AsyncLocalStorage<Headers>();
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  headers: async () => requestHeaders.getStore() ?? new Headers(),
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

const TEST_SECRET = "test-only-secret-that-is-at-least-32-characters-long";
const userAId = "lab09-session-user-a";
const userBId = "lab09-session-user-b";
const productA = 2_147_480_001;
const productB = 2_147_480_002;

type Actions = typeof import("@/app/actions/cart");
type AuthModule = typeof import("@/lib/auth");

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

describe.skipIf(!databaseUrl)("session-based authorization of the cart (users A and B)", () => {
  const client = new PrismaClient({ adapter: new PrismaPg({ connectionString: databaseUrl! }) });
  let actions: Actions;
  let auth: AuthModule["auth"];
  let cookieName: string;
  let getCurrentSession: typeof import("@/lib/auth-session").getCurrentSession;
  let cartService: typeof import("@/lib/cart/server").cartService;
  let databaseConnected = false;

  /** Creates a real session row through Better Auth's own adapter and returns its signed cookie. */
  async function login(userId: string): Promise<string> {
    const context = await auth.$context;
    const session = await context.internalAdapter.createSession(userId);
    return signedCookie(session.token);
  }

  function signedCookie(token: string): string {
    const signature = createHmac("sha256", TEST_SECRET).update(token).digest("base64");
    return `${cookieName}=${encodeURIComponent(`${token}.${signature}`)}`;
  }

  function asRequest<T>(cookie: string | null, run: () => Promise<T>): Promise<T> {
    return requestHeaders.run(new Headers(cookie ? { cookie } : {}), run);
  }

  const add = (cookie: string | null, productId: number, extra: Record<string, string> = {}) =>
    asRequest(cookie, () => actions.addProductAction({}, form({ productId: String(productId), ...extra })));
  const update = (cookie: string | null, fields: Record<string, string>) =>
    asRequest(cookie, () => actions.updateCartItemAction({}, form(fields)));

  async function quantities(userId: string): Promise<Record<number, number>> {
    const items = await client.cartItem.findMany({ where: { cart: { userId } } });
    return Object.fromEntries(items.map((item) => [item.productId, item.quantity]));
  }

  beforeAll(async () => {
    vi.stubEnv("DATABASE_URL", databaseUrl!);
    vi.stubEnv("BETTER_AUTH_SECRET", TEST_SECRET);
    vi.stubEnv("BETTER_AUTH_URL", "http://localhost:3000");
    vi.stubEnv("GITHUB_CLIENT_ID", "test-client-id");
    vi.stubEnv("GITHUB_CLIENT_SECRET", "test-client-secret");

    ({ auth } = await import("@/lib/auth"));
    actions = await import("@/app/actions/cart");
    ({ getCurrentSession } = await import("@/lib/auth-session"));
    ({ cartService } = await import("@/lib/cart/server"));
    cookieName = (await auth.$context).authCookies.sessionToken.name;

    await client.$connect();
    databaseConnected = true;
    for (const [id, email] of [
      [userAId, "lab09-session-a@example.invalid"],
      [userBId, "lab09-session-b@example.invalid"],
    ]) {
      await client.user.upsert({
        where: { id },
        create: { id, name: `Użytkownik ${id.slice(-1).toUpperCase()}`, email },
        update: {},
      });
    }
    for (const [index, id] of [productA, productB].entries()) {
      await client.product.upsert({
        where: { id },
        create: {
          id,
          code: `SESS00000${index + 1}`,
          name: `Produkt sesyjny ${index + 1}`,
          description: "Produkt wyłącznie do testów sesji.",
          image: "/images/products/cpu.webp",
          price: 1_000 * (index + 1),
          amount: 10,
          date: new Date("2026-10-01T00:00:00.000Z"),
          nameSortKey: `produkt sesyjny ${index + 1}`,
          categoryCode: "cpu",
        },
        update: {},
      });
    }
  });

  beforeEach(async () => {
    await client.order.deleteMany({ where: { userId: { in: [userAId, userBId] } } });
    await client.cart.deleteMany({ where: { userId: { in: [userAId, userBId] } } });
    await client.session.deleteMany({ where: { userId: { in: [userAId, userBId] } } });
    await client.product.updateMany({ where: { id: { in: [productA, productB] } }, data: { amount: 10 } });
  });

  afterAll(async () => {
    try {
      if (databaseConnected) {
        await client.order.deleteMany({ where: { userId: { in: [userAId, userBId] } } });
        await client.user.deleteMany({ where: { id: { in: [userAId, userBId] } } });
        await client.product.deleteMany({ where: { id: { in: [productA, productB] } } });
      }
    } finally {
      await client.$disconnect();
      vi.unstubAllEnvs();
    }
  });

  it("rejects mutations without a session, with forged cookies and with a tampered signature", async () => {
    const realToken = (await (await auth.$context).internalAdapter.createSession(userAId)).token;
    const [validToken, validSignature] = decodeURIComponent(signedCookie(realToken).split("=")[1]).split(".");
    const forged = [
      null,
      `${cookieName}=forged-token.forged-signature`,
      `${cookieName}=${realToken}`, // real token, but not signed by the server
      `${cookieName}=${encodeURIComponent(`${validToken}.${validSignature.slice(0, -4)}AAAA`)}`,
      signedCookie(randomUUID()), // correctly signed token that does not exist in the database
    ];

    for (const cookie of forged) {
      expect(await add(cookie, productA)).toMatchObject({ error: expect.any(String) });
      expect(await update(cookie, { productId: String(productA), intent: "remove" })).toMatchObject({
        error: expect.any(String),
      });
      expect(
        await asRequest(cookie, () => actions.checkoutAction({}, form({ checkoutKey: randomUUID() }))),
      ).toMatchObject({ error: expect.any(String) });
    }
    expect(await client.cart.count({ where: { userId: userAId } })).toBe(0);
    expect(await client.order.count({ where: { userId: userAId } })).toBe(0);
    expect(await getSessionVia(null)).toBeNull();
  });

  async function getSessionVia(cookie: string | null) {
    return asRequest(cookie, () => getCurrentSession());
  }

  it("takes the owner from the validated session, never from submitted fields", async () => {
    const cookieA = await login(userAId);
    const session = await getSessionVia(cookieA);
    expect(session?.user.id).toBe(userAId);

    const bCart = await client.cart.create({ data: { userId: userBId } });
    const result = await add(cookieA, productA, { userId: userBId, cartId: bCart.id, ownerId: userBId, price: "1" });

    expect(result).toEqual({ success: expect.any(String) });
    expect(await quantities(userAId)).toEqual({ [productA]: 1 });
    expect(await quantities(userBId)).toEqual({});
    expect((await cartService.getCart(userAId)).total).toBe(1_000n);
  });

  it("denies A any read or write of B's items and leaves B's cart unchanged", async () => {
    const cookieA = await login(userAId);
    const cookieB = await login(userBId);
    expect(await add(cookieB, productB)).toEqual({ success: expect.any(String) });
    expect(await update(cookieB, { productId: String(productB), intent: "set", quantity: "3" })).toEqual({
      success: expect.any(String),
    });

    const attempts: Record<string, string>[] = [
      { productId: String(productB), intent: "set", quantity: "1", userId: userBId },
      { productId: String(productB), intent: "remove" },
      { productId: String(productB), intent: "increase" },
      { productId: String(productB), intent: "decrease" },
    ];
    for (const fields of attempts) {
      expect(await update(cookieA, fields)).toEqual({ error: "Tego produktu nie ma w koszyku." });
    }
    expect(await quantities(userBId)).toEqual({ [productB]: 3 });
    expect(await quantities(userAId)).toEqual({});

    // The data A is shown comes only from A's own session.
    const viewA = await cartService.getCart((await getSessionVia(cookieA))!.user.id);
    expect(viewA.items).toHaveLength(0);
    expect(viewA.total).toBe(0n);
  });

  it("rejects a session deleted in the database at once (session cache is disabled)", async () => {
    const cookieA = await login(userAId);
    expect(await add(cookieA, productA)).toEqual({ success: expect.any(String) });

    await client.session.deleteMany({ where: { userId: userAId } });

    expect(await getSessionVia(cookieA)).toBeNull();
    expect(await add(cookieA, productA)).toMatchObject({ error: expect.any(String) });
    expect(await update(cookieA, { productId: String(productA), intent: "remove" })).toMatchObject({
      error: expect.any(String),
    });
    expect(await quantities(userAId)).toEqual({ [productA]: 1 });
  });

  it("rejects an expired session", async () => {
    const cookieA = await login(userAId);
    await client.session.updateMany({
      where: { userId: userAId },
      data: { expiresAt: new Date(Date.now() - 60_000) },
    });

    expect(await add(cookieA, productA)).toMatchObject({ error: expect.any(String) });
    expect(await client.cart.count({ where: { userId: userAId } })).toBe(0);
  });

  it("sign-out ends only the current session, keeps the cart and a new login restores it", async () => {
    const phone = await login(userAId);
    const laptop = await login(userAId);
    expect(await add(laptop, productA)).toEqual({ success: expect.any(String) });

    await auth.api.signOut({ headers: new Headers({ cookie: laptop }) });

    expect(await add(laptop, productA)).toMatchObject({ error: expect.any(String) });
    expect(await quantities(userAId)).toEqual({ [productA]: 1 });
    // The other device was not signed out.
    expect(await add(phone, productA)).toEqual({ success: expect.any(String) });
    expect(await quantities(userAId)).toEqual({ [productA]: 2 });

    const nextLogin = await login(userAId);
    const session = await getSessionVia(nextLogin);
    expect((await cartService.getCart(session!.user.id)).items.map((item) => item.quantity)).toEqual([2]);
  });

  it("revokeSessions invalidates every session of the user and no session of another user", async () => {
    const phone = await login(userAId);
    const laptop = await login(userAId);
    const cookieB = await login(userBId);

    await auth.api.revokeSessions({ headers: new Headers({ cookie: laptop }) });

    expect(await getSessionVia(phone)).toBeNull();
    expect(await getSessionVia(laptop)).toBeNull();
    expect(await add(phone, productA)).toMatchObject({ error: expect.any(String) });
    expect(await add(cookieB, productB)).toEqual({ success: expect.any(String) });
    expect(await client.session.count({ where: { userId: userAId } })).toBe(0);
    expect(await client.session.count({ where: { userId: userBId } })).toBe(1);
  });

  it("serializes parallel adds from two sessions of one user (+2 with stock, one winner for the last unit)", async () => {
    const phone = await login(userAId);
    const laptop = await login(userAId);

    await Promise.all([add(phone, productA), add(laptop, productA)]);
    expect(await quantities(userAId)).toEqual({ [productA]: 2 });

    await client.cart.deleteMany({ where: { userId: userAId } });
    await client.product.update({ where: { id: productA }, data: { amount: 1 } });
    const results = await Promise.all([add(phone, productA), add(laptop, productA)]);
    expect(results.filter((result) => "success" in result)).toHaveLength(1);
    expect(results.filter((result) => "error" in result)).toHaveLength(1);
    expect(await quantities(userAId)).toEqual({ [productA]: 1 });
    expect(await client.cartItem.count({ where: { cart: { userId: userAId } } })).toBe(1);
  });

  it("resolves concurrent quantity changes from two sessions deterministically", async () => {
    const phone = await login(userAId);
    const laptop = await login(userAId);
    await add(phone, productA);

    const results = await Promise.all([
      update(phone, { productId: String(productA), intent: "set", quantity: "4" }),
      update(laptop, { productId: String(productA), intent: "set", quantity: "7" }),
    ]);
    expect(results).toEqual([{ success: expect.any(String) }, { success: expect.any(String) }]);
    const final = (await quantities(userAId))[productA];
    expect([4, 7]).toContain(final); // last committed write wins; never a mix or a duplicate row

    // set vs remove: either the item is gone, or the set ran first and remove then deleted it.
    const raced = await Promise.all([
      update(phone, { productId: String(productA), intent: "set", quantity: "9" }),
      update(laptop, { productId: String(productA), intent: "remove" }),
    ]);
    expect(await client.cartItem.count({ where: { cart: { userId: userAId } } })).toBeLessThanOrEqual(1);
    const remaining = (await quantities(userAId))[productA];
    if (remaining === undefined) {
      expect(raced[1]).toEqual({ success: expect.any(String) });
    } else {
      // remove committed first, so set found no row and was refused instead of resurrecting it
      expect(remaining).toBe(final);
      expect(raced[0]).toMatchObject({ error: expect.any(String) });
    }
  });

  it("scopes checkout to the session owner and leaves B's cart and stock untouched", async () => {
    const cookieA = await login(userAId);
    const cookieB = await login(userBId);
    await add(cookieB, productB);

    const emptyForA = await asRequest(cookieA, () =>
      actions.checkoutAction({}, form({ checkoutKey: randomUUID(), userId: userBId })),
    );
    expect(emptyForA).toMatchObject({ error: expect.any(String) });
    expect(await quantities(userBId)).toEqual({ [productB]: 1 });
    expect(await client.order.count({ where: { userId: { in: [userAId, userBId] } } })).toBe(0);

    const placed = await asRequest(cookieB, () =>
      actions.checkoutAction({}, form({ checkoutKey: randomUUID() })),
    );
    expect(placed).toMatchObject({ success: expect.any(String) });
    expect(await client.order.count({ where: { userId: userBId } })).toBe(1);
    expect(await client.order.count({ where: { userId: userAId } })).toBe(0);
  });
});
