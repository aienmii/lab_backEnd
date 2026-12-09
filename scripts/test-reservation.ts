import "dotenv/config";
import { Client } from "pg";

const connectionString = process.env.DATABASE_URL_TEST;
if (!connectionString) {
  throw new Error("Set DATABASE_URL_TEST to the dedicated *_test database before testing reservations.");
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
  throw new Error("The reservation test refuses to run outside a separate *_test database.");
}

const productId = 1_900_000_001;
const productCode = "RESERVE001";
const clients = [new Client({ connectionString }), new Client({ connectionString })];

try {
  await Promise.all(clients.map((client) => client.connect()));
  await clients[0].query(
    `INSERT INTO "Category" ("code", "name") VALUES ('cpu', 'Procesor')
     ON CONFLICT ("code") DO NOTHING`,
  );
  await clients[0].query(
    `INSERT INTO "Product"
       ("id", "code", "name", "description", "image", "price", "amount", "date", "nameSortKey", "categoryCode")
     VALUES ($1, $2, 'Last unit reservation test', 'temporary test data',
       '/images/products/cpu.webp', 100, 1, NOW(), 'last unit reservation test', 'cpu')
     ON CONFLICT ("id") DO UPDATE SET "amount" = 1`,
    [productId, productCode],
  );

  const reservations = await Promise.all(
    clients.map((client) =>
      client.query(
        `UPDATE "Product" SET "amount" = "amount" - 1
         WHERE "id" = $1 AND "amount" >= 1
         RETURNING "id"`,
        [productId],
      ),
    ),
  );
  const successfulReservations = reservations.filter((result) => result.rowCount === 1).length;
  if (successfulReservations !== 1) {
    throw new Error(`Expected exactly one successful reservation, received ${successfulReservations}.`);
  }
  const { rows } = await clients[0].query(`SELECT "amount" FROM "Product" WHERE "id" = $1`, [productId]);
  if (rows[0]?.amount !== 0) {
    throw new Error(`Expected reserved stock to be 0, received ${rows[0]?.amount}.`);
  }
  console.log("Concurrent reservation passed: exactly one client reserved the last unit.");
} finally {
  try {
    await clients[0].query(`DELETE FROM "Product" WHERE "id" = $1`, [productId]);
  } finally {
    await Promise.all(clients.map((client) => client.end()));
  }
}
