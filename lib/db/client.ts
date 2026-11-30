import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

/**
 * Lazy Postgres client. Returns `null` when `DATABASE_URL` is unset so that the
 * site still builds and runs without a database (§4.1 static-first: the only
 * stateful path is the contact form).
 */

let cached: PostgresJsDatabase<typeof schema> | null = null;

export function getDb(): PostgresJsDatabase<typeof schema> | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  if (!cached) {
    // `prepare: false` keeps the driver compatible with transaction poolers
    // such as Neon's PgBouncer endpoint.
    const client = postgres(url, { max: 1, prepare: false });
    cached = drizzle(client, { schema });
  }
  return cached;
}

export { schema };
