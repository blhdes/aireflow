// Only used by the Better Auth CLI to (re)generate src/db/auth-schema.ts:
//   npx auth@1.7.7 generate --config scripts/auth-cli.config.ts --output src/db/auth-schema.ts
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { createClient } from "@libsql/client";
import { betterAuth } from "better-auth";
import { drizzle } from "drizzle-orm/libsql";
import { authOptions } from "../src/lib/auth-options";

const db = drizzle(createClient({ url: ":memory:" }));

export const auth = betterAuth({
  ...authOptions,
  database: drizzleAdapter(db, { provider: "sqlite" }),
});
