import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/lib/generated/prisma/client";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { nameSortKey } from "../lib/products/query";
import { PRODUCT_TYPE_LABELS, PRODUCT_TYPES } from "../lib/products/types";
import { validateProducts } from "../lib/products/validation";
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL must be set before seeding.");
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

async function seed() {
  const file = path.join(process.cwd(), "data", "products.json");
  const products = validateProducts(JSON.parse(await readFile(file, "utf8")));
  if (products.length !== 100) {
    throw new Error(`Expected exactly 100 demo products, received ${products.length}.`);
  }
  const categories = new Set(products.map((product) => product.type));
  if (PRODUCT_TYPES.some((type) => !categories.has(type))) {
    throw new Error("Demo products must include all four product categories.");
  }
  await prisma.$transaction(async (transaction) => {
    for (const [code, name] of Object.entries(PRODUCT_TYPE_LABELS)) {
      await transaction.category.upsert({
        where: { code },
        create: { code, name },
        update: { name },
      });
    }

    for (const product of products) {
      const data = {
        code: product.code,
        name: product.name,
        description: product.description,
        image: product.image,
        price: product.price,
        amount: product.amount,
        date: new Date(product.date),
        nameSortKey: nameSortKey(product.name),
        categoryCode: product.type,
      };
      await transaction.product.upsert({
        where: { id: product.id },
        create: { id: product.id, ...data },
        update: data,
      });
    }

  });

  const [categoryCount, productCount] = await Promise.all([
    prisma.category.count(),
    prisma.product.count(),
  ]);
  console.log(`Seed complete: ${categoryCount} categories and ${productCount} products.`);
}

seed()
  .catch((error: unknown) => {
    console.error("Product seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
