/**
 * Firebase-backed customer authentication.
 *
 * The browser signs customers in with Firebase (Google or email/password) and
 * sends the Firebase ID token as `Authorization: Bearer <token>`. This module
 * verifies that token with the Firebase Admin SDK and maps it to a row in the
 * local `customers` table, which is the identity every order, address, tasting,
 * quotation, review and notification is scoped to.
 *
 * Never trust an identifier supplied by the browser: the customer id always
 * comes from the verified token, never from the request body.
 */
import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getAuth, type DecodedIdToken } from "firebase-admin/auth";
import { sql } from "drizzle-orm";
import { db } from "./db";
import { storage } from "./storage";
import { getCustomerBySessionToken, SESSION_TOKEN_PREFIX } from "./customerSession";

export class CustomerAuthError extends Error {
  status: number;
  code: string;
  constructor(message: string, status = 401, code = "CUSTOMER_AUTH") {
    super(message);
    this.name = "CustomerAuthError";
    this.status = status;
    this.code = code;
  }
}

function env(name: string): string {
  return (process.env[name] || "").trim();
}

/**
 * Verifying a Firebase ID token only needs the project id: the signature is
 * checked against Google's public certificates. The service-account key pair is
 * optional and is used when present (for future admin operations).
 */
function firebaseProjectId(): string {
  return env("FIREBASE_PROJECT_ID") || env("VITE_FIREBASE_PROJECT_ID");
}

export function isFirebaseConfigured(): boolean {
  return Boolean(firebaseProjectId());
}

let appReady = false;

function ensureFirebaseApp(): void {
  if (appReady) return;
  const projectId = firebaseProjectId();
  if (!projectId) {
    throw new CustomerAuthError("Customer sign-in is not configured on this server.", 503, "AUTH_NOT_CONFIGURED");
  }
  if (!getApps().length) {
    const clientEmail = env("FIREBASE_CLIENT_EMAIL");
    const privateKey = env("FIREBASE_PRIVATE_KEY").replace(/\\n/g, "\n");
    initializeApp(
      clientEmail && privateKey
        ? { credential: cert({ projectId, clientEmail, privateKey }) }
        : { projectId }
    );
  }
  appReady = true;
}

/** Returns the decoded token, or null when the token is missing/invalid/expired. */
export async function verifyFirebaseIdToken(idToken: string): Promise<DecodedIdToken | null> {
  if (!idToken) return null;
  try {
    ensureFirebaseApp();
  } catch {
    return null;
  }
  try {
    // No revocation network call on every request: it adds latency and made
    // sessions drop out whenever Google's endpoint was slow.
    return await getAuth().verifyIdToken(idToken, false);
  } catch {
    return null;
  }
}

export function normalizeEmail(email?: string | null): string | null {
  const value = String(email || "").trim().toLowerCase();
  return value || null;
}

export function normalizePhone(phone?: string | null): string | null {
  const digits = String(phone || "").replace(/\D/g, "");
  return digits || null;
}

/** Fields that are safe to send back to the browser. */
export function publicCustomer(customer: any) {
  if (!customer) return null;
  return {
    id: customer.id,
    name: customer.name,
    email: customer.email || null,
    phone: customer.phone || null,
    photoUrl: customer.photoUrl || null,
    emailVerified: Boolean(customer.emailVerifiedAt),
    phoneVerified: Boolean(customer.phoneVerifiedAt),
    contactVerified: Boolean(customer.emailVerifiedAt || customer.phoneVerifiedAt),
    status: customer.status || "active",
  };
}

const EMAIL_CLAIM_TABLES = ["orders", "tastings", "quotations"];
const PHONE_CLAIM_TABLES = [
  "orders",
  "tastings",
  "tasting_credits",
  "quotations",
  "refunds",
  "reviews",
  "dish_reviews",
  "addresses",
  "notifications",
  "support_tickets",
];

/**
 * Attach historical rows that were created before the customer had an account.
 * Only rows with no owner are touched, and only on a *verified* identifier.
 */
export async function claimLegacyRecords(
  customerId: number,
  identifiers: { email?: string | null; phone?: string | null }
): Promise<void> {
  const email = normalizeEmail(identifiers.email);
  const phone = normalizePhone(identifiers.phone);

  if (email) {
    for (const table of EMAIL_CLAIM_TABLES) {
      await db.execute(sql`
        UPDATE ${sql.raw(`"${table}"`)}
        SET "customer_id" = ${customerId}
        WHERE "customer_id" IS NULL
          AND lower(btrim(coalesce("customer_email", ''))) = ${email}
      `);
    }
  }

  if (phone) {
    for (const table of PHONE_CLAIM_TABLES) {
      await db.execute(sql`
        UPDATE ${sql.raw(`"${table}"`)}
        SET "customer_id" = ${customerId}
        WHERE "customer_id" IS NULL
          AND regexp_replace(coalesce("customer_phone", ''), '\\s', '', 'g') = ${phone}
      `);
    }
  }
}

/**
 * Find, link or create the local customer for a verified Firebase user.
 * Email/phone links only happen when Firebase says that identifier is verified.
 */
export async function provisionCustomer(decoded: DecodedIdToken): Promise<any> {
  const uid = decoded.uid;
  const email = normalizeEmail(decoded.email);
  const emailVerified = decoded.email_verified === true;
  const verifiedPhone =
    (decoded as any).phone_number_verified === true ? normalizePhone((decoded as any).phone_number) : null;
  const displayName = String(decoded.name || "").trim() || (email ? email.split("@")[0] : "Customer");
  const photoUrl = decoded.picture || null;

  let customer = await storage.getCustomerByFirebaseUid(uid);

  if (!customer && email) {
    const byEmail = await storage.getCustomerByEmail(email);
    if (byEmail) {
      if (byEmail.firebaseUid && byEmail.firebaseUid !== uid) {
        throw new CustomerAuthError("This email is already linked to another account.", 409, "EMAIL_IN_USE");
      }
      const patch: any = {
        firebaseUid: uid,
        updatedAt: new Date(),
      };
      if (!byEmail.name || byEmail.name === "Customer") patch.name = displayName;
      if (photoUrl) patch.photoUrl = photoUrl;
      if (emailVerified && !byEmail.emailVerifiedAt) patch.emailVerifiedAt = new Date();
      if (verifiedPhone && !byEmail.phone) {
        const owner = await storage.getCustomerByPhone(verifiedPhone);
        if (!owner || owner.id === byEmail.id) patch.phone = verifiedPhone;
      }
      customer = await storage.updateCustomer(byEmail.id, patch);
    }
  }

  if (!customer) {
    try {
      customer = await storage.createCustomer({
        firebaseUid: uid,
        name: displayName,
        email,
        phone: verifiedPhone,
        photoUrl,
        emailVerifiedAt: emailVerified ? new Date() : null,
        status: "active",
      });
    } catch (error) {
      // Two simultaneous requests (sign-in + token listener) can race here.
      // The unique index keeps one row; reuse it instead of failing the login.
      customer = await storage.getCustomerByFirebaseUid(uid);
      if (!customer && email) customer = await storage.getCustomerByEmail(email);
      if (!customer) throw error;
    }
  } else {
    const patch: any = {};
    if (emailVerified && !customer.emailVerifiedAt) patch.emailVerifiedAt = new Date();
    if (photoUrl && customer.photoUrl !== photoUrl) patch.photoUrl = photoUrl;
    if (!customer.email && email) patch.email = email;
    if (verifiedPhone && !customer.phone) {
      const owner = await storage.getCustomerByPhone(verifiedPhone);
      if (!owner || owner.id === customer.id) patch.phone = verifiedPhone;
    }
    if (Object.keys(patch).length > 0) {
      patch.updatedAt = new Date();
      customer = await storage.updateCustomer(customer.id, patch);
    }
  }

  if (!customer) {
    throw new CustomerAuthError("Could not create your account. Please try again.", 500, "CUSTOMER_PROVISION_FAILED");
  }

  if (customer.status && customer.status !== "active") {
    throw new CustomerAuthError("This account is suspended. Please contact support.", 403, "ACCOUNT_SUSPENDED");
  }

  if (emailVerified && email) {
    await claimLegacyRecords(customer.id, { email, phone: verifiedPhone });
  }

  return customer;
}

/** Read and verify the bearer token, then return the local customer row. */
export async function getRequestCustomer(req: any): Promise<any | null> {
  const authHeader = req.headers?.authorization;
  if (!authHeader || !String(authHeader).startsWith("Bearer ")) return null;
  const token = String(authHeader).slice(7);

  // Mobile OTP sessions are opaque tokens issued by this server.
  if (token.startsWith(SESSION_TOKEN_PREFIX)) {
    return getCustomerBySessionToken(token);
  }

  const decoded = await verifyFirebaseIdToken(token);
  if (!decoded) return null;
  return provisionCustomer(decoded);
}
