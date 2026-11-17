import { readFileSync } from "fs";
import { pool } from "../server/db";

async function main() {
  const file = process.argv[2];
  if (!file) {
    console.error("Usage: npx tsx scripts/apply-sql.ts <path-to.sql>");
    process.exitCode = 1;
    return;
  }

  const sqlText = readFileSync(file, "utf8");
  try {
    await pool.query(sqlText);
    console.log(`Applied ${file}`);
  } catch (e) {
    console.error("SQL failed:", (e as Error).message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

main();
