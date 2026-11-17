/**
 * Cloudflare R2 storage.
 *
 * R2 speaks the S3 API, so we use the AWS SDK pointed at the account-specific
 * R2 endpoint. Configuration comes only from environment variables; nothing is
 * hardcoded. When the five variables are absent the app keeps using the
 * database-backed upload store, so local development and old deployments keep
 * working.
 */

import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "crypto";

const REQUIRED_VARS = [
  "CLOUDFLARE_ACCOUNT_ID",
  "CLOUDFLARE_R2_ACCESS_KEY_ID",
  "CLOUDFLARE_R2_SECRET_ACCESS_KEY",
  "R2_BUCKET_NAME",
] as const;

type RequiredVar = (typeof REQUIRED_VARS)[number];

export function isR2Configured(): boolean {
  return REQUIRED_VARS.every((name) => Boolean(process.env[name]));
}

function env(name: RequiredVar): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not configured`);
  return value;
}

let client: S3Client | null = null;

function getClient(): S3Client {
  if (!isR2Configured()) {
    throw new Error("Cloudflare R2 is not configured");
  }
  if (!client) {
    client = new S3Client({
      region: "auto",
      endpoint: `https://${env("CLOUDFLARE_ACCOUNT_ID")}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: env("CLOUDFLARE_R2_ACCESS_KEY_ID"),
        secretAccessKey: env("CLOUDFLARE_R2_SECRET_ACCESS_KEY"),
      },
    });
  }
  return client;
}

export function r2Bucket(): string {
  return env("R2_BUCKET_NAME");
}

/**
 * Optional public base (custom domain or r2.dev). The S3 API endpoint is NOT a
 * public host, so treat it as unset and let `/api/uploads/:id` stream instead.
 */
function publicBase(): string | null {
  const raw = process.env.R2_PUBLIC_URL?.trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:") return null;
    if (/\.r2\.cloudflarestorage\.com$/i.test(url.hostname)) return null;
    return `${url.origin}${url.pathname.replace(/\/+$/, "")}`;
  } catch {
    return null;
  }
}

export function hasPublicBase(): boolean {
  return publicBase() !== null;
}

/** Stable, collision-free key; the original name is kept for readability. */
export function buildObjectKey(filename: string): string {
  const now = new Date();
  const yyyy = now.getUTCFullYear();
  const mm = String(now.getUTCMonth() + 1).padStart(2, "0");
  const safe = String(filename || "image")
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .slice(-100)
    .replace(/^-+/, "") || "image";
  return `uploads/${yyyy}/${mm}/${randomUUID()}-${safe}`;
}

/** Public URL when a valid public base is configured, otherwise null. */
export function publicUrlFor(key: string): string | null {
  const base = publicBase();
  if (!base) return null;
  return `${base}/${key.replace(/^\/+/, "")}`;
}

export async function putObject(
  key: string,
  body: Buffer,
  contentType: string
): Promise<{ key: string; url: string | null }> {
  await getClient().send(
    new PutObjectCommand({
      Bucket: r2Bucket(),
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: "public, max-age=31536000, immutable",
    })
  );
  return { key, url: publicUrlFor(key) };
}

export async function getObject(key: string) {
  return getClient().send(
    new GetObjectCommand({ Bucket: r2Bucket(), Key: key })
  );
}

export async function deleteObject(key: string): Promise<void> {
  await getClient().send(
    new DeleteObjectCommand({ Bucket: r2Bucket(), Key: key })
  );
}

export async function presignUpload(
  key: string,
  contentType: string,
  expiresIn = 600
): Promise<string> {
  return getSignedUrl(
    getClient(),
    new PutObjectCommand({ Bucket: r2Bucket(), Key: key, ContentType: contentType }),
    { expiresIn }
  );
}
