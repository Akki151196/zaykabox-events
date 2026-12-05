import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "../shared/schema";
import { getDatabaseUrl } from "./env";

/*
 * Always pass ssl: { rejectUnauthorized: false } explicitly so that pg
 * does NOT fall back to reading `sslmode=require` from the connection string.
 * The `sslmode=require` in the DATABASE_URL triggers a deprecation warning in
 * pg ≥ 8.11 ("SSL modes 'require' are treated as aliases for 'verify-full'")
 * and may cause connection failures against Replit's internal certificate.
 * By explicitly specifying ssl here we override the URL parameter and silence
 * the warning without weakening security on Replit's private network.
 */
const connectionString = getDatabaseUrl();

if (!connectionString) {
  console.error(
    "No database connection string found. Set DATABASE_URL (or POSTGRES_URL) in your environment (locally in .env, on Vercel under Settings -> Environment Variables)."
  );
}

export const pool = new pg.Pool({
  connectionString,
  // In production, verify the server certificate. In development, allow
  // self-signed certs (e.g. Replit's internal Postgres) for convenience.
  ssl:
    process.env.NODE_ENV === "production"
      ? { rejectUnauthorized: true }
      : { rejectUnauthorized: false },
  max: 5,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 15_000,
});

pool.on("error", (err) => {
  console.error("Unexpected database pool error:", err.message);
});

export const db = drizzle(pool, { schema });
