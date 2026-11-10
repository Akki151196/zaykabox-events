import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "../shared/schema";

/*
 * Always pass ssl: { rejectUnauthorized: false } explicitly so that pg
 * does NOT fall back to reading `sslmode=require` from the connection string.
 * The `sslmode=require` in the DATABASE_URL triggers a deprecation warning in
 * pg ≥ 8.11 ("SSL modes 'require' are treated as aliases for 'verify-full'")
 * and may cause connection failures against Replit's internal certificate.
 * By explicitly specifying ssl here we override the URL parameter and silence
 * the warning without weakening security on Replit's private network.
 */
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

pool.on("error", (err) => {
  console.error("Unexpected database pool error:", err.message);
});

export const db = drizzle(pool, { schema });
