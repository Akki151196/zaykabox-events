/**
 * Mobile OTP login backed by APITxT (https://apitxt.com/developer/otp-api).
 *
 * Browser sends a phone number, the server generates the code, stores only a
 * keyed hash, and asks the provider to deliver it. The code is never returned
 * to the browser and never logged. A successful check creates an opaque session
 * token (`zk1_...`) that is stored hashed in `customer_sessions` and can be
 * revoked on logout.
 */
import crypto from "crypto";
import { and, desc, eq, isNull, lt, sql } from "drizzle-orm";
import { db } from "./db";
import { storage } from "./storage";
import { otpCodes } from "../shared/schema";
import { claimLegacyRecords, normalizePhone } from "./customerAuth";
import { createCustomerSession } from "./customerSession";

const OTP_TTL_MS = 5 * 60 * 1000;
const OTP_RESEND_COOLDOWN_MS = 30 * 1000;
const OTP_MAX_ATTEMPTS = 5;
const OTP_MAX_PER_HOUR = 5;
const PROVIDER_URL = "https://apitxt.com/api/sendOTP";

export class OtpError extends Error {
  status: number;
  code: string;
  constructor(message: string, status = 400, code = "OTP_ERROR") {
    super(message);
    this.name = "OtpError";
    this.status = status;
    this.code = code;
  }
}

export function isOtpConfigured(): boolean {
  return Boolean((process.env.APITXT_AUTH_KEY || "").trim());
}

/**
 * Codes are short-lived (5 minutes) and single-use, so a plain hash is enough
 * and — unlike an HMAC — it does not depend on a secret being present and
 * identical on every server instance, which previously broke verification
 * whenever the request and the check landed on different processes.
 */
function hashCode(phone: string, code: string): string {
  return crypto.createHash("sha256").update(`${phone}:${code}`).digest("hex");
}

function safeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(a, "hex"), Buffer.from(b, "hex"));
  } catch {
    return false;
  }
}

/** Indian mobile numbers are stored as the 10-digit national number. */
export function normalizeIndianPhone(input?: string | null): string | null {
  const digits = normalizePhone(input);
  if (!digits) return null;
  if (digits.length === 10) return digits;
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return null;
}

function toProviderNumber(phone: string): string {
  return `91${phone}`;
}

async function sendViaProvider(phone: string, code: string): Promise<void> {
  const key = (process.env.APITXT_AUTH_KEY || "").trim();
  if (!key) {
    throw new OtpError(
      "Mobile login is not configured yet. Please use Google or email login.",
      503,
      "OTP_NOT_CONFIGURED"
    );
  }

  // APITxT expects a form-encoded POST. Optional fields (DLT template details)
  // are only sent when configured, so the same code works on accounts that do
  // not need an explicit template.
  const form = new URLSearchParams();
  form.set("authkey", key);
  form.set("mobile", toProviderNumber(phone));
  form.set("otp", code);
  form.set("channel", (process.env.APITXT_CHANNEL || "sms").trim());
  const optional: Array<[string, string | undefined]> = [
    ["template_id", process.env.APITXT_TEMPLATE_ID],
    ["template_name", process.env.APITXT_TEMPLATE_NAME],
    ["project_ref_id", process.env.APITXT_PROJECT_REF_ID],
    ["country", process.env.APITXT_COUNTRY],
  ];
  for (const [name, value] of optional) {
    const trimmed = String(value || "").trim();
    if (trimmed) form.set(name, trimmed);
  }

  let status = 0;
  let body: any = null;
  try {
    const res = await fetch(PROVIDER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString(),
      signal: AbortSignal.timeout(12_000),
    });
    status = res.status;
    body = await res.json().catch(() => null);
  } catch (error: any) {
    console.error("OTP provider request failed:", error?.name || "network error");
    throw new OtpError("We couldn't send the SMS right now. Please try again.", 502, "OTP_SEND_FAILED");
  }

  const ok =
    status >= 200 &&
    status < 300 &&
    String(body?.status ?? "").toLowerCase() === "success";
  if (!ok) {
    console.error("OTP provider rejected the request:", status, body?.status || body?.message || "unknown");
    throw new OtpError("We couldn't send the SMS right now. Please try again.", 502, "OTP_SEND_FAILED");
  }
}

export async function requestOtp(rawPhone: string, ip?: string | null): Promise<{ expiresIn: number }> {
  const phone = normalizeIndianPhone(rawPhone);
  if (!phone) {
    throw new OtpError("Enter a valid 10-digit mobile number.", 400, "INVALID_PHONE");
  }

  const now = new Date();
  const hourAgo = new Date(now.getTime() - 60 * 60 * 1000);

  const recent = await db
    .select({ id: otpCodes.id, createdAt: otpCodes.createdAt })
    .from(otpCodes)
    .where(and(eq(otpCodes.phone, phone), sql`${otpCodes.createdAt} > ${hourAgo}`))
    .orderBy(desc(otpCodes.createdAt))
    .limit(OTP_MAX_PER_HOUR);

  if (recent.length >= OTP_MAX_PER_HOUR) {
    throw new OtpError("Too many codes requested for this number. Please try again later.", 429, "OTP_RATE_LIMITED");
  }
  const last = recent[0];
  if (last && now.getTime() - new Date(last.createdAt).getTime() < OTP_RESEND_COOLDOWN_MS) {
    throw new OtpError("Please wait 30 seconds before requesting another code.", 429, "OTP_COOLDOWN");
  }

  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
  const expiresAt = new Date(now.getTime() + OTP_TTL_MS);

  const [row] = await db
    .insert(otpCodes)
    .values({
      phone,
      codeHash: hashCode(phone, code),
      expiresAt,
      requestedIp: ip ? String(ip).slice(0, 64) : null,
    })
    .returning({ id: otpCodes.id });

  try {
    await sendViaProvider(phone, code);
  } catch (error) {
    // Never leave a usable code behind when delivery failed.
    await db.delete(otpCodes).where(eq(otpCodes.id, row.id));
    throw error;
  }

  // Housekeeping: drop codes that expired more than a day ago.
  await db
    .delete(otpCodes)
    .where(lt(otpCodes.expiresAt, new Date(now.getTime() - 24 * 60 * 60 * 1000)))
    .catch(() => {});

  return { expiresIn: Math.floor(OTP_TTL_MS / 1000) };
}

export interface OtpLoginResult {
  token: string;
  customer: any;
}

export async function verifyOtp(rawPhone: string, rawCode: string): Promise<OtpLoginResult> {
  const phone = normalizeIndianPhone(rawPhone);
  const code = String(rawCode || "").replace(/\D/g, "");
  if (!phone) throw new OtpError("Enter a valid 10-digit mobile number.", 400, "INVALID_PHONE");
  if (code.length !== 6) throw new OtpError("Enter the 6-digit code we sent you.", 400, "INVALID_OTP");

  const now = new Date();
  // Several codes can be outstanding (a resend, or two devices). Accept a
  // match against any unconsumed code that has not expired yet, newest first.
  const rows = await db
    .select()
    .from(otpCodes)
    .where(and(eq(otpCodes.phone, phone), isNull(otpCodes.consumedAt)))
    .orderBy(desc(otpCodes.createdAt))
    .limit(OTP_MAX_PER_HOUR);

  if (rows.length === 0) throw new OtpError("Request a new code and try again.", 400, "OTP_NOT_FOUND");

  const live = rows.filter((row) => row.expiresAt.getTime() >= now.getTime());
  if (live.length === 0) {
    throw new OtpError("That code has expired. Please request a new one.", 400, "OTP_EXPIRED");
  }

  const usable = live.filter((row) => row.attempts < OTP_MAX_ATTEMPTS);
  if (usable.length === 0) {
    throw new OtpError("Too many incorrect attempts. Please request a new code.", 429, "OTP_ATTEMPTS");
  }

  const hash = hashCode(phone, code);
  const match = usable.find((row) => safeEqualHex(hash, row.codeHash));

  if (!match) {
    const target = usable[0];
    await db
      .update(otpCodes)
      .set({ attempts: sql`${otpCodes.attempts} + 1` })
      .where(eq(otpCodes.id, target.id));

    const remaining = OTP_MAX_ATTEMPTS - (target.attempts + 1);
    throw new OtpError(
      remaining > 0
        ? `Incorrect code. ${remaining} attempt${remaining === 1 ? "" : "s"} left.`
        : "Too many incorrect attempts. Please request a new code.",
      remaining > 0 ? 400 : 429,
      "OTP_INCORRECT"
    );
  }

  await db.update(otpCodes).set({ consumedAt: now }).where(eq(otpCodes.id, match.id));

  const customer = await provisionPhoneCustomer(phone);
  const token = await createCustomerSession(customer.id);

  return { token, customer };
}

async function provisionPhoneCustomer(phone: string): Promise<any> {
  let customer = (await storage.getCustomerByPhone(phone)) || (await storage.getCustomerByPhone(`91${phone}`));

  if (!customer) {
    customer = await storage.createCustomer({
      name: "Customer",
      phone,
      phoneVerifiedAt: new Date(),
      status: "active",
    });
  } else {
    const patch: any = {};
    if (!customer.phoneVerifiedAt) patch.phoneVerifiedAt = new Date();
    if (!customer.phone) patch.phone = phone;
    if (Object.keys(patch).length > 0) {
      patch.updatedAt = new Date();
      customer = await storage.updateCustomer(customer.id, patch);
    }
  }

  if (!customer) throw new OtpError("Could not sign you in. Please try again.", 500, "CUSTOMER_FAILED");
  if (customer.status && customer.status !== "active") {
    throw new OtpError("This account is suspended. Please contact support.", 403, "ACCOUNT_SUSPENDED");
  }

  await claimLegacyRecords(customer.id, { phone });
  return customer;
}
