CREATE TABLE "dish_reviews" (
	"id" serial PRIMARY KEY NOT NULL,
	"customer_phone" varchar(20),
	"customer_name" varchar(200),
	"order_id" integer,
	"dish_name" varchar(200) NOT NULL,
	"dish_category" varchar(100),
	"rating" integer DEFAULT 5 NOT NULL,
	"comment" text,
	"status" varchar(20) DEFAULT 'pending' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
