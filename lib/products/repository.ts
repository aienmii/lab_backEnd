import "server-only";
import { prisma } from "@/lib/db";
import { createPrismaProductRepository } from "./prisma-repository";

/** Server-side product repository backed by PostgreSQL through Prisma. */
export const productRepository = createPrismaProductRepository(prisma);
