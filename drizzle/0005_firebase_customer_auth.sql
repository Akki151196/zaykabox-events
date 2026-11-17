-- Firebase customer authentication + per-customer ownership.
-- Safe to re-run: every statement is idempotent.

ALTER TABLE "customers" ALTER COLUMN "phone" DROP NOT NULL;
ALTER TABLE "customers" ADD COLUMN IF NOT EXISTS "firebase_uid" varchar(128);
ALTER TABLE "customers" ADD COLUMN IF NOT EXISTS "photo_url" text;
ALTER TABLE "customers" ADD COLUMN IF NOT EXISTS "email_verified_at" timestamp with time zone;
ALTER TABLE "customers" ADD COLUMN IF NOT EXISTS "status" varchar(20) NOT NULL DEFAULT 'active';
ALTER TABLE "customers" ADD COLUMN IF NOT EXISTS "updated_at" timestamp with time zone NOT NULL DEFAULT now();

-- Normalise legacy emails so the unique index can be created.
UPDATE "customers" SET "email" = NULL WHERE "email" IS NOT NULL AND btrim("email") = '';
UPDATE "customers" SET "email" = lower(btrim("email")) WHERE "email" IS NOT NULL;

DO $$
BEGIN
  CREATE UNIQUE INDEX IF NOT EXISTS "customers_firebase_uid_unique"
    ON "customers" ("firebase_uid") WHERE "firebase_uid" IS NOT NULL;
EXCEPTION WHEN others THEN
  RAISE NOTICE 'customers_firebase_uid_unique skipped: %', SQLERRM;
END $$;

DO $$
BEGIN
  CREATE UNIQUE INDEX IF NOT EXISTS "customers_email_unique"
    ON "customers" ("email") WHERE "email" IS NOT NULL;
EXCEPTION WHEN others THEN
  RAISE NOTICE 'customers_email_unique skipped: %', SQLERRM;
END $$;

-- Per-customer ownership columns.
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "customer_id" integer REFERENCES "customers"("id");
ALTER TABLE "tastings" ADD COLUMN IF NOT EXISTS "customer_id" integer REFERENCES "customers"("id");
ALTER TABLE "tasting_credits" ADD COLUMN IF NOT EXISTS "customer_id" integer REFERENCES "customers"("id");
ALTER TABLE "quotations" ADD COLUMN IF NOT EXISTS "customer_id" integer REFERENCES "customers"("id");
ALTER TABLE "refunds" ADD COLUMN IF NOT EXISTS "customer_id" integer REFERENCES "customers"("id");
ALTER TABLE "reviews" ADD COLUMN IF NOT EXISTS "customer_id" integer REFERENCES "customers"("id");
ALTER TABLE "dish_reviews" ADD COLUMN IF NOT EXISTS "customer_id" integer REFERENCES "customers"("id");
ALTER TABLE "addresses" ADD COLUMN IF NOT EXISTS "customer_id" integer REFERENCES "customers"("id");
ALTER TABLE "notifications" ADD COLUMN IF NOT EXISTS "customer_id" integer REFERENCES "customers"("id");
ALTER TABLE "support_tickets" ADD COLUMN IF NOT EXISTS "customer_id" integer REFERENCES "customers"("id");

CREATE INDEX IF NOT EXISTS "orders_customer_id_idx" ON "orders" ("customer_id");
CREATE INDEX IF NOT EXISTS "tastings_customer_id_idx" ON "tastings" ("customer_id");
CREATE INDEX IF NOT EXISTS "tasting_credits_customer_id_idx" ON "tasting_credits" ("customer_id");
CREATE INDEX IF NOT EXISTS "quotations_customer_id_idx" ON "quotations" ("customer_id");
CREATE INDEX IF NOT EXISTS "refunds_customer_id_idx" ON "refunds" ("customer_id");
CREATE INDEX IF NOT EXISTS "reviews_customer_id_idx" ON "reviews" ("customer_id");
CREATE INDEX IF NOT EXISTS "dish_reviews_customer_id_idx" ON "dish_reviews" ("customer_id");
CREATE INDEX IF NOT EXISTS "addresses_customer_id_idx" ON "addresses" ("customer_id");
CREATE INDEX IF NOT EXISTS "notifications_customer_id_idx" ON "notifications" ("customer_id");
CREATE INDEX IF NOT EXISTS "support_tickets_customer_id_idx" ON "support_tickets" ("customer_id");

-- Link historical rows to the customer record that already owns that phone number.
-- Only rows with no owner are touched, and only exact (whitespace-normalised) matches.
UPDATE "orders" o SET "customer_id" = c."id" FROM "customers" c
WHERE o."customer_id" IS NULL
  AND regexp_replace(coalesce(o."customer_phone", ''), '\s', '', 'g') <> ''
  AND regexp_replace(coalesce(o."customer_phone", ''), '\s', '', 'g') = regexp_replace(coalesce(c."phone", ''), '\s', '', 'g');

UPDATE "tastings" t SET "customer_id" = c."id" FROM "customers" c
WHERE t."customer_id" IS NULL
  AND regexp_replace(coalesce(t."customer_phone", ''), '\s', '', 'g') <> ''
  AND regexp_replace(coalesce(t."customer_phone", ''), '\s', '', 'g') = regexp_replace(coalesce(c."phone", ''), '\s', '', 'g');

UPDATE "tasting_credits" t SET "customer_id" = c."id" FROM "customers" c
WHERE t."customer_id" IS NULL
  AND regexp_replace(coalesce(t."customer_phone", ''), '\s', '', 'g') <> ''
  AND regexp_replace(coalesce(t."customer_phone", ''), '\s', '', 'g') = regexp_replace(coalesce(c."phone", ''), '\s', '', 'g');

UPDATE "quotations" q SET "customer_id" = c."id" FROM "customers" c
WHERE q."customer_id" IS NULL
  AND regexp_replace(coalesce(q."customer_phone", ''), '\s', '', 'g') <> ''
  AND regexp_replace(coalesce(q."customer_phone", ''), '\s', '', 'g') = regexp_replace(coalesce(c."phone", ''), '\s', '', 'g');

UPDATE "refunds" r SET "customer_id" = c."id" FROM "customers" c
WHERE r."customer_id" IS NULL
  AND regexp_replace(coalesce(r."customer_phone", ''), '\s', '', 'g') <> ''
  AND regexp_replace(coalesce(r."customer_phone", ''), '\s', '', 'g') = regexp_replace(coalesce(c."phone", ''), '\s', '', 'g');

UPDATE "reviews" r SET "customer_id" = c."id" FROM "customers" c
WHERE r."customer_id" IS NULL
  AND regexp_replace(coalesce(r."customer_phone", ''), '\s', '', 'g') <> ''
  AND regexp_replace(coalesce(r."customer_phone", ''), '\s', '', 'g') = regexp_replace(coalesce(c."phone", ''), '\s', '', 'g');

UPDATE "dish_reviews" r SET "customer_id" = c."id" FROM "customers" c
WHERE r."customer_id" IS NULL
  AND regexp_replace(coalesce(r."customer_phone", ''), '\s', '', 'g') <> ''
  AND regexp_replace(coalesce(r."customer_phone", ''), '\s', '', 'g') = regexp_replace(coalesce(c."phone", ''), '\s', '', 'g');

UPDATE "addresses" a SET "customer_id" = c."id" FROM "customers" c
WHERE a."customer_id" IS NULL
  AND regexp_replace(coalesce(a."customer_phone", ''), '\s', '', 'g') <> ''
  AND regexp_replace(coalesce(a."customer_phone", ''), '\s', '', 'g') = regexp_replace(coalesce(c."phone", ''), '\s', '', 'g');

UPDATE "notifications" n SET "customer_id" = c."id" FROM "customers" c
WHERE n."customer_id" IS NULL
  AND regexp_replace(coalesce(n."customer_phone", ''), '\s', '', 'g') <> ''
  AND regexp_replace(coalesce(n."customer_phone", ''), '\s', '', 'g') = regexp_replace(coalesce(c."phone", ''), '\s', '', 'g');

UPDATE "support_tickets" s SET "customer_id" = c."id" FROM "customers" c
WHERE s."customer_id" IS NULL
  AND regexp_replace(coalesce(s."customer_phone", ''), '\s', '', 'g') <> ''
  AND regexp_replace(coalesce(s."customer_phone", ''), '\s', '', 'g') = regexp_replace(coalesce(c."phone", ''), '\s', '', 'g');
