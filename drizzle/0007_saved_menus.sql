-- Customer-saved menus for the menu builder.
-- Safe to re-run: every statement is idempotent.

CREATE TABLE IF NOT EXISTS "saved_menus" (
  "id" serial PRIMARY KEY,
  "customer_id" integer NOT NULL REFERENCES "customers" ("id") ON DELETE CASCADE,
  "name" varchar(200) NOT NULL,
  "guest_count" integer NOT NULL DEFAULT 10,
  "occasion" varchar(60),
  "notes" text,
  "items" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "ai_meta" jsonb,
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  "updated_at" timestamp with time zone NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "saved_menus_customer_idx"
  ON "saved_menus" ("customer_id", "updated_at" DESC);
