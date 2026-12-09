import "server-only";
import { prismaAdapter } from "@better-auth/prisma-adapter";
import { betterAuth } from "better-auth";
import { prisma } from "@/lib/db";
import { getBetterAuthOptions } from "@/lib/auth-config";

export const auth = betterAuth({
  ...getBetterAuthOptions(),
  database: prismaAdapter(prisma, { provider: "postgresql" }),
});
