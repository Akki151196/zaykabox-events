import { pgTable, serial, text, integer, boolean, timestamp, varchar, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const cities = pgTable("cities", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  active: boolean("active").notNull().default(true),
});

export const packages = pgTable("packages", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description").notNull(),
  image: text("image"),
  cityId: integer("city_id").references(() => cities.id),
  serviceType: varchar("service_type", { length: 50 }).notNull(),
  tier: varchar("tier", { length: 30 }).notNull().default("silver"),
  pricePerPerson: integer("price_per_person").notNull(),
  minGuests: integer("min_guests").notNull().default(10),
  maxGuests: integer("max_guests").notNull().default(500),
  isVeg: boolean("is_veg").notNull().default(true),
  occasion: text("occasion").array().notNull().default([]),
  menuItems: jsonb("menu_items").notNull().default([]),
  addOns: jsonb("add_ons").notNull().default([]),
  staffCount: integer("staff_count").notNull().default(0),
  includesDecoration: boolean("includes_decoration").notNull().default(false),
  priceSlab1: integer("price_slab_1"),
  priceSlab2: integer("price_slab_2"),
  serviceFee: integer("service_fee").notNull().default(0),
  deliveryFee: integer("delivery_fee").notNull().default(0),
  piecesInBox: integer("pieces_in_box"),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const complimentaryDishes = pgTable("complimentary_dishes", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description").notNull().default(""),
  imageUrl: text("image_url"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const packageComplimentaryDishes = pgTable("package_complimentary_dishes", {
  id: serial("id").primaryKey(),
  packageId: integer("package_id").references(() => packages.id).notNull(),
  complimentaryDishId: integer("complimentary_dish_id").references(() => complimentaryDishes.id).notNull(),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  packageId: integer("package_id").references(() => packages.id),
  cityId: integer("city_id").references(() => cities.id),
  customerName: varchar("customer_name", { length: 200 }).notNull(),
  customerEmail: varchar("customer_email", { length: 200 }).notNull(),
  customerPhone: varchar("customer_phone", { length: 20 }).notNull(),
  eventDate: varchar("event_date", { length: 20 }).notNull(),
  guestCount: integer("guest_count").notNull(),
  occasion: varchar("occasion", { length: 100 }),
  serviceType: varchar("service_type", { length: 50 }),
  specialRequests: text("special_requests"),
  selectedAddOns: jsonb("selected_add_ons").notNull().default([]),
  customMenuItems: jsonb("custom_menu_items").notNull().default([]),
  selectedComplimentaryDishId: integer("selected_complimentary_dish_id").references(() => complimentaryDishes.id),
  totalAmount: integer("total_amount").notNull(),
  estimatedRawCost: integer("estimated_raw_cost").default(0),
  staffCost: integer("staff_cost").default(0),
  transportCost: integer("transport_cost").default(0),
  status: varchar("status", { length: 30 }).notNull().default("pending"),
  trackingStatus: varchar("tracking_status", { length: 30 }).notNull().default("confirmed"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const payments = pgTable("payments", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").references(() => orders.id),
  amount: integer("amount").notNull(),
  method: varchar("method", { length: 50 }).notNull().default("online"),
  status: varchar("status", { length: 30 }).notNull().default("pending"),
  transactionId: varchar("transaction_id", { length: 200 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const testimonials = pgTable("testimonials", {
  id: serial("id").primaryKey(),
  clientName: varchar("client_name", { length: 200 }).notNull(),
  clientImage: text("client_image"),
  eventType: varchar("event_type", { length: 50 }).notNull(),
  rating: integer("rating").notNull().default(5),
  quote: text("quote").notNull(),
  videoUrl: text("video_url"),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const galleryItems = pgTable("gallery_items", {
  id: serial("id").primaryKey(),
  imageUrl: text("image_url").notNull(),
  caption: varchar("caption", { length: 300 }),
  eventType: varchar("event_type", { length: 50 }).notNull(),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const orderStatusHistory = pgTable("order_status_history", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").references(() => orders.id).notNull(),
  status: varchar("status", { length: 30 }).notNull(),
  note: text("note"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const extraMenuItems = pgTable("extra_menu_items", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  category: varchar("category", { length: 100 }).notNull(),
  isVeg: boolean("is_veg").notNull().default(true),
  pricePerPerson: integer("price_per_person").notNull(),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const banners = pgTable("banners", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 300 }).notNull(),
  subtitle: text("subtitle"),
  imageUrl: text("image_url").notNull(),
  buttonText: varchar("button_text", { length: 100 }),
  buttonLink: varchar("button_link", { length: 300 }),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const promoBanners = pgTable("promo_banners", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 300 }).notNull(),
  imageUrl: text("image_url").notNull(),
  linkUrl: text("link_url"),
  position: varchar("position", { length: 50 }).notNull().default("after-trust-badges"),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const dailyDish = pgTable("daily_dish", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description").notNull(),
  image: text("image"),
  isVeg: boolean("is_veg").notNull().default(true),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const siteSettings = pgTable("site_settings", {
  id: serial("id").primaryKey(),
  key: varchar("key", { length: 100 }).notNull().unique(),
  value: text("value").notNull(),
  label: varchar("label", { length: 200 }).notNull(),
});

export const otpVerifications = pgTable("otp_verifications", {
  id: serial("id").primaryKey(),
  phone: varchar("phone", { length: 20 }).notNull(),
  otpCode: varchar("otp_code", { length: 6 }).notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  isVerified: boolean("is_verified").notNull().default(false),
  attempts: integer("attempts").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const customerTokens = pgTable("customer_tokens", {
  id: serial("id").primaryKey(),
  token: varchar("token", { length: 128 }).notNull().unique(),
  phone: varchar("phone", { length: 20 }).notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const customers = pgTable("customers", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull().unique(),
  email: varchar("email", { length: 200 }),
  address: text("address"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Feature 1: Corporate Companies
export const companies = pgTable("companies", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  contactName: varchar("contact_name", { length: 200 }),
  contactPhone: varchar("contact_phone", { length: 20 }),
  contactEmail: varchar("contact_email", { length: 200 }),
  monthlyBudget: integer("monthly_budget").default(0),
  employeeCount: integer("employee_count"),
  satisfactionAvg: integer("satisfaction_avg").default(0),
  notes: text("notes"),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Feature 3: Kitchen Inventory
export const kitchenInventory = pgTable("kitchen_inventory", {
  id: serial("id").primaryKey(),
  itemName: varchar("item_name", { length: 255 }).notNull(),
  quantityAvailable: integer("quantity_available").notNull().default(0),
  pricePerPerson: integer("price_per_person").notNull().default(0),
  cuisineType: varchar("cuisine_type", { length: 50 }),
  prepTimeMinutes: integer("prep_time_minutes").default(30),
  isVeg: boolean("is_veg").notNull().default(true),
  active: boolean("active").notNull().default(true),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const kitchenOrders = pgTable("kitchen_orders", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").references(() => orders.id),
  status: varchar("status", { length: 50 }).notNull().default("pending"),
  prepStart: timestamp("prep_start"),
  deliveryTime: timestamp("delivery_time"),
  qualityScore: integer("quality_score"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Feature 4: Expense Management
export const expenseConfig = pgTable("expense_config", {
  id: serial("id").primaryKey(),
  companyId: integer("company_id").references(() => companies.id),
  department: varchar("department", { length: 100 }).notNull(),
  monthlyBudget: integer("monthly_budget").notNull().default(0),
  currentSpend: integer("current_spend").notNull().default(0),
  alertThreshold: integer("alert_threshold").notNull().default(80),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Feature 5: Loyalty Program
export const loyaltyAccounts = pgTable("loyalty_accounts", {
  id: serial("id").primaryKey(),
  customerId: integer("customer_id").references(() => customers.id).unique(),
  pointsBalance: integer("points_balance").notNull().default(0),
  tier: varchar("tier", { length: 20 }).notNull().default("Silver"),
  referralCode: varchar("referral_code", { length: 20 }).unique(),
  totalOrders: integer("total_orders").notNull().default(0),
  totalSpend: integer("total_spend").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Feature 6: Live Events
export const liveEvents = pgTable("live_events", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").references(() => orders.id).unique(),
  currentStatus: varchar("current_status", { length: 50 }).notNull().default("scheduled"),
  catererLocation: jsonb("caterer_location"),
  photos: jsonb("photos").default([]),
  guestFeedback: text("guest_feedback"),
  guestRating: integer("guest_rating"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type SiteSetting = typeof siteSettings.$inferSelect;
export type InsertSiteSetting = typeof siteSettings.$inferInsert;
export const insertSiteSettingSchema = createInsertSchema(siteSettings).omit({ id: true });

export type City = typeof cities.$inferSelect;
export type InsertCity = typeof cities.$inferInsert;
export type Package = typeof packages.$inferSelect;
export type InsertPackage = typeof packages.$inferInsert;
export type Order = typeof orders.$inferSelect;
export type InsertOrder = typeof orders.$inferInsert;
export type Payment = typeof payments.$inferSelect;
export type InsertPayment = typeof payments.$inferInsert;
export type Testimonial = typeof testimonials.$inferSelect;
export type InsertTestimonial = typeof testimonials.$inferInsert;
export type GalleryItem = typeof galleryItems.$inferSelect;
export type InsertGalleryItem = typeof galleryItems.$inferInsert;
export type OrderStatusHistory = typeof orderStatusHistory.$inferSelect;
export type InsertOrderStatusHistory = typeof orderStatusHistory.$inferInsert;

export type DailyDish = typeof dailyDish.$inferSelect;
export type InsertDailyDish = typeof dailyDish.$inferInsert;
export type ExtraMenuItem = typeof extraMenuItems.$inferSelect;
export type InsertExtraMenuItem = typeof extraMenuItems.$inferInsert;
export type Banner = typeof banners.$inferSelect;
export type InsertBanner = typeof banners.$inferInsert;
export type PromoBanner = typeof promoBanners.$inferSelect;
export type InsertPromoBanner = typeof promoBanners.$inferInsert;

export const insertTestimonialSchema = createInsertSchema(testimonials).omit({ id: true, createdAt: true });
export const insertGalleryItemSchema = createInsertSchema(galleryItems).omit({ id: true, createdAt: true });
export const insertOrderStatusHistorySchema = createInsertSchema(orderStatusHistory).omit({ id: true, createdAt: true });
export const insertDailyDishSchema = createInsertSchema(dailyDish).omit({ id: true, updatedAt: true });
export const insertExtraMenuItemSchema = createInsertSchema(extraMenuItems).omit({ id: true });
export const insertBannerSchema = createInsertSchema(banners).omit({ id: true, createdAt: true });
export const insertPromoBannerSchema = createInsertSchema(promoBanners).omit({ id: true, createdAt: true });

export type ComplimentaryDish = typeof complimentaryDishes.$inferSelect;
export type InsertComplimentaryDish = typeof complimentaryDishes.$inferInsert;
export type PackageComplimentaryDish = typeof packageComplimentaryDishes.$inferSelect;
export type InsertPackageComplimentaryDish = typeof packageComplimentaryDishes.$inferInsert;
export const insertComplimentaryDishSchema = createInsertSchema(complimentaryDishes).omit({ id: true, createdAt: true });
export const insertPackageComplimentaryDishSchema = createInsertSchema(packageComplimentaryDishes).omit({ id: true });

export type Customer = typeof customers.$inferSelect;
export type InsertCustomer = typeof customers.$inferInsert;
export const insertCustomerSchema = createInsertSchema(customers).omit({ id: true, createdAt: true });

export type Company = typeof companies.$inferSelect;
export type InsertCompany = typeof companies.$inferInsert;
export const insertCompanySchema = createInsertSchema(companies).omit({ id: true, createdAt: true });

export type KitchenInventoryItem = typeof kitchenInventory.$inferSelect;
export type InsertKitchenInventoryItem = typeof kitchenInventory.$inferInsert;
export const insertKitchenInventorySchema = createInsertSchema(kitchenInventory).omit({ id: true, updatedAt: true });

export type KitchenOrder = typeof kitchenOrders.$inferSelect;
export type InsertKitchenOrder = typeof kitchenOrders.$inferInsert;
export const insertKitchenOrderSchema = createInsertSchema(kitchenOrders).omit({ id: true, createdAt: true, updatedAt: true });

export type ExpenseConfig = typeof expenseConfig.$inferSelect;
export type InsertExpenseConfig = typeof expenseConfig.$inferInsert;
export const insertExpenseConfigSchema = createInsertSchema(expenseConfig).omit({ id: true, updatedAt: true });

export type LoyaltyAccount = typeof loyaltyAccounts.$inferSelect;
export type InsertLoyaltyAccount = typeof loyaltyAccounts.$inferInsert;
export const insertLoyaltyAccountSchema = createInsertSchema(loyaltyAccounts).omit({ id: true, createdAt: true, updatedAt: true });

export type LiveEvent = typeof liveEvents.$inferSelect;
export type InsertLiveEvent = typeof liveEvents.$inferInsert;
export const insertLiveEventSchema = createInsertSchema(liveEvents).omit({ id: true, updatedAt: true });

export * from "./models/auth";
