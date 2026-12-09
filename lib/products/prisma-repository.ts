import type { PrismaClient } from "@/lib/generated/prisma/client";
import { MAX_INT32 } from "./validation";
import type { Product, ProductCriteria, ProductRepository, ProductType } from "./types";

function isProductType(value: string): value is ProductType {
  return value === "cpu" || value === "gpu" || value === "ram" || value === "disk";
}

function toProduct(row: {
  id: number;
  code: string;
  name: string;
  description: string;
  image: string;
  price: number;
  amount: number;
  date: Date;
  category: { code: string };
}): Product {
  if (!isProductType(row.category.code)) {
    throw new Error(`Unexpected product category code "${row.category.code}" in the database.`);
  }

  return {
    id: row.id,
    code: row.code,
    name: row.name,
    type: row.category.code,
    price: row.price,
    amount: row.amount,
    description: row.description,
    date: row.date.toISOString(),
    image: row.image,
  };
}

export function createPrismaProductRepository(client: PrismaClient): ProductRepository {
  const include = { category: { select: { code: true } } } as const;

  return {
    async getProducts(criteria: ProductCriteria) {
      const where = {
        ...(criteria.type === undefined ? {} : { categoryCode: criteria.type }),
        ...(criteria.stock === "available"
          ? { amount: { gt: 0 } }
          : criteria.stock === "unavailable"
            ? { amount: 0 }
            : {}),
      };
      const orderBy =
        criteria.sort === "newest"
          ? [{ date: "desc" as const }, { id: "asc" as const }]
          : [{ nameSortKey: "asc" as const }, { id: "asc" as const }];

      const rows = await client.product.findMany({ where, orderBy, include });
      return rows.map(toProduct);
    },

    async getProductById(id: number) {
      if (!Number.isSafeInteger(id) || id < 1 || id > MAX_INT32) return null;
      const row = await client.product.findUnique({ where: { id }, include });
      return row === null ? null : toProduct(row);
    },
  };
}
