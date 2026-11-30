import { defineConfig } from "drizzle-kit";

/**
 * Drizzle Kit configuration (§6.3). Migrations are generated from
 * `lib/db/schema.ts` and applied with `npm run db:migrate`.
 *
 * `DATABASE_URL` is only required when running a drizzle-kit command; the app
 * itself builds and runs without it (§4.1).
 */
export default defineConfig({
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "",
  },
  strict: true,
  verbose: true,
});
