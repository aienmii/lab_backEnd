import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../lib/generated/prisma/client";
import { MAX_INT32 } from "../lib/products/validation";

function parseInteger(value: string | undefined, label: string, minimum: number): number {
  if (!value || !/^(?:0|[1-9]\d*)$/.test(value)) {
    throw new Error(`${label} must be a whole number between ${minimum} and ${MAX_INT32}.`);
  }
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < minimum || parsed > MAX_INT32) {
    throw new Error(`${label} must be a whole number between ${minimum} and ${MAX_INT32}.`);
  }
  return parsed;
}

async function main() {
  if (process.argv.length !== 4) {
    throw new Error("Usage: npm run db:set-amount -- <product-id> <amount>");
  }
  const id = parseInteger(process.argv[2], "Product ID", 1);
  const amount = parseInteger(process.argv[3], "Amount", 0);
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL must be set before updating stock.");

  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
  try {
    const result = await prisma.product.updateMany({ where: { id }, data: { amount } });
    if (result.count !== 1) {
      throw new Error(`Expected to update exactly one product with ID ${id}; updated ${result.count}.`);
    }
    console.log(`Updated product ${id}: amount=${amount}.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error("Stock update failed:", error);
  process.exitCode = 1;
});
