CREATE TABLE "addresses" (
	"id" serial PRIMARY KEY NOT NULL,
	"customer_phone" varchar(20) NOT NULL,
	"label" varchar(50) DEFAULT 'Home' NOT NULL,
	"line1" text NOT NULL,
	"line2" text,
	"city" varchar(100),
	"pincode" varchar(10),
	"is_default" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "attendance" (
	"id" serial PRIMARY KEY NOT NULL,
	"staff_id" integer,
	"date" varchar(20) NOT NULL,
	"status" varchar(20) DEFAULT 'present' NOT NULL,
	"check_in" varchar(10),
	"check_out" varchar(10),
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "banners" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" varchar(300) NOT NULL,
	"subtitle" text,
	"image_url" text NOT NULL,
	"button_text" varchar(100),
	"button_link" varchar(300),
	"active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "cities" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(100) NOT NULL,
	"slug" varchar(100) NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "cities_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "companies" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	"contact_name" varchar(200),
	"contact_phone" varchar(20),
	"contact_email" varchar(200),
	"monthly_budget" integer DEFAULT 0,
	"employee_count" integer,
	"satisfaction_avg" integer DEFAULT 0,
	"notes" text,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "complimentary_dishes" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(200) NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"image_url" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "coupons" (
	"id" serial PRIMARY KEY NOT NULL,
	"code" varchar(50) NOT NULL,
	"description" text,
	"discount_type" varchar(20) DEFAULT 'percent' NOT NULL,
	"discount_value" integer DEFAULT 0 NOT NULL,
	"min_order_value" integer DEFAULT 0 NOT NULL,
	"max_discount" integer DEFAULT 0 NOT NULL,
	"usage_limit" integer DEFAULT 0 NOT NULL,
	"used_count" integer DEFAULT 0 NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"expires_at" varchar(20),
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "customer_tokens" (
	"id" serial PRIMARY KEY NOT NULL,
	"token" varchar(128) NOT NULL,
	"phone" varchar(20) NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "customer_tokens_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "customers" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(200) NOT NULL,
	"phone" varchar(20) NOT NULL,
	"email" varchar(200),
	"address" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "customers_phone_unique" UNIQUE("phone")
);
--> statement-breakpoint
CREATE TABLE "daily_dish" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(200) NOT NULL,
	"description" text NOT NULL,
	"image" text,
	"is_veg" boolean DEFAULT true NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "deliveries" (
	"id" serial PRIMARY KEY NOT NULL,
	"order_id" integer,
	"staff_id" integer,
	"status" varchar(30) DEFAULT 'assigned' NOT NULL,
	"scheduled_at" varchar(30),
	"delivered_at" varchar(30),
	"otp" varchar(10),
	"proof_url" text,
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "event_expenses" (
	"id" serial PRIMARY KEY NOT NULL,
	"order_id" integer,
	"category" varchar(50) DEFAULT 'other' NOT NULL,
	"description" text,
	"amount" integer DEFAULT 0 NOT NULL,
	"vendor" varchar(200),
	"receipt_url" text,
	"status" varchar(20) DEFAULT 'pending' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "expense_config" (
	"id" serial PRIMARY KEY NOT NULL,
	"company_id" integer,
	"department" varchar(100) NOT NULL,
	"monthly_budget" integer DEFAULT 0 NOT NULL,
	"current_spend" integer DEFAULT 0 NOT NULL,
	"alert_threshold" integer DEFAULT 80 NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "extra_menu_items" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(200) NOT NULL,
	"category" varchar(100) NOT NULL,
	"is_veg" boolean DEFAULT true NOT NULL,
	"price_per_person" integer NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "gallery_items" (
	"id" serial PRIMARY KEY NOT NULL,
	"image_url" text NOT NULL,
	"caption" varchar(300),
	"event_type" varchar(50) NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ingredients" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(200) NOT NULL,
	"unit" varchar(20) DEFAULT 'kg' NOT NULL,
	"stock_quantity" integer DEFAULT 0 NOT NULL,
	"reorder_level" integer DEFAULT 0 NOT NULL,
	"cost_per_unit" integer DEFAULT 0 NOT NULL,
	"supplier_id" integer,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "kitchen_inventory" (
	"id" serial PRIMARY KEY NOT NULL,
	"item_name" varchar(255) NOT NULL,
	"quantity_available" integer DEFAULT 0 NOT NULL,
	"price_per_person" integer DEFAULT 0 NOT NULL,
	"cuisine_type" varchar(50),
	"prep_time_minutes" integer DEFAULT 30,
	"is_veg" boolean DEFAULT true NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "kitchen_orders" (
	"id" serial PRIMARY KEY NOT NULL,
	"order_id" integer,
	"status" varchar(50) DEFAULT 'pending' NOT NULL,
	"prep_start" timestamp,
	"delivery_time" timestamp,
	"quality_score" integer,
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "live_events" (
	"id" serial PRIMARY KEY NOT NULL,
	"order_id" integer,
	"current_status" varchar(50) DEFAULT 'scheduled' NOT NULL,
	"caterer_location" jsonb,
	"photos" jsonb DEFAULT '[]'::jsonb,
	"guest_feedback" text,
	"guest_rating" integer,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "live_events_order_id_unique" UNIQUE("order_id")
);
--> statement-breakpoint
CREATE TABLE "loyalty_accounts" (
	"id" serial PRIMARY KEY NOT NULL,
	"customer_id" integer,
	"points_balance" integer DEFAULT 0 NOT NULL,
	"tier" varchar(20) DEFAULT 'Silver' NOT NULL,
	"referral_code" varchar(20),
	"total_orders" integer DEFAULT 0 NOT NULL,
	"total_spend" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "loyalty_accounts_customer_id_unique" UNIQUE("customer_id"),
	CONSTRAINT "loyalty_accounts_referral_code_unique" UNIQUE("referral_code")
);
--> statement-breakpoint
CREATE TABLE "menu_categories" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(120) NOT NULL,
	"slug" varchar(120) NOT NULL,
	"description" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "menu_items" (
	"id" serial PRIMARY KEY NOT NULL,
	"category_id" integer,
	"name" varchar(200) NOT NULL,
	"description" text,
	"ingredients" text,
	"allergens" text,
	"diet_type" varchar(20) DEFAULT 'veg' NOT NULL,
	"price" integer DEFAULT 0 NOT NULL,
	"pricing_unit" varchar(20) DEFAULT 'per-person' NOT NULL,
	"min_quantity" integer DEFAULT 1 NOT NULL,
	"recommended_per_guest" integer DEFAULT 1 NOT NULL,
	"image_url" text,
	"available" boolean DEFAULT true NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "notifications" (
	"id" serial PRIMARY KEY NOT NULL,
	"audience" varchar(20) DEFAULT 'customer' NOT NULL,
	"customer_phone" varchar(20),
	"title" varchar(200) NOT NULL,
	"message" text NOT NULL,
	"channel" varchar(20) DEFAULT 'in-app' NOT NULL,
	"is_read" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "order_status_history" (
	"id" serial PRIMARY KEY NOT NULL,
	"order_id" integer NOT NULL,
	"status" varchar(30) NOT NULL,
	"note" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "orders" (
	"id" serial PRIMARY KEY NOT NULL,
	"package_id" integer,
	"city_id" integer,
	"customer_name" varchar(200) NOT NULL,
	"customer_email" varchar(200) NOT NULL,
	"customer_phone" varchar(20) NOT NULL,
	"event_date" varchar(20) NOT NULL,
	"guest_count" integer NOT NULL,
	"occasion" varchar(100),
	"service_type" varchar(50),
	"special_requests" text,
	"selected_add_ons" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"custom_menu_items" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"selected_complimentary_dish_id" integer,
	"total_amount" integer NOT NULL,
	"estimated_raw_cost" integer DEFAULT 0,
	"staff_cost" integer DEFAULT 0,
	"transport_cost" integer DEFAULT 0,
	"status" varchar(30) DEFAULT 'pending' NOT NULL,
	"tracking_status" varchar(30) DEFAULT 'confirmed' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "otp_verifications" (
	"id" serial PRIMARY KEY NOT NULL,
	"phone" varchar(20) NOT NULL,
	"otp_code" varchar(6) NOT NULL,
	"expires_at" timestamp NOT NULL,
	"is_verified" boolean DEFAULT false NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "package_complimentary_dishes" (
	"id" serial PRIMARY KEY NOT NULL,
	"package_id" integer NOT NULL,
	"complimentary_dish_id" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "packages" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(200) NOT NULL,
	"description" text NOT NULL,
	"image" text,
	"city_id" integer,
	"service_type" varchar(50) NOT NULL,
	"tier" varchar(30) DEFAULT 'silver' NOT NULL,
	"price_per_person" integer NOT NULL,
	"min_guests" integer DEFAULT 10 NOT NULL,
	"max_guests" integer DEFAULT 500 NOT NULL,
	"is_veg" boolean DEFAULT true NOT NULL,
	"occasion" text[] DEFAULT '{}' NOT NULL,
	"menu_items" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"add_ons" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"staff_count" integer DEFAULT 0 NOT NULL,
	"includes_decoration" boolean DEFAULT false NOT NULL,
	"price_slab_1" integer,
	"price_slab_2" integer,
	"service_fee" integer DEFAULT 0 NOT NULL,
	"delivery_fee" integer DEFAULT 0 NOT NULL,
	"pieces_in_box" integer,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "payments" (
	"id" serial PRIMARY KEY NOT NULL,
	"order_id" integer,
	"amount" integer NOT NULL,
	"method" varchar(50) DEFAULT 'online' NOT NULL,
	"status" varchar(30) DEFAULT 'pending' NOT NULL,
	"transaction_id" varchar(200),
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "promo_banners" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" varchar(300) NOT NULL,
	"image_url" text NOT NULL,
	"link_url" text,
	"position" varchar(50) DEFAULT 'after-trust-badges' NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "purchase_orders" (
	"id" serial PRIMARY KEY NOT NULL,
	"supplier_id" integer,
	"ingredient_id" integer,
	"quantity" integer DEFAULT 0 NOT NULL,
	"unit_cost" integer DEFAULT 0 NOT NULL,
	"total" integer DEFAULT 0 NOT NULL,
	"status" varchar(20) DEFAULT 'draft' NOT NULL,
	"expected_date" varchar(20),
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "quotations" (
	"id" serial PRIMARY KEY NOT NULL,
	"customer_phone" varchar(20) NOT NULL,
	"customer_name" varchar(200) NOT NULL,
	"customer_email" varchar(200),
	"event_date" varchar(20),
	"guest_count" integer DEFAULT 10 NOT NULL,
	"occasion" varchar(100),
	"items" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"subtotal" integer DEFAULT 0 NOT NULL,
	"service_charge" integer DEFAULT 0 NOT NULL,
	"delivery_fee" integer DEFAULT 0 NOT NULL,
	"tax" integer DEFAULT 0 NOT NULL,
	"discount" integer DEFAULT 0 NOT NULL,
	"total" integer DEFAULT 0 NOT NULL,
	"advance_amount" integer DEFAULT 0 NOT NULL,
	"status" varchar(30) DEFAULT 'requested' NOT NULL,
	"valid_until" varchar(20),
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "refunds" (
	"id" serial PRIMARY KEY NOT NULL,
	"order_id" integer,
	"payment_id" integer,
	"customer_phone" varchar(20),
	"amount" integer DEFAULT 0 NOT NULL,
	"refund_type" varchar(20) DEFAULT 'cash' NOT NULL,
	"status" varchar(30) DEFAULT 'requested' NOT NULL,
	"provider_ref" varchar(200),
	"reason" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "reviews" (
	"id" serial PRIMARY KEY NOT NULL,
	"customer_phone" varchar(20),
	"customer_name" varchar(200),
	"order_id" integer,
	"rating" integer DEFAULT 5 NOT NULL,
	"food_rating" integer DEFAULT 5 NOT NULL,
	"service_rating" integer DEFAULT 5 NOT NULL,
	"comment" text,
	"status" varchar(20) DEFAULT 'pending' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "site_settings" (
	"id" serial PRIMARY KEY NOT NULL,
	"key" varchar(100) NOT NULL,
	"value" text NOT NULL,
	"label" varchar(200) NOT NULL,
	CONSTRAINT "site_settings_key_unique" UNIQUE("key")
);
--> statement-breakpoint
CREATE TABLE "staff" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(200) NOT NULL,
	"phone" varchar(20),
	"role" varchar(50) DEFAULT 'server' NOT NULL,
	"daily_rate" integer DEFAULT 0 NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "suppliers" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(200) NOT NULL,
	"contact_name" varchar(200),
	"phone" varchar(20),
	"email" varchar(200),
	"category" varchar(100),
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "support_tickets" (
	"id" serial PRIMARY KEY NOT NULL,
	"customer_phone" varchar(20),
	"order_id" integer,
	"subject" varchar(200) NOT NULL,
	"message" text NOT NULL,
	"priority" varchar(20) DEFAULT 'normal' NOT NULL,
	"status" varchar(20) DEFAULT 'open' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tasting_credits" (
	"id" serial PRIMARY KEY NOT NULL,
	"customer_phone" varchar(20) NOT NULL,
	"tasting_id" integer,
	"amount" integer DEFAULT 0 NOT NULL,
	"status" varchar(30) DEFAULT 'pending' NOT NULL,
	"expires_at" varchar(20),
	"used_order_id" integer,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tastings" (
	"id" serial PRIMARY KEY NOT NULL,
	"customer_phone" varchar(20) NOT NULL,
	"customer_name" varchar(200) NOT NULL,
	"customer_email" varchar(200),
	"event_type" varchar(100) NOT NULL,
	"tentative_event_date" varchar(20),
	"guest_count" integer DEFAULT 10 NOT NULL,
	"tasting_date" varchar(20) NOT NULL,
	"delivery_mode" varchar(20) DEFAULT 'pickup' NOT NULL,
	"address" text,
	"selected_dishes" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"tasting_fee" integer DEFAULT 499 NOT NULL,
	"payment_status" varchar(20) DEFAULT 'pending' NOT NULL,
	"status" varchar(30) DEFAULT 'requested' NOT NULL,
	"feedback" text,
	"rating" integer,
	"credit_eligible" boolean DEFAULT false NOT NULL,
	"credit_amount" integer DEFAULT 0 NOT NULL,
	"credit_expiry" varchar(20),
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "testimonials" (
	"id" serial PRIMARY KEY NOT NULL,
	"client_name" varchar(200) NOT NULL,
	"client_image" text,
	"event_type" varchar(50) NOT NULL,
	"rating" integer DEFAULT 5 NOT NULL,
	"quote" text NOT NULL,
	"video_url" text,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "auth_tokens" (
	"token" varchar(128) PRIMARY KEY NOT NULL,
	"user_id" varchar NOT NULL,
	"expires_at" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"sid" varchar PRIMARY KEY NOT NULL,
	"sess" jsonb NOT NULL,
	"expire" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"username" varchar(50),
	"password" varchar(255),
	"email" varchar,
	"first_name" varchar,
	"last_name" varchar,
	"profile_image_url" varchar,
	"role" varchar(20) DEFAULT 'user' NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "users_username_unique" UNIQUE("username"),
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "attendance" ADD CONSTRAINT "attendance_staff_id_staff_id_fk" FOREIGN KEY ("staff_id") REFERENCES "public"."staff"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "deliveries" ADD CONSTRAINT "deliveries_staff_id_staff_id_fk" FOREIGN KEY ("staff_id") REFERENCES "public"."staff"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "expense_config" ADD CONSTRAINT "expense_config_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ingredients" ADD CONSTRAINT "ingredients_supplier_id_suppliers_id_fk" FOREIGN KEY ("supplier_id") REFERENCES "public"."suppliers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kitchen_orders" ADD CONSTRAINT "kitchen_orders_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "live_events" ADD CONSTRAINT "live_events_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "loyalty_accounts" ADD CONSTRAINT "loyalty_accounts_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "menu_items" ADD CONSTRAINT "menu_items_category_id_menu_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."menu_categories"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_status_history" ADD CONSTRAINT "order_status_history_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_package_id_packages_id_fk" FOREIGN KEY ("package_id") REFERENCES "public"."packages"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_city_id_cities_id_fk" FOREIGN KEY ("city_id") REFERENCES "public"."cities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_selected_complimentary_dish_id_complimentary_dishes_id_fk" FOREIGN KEY ("selected_complimentary_dish_id") REFERENCES "public"."complimentary_dishes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "package_complimentary_dishes" ADD CONSTRAINT "package_complimentary_dishes_package_id_packages_id_fk" FOREIGN KEY ("package_id") REFERENCES "public"."packages"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "package_complimentary_dishes" ADD CONSTRAINT "package_complimentary_dishes_complimentary_dish_id_complimentary_dishes_id_fk" FOREIGN KEY ("complimentary_dish_id") REFERENCES "public"."complimentary_dishes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "packages" ADD CONSTRAINT "packages_city_id_cities_id_fk" FOREIGN KEY ("city_id") REFERENCES "public"."cities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchase_orders" ADD CONSTRAINT "purchase_orders_supplier_id_suppliers_id_fk" FOREIGN KEY ("supplier_id") REFERENCES "public"."suppliers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchase_orders" ADD CONSTRAINT "purchase_orders_ingredient_id_ingredients_id_fk" FOREIGN KEY ("ingredient_id") REFERENCES "public"."ingredients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tasting_credits" ADD CONSTRAINT "tasting_credits_tasting_id_tastings_id_fk" FOREIGN KEY ("tasting_id") REFERENCES "public"."tastings"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "IDX_session_expire" ON "sessions" USING btree ("expire");