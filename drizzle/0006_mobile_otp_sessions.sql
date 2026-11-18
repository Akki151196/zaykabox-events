-- Mobile OTP login: one-time codes and opaque customer sessions.
-- Safe to re-run: every statement is idempotent.

ALTER TABLE "customers" ADD COLUMN IF NOT EXISTS "phone_verified_at" timestamp with time zone;

CREATE TABLE IF NOT EXISTS "otp_codes" (
  "id" serial PRIMARY KEY,
  "phone" varchar(20) NOT NULL,
  "code_hash" varchar(128) NOT NULL,
  "attempts" integer NOT NULL DEFAULT 0,
  "expires_at" timestamp with time zone NOT NULL,
  "consumed_at" timestamp with time zone,
  "requested_ip" varchar(64),
  "created_at" timestamp with time zone NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "otp_codes_phone_created_idx"
  ON "otp_codes" ("phone", "created_at" DESC);

CREATE TABLE IF NOT EXISTS "customer_sessions" (
  "id" serial PRIMARY KEY,
  "customer_id" integer NOT NULL REFERENCES "customers" ("id") ON DELETE CASCADE,
  "token_hash" varchar(64) NOT NULL UNIQUE,
  "expires_at" timestamp with time zone NOT NULL,
  "revoked_at" timestamp with time zone,
  "last_used_at" timestamp with time zone NOT NULL DEFAULT now(),
  "created_at" timestamp with time zone NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "customer_sessions_customer_idx"
  ON "customer_sessions" ("customer_id");

-- Phone logins already made by real customers are treated as verified.
UPDATE "customers"
SET "phone_verified_at" = now()
WHERE "phone_verified_at" IS NULL
  AND "phone" IS NOT NULL
  AND "firebase_uid" IS NULL
  AND "created_at" < now();
