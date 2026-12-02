import "dotenv/config";
import { Client } from "pg";

const connectionString = process.env.DATABASE_URL_TEST;
if (!connectionString) {
  throw new Error("Set DATABASE_URL_TEST to the dedicated *_test database before analyzing indexes.");
}
const testUrl = new URL(connectionString);
const databaseName = decodeURIComponent(testUrl.pathname.slice(1));
const mainUrl = process.env.DATABASE_URL_MAIN
  ? new URL(process.env.DATABASE_URL_MAIN)
  : process.env.DATABASE_URL
    ? new URL(process.env.DATABASE_URL)
    : null;
if (
  !/^[a-zA-Z0-9_]+_test$/.test(databaseName) ||
  databaseName === (mainUrl ? decodeURIComponent(mainUrl.pathname.slice(1)) : null)
) {
  throw new Error("Index analysis may only modify a separate *_test database.");
}

const firstId = 1_900_100_000;
const count = 40_000;
const ids = Array.from({ length: count }, (_, index) => firstId + index);
const codes = ids.map((_, index) => `I${String(index).padStart(9, "0")}`);
const names = ids.map((_, index) => `Index product ${String(index).padStart(6, "0")}`);
const descriptions = ids.map(() => "temporary index-analysis data");
const images = ids.map(() => "/images/products/cpu.webp");
const prices = ids.map(() => 100);
const amounts = ids.map((_, index) => index % 4 === 0 ? 1 : 0);
const dates = ids.map(() => new Date("2026-10-01T10:00:00.000Z"));
const sortKeys = names.map((name) => name.toLowerCase());
const categories = ids.map((_, index) => index % 100 === 0 ? "cpu" : "gpu");
const client = new Client({ connectionString });
const catalogIndex = "Product_categoryCode_nameSortKey_id_idx";
const query = `
  SELECT "id", "code", "name", "price", "amount", "date", "nameSortKey"
  FROM "Product"
  WHERE "categoryCode" = 'cpu' AND "amount" > 0
  ORDER BY "nameSortKey" ASC, "id" ASC`;

async function explain(label: string) {
  const { rows } = await client.query(`EXPLAIN (ANALYZE, BUFFERS, FORMAT TEXT) ${query}`);
  console.log(`\n--- ${label} ---\n${rows.map((row) => row["QUERY PLAN"]).join("\n")}`);
}

await client.connect();
try {
  await client.query(`DELETE FROM "Product" WHERE "id" BETWEEN $1 AND $2`, [firstId, firstId + count - 1]);
  await client.query(
    `INSERT INTO "Product"
       ("id", "code", "name", "description", "image", "price", "amount", "date", "nameSortKey", "categoryCode")
     SELECT * FROM unnest(
       $1::integer[], $2::varchar(10)[], $3::text[], $4::text[], $5::text[],
       $6::integer[], $7::integer[], $8::timestamptz[], $9::text[], $10::varchar(4)[]
     )`,
    [ids, codes, names, descriptions, images, prices, amounts, dates, sortKeys, categories],
  );
  await client.query(`ANALYZE "Product"`);
  await client.query(`DROP INDEX IF EXISTS "${catalogIndex}"`);
  await client.query(`DROP INDEX IF EXISTS "Product_amount_idx"`);
  await client.query(`ANALYZE "Product"`);
  await explain("Without category/name ordering index");

  await client.query(
    `CREATE INDEX "${catalogIndex}" ON "Product" ("categoryCode", "nameSortKey", "id")`,
  );
  await client.query(`ANALYZE "Product"`);
  await explain("With category/name ordering index");
} finally {
  await client.query(
    `CREATE INDEX IF NOT EXISTS "${catalogIndex}" ON "Product" ("categoryCode", "nameSortKey", "id")`,
  );
  await client.query(`CREATE INDEX IF NOT EXISTS "Product_amount_idx" ON "Product" ("amount")`);
  await client.query(`DELETE FROM "Product" WHERE "id" BETWEEN $1 AND $2`, [firstId, firstId + count - 1]);
  await client.end();
}
