import "dotenv/config";
import { betterAuth } from "better-auth";
import { getBetterAuthOptions } from "./lib/auth-config";

export const auth = betterAuth(getBetterAuthOptions());
