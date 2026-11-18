import { pgTable, serial, text, integer, boolean, timestamp, varchar, jsonb, uuid, inet } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { adminRoleEnum } from "./enums";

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
  discountPercent: integer("discount_percent").notNull().default(0),
  gstPercent: integer("gst_percent").notNull().default(5),
  active: boolean("active").notNull().default(true),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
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
  customerId: integer("customer_id").references(() => customers.id),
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
  assignedKitchenId: integer("assigned_kitchen_id"),
  assignedStaffId: integer("assigned_staff_id"),
  etaMinutes: integer("eta_minutes"),
  deliveryContactName: varchar("delivery_contact_name", { length: 200 }),
  deliveryContactPhone: varchar("delivery_contact_phone", { length: 20 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const orderStatusEvents = pgTable("order_status_events", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").references(() => orders.id).notNull(),
  status: varchar("status", { length: 30 }).notNull(),
  note: text("note"),
  updatedBy: varchar("updated_by", { length: 200 }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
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
  status: varchar("status", { length: 20 }).notNull().default("approved"),
  featured: boolean("featured").notNull().default(false),
  active: boolean("active").notNull().default(true),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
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
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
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
  firebaseUid: varchar("firebase_uid", { length: 128 }).unique(),
  name: varchar("name", { length: 200 }).notNull(),
  phone: varchar("phone", { length: 20 }).unique(),
  email: varchar("email", { length: 200 }).unique(),
  photoUrl: text("photo_url"),
  address: text("address"),
  emailVerifiedAt: timestamp("email_verified_at", { withTimezone: true }),
  phoneVerifiedAt: timestamp("phone_verified_at", { withTimezone: true }),
  status: varchar("status", { length: 20 }).notNull().default("active"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// One-time codes for mobile login. Only a salted hash is stored, never the code.
export const otpCodes = pgTable("otp_codes", {
  id: serial("id").primaryKey(),
  phone: varchar("phone", { length: 20 }).notNull(),
  codeHash: varchar("code_hash", { length: 128 }).notNull(),
  attempts: integer("attempts").notNull().default(0),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  consumedAt: timestamp("consumed_at", { withTimezone: true }),
  requestedIp: varchar("requested_ip", { length: 64 }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// Opaque bearer sessions issued after a successful mobile OTP login.
export const customerSessions = pgTable("customer_sessions", {
  id: serial("id").primaryKey(),
  customerId: integer("customer_id").notNull().references(() => customers.id, { onDelete: "cascade" }),
  tokenHash: varchar("token_hash", { length: 64 }).notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  revokedAt: timestamp("revoked_at", { withTimezone: true }),
  lastUsedAt: timestamp("last_used_at", { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// Customer-built menus. Items are stored as a JSON snapshot so a saved menu
// keeps working even if a dish is later edited or removed from the catalogue.
export const savedMenus = pgTable("saved_menus", {
  id: serial("id").primaryKey(),
  customerId: integer("customer_id").notNull().references(() => customers.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 200 }).notNull(),
  guestCount: integer("guest_count").notNull().default(10),
  occasion: varchar("occasion", { length: 60 }),
  notes: text("notes"),
  items: jsonb("items").notNull().default([]),
  aiMeta: jsonb("ai_meta"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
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
  status: varchar("status", { length: 20 }).notNull().default("active"),
  creditLimit: integer("credit_limit").notNull().default(0),
  paymentTerms: varchar("payment_terms", { length: 20 }).notNull().default("net_30"),
  accountManager: varchar("account_manager", { length: 200 }),
  active: boolean("active").notNull().default(true),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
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
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const kitchens = pgTable("kitchens", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  cityId: integer("city_id").references(() => cities.id),
  address: text("address"),
  status: varchar("status", { length: 20 }).notNull().default("open"),
  capacity: integer("capacity").notNull().default(0),
  operatingHours: jsonb("operating_hours").notNull().default({ open: "09:00", close: "22:00" }),
  assignedStaff: jsonb("assigned_staff").notNull().default([]),
  menuTemplate: varchar("menu_template", { length: 200 }),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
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
  status: varchar("status", { length: 20 }).notNull().default("pending"),
  reimbursementStatus: varchar("reimbursement_status", { length: 20 }).notNull().default("unpaid"),
  costCenter: varchar("cost_center", { length: 100 }),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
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

// ── Menu catalogue ────────────────────────────────────────────────────────
export const menuCategories = pgTable("menu_categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  slug: varchar("slug", { length: 120 }).notNull(),
  description: text("description"),
  sortOrder: integer("sort_order").notNull().default(0),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const menuItems = pgTable("menu_items", {
  id: serial("id").primaryKey(),
  categoryId: integer("category_id").references(() => menuCategories.id),
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description"),
  ingredients: text("ingredients"),
  allergens: text("allergens"),
  dietType: varchar("diet_type", { length: 20 }).notNull().default("veg"),
  price: integer("price").notNull().default(0),
  pricingUnit: varchar("pricing_unit", { length: 20 }).notNull().default("per-person"),
  minQuantity: integer("min_quantity").notNull().default(1),
  recommendedPerGuest: integer("recommended_per_guest").notNull().default(1),
  imageUrl: text("image_url"),
  available: boolean("available").notNull().default(true),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ── Taste-first booking ───────────────────────────────────────────────────
export const tastings = pgTable("tastings", {
  id: serial("id").primaryKey(),
  customerId: integer("customer_id").references(() => customers.id),
  customerPhone: varchar("customer_phone", { length: 20 }).notNull(),
  customerName: varchar("customer_name", { length: 200 }).notNull(),
  customerEmail: varchar("customer_email", { length: 200 }),
  eventType: varchar("event_type", { length: 100 }).notNull(),
  tentativeEventDate: varchar("tentative_event_date", { length: 20 }),
  guestCount: integer("guest_count").notNull().default(10),
  tastingDate: varchar("tasting_date", { length: 20 }).notNull(),
  deliveryMode: varchar("delivery_mode", { length: 20 }).notNull().default("pickup"),
  address: text("address"),
  selectedDishes: jsonb("selected_dishes").notNull().default([]),
  tastingFee: integer("tasting_fee").notNull().default(499),
  paymentStatus: varchar("payment_status", { length: 20 }).notNull().default("pending"),
  status: varchar("status", { length: 30 }).notNull().default("requested"),
  feedback: text("feedback"),
  rating: integer("rating"),
  creditEligible: boolean("credit_eligible").notNull().default(false),
  creditAmount: integer("credit_amount").notNull().default(0),
  creditExpiry: varchar("credit_expiry", { length: 20 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const tastingCredits = pgTable("tasting_credits", {
  id: serial("id").primaryKey(),
  customerId: integer("customer_id").references(() => customers.id),
  customerPhone: varchar("customer_phone", { length: 20 }).notNull(),
  tastingId: integer("tasting_id").references(() => tastings.id),
  amount: integer("amount").notNull().default(0),
  status: varchar("status", { length: 30 }).notNull().default("pending"),
  expiresAt: varchar("expires_at", { length: 20 }),
  usedOrderId: integer("used_order_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ── Quotations ────────────────────────────────────────────────────────────
export const quotations = pgTable("quotations", {
  id: serial("id").primaryKey(),
  customerId: integer("customer_id").references(() => customers.id),
  customerPhone: varchar("customer_phone", { length: 20 }).notNull(),
  customerName: varchar("customer_name", { length: 200 }).notNull(),
  customerEmail: varchar("customer_email", { length: 200 }),
  eventDate: varchar("event_date", { length: 20 }),
  guestCount: integer("guest_count").notNull().default(10),
  occasion: varchar("occasion", { length: 100 }),
  items: jsonb("items").notNull().default([]),
  subtotal: integer("subtotal").notNull().default(0),
  serviceCharge: integer("service_charge").notNull().default(0),
  deliveryFee: integer("delivery_fee").notNull().default(0),
  tax: integer("tax").notNull().default(0),
  discount: integer("discount").notNull().default(0),
  total: integer("total").notNull().default(0),
  advanceAmount: integer("advance_amount").notNull().default(0),
  status: varchar("status", { length: 30 }).notNull().default("requested"),
  validUntil: varchar("valid_until", { length: 20 }),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const refunds = pgTable("refunds", {
  id: serial("id").primaryKey(),
  customerId: integer("customer_id").references(() => customers.id),
  orderId: integer("order_id"),
  paymentId: integer("payment_id"),
  customerPhone: varchar("customer_phone", { length: 20 }),
  amount: integer("amount").notNull().default(0),
  refundType: varchar("refund_type", { length: 20 }).notNull().default("cash"),
  status: varchar("status", { length: 30 }).notNull().default("requested"),
  providerRef: varchar("provider_ref", { length: 200 }),
  reason: text("reason"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ── Growth and communications ─────────────────────────────────────────────
export const coupons = pgTable("coupons", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 50 }).notNull(),
  description: text("description"),
  discountType: varchar("discount_type", { length: 20 }).notNull().default("percent"),
  discountValue: integer("discount_value").notNull().default(0),
  minOrderValue: integer("min_order_value").notNull().default(0),
  maxDiscount: integer("max_discount").notNull().default(0),
  usageLimit: integer("usage_limit").notNull().default(0),
  usedCount: integer("used_count").notNull().default(0),
  active: boolean("active").notNull().default(true),
  expiresAt: varchar("expires_at", { length: 20 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  customerId: integer("customer_id").references(() => customers.id),
  customerPhone: varchar("customer_phone", { length: 20 }),
  customerName: varchar("customer_name", { length: 200 }),
  orderId: integer("order_id"),
  rating: integer("rating").notNull().default(5),
  foodRating: integer("food_rating").notNull().default(5),
  serviceRating: integer("service_rating").notNull().default(5),
  comment: text("comment"),
  status: varchar("status", { length: 20 }).notNull().default("pending"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const dishReviews = pgTable("dish_reviews", {
  id: serial("id").primaryKey(),
  customerId: integer("customer_id").references(() => customers.id),
  customerPhone: varchar("customer_phone", { length: 20 }),
  customerName: varchar("customer_name", { length: 200 }),
  orderId: integer("order_id"),
  orderItemId: integer("order_item_id"),
  dishId: integer("dish_id").references(() => menuItems.id),
  userId: varchar("user_id", { length: 64 }),
  dishName: varchar("dish_name", { length: 200 }).notNull(),
  dishCategory: varchar("dish_category", { length: 100 }),
  rating: integer("rating").notNull().default(5),
  comment: text("comment"),
  isApproved: boolean("is_approved").notNull().default(false),
  status: varchar("status", { length: 20 }).notNull().default("pending"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const addresses = pgTable("addresses", {
  id: serial("id").primaryKey(),
  customerId: integer("customer_id").references(() => customers.id),
  customerPhone: varchar("customer_phone", { length: 20 }).notNull(),
  label: varchar("label", { length: 50 }).notNull().default("Home"),
  line1: text("line1").notNull(),
  line2: text("line2"),
  city: varchar("city", { length: 100 }),
  pincode: varchar("pincode", { length: 10 }),
  isDefault: boolean("is_default").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  customerId: integer("customer_id").references(() => customers.id),
  audience: varchar("audience", { length: 20 }).notNull().default("customer"),
  customerPhone: varchar("customer_phone", { length: 20 }),
  title: varchar("title", { length: 200 }).notNull(),
  message: text("message").notNull(),
  channel: varchar("channel", { length: 20 }).notNull().default("in-app"),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const supportTickets = pgTable("support_tickets", {
  id: serial("id").primaryKey(),
  customerId: integer("customer_id").references(() => customers.id),
  customerPhone: varchar("customer_phone", { length: 20 }),
  orderId: integer("order_id"),
  subject: varchar("subject", { length: 200 }).notNull(),
  message: text("message").notNull(),
  priority: varchar("priority", { length: 20 }).notNull().default("normal"),
  status: varchar("status", { length: 20 }).notNull().default("open"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ── Operations and profitability ──────────────────────────────────────────
export const eventExpenses = pgTable("event_expenses", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id"),
  category: varchar("category", { length: 50 }).notNull().default("other"),
  description: text("description"),
  amount: integer("amount").notNull().default(0),
  vendor: varchar("vendor", { length: 200 }),
  receiptUrl: text("receipt_url"),
  status: varchar("status", { length: 20 }).notNull().default("pending"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const suppliers = pgTable("suppliers", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  contactName: varchar("contact_name", { length: 200 }),
  phone: varchar("phone", { length: 20 }),
  email: varchar("email", { length: 200 }),
  category: varchar("category", { length: 100 }),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const ingredients = pgTable("ingredients", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  unit: varchar("unit", { length: 20 }).notNull().default("kg"),
  stockQuantity: integer("stock_quantity").notNull().default(0),
  reorderLevel: integer("reorder_level").notNull().default(0),
  costPerUnit: integer("cost_per_unit").notNull().default(0),
  supplierId: integer("supplier_id").references(() => suppliers.id),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const purchaseOrders = pgTable("purchase_orders", {
  id: serial("id").primaryKey(),
  supplierId: integer("supplier_id").references(() => suppliers.id),
  ingredientId: integer("ingredient_id").references(() => ingredients.id),
  quantity: integer("quantity").notNull().default(0),
  unitCost: integer("unit_cost").notNull().default(0),
  total: integer("total").notNull().default(0),
  status: varchar("status", { length: 20 }).notNull().default("draft"),
  expectedDate: varchar("expected_date", { length: 20 }),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const staff = pgTable("staff", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  phone: varchar("phone", { length: 20 }),
  role: varchar("role", { length: 50 }).notNull().default("server"),
  dailyRate: integer("daily_rate").notNull().default(0),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const attendance = pgTable("attendance", {
  id: serial("id").primaryKey(),
  staffId: integer("staff_id").references(() => staff.id),
  date: varchar("date", { length: 20 }).notNull(),
  status: varchar("status", { length: 20 }).notNull().default("present"),
  checkIn: varchar("check_in", { length: 10 }),
  checkOut: varchar("check_out", { length: 10 }),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const deliveries = pgTable("deliveries", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id"),
  staffId: integer("staff_id").references(() => staff.id),
  status: varchar("status", { length: 30 }).notNull().default("assigned"),
  scheduledAt: varchar("scheduled_at", { length: 30 }),
  deliveredAt: varchar("delivered_at", { length: 30 }),
  otp: varchar("otp", { length: 10 }),
  proofUrl: text("proof_url"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const adminAuditLogs = pgTable("admin_audit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  actorId: varchar("actor_id", { length: 64 }),
  moduleName: varchar("module_name", { length: 80 }).notNull(),
  actionType: varchar("action_type", { length: 80 }).notNull(),
  affectedIds: text("affected_ids").array().notNull().default([]),
  payloadDiff: jsonb("payload_diff").notNull().default({}),
  ipAddress: inet("ip_address"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const uploadedFiles = pgTable("uploaded_files", {
  id: serial("id").primaryKey(),
  filename: varchar("filename", { length: 255 }).notNull(),
  mimeType: varchar("mime_type", { length: 100 }).notNull(),
  size: integer("size").notNull().default(0),
  data: text("data").notNull(),
  r2Key: varchar("r2_key", { length: 512 }),
  publicUrl: text("public_url"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type AdminAuditLog = typeof adminAuditLogs.$inferSelect;
export type InsertAdminAuditLog = typeof adminAuditLogs.$inferInsert;
export type OrderStatusEvent = typeof orderStatusEvents.$inferSelect;
export type InsertOrderStatusEvent = typeof orderStatusEvents.$inferInsert;
export type Kitchen = typeof kitchens.$inferSelect;
export type InsertKitchen = typeof kitchens.$inferInsert;
export const insertKitchenSchema = createInsertSchema(kitchens).omit({ id: true, createdAt: true });

export type UploadedFile = typeof uploadedFiles.$inferSelect;
export type InsertUploadedFile = typeof uploadedFiles.$inferInsert;
export const insertUploadedFileSchema = createInsertSchema(uploadedFiles).omit({ id: true, createdAt: true });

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

export type MenuCategory = typeof menuCategories.$inferSelect;
export type InsertMenuCategory = typeof menuCategories.$inferInsert;
export const insertMenuCategorySchema = createInsertSchema(menuCategories).omit({ id: true, createdAt: true });

export type MenuItem = typeof menuItems.$inferSelect;
export type InsertMenuItem = typeof menuItems.$inferInsert;
export const insertMenuItemSchema = createInsertSchema(menuItems).omit({ id: true, createdAt: true });

export type Tasting = typeof tastings.$inferSelect;
export type InsertTasting = typeof tastings.$inferInsert;
export const insertTastingSchema = createInsertSchema(tastings).omit({ id: true, createdAt: true });

export type TastingCredit = typeof tastingCredits.$inferSelect;
export type InsertTastingCredit = typeof tastingCredits.$inferInsert;
export const insertTastingCreditSchema = createInsertSchema(tastingCredits).omit({ id: true, createdAt: true });

export type Quotation = typeof quotations.$inferSelect;
export type InsertQuotation = typeof quotations.$inferInsert;
export const insertQuotationSchema = createInsertSchema(quotations).omit({ id: true, createdAt: true });

export type Refund = typeof refunds.$inferSelect;
export type InsertRefund = typeof refunds.$inferInsert;
export const insertRefundSchema = createInsertSchema(refunds).omit({ id: true, createdAt: true });

export type Coupon = typeof coupons.$inferSelect;
export type InsertCoupon = typeof coupons.$inferInsert;
export const insertCouponSchema = createInsertSchema(coupons).omit({ id: true, createdAt: true });

export type Review = typeof reviews.$inferSelect;
export type InsertReview = typeof reviews.$inferInsert;
export const insertReviewSchema = createInsertSchema(reviews).omit({ id: true, createdAt: true });

export type DishReview = typeof dishReviews.$inferSelect;
export type InsertDishReview = typeof dishReviews.$inferInsert;
export const insertDishReviewSchema = createInsertSchema(dishReviews).omit({ id: true, createdAt: true });

export type Address = typeof addresses.$inferSelect;
export type InsertAddress = typeof addresses.$inferInsert;
export const insertAddressSchema = createInsertSchema(addresses).omit({ id: true, createdAt: true });

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;
export const insertNotificationSchema = createInsertSchema(notifications).omit({ id: true, createdAt: true });

export type SupportTicket = typeof supportTickets.$inferSelect;
export type InsertSupportTicket = typeof supportTickets.$inferInsert;
export const insertSupportTicketSchema = createInsertSchema(supportTickets).omit({ id: true, createdAt: true });

export type EventExpense = typeof eventExpenses.$inferSelect;
export type InsertEventExpense = typeof eventExpenses.$inferInsert;
export const insertEventExpenseSchema = createInsertSchema(eventExpenses).omit({ id: true, createdAt: true });

export type Supplier = typeof suppliers.$inferSelect;
export type InsertSupplier = typeof suppliers.$inferInsert;
export const insertSupplierSchema = createInsertSchema(suppliers).omit({ id: true, createdAt: true });

export type Ingredient = typeof ingredients.$inferSelect;
export type InsertIngredient = typeof ingredients.$inferInsert;
export const insertIngredientSchema = createInsertSchema(ingredients).omit({ id: true, createdAt: true });

export type PurchaseOrder = typeof purchaseOrders.$inferSelect;
export type InsertPurchaseOrder = typeof purchaseOrders.$inferInsert;
export const insertPurchaseOrderSchema = createInsertSchema(purchaseOrders).omit({ id: true, createdAt: true });

export type Staff = typeof staff.$inferSelect;
export type InsertStaff = typeof staff.$inferInsert;
export const insertStaffSchema = createInsertSchema(staff).omit({ id: true, createdAt: true });

export type Attendance = typeof attendance.$inferSelect;
export type InsertAttendance = typeof attendance.$inferInsert;
export const insertAttendanceSchema = createInsertSchema(attendance).omit({ id: true, createdAt: true });

export type Delivery = typeof deliveries.$inferSelect;
export type InsertDelivery = typeof deliveries.$inferInsert;
export const insertDeliverySchema = createInsertSchema(deliveries).omit({ id: true, createdAt: true });

export * from "./models/auth";
