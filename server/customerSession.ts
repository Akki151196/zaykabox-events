/**
 * Opaque customer sessions for mobile OTP logins.
 *
 * The browser receives a random `zk1_...` token; the database only stores its
 * SHA-256 hash. Sessions expire after 30 days and can be revoked on logout.
 */
import crypto from "crypto";
import { eq } from "drizzle-orm";
import { db } from "./db";
import { storage } from "./storage";
import { customerSessions } from "../shared/schema";

export const SESSION_TOKEN_PREFIX = "zk1_";
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

function sha256(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export async function createCustomerSession(customerId: number): Promise<string> {
  const token = SESSION_TOKEN_PREFIX + crypto.randomBytes(32).toString("base64url");
  await db.insert(customerSessions).values({
    customerId,
    tokenHash: sha256(token),
    expiresAt: new Date(Date.now() + SESSION_TTL_MS),
  });
  return token;
}

/** Resolve a `zk1_...` session token to its customer, or null when invalid. */
export async function getCustomerBySessionToken(token: string): Promise<any | null> {
  if (!token.startsWith(SESSION_TOKEN_PREFIX)) return null;
  const [row] = await db
    .select()
    .from(customerSessions)
    .where(eq(customerSessions.tokenHash, sha256(token)))
    .limit(1);

  const now = new Date();
  if (!row || row.revokedAt || row.expiresAt.getTime() < now.getTime()) return null;

  const customer = await storage.getCustomerById(row.customerId);
  if (!customer) return null;

  // Avoid a write on every single request.
  if (now.getTime() - new Date(row.lastUsedAt).getTime() > 60 * 60 * 1000) {
    await db
      .update(customerSessions)
      .set({ lastUsedAt: now })
      .where(eq(customerSessions.id, row.id))
      .catch(() => {});
  }

  return customer;
}

export async function revokeCustomerSession(token: string): Promise<void> {
  if (!token.startsWith(SESSION_TOKEN_PREFIX)) return;
  await db
    .update(customerSessions)
    .set({ revokedAt: new Date() })
    .where(eq(customerSessions.tokenHash, sha256(token)));
}
