DO $$ BEGIN
 CREATE TYPE "public"."admin_role" AS ENUM('super_admin', 'operations_manager', 'kitchen_staff', 'finance_manager');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE TABLE "admin_audit_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"actor_id" varchar(64),
	"module_name" varchar(80) NOT NULL,
	"action_type" varchar(80) NOT NULL,
	"affected_ids" text[] DEFAULT '{}' NOT NULL,
	"payload_diff" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"ip_address" "inet",
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "kitchens" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(200) NOT NULL,
	"city_id" integer,
	"address" text,
	"status" varchar(20) DEFAULT 'open' NOT NULL,
	"capacity" integer DEFAULT 0 NOT NULL,
	"operating_hours" jsonb DEFAULT '{"open":"09:00","close":"22:00"}'::jsonb NOT NULL,
	"assigned_staff" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"menu_template" varchar(200),
	"deleted_at" timestamp with time zone,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "order_status_events" (
	"id" serial PRIMARY KEY NOT NULL,
	"order_id" integer NOT NULL,
	"status" varchar(30) NOT NULL,
	"note" text,
	"updated_by" varchar(200),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN "status" varchar(20) DEFAULT 'active' NOT NULL;--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN "credit_limit" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN "payment_terms" varchar(20) DEFAULT 'net_30' NOT NULL;--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN "account_manager" varchar(200);--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN "deleted_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "dish_reviews" ADD COLUMN "order_item_id" integer;--> statement-breakpoint
ALTER TABLE "dish_reviews" ADD COLUMN "dish_id" integer;--> statement-breakpoint
ALTER TABLE "dish_reviews" ADD COLUMN "user_id" varchar(64);--> statement-breakpoint
ALTER TABLE "dish_reviews" ADD COLUMN "is_approved" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "expense_config" ADD COLUMN "status" varchar(20) DEFAULT 'pending' NOT NULL;--> statement-breakpoint
ALTER TABLE "expense_config" ADD COLUMN "reimbursement_status" varchar(20) DEFAULT 'unpaid' NOT NULL;--> statement-breakpoint
ALTER TABLE "expense_config" ADD COLUMN "cost_center" varchar(100);--> statement-breakpoint
ALTER TABLE "expense_config" ADD COLUMN "deleted_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "extra_menu_items" ADD COLUMN "deleted_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "kitchen_inventory" ADD COLUMN "deleted_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "assigned_kitchen_id" integer;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "assigned_staff_id" integer;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "eta_minutes" integer;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "delivery_contact_name" varchar(200);--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "delivery_contact_phone" varchar(20);--> statement-breakpoint
ALTER TABLE "packages" ADD COLUMN "discount_percent" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "packages" ADD COLUMN "gst_percent" integer DEFAULT 5 NOT NULL;--> statement-breakpoint
ALTER TABLE "packages" ADD COLUMN "deleted_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "testimonials" ADD COLUMN "status" varchar(20) DEFAULT 'approved' NOT NULL;--> statement-breakpoint
ALTER TABLE "testimonials" ADD COLUMN "featured" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "testimonials" ADD COLUMN "deleted_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "admin_role" "admin_role" DEFAULT 'kitchen_staff' NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "status" varchar(20) DEFAULT 'active' NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "must_change_password" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "deleted_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "kitchens" ADD CONSTRAINT "kitchens_city_id_cities_id_fk" FOREIGN KEY ("city_id") REFERENCES "public"."cities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_status_events" ADD CONSTRAINT "order_status_events_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dish_reviews" ADD CONSTRAINT "dish_reviews_dish_id_menu_items_id_fk" FOREIGN KEY ("dish_id") REFERENCES "public"."menu_items"("id") ON DELETE no action ON UPDATE no action;