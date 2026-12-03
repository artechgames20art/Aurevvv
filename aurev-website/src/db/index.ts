import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const databaseUrl = process.env.DATABASE_URL?.trim() || "";

/** True when a PostgreSQL connection string is available for this deployment. */
export const isDatabaseConfigured = databaseUrl.length > 0;

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
};

export const pool =
  globalForDb.__arenaNextJsPostgresqlPool ??
  (isDatabaseConfigured ? new Pool({ connectionString: databaseUrl }) : undefined);

if (process.env.NODE_ENV !== "production" && pool) {
  globalForDb.__arenaNextJsPostgresqlPool = pool;
}

const realDb = pool ? drizzle(pool) : undefined;
type Database = NonNullable<typeof realDb>;

/**
 * Drizzle handle. When DATABASE_URL is not set (for example, a fresh hosting
 * deployment before the database is provisioned), the storefront keeps working
 * from the curated catalog in `src/lib/catalog.ts`; database operations fail
 * with a clear error at call time instead of crashing at import time.
 */
export const db: Database =
  realDb ??
  (new Proxy({} as Database, {
    get() {
      throw new Error(
        isDatabaseConfigured
          ? "Database connection is unavailable."
          : "DATABASE_URL is not configured; database features are disabled for this deployment.",
      );
    },
  }) as Database);