/**
 * Move admin images from the Postgres `uploaded_files.data` base64 column to
 * Cloudflare R2.
 *
 * Usage:
 *   npm run storage:migrate            # upload missing files, keep base64 copy
 *   npm run storage:migrate -- --purge-source   # also clear base64 after success
 *   npm run storage:migrate -- --dry-run        # report only
 *
 * The `/api/uploads/:id` endpoint keeps working for every migrated row, so no
 * existing image URL needs to be rewritten.
 */

import "dotenv/config";
import { eq, isNull, or, sql } from "drizzle-orm";
import { db, pool } from "../server/db";
import { uploadedFiles } from "../shared/schema";
import { buildObjectKey, isR2Configured, putObject } from "../server/r2";

const args = new Set(process.argv.slice(2));
const dryRun = args.has("--dry-run");
const purgeSource = args.has("--purge-source");
const BATCH = 25;

async function main() {
  if (!isR2Configured()) {
    console.error(
      "R2 is not configured. Set CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_R2_ACCESS_KEY_ID, " +
        "CLOUDFLARE_R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME and R2_PUBLIC_URL, then retry."
    );
    process.exit(1);
  }

  const pending = await db
    .select({ id: uploadedFiles.id, filename: uploadedFiles.filename, mimeType: uploadedFiles.mimeType, data: uploadedFiles.data })
    .from(uploadedFiles)
    .where(or(isNull(uploadedFiles.r2Key), eq(uploadedFiles.r2Key, "")));

  const migratable = pending.filter((row) => row.data && row.data.length > 0);
  console.log(`Found ${pending.length} rows without R2 storage (${migratable.length} with image data).`);
  if (dryRun) {
    for (const row of migratable.slice(0, 20)) {
      console.log(`  would migrate #${row.id} ${row.filename} (${row.mimeType})`);
    }
    if (migratable.length > 20) console.log(`  …and ${migratable.length - 20} more`);
    return;
  }

  let uploaded = 0;
  let failed = 0;
  let bytes = 0;

  for (let start = 0; start < migratable.length; start += BATCH) {
    const batch = migratable.slice(start, start + BATCH);
    for (const row of batch) {
      try {
        const buffer = Buffer.from(row.data, "base64");
        if (buffer.length === 0) continue;
        const key = buildObjectKey(row.filename);
        const { url } = await putObject(key, buffer, row.mimeType || "image/jpeg");

        await db
          .update(uploadedFiles)
          .set({
            r2Key: key,
            publicUrl: url,
            ...(purgeSource ? { data: "" } : {}),
          })
          .where(eq(uploadedFiles.id, row.id));

        uploaded += 1;
        bytes += buffer.length;
        console.log(`Migrated #${row.id} ${row.filename} -> ${key}`);
      } catch (error) {
        failed += 1;
        console.error(`Failed #${row.id} ${row.filename}:`, (error as Error).message);
      }
    }
    console.log(`Progress: ${Math.min(start + BATCH, migratable.length)}/${migratable.length}`);
  }

  const [{ remaining }] = await db
    .select({ remaining: sql<number>`count(*)::int` })
    .from(uploadedFiles)
    .where(isNull(uploadedFiles.r2Key));

  console.log(
    `Done. Uploaded ${uploaded} files (${(bytes / 1024 / 1024).toFixed(2)} MB), ${failed} failed, ${remaining} still without R2 key.`
  );
  if (!purgeSource && uploaded > 0) {
    console.log("Base64 copies were kept. Run with --purge-source to free database space.");
  }
  if (failed > 0) process.exitCode = 1;
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await pool.end().catch(() => {});
  });
