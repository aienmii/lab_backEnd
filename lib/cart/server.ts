import "server-only";
import { prisma } from "@/lib/db";
import { createCartService } from "./service";

export const cartService = createCartService(prisma);
