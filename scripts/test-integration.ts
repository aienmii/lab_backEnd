import "dotenv/config";
import { Client } from "pg";
import { spawnSync } from "node:child_process";
import path from "node:path";

const testUrl = process.env.DATABASE_URL_TEST;
if (!testUrl) {
  throw new Error("Set DATABASE_URL_TEST in .env to a separate database ending in _test.");
}

const parsedTestUrl = new URL(testUrl);
const databaseName = decodeURIComponent(parsedTestUrl.pathname.slice(1));
const developmentUrl = process.env.DATABASE_URL;
const developmentDatabase = developmentUrl ? new URL(developmentUrl) : null;
const developmentDatabaseName = developmentDatabase
  ? decodeURIComponent(developmentDatabase.pathname.slice(1))
  : null;
if (
  !/^[a-zA-Z0-9_]+_test$/.test(databaseName) ||
  testUrl === developmentUrl ||
  databaseName === developmentDatabaseName
) {
  throw new Error("Integration tests require a separate PostgreSQL database whose name ends in _test.");
}

const adminUrl = new URL(testUrl);
adminUrl.pathname = "/postgres";
const admin = new Client({ connectionString: adminUrl.toString() });
await admin.connect();
try {
  const existing = await admin.query("SELECT 1 FROM pg_database WHERE datname = $1", [databaseName]);
  if (existing.rowCount === 0) {
    await admin.query(`CREATE DATABASE "${databaseName}"`);
  }
} finally {
  await admin.end();
}

const env = { ...process.env, DATABASE_URL_MAIN: developmentUrl, DATABASE_URL: testUrl };
const prismaCli = path.join(process.cwd(), "node_modules", "prisma", "build", "index.js");
const vitestCli = path.join(process.cwd(), "node_modules", "vitest", "vitest.mjs");
const tsxCli = path.join(process.cwd(), "node_modules", "tsx", "dist", "cli.mjs");

const commands = [
  [process.execPath, [prismaCli, "migrate", "deploy"]],
  [process.execPath, [tsxCli, "prisma/seed.ts"]],
  [process.execPath, [tsxCli, "prisma/seed.ts"]],
  [process.execPath, [vitestCli, "run", "tests/integration"]],
  [process.execPath, [tsxCli, "scripts/test-reservation.ts"]],
  [process.execPath, [tsxCli, "scripts/analyze-catalog-index.ts"]],
] as const;

for (const [command, args] of commands) {
  const result = spawnSync(command, args, { env, stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
