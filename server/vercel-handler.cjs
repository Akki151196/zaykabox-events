var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc2) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc2 = __getOwnPropDesc(from, key)) || desc2.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// shared/enums.ts
var import_pg_core, adminRoleEnum;
var init_enums = __esm({
  "shared/enums.ts"() {
    import_pg_core = require("drizzle-orm/pg-core");
    adminRoleEnum = (0, import_pg_core.pgEnum)("admin_role", [
      "super_admin",
      "operations_manager",
      "kitchen_staff",
      "finance_manager"
    ]);
  }
});

// shared/models/auth.ts
var import_drizzle_orm, import_pg_core2, sessions, users, authTokens;
var init_auth = __esm({
  "shared/models/auth.ts"() {
    import_drizzle_orm = require("drizzle-orm");
    import_pg_core2 = require("drizzle-orm/pg-core");
    init_enums();
    sessions = (0, import_pg_core2.pgTable)(
      "sessions",
      {
        sid: (0, import_pg_core2.varchar)("sid").primaryKey(),
        sess: (0, import_pg_core2.jsonb)("sess").notNull(),
        expire: (0, import_pg_core2.timestamp)("expire").notNull()
      },
      (table) => [(0, import_pg_core2.index)("IDX_session_expire").on(table.expire)]
    );
    users = (0, import_pg_core2.pgTable)("users", {
      id: (0, import_pg_core2.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
      username: (0, import_pg_core2.varchar)("username", { length: 50 }).unique(),
      password: (0, import_pg_core2.varchar)("password", { length: 255 }),
      email: (0, import_pg_core2.varchar)("email").unique(),
      firstName: (0, import_pg_core2.varchar)("first_name"),
      lastName: (0, import_pg_core2.varchar)("last_name"),
      profileImageUrl: (0, import_pg_core2.varchar)("profile_image_url"),
      role: (0, import_pg_core2.varchar)("role", { length: 20 }).default("user").notNull(),
      adminRole: adminRoleEnum("admin_role").default("kitchen_staff").notNull(),
      status: (0, import_pg_core2.varchar)("status", { length: 20 }).default("active").notNull(),
      mustChangePassword: (0, import_pg_core2.boolean)("must_change_password").default(false).notNull(),
      deletedAt: (0, import_pg_core2.timestamp)("deleted_at", { withTimezone: true }),
      createdAt: (0, import_pg_core2.timestamp)("created_at").defaultNow(),
      updatedAt: (0, import_pg_core2.timestamp)("updated_at").defaultNow()
    });
    authTokens = (0, import_pg_core2.pgTable)("auth_tokens", {
      token: (0, import_pg_core2.varchar)("token", { length: 128 }).primaryKey(),
      userId: (0, import_pg_core2.varchar)("user_id").notNull(),
      expiresAt: (0, import_pg_core2.bigint)("expires_at", { mode: "number" }).notNull()
    });
  }
});

// shared/schema.ts
var schema_exports = {};
__export(schema_exports, {
  addresses: () => addresses,
  adminAuditLogs: () => adminAuditLogs,
  attendance: () => attendance,
  authTokens: () => authTokens,
  banners: () => banners,
  cities: () => cities,
  companies: () => companies,
  complimentaryDishes: () => complimentaryDishes,
  coupons: () => coupons,
  customerSessions: () => customerSessions,
  customerTokens: () => customerTokens,
  customers: () => customers,
  dailyDish: () => dailyDish,
  deliveries: () => deliveries,
  dishReviews: () => dishReviews,
  eventExpenses: () => eventExpenses,
  expenseConfig: () => expenseConfig,
  extraMenuItems: () => extraMenuItems,
  galleryItems: () => galleryItems,
  ingredients: () => ingredients,
  insertAddressSchema: () => insertAddressSchema,
  insertAttendanceSchema: () => insertAttendanceSchema,
  insertBannerSchema: () => insertBannerSchema,
  insertCompanySchema: () => insertCompanySchema,
  insertComplimentaryDishSchema: () => insertComplimentaryDishSchema,
  insertCouponSchema: () => insertCouponSchema,
  insertCustomerSchema: () => insertCustomerSchema,
  insertDailyDishSchema: () => insertDailyDishSchema,
  insertDeliverySchema: () => insertDeliverySchema,
  insertDishReviewSchema: () => insertDishReviewSchema,
  insertEventExpenseSchema: () => insertEventExpenseSchema,
  insertExpenseConfigSchema: () => insertExpenseConfigSchema,
  insertExtraMenuItemSchema: () => insertExtraMenuItemSchema,
  insertGalleryItemSchema: () => insertGalleryItemSchema,
  insertIngredientSchema: () => insertIngredientSchema,
  insertKitchenInventorySchema: () => insertKitchenInventorySchema,
  insertKitchenOrderSchema: () => insertKitchenOrderSchema,
  insertKitchenSchema: () => insertKitchenSchema,
  insertLiveEventSchema: () => insertLiveEventSchema,
  insertLoyaltyAccountSchema: () => insertLoyaltyAccountSchema,
  insertMenuCategorySchema: () => insertMenuCategorySchema,
  insertMenuItemSchema: () => insertMenuItemSchema,
  insertNotificationSchema: () => insertNotificationSchema,
  insertOrderStatusHistorySchema: () => insertOrderStatusHistorySchema,
  insertPackageComplimentaryDishSchema: () => insertPackageComplimentaryDishSchema,
  insertPromoBannerSchema: () => insertPromoBannerSchema,
  insertPurchaseOrderSchema: () => insertPurchaseOrderSchema,
  insertQuotationSchema: () => insertQuotationSchema,
  insertRefundSchema: () => insertRefundSchema,
  insertReviewSchema: () => insertReviewSchema,
  insertSiteSettingSchema: () => insertSiteSettingSchema,
  insertStaffSchema: () => insertStaffSchema,
  insertSupplierSchema: () => insertSupplierSchema,
  insertSupportTicketSchema: () => insertSupportTicketSchema,
  insertTastingCreditSchema: () => insertTastingCreditSchema,
  insertTastingSchema: () => insertTastingSchema,
  insertTestimonialSchema: () => insertTestimonialSchema,
  insertUploadedFileSchema: () => insertUploadedFileSchema,
  kitchenInventory: () => kitchenInventory,
  kitchenOrders: () => kitchenOrders,
  kitchens: () => kitchens,
  liveEvents: () => liveEvents,
  loyaltyAccounts: () => loyaltyAccounts,
  menuCategories: () => menuCategories,
  menuItems: () => menuItems,
  notifications: () => notifications,
  orderStatusEvents: () => orderStatusEvents,
  orderStatusHistory: () => orderStatusHistory,
  orders: () => orders,
  otpCodes: () => otpCodes,
  otpVerifications: () => otpVerifications,
  packageComplimentaryDishes: () => packageComplimentaryDishes,
  packages: () => packages,
  payments: () => payments,
  promoBanners: () => promoBanners,
  purchaseOrders: () => purchaseOrders,
  quotations: () => quotations,
  refunds: () => refunds,
  reviews: () => reviews,
  savedMenus: () => savedMenus,
  sessions: () => sessions,
  siteSettings: () => siteSettings,
  staff: () => staff,
  suppliers: () => suppliers,
  supportTickets: () => supportTickets,
  tastingCredits: () => tastingCredits,
  tastings: () => tastings,
  testimonials: () => testimonials,
  uploadedFiles: () => uploadedFiles,
  users: () => users
});
var import_pg_core3, import_drizzle_zod, cities, packages, complimentaryDishes, packageComplimentaryDishes, orders, orderStatusEvents, payments, testimonials, galleryItems, orderStatusHistory, extraMenuItems, banners, promoBanners, dailyDish, siteSettings, otpVerifications, customerTokens, customers, otpCodes, customerSessions, savedMenus, companies, kitchenInventory, kitchens, kitchenOrders, expenseConfig, loyaltyAccounts, liveEvents, menuCategories, menuItems, tastings, tastingCredits, quotations, refunds, coupons, reviews, dishReviews, addresses, notifications, supportTickets, eventExpenses, suppliers, ingredients, purchaseOrders, staff, attendance, deliveries, adminAuditLogs, uploadedFiles, insertKitchenSchema, insertUploadedFileSchema, insertSiteSettingSchema, insertTestimonialSchema, insertGalleryItemSchema, insertOrderStatusHistorySchema, insertDailyDishSchema, insertExtraMenuItemSchema, insertBannerSchema, insertPromoBannerSchema, insertComplimentaryDishSchema, insertPackageComplimentaryDishSchema, insertCustomerSchema, insertCompanySchema, insertKitchenInventorySchema, insertKitchenOrderSchema, insertExpenseConfigSchema, insertLoyaltyAccountSchema, insertLiveEventSchema, insertMenuCategorySchema, insertMenuItemSchema, insertTastingSchema, insertTastingCreditSchema, insertQuotationSchema, insertRefundSchema, insertCouponSchema, insertReviewSchema, insertDishReviewSchema, insertAddressSchema, insertNotificationSchema, insertSupportTicketSchema, insertEventExpenseSchema, insertSupplierSchema, insertIngredientSchema, insertPurchaseOrderSchema, insertStaffSchema, insertAttendanceSchema, insertDeliverySchema;
var init_schema = __esm({
  "shared/schema.ts"() {
    import_pg_core3 = require("drizzle-orm/pg-core");
    import_drizzle_zod = require("drizzle-zod");
    init_auth();
    cities = (0, import_pg_core3.pgTable)("cities", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      name: (0, import_pg_core3.varchar)("name", { length: 100 }).notNull(),
      slug: (0, import_pg_core3.varchar)("slug", { length: 100 }).notNull().unique(),
      active: (0, import_pg_core3.boolean)("active").notNull().default(true)
    });
    packages = (0, import_pg_core3.pgTable)("packages", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      name: (0, import_pg_core3.varchar)("name", { length: 200 }).notNull(),
      description: (0, import_pg_core3.text)("description").notNull(),
      image: (0, import_pg_core3.text)("image"),
      cityId: (0, import_pg_core3.integer)("city_id").references(() => cities.id),
      serviceType: (0, import_pg_core3.varchar)("service_type", { length: 50 }).notNull(),
      tier: (0, import_pg_core3.varchar)("tier", { length: 30 }).notNull().default("silver"),
      pricePerPerson: (0, import_pg_core3.integer)("price_per_person").notNull(),
      minGuests: (0, import_pg_core3.integer)("min_guests").notNull().default(10),
      maxGuests: (0, import_pg_core3.integer)("max_guests").notNull().default(500),
      isVeg: (0, import_pg_core3.boolean)("is_veg").notNull().default(true),
      occasion: (0, import_pg_core3.text)("occasion").array().notNull().default([]),
      menuItems: (0, import_pg_core3.jsonb)("menu_items").notNull().default([]),
      addOns: (0, import_pg_core3.jsonb)("add_ons").notNull().default([]),
      staffCount: (0, import_pg_core3.integer)("staff_count").notNull().default(0),
      includesDecoration: (0, import_pg_core3.boolean)("includes_decoration").notNull().default(false),
      priceSlab1: (0, import_pg_core3.integer)("price_slab_1"),
      priceSlab2: (0, import_pg_core3.integer)("price_slab_2"),
      serviceFee: (0, import_pg_core3.integer)("service_fee").notNull().default(0),
      deliveryFee: (0, import_pg_core3.integer)("delivery_fee").notNull().default(0),
      piecesInBox: (0, import_pg_core3.integer)("pieces_in_box"),
      discountPercent: (0, import_pg_core3.integer)("discount_percent").notNull().default(0),
      gstPercent: (0, import_pg_core3.integer)("gst_percent").notNull().default(5),
      active: (0, import_pg_core3.boolean)("active").notNull().default(true),
      deletedAt: (0, import_pg_core3.timestamp)("deleted_at", { withTimezone: true }),
      createdAt: (0, import_pg_core3.timestamp)("created_at").notNull().defaultNow()
    });
    complimentaryDishes = (0, import_pg_core3.pgTable)("complimentary_dishes", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      name: (0, import_pg_core3.varchar)("name", { length: 200 }).notNull(),
      description: (0, import_pg_core3.text)("description").notNull().default(""),
      imageUrl: (0, import_pg_core3.text)("image_url"),
      isActive: (0, import_pg_core3.boolean)("is_active").notNull().default(true),
      createdAt: (0, import_pg_core3.timestamp)("created_at").notNull().defaultNow()
    });
    packageComplimentaryDishes = (0, import_pg_core3.pgTable)("package_complimentary_dishes", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      packageId: (0, import_pg_core3.integer)("package_id").references(() => packages.id).notNull(),
      complimentaryDishId: (0, import_pg_core3.integer)("complimentary_dish_id").references(() => complimentaryDishes.id).notNull()
    });
    orders = (0, import_pg_core3.pgTable)("orders", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      customerId: (0, import_pg_core3.integer)("customer_id").references(() => customers.id),
      packageId: (0, import_pg_core3.integer)("package_id").references(() => packages.id),
      cityId: (0, import_pg_core3.integer)("city_id").references(() => cities.id),
      customerName: (0, import_pg_core3.varchar)("customer_name", { length: 200 }).notNull(),
      customerEmail: (0, import_pg_core3.varchar)("customer_email", { length: 200 }).notNull(),
      customerPhone: (0, import_pg_core3.varchar)("customer_phone", { length: 20 }).notNull(),
      eventDate: (0, import_pg_core3.varchar)("event_date", { length: 20 }).notNull(),
      guestCount: (0, import_pg_core3.integer)("guest_count").notNull(),
      occasion: (0, import_pg_core3.varchar)("occasion", { length: 100 }),
      serviceType: (0, import_pg_core3.varchar)("service_type", { length: 50 }),
      specialRequests: (0, import_pg_core3.text)("special_requests"),
      selectedAddOns: (0, import_pg_core3.jsonb)("selected_add_ons").notNull().default([]),
      customMenuItems: (0, import_pg_core3.jsonb)("custom_menu_items").notNull().default([]),
      selectedComplimentaryDishId: (0, import_pg_core3.integer)("selected_complimentary_dish_id").references(() => complimentaryDishes.id),
      totalAmount: (0, import_pg_core3.integer)("total_amount").notNull(),
      estimatedRawCost: (0, import_pg_core3.integer)("estimated_raw_cost").default(0),
      staffCost: (0, import_pg_core3.integer)("staff_cost").default(0),
      transportCost: (0, import_pg_core3.integer)("transport_cost").default(0),
      status: (0, import_pg_core3.varchar)("status", { length: 30 }).notNull().default("pending"),
      trackingStatus: (0, import_pg_core3.varchar)("tracking_status", { length: 30 }).notNull().default("confirmed"),
      assignedKitchenId: (0, import_pg_core3.integer)("assigned_kitchen_id"),
      assignedStaffId: (0, import_pg_core3.integer)("assigned_staff_id"),
      etaMinutes: (0, import_pg_core3.integer)("eta_minutes"),
      deliveryContactName: (0, import_pg_core3.varchar)("delivery_contact_name", { length: 200 }),
      deliveryContactPhone: (0, import_pg_core3.varchar)("delivery_contact_phone", { length: 20 }),
      createdAt: (0, import_pg_core3.timestamp)("created_at").notNull().defaultNow()
    });
    orderStatusEvents = (0, import_pg_core3.pgTable)("order_status_events", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      orderId: (0, import_pg_core3.integer)("order_id").references(() => orders.id).notNull(),
      status: (0, import_pg_core3.varchar)("status", { length: 30 }).notNull(),
      note: (0, import_pg_core3.text)("note"),
      updatedBy: (0, import_pg_core3.varchar)("updated_by", { length: 200 }),
      createdAt: (0, import_pg_core3.timestamp)("created_at", { withTimezone: true }).notNull().defaultNow()
    });
    payments = (0, import_pg_core3.pgTable)("payments", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      orderId: (0, import_pg_core3.integer)("order_id").references(() => orders.id),
      amount: (0, import_pg_core3.integer)("amount").notNull(),
      method: (0, import_pg_core3.varchar)("method", { length: 50 }).notNull().default("online"),
      status: (0, import_pg_core3.varchar)("status", { length: 30 }).notNull().default("pending"),
      transactionId: (0, import_pg_core3.varchar)("transaction_id", { length: 200 }),
      createdAt: (0, import_pg_core3.timestamp)("created_at").notNull().defaultNow()
    });
    testimonials = (0, import_pg_core3.pgTable)("testimonials", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      clientName: (0, import_pg_core3.varchar)("client_name", { length: 200 }).notNull(),
      clientImage: (0, import_pg_core3.text)("client_image"),
      eventType: (0, import_pg_core3.varchar)("event_type", { length: 50 }).notNull(),
      rating: (0, import_pg_core3.integer)("rating").notNull().default(5),
      quote: (0, import_pg_core3.text)("quote").notNull(),
      videoUrl: (0, import_pg_core3.text)("video_url"),
      status: (0, import_pg_core3.varchar)("status", { length: 20 }).notNull().default("approved"),
      featured: (0, import_pg_core3.boolean)("featured").notNull().default(false),
      active: (0, import_pg_core3.boolean)("active").notNull().default(true),
      deletedAt: (0, import_pg_core3.timestamp)("deleted_at", { withTimezone: true }),
      createdAt: (0, import_pg_core3.timestamp)("created_at").notNull().defaultNow()
    });
    galleryItems = (0, import_pg_core3.pgTable)("gallery_items", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      imageUrl: (0, import_pg_core3.text)("image_url").notNull(),
      caption: (0, import_pg_core3.varchar)("caption", { length: 300 }),
      eventType: (0, import_pg_core3.varchar)("event_type", { length: 50 }).notNull(),
      active: (0, import_pg_core3.boolean)("active").notNull().default(true),
      createdAt: (0, import_pg_core3.timestamp)("created_at").notNull().defaultNow()
    });
    orderStatusHistory = (0, import_pg_core3.pgTable)("order_status_history", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      orderId: (0, import_pg_core3.integer)("order_id").references(() => orders.id).notNull(),
      status: (0, import_pg_core3.varchar)("status", { length: 30 }).notNull(),
      note: (0, import_pg_core3.text)("note"),
      createdAt: (0, import_pg_core3.timestamp)("created_at").notNull().defaultNow()
    });
    extraMenuItems = (0, import_pg_core3.pgTable)("extra_menu_items", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      name: (0, import_pg_core3.varchar)("name", { length: 200 }).notNull(),
      category: (0, import_pg_core3.varchar)("category", { length: 100 }).notNull(),
      isVeg: (0, import_pg_core3.boolean)("is_veg").notNull().default(true),
      pricePerPerson: (0, import_pg_core3.integer)("price_per_person").notNull(),
      active: (0, import_pg_core3.boolean)("active").notNull().default(true),
      sortOrder: (0, import_pg_core3.integer)("sort_order").notNull().default(0),
      deletedAt: (0, import_pg_core3.timestamp)("deleted_at", { withTimezone: true })
    });
    banners = (0, import_pg_core3.pgTable)("banners", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      title: (0, import_pg_core3.varchar)("title", { length: 300 }).notNull(),
      subtitle: (0, import_pg_core3.text)("subtitle"),
      imageUrl: (0, import_pg_core3.text)("image_url").notNull(),
      buttonText: (0, import_pg_core3.varchar)("button_text", { length: 100 }),
      buttonLink: (0, import_pg_core3.varchar)("button_link", { length: 300 }),
      active: (0, import_pg_core3.boolean)("active").notNull().default(true),
      sortOrder: (0, import_pg_core3.integer)("sort_order").notNull().default(0),
      createdAt: (0, import_pg_core3.timestamp)("created_at").notNull().defaultNow()
    });
    promoBanners = (0, import_pg_core3.pgTable)("promo_banners", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      title: (0, import_pg_core3.varchar)("title", { length: 300 }).notNull(),
      imageUrl: (0, import_pg_core3.text)("image_url").notNull(),
      linkUrl: (0, import_pg_core3.text)("link_url"),
      position: (0, import_pg_core3.varchar)("position", { length: 50 }).notNull().default("after-trust-badges"),
      active: (0, import_pg_core3.boolean)("active").notNull().default(true),
      sortOrder: (0, import_pg_core3.integer)("sort_order").notNull().default(0),
      createdAt: (0, import_pg_core3.timestamp)("created_at").notNull().defaultNow()
    });
    dailyDish = (0, import_pg_core3.pgTable)("daily_dish", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      name: (0, import_pg_core3.varchar)("name", { length: 200 }).notNull(),
      description: (0, import_pg_core3.text)("description").notNull(),
      image: (0, import_pg_core3.text)("image"),
      isVeg: (0, import_pg_core3.boolean)("is_veg").notNull().default(true),
      updatedAt: (0, import_pg_core3.timestamp)("updated_at").notNull().defaultNow()
    });
    siteSettings = (0, import_pg_core3.pgTable)("site_settings", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      key: (0, import_pg_core3.varchar)("key", { length: 100 }).notNull().unique(),
      value: (0, import_pg_core3.text)("value").notNull(),
      label: (0, import_pg_core3.varchar)("label", { length: 200 }).notNull()
    });
    otpVerifications = (0, import_pg_core3.pgTable)("otp_verifications", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      phone: (0, import_pg_core3.varchar)("phone", { length: 20 }).notNull(),
      otpCode: (0, import_pg_core3.varchar)("otp_code", { length: 6 }).notNull(),
      expiresAt: (0, import_pg_core3.timestamp)("expires_at").notNull(),
      isVerified: (0, import_pg_core3.boolean)("is_verified").notNull().default(false),
      attempts: (0, import_pg_core3.integer)("attempts").notNull().default(0),
      createdAt: (0, import_pg_core3.timestamp)("created_at").notNull().defaultNow()
    });
    customerTokens = (0, import_pg_core3.pgTable)("customer_tokens", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      token: (0, import_pg_core3.varchar)("token", { length: 128 }).notNull().unique(),
      phone: (0, import_pg_core3.varchar)("phone", { length: 20 }).notNull(),
      expiresAt: (0, import_pg_core3.timestamp)("expires_at").notNull(),
      createdAt: (0, import_pg_core3.timestamp)("created_at").notNull().defaultNow()
    });
    customers = (0, import_pg_core3.pgTable)("customers", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      firebaseUid: (0, import_pg_core3.varchar)("firebase_uid", { length: 128 }).unique(),
      name: (0, import_pg_core3.varchar)("name", { length: 200 }).notNull(),
      phone: (0, import_pg_core3.varchar)("phone", { length: 20 }).unique(),
      email: (0, import_pg_core3.varchar)("email", { length: 200 }).unique(),
      photoUrl: (0, import_pg_core3.text)("photo_url"),
      address: (0, import_pg_core3.text)("address"),
      emailVerifiedAt: (0, import_pg_core3.timestamp)("email_verified_at", { withTimezone: true }),
      phoneVerifiedAt: (0, import_pg_core3.timestamp)("phone_verified_at", { withTimezone: true }),
      status: (0, import_pg_core3.varchar)("status", { length: 20 }).notNull().default("active"),
      createdAt: (0, import_pg_core3.timestamp)("created_at").notNull().defaultNow(),
      updatedAt: (0, import_pg_core3.timestamp)("updated_at", { withTimezone: true }).notNull().defaultNow()
    });
    otpCodes = (0, import_pg_core3.pgTable)("otp_codes", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      phone: (0, import_pg_core3.varchar)("phone", { length: 20 }).notNull(),
      codeHash: (0, import_pg_core3.varchar)("code_hash", { length: 128 }).notNull(),
      attempts: (0, import_pg_core3.integer)("attempts").notNull().default(0),
      expiresAt: (0, import_pg_core3.timestamp)("expires_at", { withTimezone: true }).notNull(),
      consumedAt: (0, import_pg_core3.timestamp)("consumed_at", { withTimezone: true }),
      requestedIp: (0, import_pg_core3.varchar)("requested_ip", { length: 64 }),
      createdAt: (0, import_pg_core3.timestamp)("created_at", { withTimezone: true }).notNull().defaultNow()
    });
    customerSessions = (0, import_pg_core3.pgTable)("customer_sessions", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      customerId: (0, import_pg_core3.integer)("customer_id").notNull().references(() => customers.id, { onDelete: "cascade" }),
      tokenHash: (0, import_pg_core3.varchar)("token_hash", { length: 64 }).notNull().unique(),
      expiresAt: (0, import_pg_core3.timestamp)("expires_at", { withTimezone: true }).notNull(),
      revokedAt: (0, import_pg_core3.timestamp)("revoked_at", { withTimezone: true }),
      lastUsedAt: (0, import_pg_core3.timestamp)("last_used_at", { withTimezone: true }).notNull().defaultNow(),
      createdAt: (0, import_pg_core3.timestamp)("created_at", { withTimezone: true }).notNull().defaultNow()
    });
    savedMenus = (0, import_pg_core3.pgTable)("saved_menus", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      customerId: (0, import_pg_core3.integer)("customer_id").notNull().references(() => customers.id, { onDelete: "cascade" }),
      name: (0, import_pg_core3.varchar)("name", { length: 200 }).notNull(),
      guestCount: (0, import_pg_core3.integer)("guest_count").notNull().default(10),
      occasion: (0, import_pg_core3.varchar)("occasion", { length: 60 }),
      notes: (0, import_pg_core3.text)("notes"),
      items: (0, import_pg_core3.jsonb)("items").notNull().default([]),
      aiMeta: (0, import_pg_core3.jsonb)("ai_meta"),
      createdAt: (0, import_pg_core3.timestamp)("created_at", { withTimezone: true }).notNull().defaultNow(),
      updatedAt: (0, import_pg_core3.timestamp)("updated_at", { withTimezone: true }).notNull().defaultNow()
    });
    companies = (0, import_pg_core3.pgTable)("companies", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      name: (0, import_pg_core3.varchar)("name", { length: 255 }).notNull(),
      contactName: (0, import_pg_core3.varchar)("contact_name", { length: 200 }),
      contactPhone: (0, import_pg_core3.varchar)("contact_phone", { length: 20 }),
      contactEmail: (0, import_pg_core3.varchar)("contact_email", { length: 200 }),
      monthlyBudget: (0, import_pg_core3.integer)("monthly_budget").default(0),
      employeeCount: (0, import_pg_core3.integer)("employee_count"),
      satisfactionAvg: (0, import_pg_core3.integer)("satisfaction_avg").default(0),
      notes: (0, import_pg_core3.text)("notes"),
      status: (0, import_pg_core3.varchar)("status", { length: 20 }).notNull().default("active"),
      creditLimit: (0, import_pg_core3.integer)("credit_limit").notNull().default(0),
      paymentTerms: (0, import_pg_core3.varchar)("payment_terms", { length: 20 }).notNull().default("net_30"),
      accountManager: (0, import_pg_core3.varchar)("account_manager", { length: 200 }),
      active: (0, import_pg_core3.boolean)("active").notNull().default(true),
      deletedAt: (0, import_pg_core3.timestamp)("deleted_at", { withTimezone: true }),
      createdAt: (0, import_pg_core3.timestamp)("created_at").notNull().defaultNow()
    });
    kitchenInventory = (0, import_pg_core3.pgTable)("kitchen_inventory", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      itemName: (0, import_pg_core3.varchar)("item_name", { length: 255 }).notNull(),
      quantityAvailable: (0, import_pg_core3.integer)("quantity_available").notNull().default(0),
      pricePerPerson: (0, import_pg_core3.integer)("price_per_person").notNull().default(0),
      cuisineType: (0, import_pg_core3.varchar)("cuisine_type", { length: 50 }),
      prepTimeMinutes: (0, import_pg_core3.integer)("prep_time_minutes").default(30),
      isVeg: (0, import_pg_core3.boolean)("is_veg").notNull().default(true),
      active: (0, import_pg_core3.boolean)("active").notNull().default(true),
      deletedAt: (0, import_pg_core3.timestamp)("deleted_at", { withTimezone: true }),
      updatedAt: (0, import_pg_core3.timestamp)("updated_at").notNull().defaultNow()
    });
    kitchens = (0, import_pg_core3.pgTable)("kitchens", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      name: (0, import_pg_core3.varchar)("name", { length: 200 }).notNull(),
      cityId: (0, import_pg_core3.integer)("city_id").references(() => cities.id),
      address: (0, import_pg_core3.text)("address"),
      status: (0, import_pg_core3.varchar)("status", { length: 20 }).notNull().default("open"),
      capacity: (0, import_pg_core3.integer)("capacity").notNull().default(0),
      operatingHours: (0, import_pg_core3.jsonb)("operating_hours").notNull().default({ open: "09:00", close: "22:00" }),
      assignedStaff: (0, import_pg_core3.jsonb)("assigned_staff").notNull().default([]),
      menuTemplate: (0, import_pg_core3.varchar)("menu_template", { length: 200 }),
      deletedAt: (0, import_pg_core3.timestamp)("deleted_at", { withTimezone: true }),
      createdAt: (0, import_pg_core3.timestamp)("created_at").notNull().defaultNow()
    });
    kitchenOrders = (0, import_pg_core3.pgTable)("kitchen_orders", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      orderId: (0, import_pg_core3.integer)("order_id").references(() => orders.id),
      status: (0, import_pg_core3.varchar)("status", { length: 50 }).notNull().default("pending"),
      prepStart: (0, import_pg_core3.timestamp)("prep_start"),
      deliveryTime: (0, import_pg_core3.timestamp)("delivery_time"),
      qualityScore: (0, import_pg_core3.integer)("quality_score"),
      notes: (0, import_pg_core3.text)("notes"),
      createdAt: (0, import_pg_core3.timestamp)("created_at").notNull().defaultNow(),
      updatedAt: (0, import_pg_core3.timestamp)("updated_at").notNull().defaultNow()
    });
    expenseConfig = (0, import_pg_core3.pgTable)("expense_config", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      companyId: (0, import_pg_core3.integer)("company_id").references(() => companies.id),
      department: (0, import_pg_core3.varchar)("department", { length: 100 }).notNull(),
      monthlyBudget: (0, import_pg_core3.integer)("monthly_budget").notNull().default(0),
      currentSpend: (0, import_pg_core3.integer)("current_spend").notNull().default(0),
      alertThreshold: (0, import_pg_core3.integer)("alert_threshold").notNull().default(80),
      status: (0, import_pg_core3.varchar)("status", { length: 20 }).notNull().default("pending"),
      reimbursementStatus: (0, import_pg_core3.varchar)("reimbursement_status", { length: 20 }).notNull().default("unpaid"),
      costCenter: (0, import_pg_core3.varchar)("cost_center", { length: 100 }),
      deletedAt: (0, import_pg_core3.timestamp)("deleted_at", { withTimezone: true }),
      updatedAt: (0, import_pg_core3.timestamp)("updated_at").notNull().defaultNow()
    });
    loyaltyAccounts = (0, import_pg_core3.pgTable)("loyalty_accounts", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      customerId: (0, import_pg_core3.integer)("customer_id").references(() => customers.id).unique(),
      pointsBalance: (0, import_pg_core3.integer)("points_balance").notNull().default(0),
      tier: (0, import_pg_core3.varchar)("tier", { length: 20 }).notNull().default("Silver"),
      referralCode: (0, import_pg_core3.varchar)("referral_code", { length: 20 }).unique(),
      totalOrders: (0, import_pg_core3.integer)("total_orders").notNull().default(0),
      totalSpend: (0, import_pg_core3.integer)("total_spend").notNull().default(0),
      createdAt: (0, import_pg_core3.timestamp)("created_at").notNull().defaultNow(),
      updatedAt: (0, import_pg_core3.timestamp)("updated_at").notNull().defaultNow()
    });
    liveEvents = (0, import_pg_core3.pgTable)("live_events", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      orderId: (0, import_pg_core3.integer)("order_id").references(() => orders.id).unique(),
      currentStatus: (0, import_pg_core3.varchar)("current_status", { length: 50 }).notNull().default("scheduled"),
      catererLocation: (0, import_pg_core3.jsonb)("caterer_location"),
      photos: (0, import_pg_core3.jsonb)("photos").default([]),
      guestFeedback: (0, import_pg_core3.text)("guest_feedback"),
      guestRating: (0, import_pg_core3.integer)("guest_rating"),
      updatedAt: (0, import_pg_core3.timestamp)("updated_at").notNull().defaultNow()
    });
    menuCategories = (0, import_pg_core3.pgTable)("menu_categories", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      name: (0, import_pg_core3.varchar)("name", { length: 120 }).notNull(),
      slug: (0, import_pg_core3.varchar)("slug", { length: 120 }).notNull(),
      description: (0, import_pg_core3.text)("description"),
      sortOrder: (0, import_pg_core3.integer)("sort_order").notNull().default(0),
      active: (0, import_pg_core3.boolean)("active").notNull().default(true),
      createdAt: (0, import_pg_core3.timestamp)("created_at").notNull().defaultNow()
    });
    menuItems = (0, import_pg_core3.pgTable)("menu_items", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      categoryId: (0, import_pg_core3.integer)("category_id").references(() => menuCategories.id),
      name: (0, import_pg_core3.varchar)("name", { length: 200 }).notNull(),
      description: (0, import_pg_core3.text)("description"),
      ingredients: (0, import_pg_core3.text)("ingredients"),
      allergens: (0, import_pg_core3.text)("allergens"),
      dietType: (0, import_pg_core3.varchar)("diet_type", { length: 20 }).notNull().default("veg"),
      price: (0, import_pg_core3.integer)("price").notNull().default(0),
      pricingUnit: (0, import_pg_core3.varchar)("pricing_unit", { length: 20 }).notNull().default("per-person"),
      minQuantity: (0, import_pg_core3.integer)("min_quantity").notNull().default(1),
      recommendedPerGuest: (0, import_pg_core3.integer)("recommended_per_guest").notNull().default(1),
      imageUrl: (0, import_pg_core3.text)("image_url"),
      available: (0, import_pg_core3.boolean)("available").notNull().default(true),
      active: (0, import_pg_core3.boolean)("active").notNull().default(true),
      sortOrder: (0, import_pg_core3.integer)("sort_order").notNull().default(0),
      createdAt: (0, import_pg_core3.timestamp)("created_at").notNull().defaultNow()
    });
    tastings = (0, import_pg_core3.pgTable)("tastings", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      customerId: (0, import_pg_core3.integer)("customer_id").references(() => customers.id),
      customerPhone: (0, import_pg_core3.varchar)("customer_phone", { length: 20 }).notNull(),
      customerName: (0, import_pg_core3.varchar)("customer_name", { length: 200 }).notNull(),
      customerEmail: (0, import_pg_core3.varchar)("customer_email", { length: 200 }),
      eventType: (0, import_pg_core3.varchar)("event_type", { length: 100 }).notNull(),
      tentativeEventDate: (0, import_pg_core3.varchar)("tentative_event_date", { length: 20 }),
      guestCount: (0, import_pg_core3.integer)("guest_count").notNull().default(10),
      tastingDate: (0, import_pg_core3.varchar)("tasting_date", { length: 20 }).notNull(),
      deliveryMode: (0, import_pg_core3.varchar)("delivery_mode", { length: 20 }).notNull().default("pickup"),
      address: (0, import_pg_core3.text)("address"),
      selectedDishes: (0, import_pg_core3.jsonb)("selected_dishes").notNull().default([]),
      tastingFee: (0, import_pg_core3.integer)("tasting_fee").notNull().default(499),
      paymentStatus: (0, import_pg_core3.varchar)("payment_status", { length: 20 }).notNull().default("pending"),
      status: (0, import_pg_core3.varchar)("status", { length: 30 }).notNull().default("requested"),
      feedback: (0, import_pg_core3.text)("feedback"),
      rating: (0, import_pg_core3.integer)("rating"),
      creditEligible: (0, import_pg_core3.boolean)("credit_eligible").notNull().default(false),
      creditAmount: (0, import_pg_core3.integer)("credit_amount").notNull().default(0),
      creditExpiry: (0, import_pg_core3.varchar)("credit_expiry", { length: 20 }),
      createdAt: (0, import_pg_core3.timestamp)("created_at").notNull().defaultNow()
    });
    tastingCredits = (0, import_pg_core3.pgTable)("tasting_credits", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      customerId: (0, import_pg_core3.integer)("customer_id").references(() => customers.id),
      customerPhone: (0, import_pg_core3.varchar)("customer_phone", { length: 20 }).notNull(),
      tastingId: (0, import_pg_core3.integer)("tasting_id").references(() => tastings.id),
      amount: (0, import_pg_core3.integer)("amount").notNull().default(0),
      status: (0, import_pg_core3.varchar)("status", { length: 30 }).notNull().default("pending"),
      expiresAt: (0, import_pg_core3.varchar)("expires_at", { length: 20 }),
      usedOrderId: (0, import_pg_core3.integer)("used_order_id"),
      createdAt: (0, import_pg_core3.timestamp)("created_at").notNull().defaultNow()
    });
    quotations = (0, import_pg_core3.pgTable)("quotations", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      customerId: (0, import_pg_core3.integer)("customer_id").references(() => customers.id),
      customerPhone: (0, import_pg_core3.varchar)("customer_phone", { length: 20 }).notNull(),
      customerName: (0, import_pg_core3.varchar)("customer_name", { length: 200 }).notNull(),
      customerEmail: (0, import_pg_core3.varchar)("customer_email", { length: 200 }),
      eventDate: (0, import_pg_core3.varchar)("event_date", { length: 20 }),
      guestCount: (0, import_pg_core3.integer)("guest_count").notNull().default(10),
      occasion: (0, import_pg_core3.varchar)("occasion", { length: 100 }),
      items: (0, import_pg_core3.jsonb)("items").notNull().default([]),
      subtotal: (0, import_pg_core3.integer)("subtotal").notNull().default(0),
      serviceCharge: (0, import_pg_core3.integer)("service_charge").notNull().default(0),
      deliveryFee: (0, import_pg_core3.integer)("delivery_fee").notNull().default(0),
      tax: (0, import_pg_core3.integer)("tax").notNull().default(0),
      discount: (0, import_pg_core3.integer)("discount").notNull().default(0),
      total: (0, import_pg_core3.integer)("total").notNull().default(0),
      advanceAmount: (0, import_pg_core3.integer)("advance_amount").notNull().default(0),
      status: (0, import_pg_core3.varchar)("status", { length: 30 }).notNull().default("requested"),
      validUntil: (0, import_pg_core3.varchar)("valid_until", { length: 20 }),
      notes: (0, import_pg_core3.text)("notes"),
      createdAt: (0, import_pg_core3.timestamp)("created_at").notNull().defaultNow()
    });
    refunds = (0, import_pg_core3.pgTable)("refunds", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      customerId: (0, import_pg_core3.integer)("customer_id").references(() => customers.id),
      orderId: (0, import_pg_core3.integer)("order_id"),
      paymentId: (0, import_pg_core3.integer)("payment_id"),
      customerPhone: (0, import_pg_core3.varchar)("customer_phone", { length: 20 }),
      amount: (0, import_pg_core3.integer)("amount").notNull().default(0),
      refundType: (0, import_pg_core3.varchar)("refund_type", { length: 20 }).notNull().default("cash"),
      status: (0, import_pg_core3.varchar)("status", { length: 30 }).notNull().default("requested"),
      providerRef: (0, import_pg_core3.varchar)("provider_ref", { length: 200 }),
      reason: (0, import_pg_core3.text)("reason"),
      createdAt: (0, import_pg_core3.timestamp)("created_at").notNull().defaultNow()
    });
    coupons = (0, import_pg_core3.pgTable)("coupons", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      code: (0, import_pg_core3.varchar)("code", { length: 50 }).notNull(),
      description: (0, import_pg_core3.text)("description"),
      discountType: (0, import_pg_core3.varchar)("discount_type", { length: 20 }).notNull().default("percent"),
      discountValue: (0, import_pg_core3.integer)("discount_value").notNull().default(0),
      minOrderValue: (0, import_pg_core3.integer)("min_order_value").notNull().default(0),
      maxDiscount: (0, import_pg_core3.integer)("max_discount").notNull().default(0),
      usageLimit: (0, import_pg_core3.integer)("usage_limit").notNull().default(0),
      usedCount: (0, import_pg_core3.integer)("used_count").notNull().default(0),
      active: (0, import_pg_core3.boolean)("active").notNull().default(true),
      expiresAt: (0, import_pg_core3.varchar)("expires_at", { length: 20 }),
      createdAt: (0, import_pg_core3.timestamp)("created_at").notNull().defaultNow()
    });
    reviews = (0, import_pg_core3.pgTable)("reviews", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      customerId: (0, import_pg_core3.integer)("customer_id").references(() => customers.id),
      customerPhone: (0, import_pg_core3.varchar)("customer_phone", { length: 20 }),
      customerName: (0, import_pg_core3.varchar)("customer_name", { length: 200 }),
      orderId: (0, import_pg_core3.integer)("order_id"),
      rating: (0, import_pg_core3.integer)("rating").notNull().default(5),
      foodRating: (0, import_pg_core3.integer)("food_rating").notNull().default(5),
      serviceRating: (0, import_pg_core3.integer)("service_rating").notNull().default(5),
      comment: (0, import_pg_core3.text)("comment"),
      status: (0, import_pg_core3.varchar)("status", { length: 20 }).notNull().default("pending"),
      createdAt: (0, import_pg_core3.timestamp)("created_at").notNull().defaultNow()
    });
    dishReviews = (0, import_pg_core3.pgTable)("dish_reviews", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      customerId: (0, import_pg_core3.integer)("customer_id").references(() => customers.id),
      customerPhone: (0, import_pg_core3.varchar)("customer_phone", { length: 20 }),
      customerName: (0, import_pg_core3.varchar)("customer_name", { length: 200 }),
      orderId: (0, import_pg_core3.integer)("order_id"),
      orderItemId: (0, import_pg_core3.integer)("order_item_id"),
      dishId: (0, import_pg_core3.integer)("dish_id").references(() => menuItems.id),
      userId: (0, import_pg_core3.varchar)("user_id", { length: 64 }),
      dishName: (0, import_pg_core3.varchar)("dish_name", { length: 200 }).notNull(),
      dishCategory: (0, import_pg_core3.varchar)("dish_category", { length: 100 }),
      rating: (0, import_pg_core3.integer)("rating").notNull().default(5),
      comment: (0, import_pg_core3.text)("comment"),
      isApproved: (0, import_pg_core3.boolean)("is_approved").notNull().default(false),
      status: (0, import_pg_core3.varchar)("status", { length: 20 }).notNull().default("pending"),
      createdAt: (0, import_pg_core3.timestamp)("created_at").notNull().defaultNow()
    });
    addresses = (0, import_pg_core3.pgTable)("addresses", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      customerId: (0, import_pg_core3.integer)("customer_id").references(() => customers.id),
      customerPhone: (0, import_pg_core3.varchar)("customer_phone", { length: 20 }).notNull(),
      label: (0, import_pg_core3.varchar)("label", { length: 50 }).notNull().default("Home"),
      line1: (0, import_pg_core3.text)("line1").notNull(),
      line2: (0, import_pg_core3.text)("line2"),
      city: (0, import_pg_core3.varchar)("city", { length: 100 }),
      pincode: (0, import_pg_core3.varchar)("pincode", { length: 10 }),
      isDefault: (0, import_pg_core3.boolean)("is_default").notNull().default(false),
      createdAt: (0, import_pg_core3.timestamp)("created_at").notNull().defaultNow()
    });
    notifications = (0, import_pg_core3.pgTable)("notifications", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      customerId: (0, import_pg_core3.integer)("customer_id").references(() => customers.id),
      audience: (0, import_pg_core3.varchar)("audience", { length: 20 }).notNull().default("customer"),
      customerPhone: (0, import_pg_core3.varchar)("customer_phone", { length: 20 }),
      title: (0, import_pg_core3.varchar)("title", { length: 200 }).notNull(),
      message: (0, import_pg_core3.text)("message").notNull(),
      channel: (0, import_pg_core3.varchar)("channel", { length: 20 }).notNull().default("in-app"),
      isRead: (0, import_pg_core3.boolean)("is_read").notNull().default(false),
      createdAt: (0, import_pg_core3.timestamp)("created_at").notNull().defaultNow()
    });
    supportTickets = (0, import_pg_core3.pgTable)("support_tickets", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      customerId: (0, import_pg_core3.integer)("customer_id").references(() => customers.id),
      customerPhone: (0, import_pg_core3.varchar)("customer_phone", { length: 20 }),
      orderId: (0, import_pg_core3.integer)("order_id"),
      subject: (0, import_pg_core3.varchar)("subject", { length: 200 }).notNull(),
      message: (0, import_pg_core3.text)("message").notNull(),
      priority: (0, import_pg_core3.varchar)("priority", { length: 20 }).notNull().default("normal"),
      status: (0, import_pg_core3.varchar)("status", { length: 20 }).notNull().default("open"),
      createdAt: (0, import_pg_core3.timestamp)("created_at").notNull().defaultNow()
    });
    eventExpenses = (0, import_pg_core3.pgTable)("event_expenses", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      orderId: (0, import_pg_core3.integer)("order_id"),
      category: (0, import_pg_core3.varchar)("category", { length: 50 }).notNull().default("other"),
      description: (0, import_pg_core3.text)("description"),
      amount: (0, import_pg_core3.integer)("amount").notNull().default(0),
      vendor: (0, import_pg_core3.varchar)("vendor", { length: 200 }),
      receiptUrl: (0, import_pg_core3.text)("receipt_url"),
      status: (0, import_pg_core3.varchar)("status", { length: 20 }).notNull().default("pending"),
      createdAt: (0, import_pg_core3.timestamp)("created_at").notNull().defaultNow()
    });
    suppliers = (0, import_pg_core3.pgTable)("suppliers", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      name: (0, import_pg_core3.varchar)("name", { length: 200 }).notNull(),
      contactName: (0, import_pg_core3.varchar)("contact_name", { length: 200 }),
      phone: (0, import_pg_core3.varchar)("phone", { length: 20 }),
      email: (0, import_pg_core3.varchar)("email", { length: 200 }),
      category: (0, import_pg_core3.varchar)("category", { length: 100 }),
      active: (0, import_pg_core3.boolean)("active").notNull().default(true),
      createdAt: (0, import_pg_core3.timestamp)("created_at").notNull().defaultNow()
    });
    ingredients = (0, import_pg_core3.pgTable)("ingredients", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      name: (0, import_pg_core3.varchar)("name", { length: 200 }).notNull(),
      unit: (0, import_pg_core3.varchar)("unit", { length: 20 }).notNull().default("kg"),
      stockQuantity: (0, import_pg_core3.integer)("stock_quantity").notNull().default(0),
      reorderLevel: (0, import_pg_core3.integer)("reorder_level").notNull().default(0),
      costPerUnit: (0, import_pg_core3.integer)("cost_per_unit").notNull().default(0),
      supplierId: (0, import_pg_core3.integer)("supplier_id").references(() => suppliers.id),
      active: (0, import_pg_core3.boolean)("active").notNull().default(true),
      createdAt: (0, import_pg_core3.timestamp)("created_at").notNull().defaultNow()
    });
    purchaseOrders = (0, import_pg_core3.pgTable)("purchase_orders", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      supplierId: (0, import_pg_core3.integer)("supplier_id").references(() => suppliers.id),
      ingredientId: (0, import_pg_core3.integer)("ingredient_id").references(() => ingredients.id),
      quantity: (0, import_pg_core3.integer)("quantity").notNull().default(0),
      unitCost: (0, import_pg_core3.integer)("unit_cost").notNull().default(0),
      total: (0, import_pg_core3.integer)("total").notNull().default(0),
      status: (0, import_pg_core3.varchar)("status", { length: 20 }).notNull().default("draft"),
      expectedDate: (0, import_pg_core3.varchar)("expected_date", { length: 20 }),
      notes: (0, import_pg_core3.text)("notes"),
      createdAt: (0, import_pg_core3.timestamp)("created_at").notNull().defaultNow()
    });
    staff = (0, import_pg_core3.pgTable)("staff", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      name: (0, import_pg_core3.varchar)("name", { length: 200 }).notNull(),
      phone: (0, import_pg_core3.varchar)("phone", { length: 20 }),
      role: (0, import_pg_core3.varchar)("role", { length: 50 }).notNull().default("server"),
      dailyRate: (0, import_pg_core3.integer)("daily_rate").notNull().default(0),
      active: (0, import_pg_core3.boolean)("active").notNull().default(true),
      createdAt: (0, import_pg_core3.timestamp)("created_at").notNull().defaultNow()
    });
    attendance = (0, import_pg_core3.pgTable)("attendance", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      staffId: (0, import_pg_core3.integer)("staff_id").references(() => staff.id),
      date: (0, import_pg_core3.varchar)("date", { length: 20 }).notNull(),
      status: (0, import_pg_core3.varchar)("status", { length: 20 }).notNull().default("present"),
      checkIn: (0, import_pg_core3.varchar)("check_in", { length: 10 }),
      checkOut: (0, import_pg_core3.varchar)("check_out", { length: 10 }),
      notes: (0, import_pg_core3.text)("notes"),
      createdAt: (0, import_pg_core3.timestamp)("created_at").notNull().defaultNow()
    });
    deliveries = (0, import_pg_core3.pgTable)("deliveries", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      orderId: (0, import_pg_core3.integer)("order_id"),
      staffId: (0, import_pg_core3.integer)("staff_id").references(() => staff.id),
      status: (0, import_pg_core3.varchar)("status", { length: 30 }).notNull().default("assigned"),
      scheduledAt: (0, import_pg_core3.varchar)("scheduled_at", { length: 30 }),
      deliveredAt: (0, import_pg_core3.varchar)("delivered_at", { length: 30 }),
      otp: (0, import_pg_core3.varchar)("otp", { length: 10 }),
      proofUrl: (0, import_pg_core3.text)("proof_url"),
      notes: (0, import_pg_core3.text)("notes"),
      createdAt: (0, import_pg_core3.timestamp)("created_at").notNull().defaultNow()
    });
    adminAuditLogs = (0, import_pg_core3.pgTable)("admin_audit_logs", {
      id: (0, import_pg_core3.uuid)("id").primaryKey().defaultRandom(),
      actorId: (0, import_pg_core3.varchar)("actor_id", { length: 64 }),
      moduleName: (0, import_pg_core3.varchar)("module_name", { length: 80 }).notNull(),
      actionType: (0, import_pg_core3.varchar)("action_type", { length: 80 }).notNull(),
      affectedIds: (0, import_pg_core3.text)("affected_ids").array().notNull().default([]),
      payloadDiff: (0, import_pg_core3.jsonb)("payload_diff").notNull().default({}),
      ipAddress: (0, import_pg_core3.inet)("ip_address"),
      createdAt: (0, import_pg_core3.timestamp)("created_at", { withTimezone: true }).notNull().defaultNow()
    });
    uploadedFiles = (0, import_pg_core3.pgTable)("uploaded_files", {
      id: (0, import_pg_core3.serial)("id").primaryKey(),
      filename: (0, import_pg_core3.varchar)("filename", { length: 255 }).notNull(),
      mimeType: (0, import_pg_core3.varchar)("mime_type", { length: 100 }).notNull(),
      size: (0, import_pg_core3.integer)("size").notNull().default(0),
      data: (0, import_pg_core3.text)("data").notNull(),
      r2Key: (0, import_pg_core3.varchar)("r2_key", { length: 512 }),
      publicUrl: (0, import_pg_core3.text)("public_url"),
      createdAt: (0, import_pg_core3.timestamp)("created_at").notNull().defaultNow()
    });
    insertKitchenSchema = (0, import_drizzle_zod.createInsertSchema)(kitchens).omit({ id: true, createdAt: true });
    insertUploadedFileSchema = (0, import_drizzle_zod.createInsertSchema)(uploadedFiles).omit({ id: true, createdAt: true });
    insertSiteSettingSchema = (0, import_drizzle_zod.createInsertSchema)(siteSettings).omit({ id: true });
    insertTestimonialSchema = (0, import_drizzle_zod.createInsertSchema)(testimonials).omit({ id: true, createdAt: true });
    insertGalleryItemSchema = (0, import_drizzle_zod.createInsertSchema)(galleryItems).omit({ id: true, createdAt: true });
    insertOrderStatusHistorySchema = (0, import_drizzle_zod.createInsertSchema)(orderStatusHistory).omit({ id: true, createdAt: true });
    insertDailyDishSchema = (0, import_drizzle_zod.createInsertSchema)(dailyDish).omit({ id: true, updatedAt: true });
    insertExtraMenuItemSchema = (0, import_drizzle_zod.createInsertSchema)(extraMenuItems).omit({ id: true });
    insertBannerSchema = (0, import_drizzle_zod.createInsertSchema)(banners).omit({ id: true, createdAt: true });
    insertPromoBannerSchema = (0, import_drizzle_zod.createInsertSchema)(promoBanners).omit({ id: true, createdAt: true });
    insertComplimentaryDishSchema = (0, import_drizzle_zod.createInsertSchema)(complimentaryDishes).omit({ id: true, createdAt: true });
    insertPackageComplimentaryDishSchema = (0, import_drizzle_zod.createInsertSchema)(packageComplimentaryDishes).omit({ id: true });
    insertCustomerSchema = (0, import_drizzle_zod.createInsertSchema)(customers).omit({ id: true, createdAt: true });
    insertCompanySchema = (0, import_drizzle_zod.createInsertSchema)(companies).omit({ id: true, createdAt: true });
    insertKitchenInventorySchema = (0, import_drizzle_zod.createInsertSchema)(kitchenInventory).omit({ id: true, updatedAt: true });
    insertKitchenOrderSchema = (0, import_drizzle_zod.createInsertSchema)(kitchenOrders).omit({ id: true, createdAt: true, updatedAt: true });
    insertExpenseConfigSchema = (0, import_drizzle_zod.createInsertSchema)(expenseConfig).omit({ id: true, updatedAt: true });
    insertLoyaltyAccountSchema = (0, import_drizzle_zod.createInsertSchema)(loyaltyAccounts).omit({ id: true, createdAt: true, updatedAt: true });
    insertLiveEventSchema = (0, import_drizzle_zod.createInsertSchema)(liveEvents).omit({ id: true, updatedAt: true });
    insertMenuCategorySchema = (0, import_drizzle_zod.createInsertSchema)(menuCategories).omit({ id: true, createdAt: true });
    insertMenuItemSchema = (0, import_drizzle_zod.createInsertSchema)(menuItems).omit({ id: true, createdAt: true });
    insertTastingSchema = (0, import_drizzle_zod.createInsertSchema)(tastings).omit({ id: true, createdAt: true });
    insertTastingCreditSchema = (0, import_drizzle_zod.createInsertSchema)(tastingCredits).omit({ id: true, createdAt: true });
    insertQuotationSchema = (0, import_drizzle_zod.createInsertSchema)(quotations).omit({ id: true, createdAt: true });
    insertRefundSchema = (0, import_drizzle_zod.createInsertSchema)(refunds).omit({ id: true, createdAt: true });
    insertCouponSchema = (0, import_drizzle_zod.createInsertSchema)(coupons).omit({ id: true, createdAt: true });
    insertReviewSchema = (0, import_drizzle_zod.createInsertSchema)(reviews).omit({ id: true, createdAt: true });
    insertDishReviewSchema = (0, import_drizzle_zod.createInsertSchema)(dishReviews).omit({ id: true, createdAt: true });
    insertAddressSchema = (0, import_drizzle_zod.createInsertSchema)(addresses).omit({ id: true, createdAt: true });
    insertNotificationSchema = (0, import_drizzle_zod.createInsertSchema)(notifications).omit({ id: true, createdAt: true });
    insertSupportTicketSchema = (0, import_drizzle_zod.createInsertSchema)(supportTickets).omit({ id: true, createdAt: true });
    insertEventExpenseSchema = (0, import_drizzle_zod.createInsertSchema)(eventExpenses).omit({ id: true, createdAt: true });
    insertSupplierSchema = (0, import_drizzle_zod.createInsertSchema)(suppliers).omit({ id: true, createdAt: true });
    insertIngredientSchema = (0, import_drizzle_zod.createInsertSchema)(ingredients).omit({ id: true, createdAt: true });
    insertPurchaseOrderSchema = (0, import_drizzle_zod.createInsertSchema)(purchaseOrders).omit({ id: true, createdAt: true });
    insertStaffSchema = (0, import_drizzle_zod.createInsertSchema)(staff).omit({ id: true, createdAt: true });
    insertAttendanceSchema = (0, import_drizzle_zod.createInsertSchema)(attendance).omit({ id: true, createdAt: true });
    insertDeliverySchema = (0, import_drizzle_zod.createInsertSchema)(deliveries).omit({ id: true, createdAt: true });
  }
});

// server/env.ts
function looksLikePostgres(value) {
  return /^postgres(ql)?:\/\//i.test(value);
}
function normalizeConnectionString(raw) {
  if (!raw) return void 0;
  let value = raw.trim();
  if (!value) return void 0;
  value = value.replace(/^export\s+/i, "");
  const assignment = value.match(/^[A-Za-z_][A-Za-z0-9_]*\s*=\s*(.+)$/s);
  if (assignment) value = assignment[1].trim();
  const scheme = value.search(/postgres(ql)?:\/\//i);
  if (scheme > 0) value = value.slice(scheme);
  if (/^(['"]).*\1$/s.test(value)) value = value.slice(1, -1).trim();
  return value || void 0;
}
function findPostgresEnvValue() {
  for (const [name, value] of Object.entries(process.env)) {
    if (!value) continue;
    const normalized = normalizeConnectionString(value);
    if (!normalized || !looksLikePostgres(normalized)) continue;
    if (/DATABASE|POSTGRES|NEON|PG|DB/i.test(name)) return normalized;
  }
  return void 0;
}
function getDatabaseUrl() {
  for (const name of DATABASE_URL_VARS) {
    const value = normalizeConnectionString(process.env[name]);
    if (value && looksLikePostgres(value)) return value;
  }
  return findPostgresEnvValue();
}
function databaseEnvNames() {
  return Object.entries(process.env).filter(([name, value]) => {
    if (!value) return false;
    if (/DATABASE|POSTGRES|NEON/i.test(name)) return true;
    return /DATABASE|POSTGRES|NEON|PG|DB/i.test(name) && looksLikePostgres(normalizeConnectionString(value) || "");
  }).map(([name]) => name).sort();
}
function databaseUrlVarsPresent() {
  const result = {};
  for (const name of DATABASE_URL_VARS) result[name] = !!process.env[name];
  return result;
}
function envSnapshot() {
  return {
    databaseUrlPresent: !!getDatabaseUrl(),
    databaseUrlVars: databaseUrlVarsPresent(),
    databaseEnvNames: databaseEnvNames(),
    sessionSecretPresent: !!process.env.SESSION_SECRET,
    nodeEnv: process.env.NODE_ENV || "development",
    // "production" vs "preview" tells us which Vercel environment this function
    // actually runs in — a domain aliased to a preview deploy won't see
    // Production-only variables.
    vercelEnv: process.env.VERCEL_ENV || null,
    vercelRegion: process.env.VERCEL_REGION || null
  };
}
var DATABASE_URL_VARS;
var init_env = __esm({
  "server/env.ts"() {
    DATABASE_URL_VARS = [
      "DATABASE_URL",
      "POSTGRES_URL",
      "POSTGRES_PRISMA_URL",
      "NEON_DATABASE_URL",
      "PG_CONNECTION_STRING",
      "DATABASE_URI",
      "POSTGRES_DATABASE_URL",
      "NEON_URL",
      "DB_URL"
    ];
  }
});

// server/db.ts
var import_config, import_node_postgres, import_pg, connectionString, pool, db;
var init_db = __esm({
  "server/db.ts"() {
    import_config = require("dotenv/config");
    import_node_postgres = require("drizzle-orm/node-postgres");
    import_pg = __toESM(require("pg"), 1);
    init_schema();
    init_env();
    connectionString = getDatabaseUrl();
    if (!connectionString) {
      console.error(
        "No database connection string found. Set DATABASE_URL (or POSTGRES_URL) in your environment (locally in .env, on Vercel under Settings -> Environment Variables)."
      );
    }
    pool = new import_pg.default.Pool({
      connectionString,
      ssl: { rejectUnauthorized: false },
      max: 5,
      idleTimeoutMillis: 3e4,
      connectionTimeoutMillis: 15e3
    });
    pool.on("error", (err) => {
      console.error("Unexpected database pool error:", err.message);
    });
    db = (0, import_node_postgres.drizzle)(pool, { schema: schema_exports });
  }
});

// server/pgClient.ts
function toTableName(sheetName) {
  return sheetName.replace(/([a-z0-9])([A-Z])/g, "$1_$2").toLowerCase();
}
function getTable(sheetName) {
  const table = registry.get(toTableName(sheetName));
  if (!table) throw new Error(`Unknown sheet: ${sheetName}`);
  return table;
}
function getColumns(table) {
  return (0, import_drizzle_orm2.getTableColumns)(table);
}
function coerceValue(column, value) {
  if (value === void 0 || value === null) return value;
  switch (column.dataType) {
    case "number":
      return typeof value === "number" ? value : Number(value);
    case "bigint":
      return typeof value === "number" ? value : Number(value);
    case "boolean":
      return typeof value === "boolean" ? value : value === "true" || value === 1 || value === "1";
    case "date":
      return value instanceof Date ? value : new Date(value);
    case "json":
      if (typeof value === "string") {
        const trimmed = value.trim();
        if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
          try {
            return JSON.parse(trimmed);
          } catch {
            return value;
          }
        }
      }
      return value;
    default:
      return value;
  }
}
function keyFor(columns, field) {
  if (columns[field]) return field;
  return Object.keys(columns).find((key) => columns[key].name === field);
}
var import_config2, import_drizzle_orm2, registry, PgClient, pgClient;
var init_pgClient = __esm({
  "server/pgClient.ts"() {
    import_config2 = require("dotenv/config");
    import_drizzle_orm2 = require("drizzle-orm");
    init_schema();
    init_auth();
    init_db();
    registry = /* @__PURE__ */ new Map();
    for (const value of [...Object.values(schema_exports), users]) {
      if ((0, import_drizzle_orm2.isTable)(value)) {
        registry.set((0, import_drizzle_orm2.getTableName)(value), value);
      }
    }
    PgClient = class {
      ready = false;
      async init() {
        if (this.ready) return;
        await db.execute(import_drizzle_orm2.sql`select 1`);
        this.ready = true;
      }
      invalidateCache(_sheetName) {
      }
      async getAll(sheetName) {
        await this.init();
        const table = getTable(sheetName);
        const columns = getColumns(table);
        const idColumn = columns.id;
        const deletedAt = columns.deletedAt;
        const base = db.select().from(table);
        if (idColumn) {
          const rows2 = deletedAt ? await base.where((0, import_drizzle_orm2.isNull)(deletedAt)).orderBy((0, import_drizzle_orm2.asc)(idColumn)) : await base.orderBy((0, import_drizzle_orm2.asc)(idColumn));
          return rows2;
        }
        const rows = deletedAt ? await base.where((0, import_drizzle_orm2.isNull)(deletedAt)) : await base;
        return rows;
      }
      async getById(sheetName, id) {
        const table = getTable(sheetName);
        const columns = getColumns(table);
        const idColumn = columns.id;
        if (!idColumn) return void 0;
        const deletedAt = columns.deletedAt;
        const match = (0, import_drizzle_orm2.eq)(idColumn, coerceValue(idColumn, id));
        const [row] = await db.select().from(table).where(deletedAt ? (0, import_drizzle_orm2.and)(match, (0, import_drizzle_orm2.isNull)(deletedAt)) : match).limit(1);
        return row;
      }
      async findBy(sheetName, field, value) {
        const table = getTable(sheetName);
        const columns = getColumns(table);
        const key = keyFor(columns, field);
        if (!key) return [];
        const column = columns[key];
        const deletedAt = columns.deletedAt;
        const match = (0, import_drizzle_orm2.eq)(column, coerceValue(column, value));
        return await db.select().from(table).where(deletedAt ? (0, import_drizzle_orm2.and)(match, (0, import_drizzle_orm2.isNull)(deletedAt)) : match);
      }
      async findOneBy(sheetName, field, value) {
        const results = await this.findBy(sheetName, field, value);
        return results[0];
      }
      async append(sheetName, data, autoId = true) {
        await this.init();
        const table = getTable(sheetName);
        const columns = getColumns(table);
        const values = {};
        for (const [key, column] of Object.entries(columns)) {
          if (key === "id" && autoId && data.id == null) continue;
          if (data[key] !== void 0) values[key] = coerceValue(column, data[key]);
        }
        if (values.createdAt === void 0 && columns.createdAt && data.createdAt === void 0) {
          values.createdAt = /* @__PURE__ */ new Date();
        }
        const [row] = await db.insert(table).values(values).returning();
        return row;
      }
      async update(sheetName, id, data) {
        await this.init();
        const table = getTable(sheetName);
        const columns = getColumns(table);
        const idColumn = columns.id;
        if (!idColumn) return void 0;
        const values = {};
        for (const [key, column] of Object.entries(columns)) {
          if (key === "id") continue;
          if (data[key] !== void 0) values[key] = coerceValue(column, data[key]);
        }
        if (Object.keys(values).length === 0) {
          return this.getById(sheetName, id);
        }
        const [row] = await db.update(table).set(values).where((0, import_drizzle_orm2.eq)(idColumn, coerceValue(idColumn, id))).returning();
        return row;
      }
      async remove(sheetName, id) {
        await this.init();
        const table = getTable(sheetName);
        const columns = getColumns(table);
        const idColumn = columns.id;
        if (!idColumn) return;
        const deletedAt = columns.deletedAt;
        if (deletedAt) {
          const values = { deletedAt: /* @__PURE__ */ new Date() };
          await db.update(table).set(values).where((0, import_drizzle_orm2.eq)(idColumn, coerceValue(idColumn, id)));
          return;
        }
        await db.delete(table).where((0, import_drizzle_orm2.eq)(idColumn, coerceValue(idColumn, id)));
      }
      async removeBy(sheetName, field, value) {
        await this.init();
        const table = getTable(sheetName);
        const columns = getColumns(table);
        const key = keyFor(columns, field);
        if (!key) return;
        const column = columns[key];
        await db.delete(table).where((0, import_drizzle_orm2.eq)(column, coerceValue(column, value)));
      }
    };
    pgClient = new PgClient();
  }
});

// server/storage.ts
var storage_exports = {};
__export(storage_exports, {
  storage: () => storage
});
async function decorateOrders(rows) {
  const allPackages = await pgClient.getAll("Packages");
  const pkgMap = new Map(allPackages.map((p) => [p.id, p]));
  return rows.map((o) => {
    const pkg = pkgMap.get(o.packageId);
    return {
      id: o.id,
      customerName: o.customerName,
      customerPhone: o.customerPhone,
      eventDate: o.eventDate,
      guestCount: o.guestCount,
      totalAmount: o.totalAmount,
      status: o.status,
      trackingStatus: o.trackingStatus,
      serviceType: o.serviceType,
      createdAt: o.createdAt,
      packageName: pkg?.name || null,
      packageImage: pkg?.image || null,
      customMenuItems: o.customMenuItems || [],
      selectedAddOns: o.selectedAddOns || [],
      packageMenuItems: pkg?.menuItems || []
    };
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}
var import_crypto, storage;
var init_storage = __esm({
  "server/storage.ts"() {
    import_crypto = __toESM(require("crypto"), 1);
    init_pgClient();
    storage = {
      // ── Cities ──────────────────────────────────────────────────────────────
      async getCities() {
        return pgClient.getAll("Cities");
      },
      async getActiveCities() {
        const rows = await pgClient.getAll("Cities");
        return rows.filter((r) => r.active === true);
      },
      async getCity(id) {
        return pgClient.getById("Cities", id);
      },
      async createCity(data) {
        return pgClient.append("Cities", data);
      },
      async updateCity(id, data) {
        return pgClient.update("Cities", id, data);
      },
      async deleteCity(id) {
        await pgClient.remove("Cities", id);
      },
      // ── Packages ────────────────────────────────────────────────────────────
      async getPackages() {
        return pgClient.getAll("Packages");
      },
      async getActivePackages() {
        const allActive = (await pgClient.getAll("Packages")).filter((p) => p.active === true);
        const activeCities = (await pgClient.getAll("Cities")).filter((c) => c.active === true);
        const activeCityIds = new Set(activeCities.map((c) => c.id));
        return allActive.filter((p) => !p.cityId || activeCityIds.has(p.cityId));
      },
      async getPackage(id) {
        return pgClient.getById("Packages", id);
      },
      async createPackage(data) {
        return pgClient.append("Packages", data);
      },
      async updatePackage(id, data) {
        return pgClient.update("Packages", id, data);
      },
      async deletePackage(id) {
        await pgClient.remove("Packages", id);
      },
      // ── Orders ──────────────────────────────────────────────────────────────
      async getOrders() {
        const rows = await pgClient.getAll("Orders");
        return rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      async getOrder(id) {
        return pgClient.getById("Orders", id);
      },
      async createOrder(data) {
        const order = await pgClient.append("Orders", data);
        await pgClient.append("OrderStatusHistory", {
          orderId: order.id,
          status: "confirmed",
          note: "Order placed by customer"
        });
        return order;
      },
      async updateOrder(id, data) {
        return pgClient.update("Orders", id, data);
      },
      // ── Payments ────────────────────────────────────────────────────────────
      async getPayments() {
        const rows = await pgClient.getAll("Payments");
        return rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      async getPayment(id) {
        return pgClient.getById("Payments", id);
      },
      async createPayment(data) {
        return pgClient.append("Payments", data);
      },
      async updatePayment(id, data) {
        return pgClient.update("Payments", id, data);
      },
      // ── Testimonials ────────────────────────────────────────────────────────
      async getTestimonials() {
        const rows = await pgClient.getAll("Testimonials");
        return rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      async getActiveTestimonials() {
        const rows = await pgClient.getAll("Testimonials");
        return rows.filter((r) => r.active === true).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      async createTestimonial(data) {
        return pgClient.append("Testimonials", data);
      },
      async updateTestimonial(id, data) {
        return pgClient.update("Testimonials", id, data);
      },
      async deleteTestimonial(id) {
        await pgClient.remove("Testimonials", id);
      },
      // ── Gallery Items ───────────────────────────────────────────────────────
      async getGalleryItems() {
        const rows = await pgClient.getAll("GalleryItems");
        return rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      async getActiveGalleryItems() {
        const rows = await pgClient.getAll("GalleryItems");
        return rows.filter((r) => r.active === true).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      async createGalleryItem(data) {
        return pgClient.append("GalleryItems", data);
      },
      async updateGalleryItem(id, data) {
        return pgClient.update("GalleryItems", id, data);
      },
      async deleteGalleryItem(id) {
        await pgClient.remove("GalleryItems", id);
      },
      // ── Order Status History ────────────────────────────────────────────────
      async getOrderStatusHistory(orderId) {
        const rows = await pgClient.findBy("OrderStatusHistory", "orderId", orderId);
        return rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      async addOrderStatusEntry(data) {
        return pgClient.append("OrderStatusHistory", data);
      },
      // ── Stats ───────────────────────────────────────────────────────────────
      async getStats() {
        const allOrders = await pgClient.getAll("Orders");
        const allPackages = await pgClient.getAll("Packages");
        const allCities = await pgClient.getAll("Cities");
        const allPayments = await pgClient.getAll("Payments");
        const totalRevenue = allOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
        const completedPayments = allPayments.filter((p) => p.status === "completed");
        const collectedRevenue = completedPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
        const statusBreakdown = {};
        allOrders.forEach((o) => {
          statusBreakdown[o.status] = (statusBreakdown[o.status] || 0) + 1;
        });
        const packageOrderCounts = {};
        allOrders.forEach((o) => {
          if (o.packageId) packageOrderCounts[o.packageId] = (packageOrderCounts[o.packageId] || 0) + 1;
        });
        const popularPackages = allPackages.map((p) => ({ ...p, orderCount: packageOrderCounts[p.id] || 0 })).sort((a, b) => b.orderCount - a.orderCount).slice(0, 5);
        const monthlyRevenue = {};
        allOrders.forEach((o) => {
          if (o.createdAt) {
            const month = new Date(o.createdAt).toISOString().slice(0, 7);
            monthlyRevenue[month] = (monthlyRevenue[month] || 0) + (o.totalAmount || 0);
          }
        });
        const recentOrders = [...allOrders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5);
        const now = /* @__PURE__ */ new Date();
        const overdueOrders = allOrders.filter((o) => {
          if (o.status === "delivered" || o.status === "cancelled") return false;
          const eventDate = new Date(o.eventDate);
          return eventDate < now && o.status !== "delivered";
        });
        const totalCosts = allOrders.reduce((sum, o) => sum + (o.estimatedRawCost || 0) + (o.staffCost || 0) + (o.transportCost || 0), 0);
        const totalProfit = totalRevenue - totalCosts;
        const avgBookingValue = allOrders.length > 0 ? Math.round(totalRevenue / allOrders.length) : 0;
        const tierBreakdown = {};
        allPackages.forEach((p) => {
          tierBreakdown[p.tier] = (tierBreakdown[p.tier] || 0) + 1;
        });
        const profitByPackage = allPackages.map((p) => {
          const pkgOrders = allOrders.filter((o) => o.packageId === p.id);
          const rev = pkgOrders.reduce((s, o) => s + (o.totalAmount || 0), 0);
          const cost = pkgOrders.reduce((s, o) => s + (o.estimatedRawCost || 0) + (o.staffCost || 0) + (o.transportCost || 0), 0);
          return { id: p.id, name: p.name, tier: p.tier, revenue: rev, cost, profit: rev - cost, orders: pkgOrders.length };
        }).filter((p) => p.orders > 0).sort((a, b) => b.profit - a.profit);
        return {
          totalOrders: allOrders.length,
          totalPackages: allPackages.length,
          totalLocations: allCities.length,
          totalPayments: allPayments.length,
          totalRevenue,
          collectedRevenue,
          pendingRevenue: totalRevenue - collectedRevenue,
          statusBreakdown,
          popularPackages,
          monthlyRevenue,
          recentOrders,
          overdueOrders: overdueOrders.length,
          overdueOrdersList: overdueOrders,
          totalCosts,
          totalProfit,
          profitMargin: totalRevenue > 0 ? Math.round(totalProfit / totalRevenue * 100) : 0,
          avgBookingValue,
          tierBreakdown,
          profitByPackage
        };
      },
      // ── Daily Dish ──────────────────────────────────────────────────────────
      async getDailyDish() {
        const rows = await pgClient.getAll("DailyDish");
        if (rows.length === 0) return void 0;
        return rows.sort((a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime())[0];
      },
      async upsertDailyDish(data) {
        const existing = await this.getDailyDish();
        if (existing) {
          return pgClient.update("DailyDish", existing.id, { ...data, updatedAt: (/* @__PURE__ */ new Date()).toISOString() });
        }
        return pgClient.append("DailyDish", { ...data, updatedAt: (/* @__PURE__ */ new Date()).toISOString() });
      },
      // ── Extra Menu Items ────────────────────────────────────────────────────
      async getExtraMenuItems() {
        const rows = await pgClient.getAll("ExtraMenuItems");
        return rows.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0) || (a.id || 0) - (b.id || 0));
      },
      async getActiveExtraMenuItems() {
        const rows = await pgClient.getAll("ExtraMenuItems");
        return rows.filter((r) => r.active === true).sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0) || (a.id || 0) - (b.id || 0));
      },
      async createExtraMenuItem(data) {
        return pgClient.append("ExtraMenuItems", data);
      },
      async updateExtraMenuItem(id, data) {
        return pgClient.update("ExtraMenuItems", id, data);
      },
      async deleteExtraMenuItem(id) {
        await pgClient.remove("ExtraMenuItems", id);
      },
      // ── Banners ─────────────────────────────────────────────────────────────
      async getBanners() {
        const rows = await pgClient.getAll("Banners");
        return rows.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0) || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      async getActiveBanners() {
        const rows = await pgClient.getAll("Banners");
        return rows.filter((r) => r.active === true).sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0) || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      async createBanner(data) {
        return pgClient.append("Banners", data);
      },
      async updateBanner(id, data) {
        return pgClient.update("Banners", id, data);
      },
      async deleteBanner(id) {
        await pgClient.remove("Banners", id);
      },
      // ── Promo Banners ───────────────────────────────────────────────────────
      async getPromoBanners() {
        const rows = await pgClient.getAll("PromoBanners");
        return rows.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0) || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      async getActivePromoBanners() {
        const rows = await pgClient.getAll("PromoBanners");
        return rows.filter((r) => r.active === true).sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
      },
      async createPromoBanner(data) {
        return pgClient.append("PromoBanners", data);
      },
      async updatePromoBanner(id, data) {
        return pgClient.update("PromoBanners", id, data);
      },
      async deletePromoBanner(id) {
        await pgClient.remove("PromoBanners", id);
      },
      // ── Site Settings ───────────────────────────────────────────────────────
      async getSiteSettings() {
        return pgClient.getAll("SiteSettings");
      },
      async updateSiteSetting(key, value) {
        const rows = await pgClient.getAll("SiteSettings");
        const existing = rows.find((r) => r.key === key);
        if (existing) {
          return pgClient.update("SiteSettings", existing.id, { value });
        }
        const label = key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
        return pgClient.append("SiteSettings", { key, value, label });
      },
      async seedSiteSettings() {
        const existing = await pgClient.getAll("SiteSettings");
        if (existing.length === 0) {
          const defaults = [
            { key: "events_served", value: "500+", label: "Events Served" },
            { key: "cities_count", value: "50+", label: "Cities" },
            { key: "happy_guests", value: "10,000+", label: "Happy Guests" },
            { key: "average_rating", value: "4.9", label: "Average Rating" },
            { key: "whatsapp_number", value: "919876543210", label: "WhatsApp Number" }
          ];
          for (const s of defaults) {
            await pgClient.append("SiteSettings", s);
          }
        }
      },
      // ── Complimentary Dishes ────────────────────────────────────────────────
      async getComplimentaryDishes() {
        const rows = await pgClient.getAll("ComplimentaryDishes");
        return rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      async getActiveComplimentaryDishes() {
        const rows = await pgClient.getAll("ComplimentaryDishes");
        return rows.filter((r) => r.isActive === true).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      async getComplimentaryDish(id) {
        return pgClient.getById("ComplimentaryDishes", id);
      },
      async createComplimentaryDish(data) {
        return pgClient.append("ComplimentaryDishes", data);
      },
      async updateComplimentaryDish(id, data) {
        return pgClient.update("ComplimentaryDishes", id, data);
      },
      async deleteComplimentaryDish(id) {
        await pgClient.removeBy("PackageComplimentaryDishes", "complimentaryDishId", id);
        await pgClient.remove("ComplimentaryDishes", id);
      },
      // ── Package Complimentary Dishes (junction) ─────────────────────────────
      async getPackageComplimentaryDishes(packageId) {
        const mappings = await pgClient.findBy("PackageComplimentaryDishes", "packageId", packageId);
        if (mappings.length === 0) return [];
        const allDishes = await pgClient.getAll("ComplimentaryDishes");
        const dishIds = new Set(mappings.map((m) => m.complimentaryDishId));
        return allDishes.filter((d) => dishIds.has(d.id));
      },
      async getActivePackageComplimentaryDishes(packageId) {
        const mappings = await pgClient.findBy("PackageComplimentaryDishes", "packageId", packageId);
        if (mappings.length === 0) return [];
        const allDishes = await pgClient.getAll("ComplimentaryDishes");
        const dishIds = new Set(mappings.map((m) => m.complimentaryDishId));
        return allDishes.filter((d) => dishIds.has(d.id) && d.isActive === true);
      },
      async addDishToPackage(packageId, complimentaryDishId) {
        const existing = await pgClient.findBy("PackageComplimentaryDishes", "packageId", packageId);
        const alreadyLinked = existing.find((m) => m.complimentaryDishId === complimentaryDishId);
        if (!alreadyLinked) {
          await pgClient.append("PackageComplimentaryDishes", { packageId, complimentaryDishId });
        }
      },
      async unlinkDishFromPackage(packageId, complimentaryDishId) {
        const rows = await pgClient.getAll("PackageComplimentaryDishes");
        const match = rows.find((r) => r.packageId === packageId && r.complimentaryDishId === complimentaryDishId);
        if (match) {
          await pgClient.remove("PackageComplimentaryDishes", match.id);
        }
      },
      async getPackagesForDish(complimentaryDishId) {
        const mappings = await pgClient.findBy("PackageComplimentaryDishes", "complimentaryDishId", complimentaryDishId);
        return mappings.map((m) => m.packageId);
      },
      // ── Customers ───────────────────────────────────────────────────────────
      async getOrCreateCustomer(phone, name, email) {
        const normalized = phone.replace(/\s/g, "");
        const existing = await pgClient.findOneBy("Customers", "phone", normalized);
        if (existing) {
          return pgClient.update("Customers", existing.id, { name, ...email ? { email } : {} });
        }
        return pgClient.append("Customers", { name, phone: normalized, email: email || "" });
      },
      async getCustomerByPhone(phone) {
        const normalized = phone.replace(/\s/g, "");
        return pgClient.findOneBy("Customers", "phone", normalized);
      },
      async getCustomerByFirebaseUid(firebaseUid) {
        return pgClient.findOneBy("Customers", "firebaseUid", firebaseUid);
      },
      async getCustomerByEmail(email) {
        const normalized = email.trim().toLowerCase();
        if (!normalized) return void 0;
        return pgClient.findOneBy("Customers", "email", normalized);
      },
      async getCustomerById(id) {
        return pgClient.getById("Customers", id);
      },
      async createCustomer(data) {
        return pgClient.append("Customers", data);
      },
      async updateCustomer(id, data) {
        return pgClient.update("Customers", id, data);
      },
      async getCustomerOrders(phone) {
        const normalized = phone.replace(/\s/g, "");
        const allOrders = await pgClient.getAll("Orders");
        return decorateOrders(allOrders.filter((o) => o.customerPhone === normalized));
      },
      async getOrdersByCustomerId(customerId) {
        const allOrders = await pgClient.getAll("Orders");
        return decorateOrders(allOrders.filter((o) => o.customerId === customerId));
      },
      async getAllCustomersWithOrderCounts() {
        const allCustomers = await pgClient.getAll("Customers");
        const allOrders = await pgClient.getAll("Orders");
        return allCustomers.map((c) => {
          const customerOrders = allOrders.filter((o) => o.customerPhone === c.phone).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          return {
            ...c,
            orderCount: customerOrders.length,
            lastOrderDate: customerOrders.length > 0 ? customerOrders[0].createdAt : null
          };
        }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      // ── OTP (in-memory) ────────────────────────────────────────────────────
      _otpStore: /* @__PURE__ */ new Map(),
      _otpIdCounter: 0,
      async createOtp(phone) {
        const normalized = phone.replace(/\s/g, "");
        for (const [key, val] of this._otpStore) {
          if (val.phone === normalized && !val.isVerified) this._otpStore.delete(key);
        }
        const otpCode = String(Math.floor(1e3 + Math.random() * 9e3));
        const id = ++this._otpIdCounter;
        const expiresAt = new Date(Date.now() + 5 * 60 * 1e3);
        this._otpStore.set(String(id), { id, phone: normalized, otpCode, expiresAt, attempts: 0, isVerified: false, createdAt: /* @__PURE__ */ new Date() });
        return { otpCode, id };
      },
      async verifyOtp(phone, code) {
        const normalized = phone.replace(/\s/g, "");
        let found = null;
        let foundKey = null;
        for (const [key, val] of this._otpStore) {
          if (val.phone === normalized && val.otpCode === code && !val.isVerified) {
            if (!found || val.createdAt > found.createdAt) {
              found = val;
              foundKey = key;
            }
          }
        }
        if (!found) return false;
        if (found.attempts >= 5) return false;
        if (/* @__PURE__ */ new Date() > found.expiresAt) return false;
        found.isVerified = true;
        return true;
      },
      async incrementOtpAttempts(phone) {
        const normalized = phone.replace(/\s/g, "");
        let latest = null;
        for (const val of this._otpStore.values()) {
          if (val.phone === normalized && !val.isVerified) {
            if (!latest || val.createdAt > latest.createdAt) latest = val;
          }
        }
        if (latest) latest.attempts++;
      },
      async getRecentOtpCount(phone) {
        const normalized = phone.replace(/\s/g, "");
        const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1e3);
        let count = 0;
        for (const val of this._otpStore.values()) {
          if (val.phone === normalized && val.createdAt > tenMinutesAgo) count++;
        }
        return count;
      },
      // ── Customer Tokens (JWT-based, stateless) ─────────────────────────────
      _getCustomerTokenSecret() {
        if (process.env.SESSION_SECRET) return "customer_" + process.env.SESSION_SECRET;
        if (!globalThis.__customerTokenSecret) {
          globalThis.__customerTokenSecret = import_crypto.default.randomBytes(32).toString("hex");
        }
        return globalThis.__customerTokenSecret;
      },
      async createCustomerToken(phone) {
        const normalized = phone.replace(/\s/g, "");
        const ttlMs = 7 * 24 * 60 * 60 * 1e3;
        const payload = JSON.stringify({ phone: normalized, exp: Date.now() + ttlMs });
        const payloadB64 = Buffer.from(payload).toString("base64url");
        const secret = this._getCustomerTokenSecret();
        const sig = import_crypto.default.createHmac("sha256", secret).update(payloadB64).digest("base64url");
        return `${payloadB64}.${sig}`;
      },
      async getCustomerByToken(token) {
        const parts = token.split(".");
        if (parts.length !== 2) return null;
        const [payloadB64, sig] = parts;
        const secret = this._getCustomerTokenSecret();
        const expectedSig = import_crypto.default.createHmac("sha256", secret).update(payloadB64).digest("base64url");
        const sigBuf = Buffer.from(sig);
        const expectedBuf = Buffer.from(expectedSig);
        if (sigBuf.length !== expectedBuf.length || !import_crypto.default.timingSafeEqual(sigBuf, expectedBuf)) return null;
        try {
          const payload = JSON.parse(Buffer.from(payloadB64, "base64url").toString());
          if (Date.now() > payload.exp) return null;
          const customer = await pgClient.findOneBy("Customers", "phone", payload.phone);
          return customer || null;
        } catch {
          return null;
        }
      },
      async deleteCustomerToken(_token) {
      },
      // ── Feature 1: Companies ────────────────────────────────────────────────
      async getAllCompanies() {
        const rows = await pgClient.getAll("Companies");
        return rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      async getCompanyById(id) {
        return pgClient.getById("Companies", id);
      },
      async createCompany(data) {
        return pgClient.append("Companies", data);
      },
      async updateCompany(id, data) {
        return pgClient.update("Companies", id, data);
      },
      async deleteCompany(id) {
        await pgClient.remove("Companies", id);
      },
      // ── Kitchens (fulfilment centres) ───────────────────────────────────────
      async getKitchens() {
        const rows = await pgClient.getAll("Kitchens");
        return rows.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
      },
      async getKitchen(id) {
        return pgClient.getById("Kitchens", id);
      },
      async createKitchen(data) {
        return pgClient.append("Kitchens", data);
      },
      async updateKitchen(id, data) {
        return pgClient.update("Kitchens", id, data);
      },
      async deleteKitchen(id) {
        await pgClient.remove("Kitchens", id);
      },
      // ── Feature 3: Kitchen Inventory ────────────────────────────────────────
      async getKitchenInventory() {
        const rows = await pgClient.getAll("KitchenInventory");
        return rows.sort((a, b) => (a.itemName || "").localeCompare(b.itemName || ""));
      },
      async createKitchenItem(data) {
        return pgClient.append("KitchenInventory", data);
      },
      async updateKitchenItem(id, data) {
        return pgClient.update("KitchenInventory", id, { ...data, updatedAt: (/* @__PURE__ */ new Date()).toISOString() });
      },
      async deleteKitchenItem(id) {
        await pgClient.remove("KitchenInventory", id);
      },
      async getKitchenOrders() {
        const rows = await pgClient.getAll("KitchenOrders");
        return rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      async createKitchenOrder(data) {
        return pgClient.append("KitchenOrders", data);
      },
      async updateKitchenOrder(id, data) {
        return pgClient.update("KitchenOrders", id, { ...data, updatedAt: (/* @__PURE__ */ new Date()).toISOString() });
      },
      // ── Feature 4: Expense Management ───────────────────────────────────────
      async getExpenseConfigs() {
        const rows = await pgClient.getAll("ExpenseConfig");
        return rows.sort((a, b) => (a.department || "").localeCompare(b.department || ""));
      },
      async getExpenseConfigsByCompany(companyId) {
        return pgClient.findBy("ExpenseConfig", "companyId", companyId);
      },
      async createExpenseConfig(data) {
        return pgClient.append("ExpenseConfig", data);
      },
      async updateExpenseConfig(id, data) {
        return pgClient.update("ExpenseConfig", id, { ...data, updatedAt: (/* @__PURE__ */ new Date()).toISOString() });
      },
      async deleteExpenseConfig(id) {
        await pgClient.remove("ExpenseConfig", id);
      },
      // ── Feature 5: Loyalty Program ──────────────────────────────────────────
      async getLoyaltyAccounts() {
        const rows = await pgClient.getAll("LoyaltyAccounts");
        return rows.sort((a, b) => (b.pointsBalance || 0) - (a.pointsBalance || 0));
      },
      async getLoyaltyByCustomer(customerId) {
        return pgClient.findOneBy("LoyaltyAccounts", "customerId", customerId);
      },
      async getOrCreateLoyaltyAccount(customerId) {
        const existing = await pgClient.findOneBy("LoyaltyAccounts", "customerId", customerId);
        if (existing) return existing;
        const referralCode = import_crypto.default.randomBytes(4).toString("hex").toUpperCase();
        return pgClient.append("LoyaltyAccounts", { customerId, referralCode, pointsBalance: 0, tier: "Silver", totalOrders: 0, totalSpend: 0 });
      },
      async updateLoyaltyAccount(id, data) {
        return pgClient.update("LoyaltyAccounts", id, { ...data, updatedAt: (/* @__PURE__ */ new Date()).toISOString() });
      },
      async addLoyaltyPoints(customerId, points, spendAmount) {
        const account = await this.getOrCreateLoyaltyAccount(customerId);
        const newBalance = (account.pointsBalance || 0) + points;
        const newSpend = (account.totalSpend || 0) + spendAmount;
        const newOrders = (account.totalOrders || 0) + 1;
        const tier = newSpend >= 5e4 ? "Platinum" : newSpend >= 2e4 ? "Gold" : "Silver";
        return pgClient.update("LoyaltyAccounts", account.id, {
          pointsBalance: newBalance,
          totalSpend: newSpend,
          totalOrders: newOrders,
          tier,
          updatedAt: (/* @__PURE__ */ new Date()).toISOString()
        });
      },
      // ── Feature 6: Live Events ──────────────────────────────────────────────
      async getLiveEvents() {
        const rows = await pgClient.getAll("LiveEvents");
        return rows.sort((a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime());
      },
      async getLiveEventByOrder(orderId) {
        return pgClient.findOneBy("LiveEvents", "orderId", orderId);
      },
      async createLiveEvent(data) {
        return pgClient.append("LiveEvents", { ...data, updatedAt: (/* @__PURE__ */ new Date()).toISOString() });
      },
      async updateLiveEvent(id, data) {
        return pgClient.update("LiveEvents", id, { ...data, updatedAt: (/* @__PURE__ */ new Date()).toISOString() });
      },
      async upsertLiveEvent(orderId, data) {
        const existing = await this.getLiveEventByOrder(orderId);
        if (existing) {
          return this.updateLiveEvent(existing.id, data);
        }
        return this.createLiveEvent({ orderId, ...data });
      },
      // ── Menu catalogue ─────────────────────────────────────────────────────
      async getMenuCategories(activeOnly = false) {
        const rows = await pgClient.getAll("MenuCategories");
        return rows.filter((r) => !activeOnly || r.active === true).sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0) || (a.name || "").localeCompare(b.name || ""));
      },
      async createMenuCategory(data) {
        return pgClient.append("MenuCategories", data);
      },
      async updateMenuCategory(id, data) {
        return pgClient.update("MenuCategories", id, data);
      },
      async deleteMenuCategory(id) {
        await pgClient.remove("MenuCategories", id);
      },
      async getMenuItems(activeOnly = false) {
        const rows = await pgClient.getAll("MenuItems");
        return rows.filter((r) => !activeOnly || r.active === true && r.available === true).sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0) || (a.name || "").localeCompare(b.name || ""));
      },
      async createMenuItem(data) {
        return pgClient.append("MenuItems", data);
      },
      async updateMenuItem(id, data) {
        return pgClient.update("MenuItems", id, data);
      },
      async deleteMenuItem(id) {
        await pgClient.remove("MenuItems", id);
      },
      // ── Tastings & credits ─────────────────────────────────────────────────
      async getTastings() {
        const rows = await pgClient.getAll("Tastings");
        return rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      async getTastingsByPhone(phone) {
        const rows = await pgClient.findBy("Tastings", "customerPhone", phone.replace(/\s/g, ""));
        return rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      async getTastingsByCustomerId(customerId) {
        const rows = await pgClient.findBy("Tastings", "customerId", customerId);
        return rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      async getTasting(id) {
        return pgClient.getById("Tastings", id);
      },
      async createTasting(data) {
        return pgClient.append("Tastings", data);
      },
      async updateTasting(id, data) {
        return pgClient.update("Tastings", id, data);
      },
      async getTastingCredits() {
        const rows = await pgClient.getAll("TastingCredits");
        return rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      async getTastingCreditsByPhone(phone) {
        return pgClient.findBy("TastingCredits", "customerPhone", phone.replace(/\s/g, ""));
      },
      async getTastingCreditsByCustomerId(customerId) {
        return pgClient.findBy("TastingCredits", "customerId", customerId);
      },
      async createTastingCredit(data) {
        return pgClient.append("TastingCredits", data);
      },
      async updateTastingCredit(id, data) {
        return pgClient.update("TastingCredits", id, data);
      },
      // ── Quotations ─────────────────────────────────────────────────────────
      async getQuotations() {
        const rows = await pgClient.getAll("Quotations");
        return rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      async getQuotationsByPhone(phone) {
        const rows = await pgClient.findBy("Quotations", "customerPhone", phone.replace(/\s/g, ""));
        return rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      async getQuotationsByCustomerId(customerId) {
        const rows = await pgClient.findBy("Quotations", "customerId", customerId);
        return rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      async getQuotation(id) {
        return pgClient.getById("Quotations", id);
      },
      async createQuotation(data) {
        return pgClient.append("Quotations", data);
      },
      async updateQuotation(id, data) {
        return pgClient.update("Quotations", id, data);
      },
      // ── Saved menus (customer menu builder) ────────────────────────────────
      async getSavedMenusByCustomerId(customerId) {
        const rows = await pgClient.findBy("SavedMenus", "customerId", customerId);
        return rows.sort((a, b) => new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime()).slice(0, 20);
      },
      async getSavedMenu(id) {
        return pgClient.getById("SavedMenus", id);
      },
      async createSavedMenu(data) {
        return pgClient.append("SavedMenus", data);
      },
      async updateSavedMenu(id, data) {
        return pgClient.update("SavedMenus", id, data);
      },
      async deleteSavedMenu(id) {
        await pgClient.remove("SavedMenus", id);
      },
      // ── Refunds ────────────────────────────────────────────────────────────
      async getRefunds() {
        const rows = await pgClient.getAll("Refunds");
        return rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      async getRefundsByPhone(phone) {
        return pgClient.findBy("Refunds", "customerPhone", phone.replace(/\s/g, ""));
      },
      async getRefundsByCustomerId(customerId) {
        return pgClient.findBy("Refunds", "customerId", customerId);
      },
      async getRefund(id) {
        return pgClient.getById("Refunds", id);
      },
      async createRefund(data) {
        return pgClient.append("Refunds", data);
      },
      async updateRefund(id, data) {
        return pgClient.update("Refunds", id, data);
      },
      // ── Coupons ────────────────────────────────────────────────────────────
      async getCoupons() {
        const rows = await pgClient.getAll("Coupons");
        return rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      async getActiveCoupons() {
        const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
        return (await this.getCoupons()).filter((c) => c.active === true && (!c.expiresAt || c.expiresAt >= today));
      },
      async findCouponByCode(code) {
        const rows = await pgClient.getAll("Coupons");
        return rows.find((c) => String(c.code || "").toUpperCase() === code.trim().toUpperCase());
      },
      async createCoupon(data) {
        return pgClient.append("Coupons", { ...data, code: String(data.code || "").toUpperCase() });
      },
      async updateCoupon(id, data) {
        return pgClient.update("Coupons", id, data);
      },
      async deleteCoupon(id) {
        await pgClient.remove("Coupons", id);
      },
      // ── Reviews ────────────────────────────────────────────────────────────
      async getReviews(approvedOnly = false) {
        const rows = await pgClient.getAll("Reviews");
        return rows.filter((r) => !approvedOnly || r.status === "approved").sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      async createReview(data) {
        return pgClient.append("Reviews", data);
      },
      async updateReview(id, data) {
        return pgClient.update("Reviews", id, data);
      },
      async deleteReview(id) {
        await pgClient.remove("Reviews", id);
      },
      // ── Dish reviews ───────────────────────────────────────────────────────
      async getDishReviews(approvedOnly = false) {
        const rows = await pgClient.getAll("DishReviews");
        return rows.filter((r) => !approvedOnly || r.status === "approved").sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      async getDishReviewsByPhone(phone) {
        const rows = await pgClient.getAll("DishReviews");
        const normalized = phone.replace(/\s/g, "");
        return rows.filter((r) => r.customerPhone === normalized).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      async getDishReviewsByCustomerId(customerId) {
        const rows = await pgClient.findBy("DishReviews", "customerId", customerId);
        return rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      async getReviewsByCustomerId(customerId) {
        const rows = await pgClient.findBy("Reviews", "customerId", customerId);
        return rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      async getDishRatingSummary() {
        const rows = await pgClient.getAll("DishReviews");
        const summary = /* @__PURE__ */ new Map();
        for (const row of rows) {
          if (row.status !== "approved") continue;
          const current = summary.get(row.dishName) || { total: 0, count: 0 };
          current.total += Number(row.rating) || 0;
          current.count += 1;
          summary.set(row.dishName, current);
        }
        return [...summary.entries()].map(([dishName, s]) => ({ dishName, count: s.count, averageRating: Math.round(s.total / s.count * 10) / 10 })).sort((a, b) => b.count - a.count);
      },
      async createDishReview(data) {
        return pgClient.append("DishReviews", data);
      },
      async updateDishReview(id, data) {
        return pgClient.update("DishReviews", id, data);
      },
      async deleteDishReview(id) {
        await pgClient.remove("DishReviews", id);
      },
      // ── Addresses ──────────────────────────────────────────────────────────
      async getAddressesByPhone(phone) {
        return pgClient.findBy("Addresses", "customerPhone", phone.replace(/\s/g, ""));
      },
      async getAddressesByCustomerId(customerId) {
        return pgClient.findBy("Addresses", "customerId", customerId);
      },
      async createAddress(data) {
        return pgClient.append("Addresses", data);
      },
      async updateAddress(id, data) {
        return pgClient.update("Addresses", id, data);
      },
      async deleteAddress(id) {
        await pgClient.remove("Addresses", id);
      },
      // ── Notifications ──────────────────────────────────────────────────────
      async getNotifications(phone) {
        const rows = await pgClient.getAll("Notifications");
        const filtered = phone ? rows.filter((n) => n.audience === "all" || n.customerPhone === phone.replace(/\s/g, "")) : rows;
        return filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      async getNotificationsByCustomerId(customerId) {
        const rows = await pgClient.getAll("Notifications");
        const filtered = rows.filter((n) => n.audience === "all" || n.customerId === customerId);
        return filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      async createNotification(data) {
        const payload = { ...data };
        if (!payload.customerId && payload.customerPhone) {
          const normalized = String(payload.customerPhone).replace(/\s/g, "");
          const owner = await pgClient.findOneBy("Customers", "phone", normalized);
          if (owner) payload.customerId = owner.id;
        }
        return pgClient.append("Notifications", payload);
      },
      async updateNotification(id, data) {
        return pgClient.update("Notifications", id, data);
      },
      async deleteNotification(id) {
        await pgClient.remove("Notifications", id);
      },
      // ── Support tickets ────────────────────────────────────────────────────
      async getSupportTickets(phone) {
        const rows = phone ? await pgClient.findBy("SupportTickets", "customerPhone", phone.replace(/\s/g, "")) : await pgClient.getAll("SupportTickets");
        return rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      async getSupportTicketsByCustomerId(customerId) {
        const rows = await pgClient.findBy("SupportTickets", "customerId", customerId);
        return rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      async createSupportTicket(data) {
        return pgClient.append("SupportTickets", data);
      },
      async updateSupportTicket(id, data) {
        return pgClient.update("SupportTickets", id, data);
      },
      async deleteSupportTicket(id) {
        await pgClient.remove("SupportTickets", id);
      },
      // ── Event expenses / profitability ─────────────────────────────────────
      async getEventExpenses() {
        const rows = await pgClient.getAll("EventExpenses");
        return rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      async getEventExpensesByOrder(orderId) {
        return pgClient.findBy("EventExpenses", "orderId", orderId);
      },
      async createEventExpense(data) {
        return pgClient.append("EventExpenses", data);
      },
      async updateEventExpense(id, data) {
        return pgClient.update("EventExpenses", id, data);
      },
      async deleteEventExpense(id) {
        await pgClient.remove("EventExpenses", id);
      },
      async getProfitability() {
        const orders2 = await pgClient.getAll("Orders");
        const expenses = await pgClient.getAll("EventExpenses");
        return orders2.map((o) => {
          const eventExpenses2 = expenses.filter((e) => String(e.orderId) === String(o.id));
          const actualExpenses = eventExpenses2.reduce((s, e) => s + (e.amount || 0), 0);
          const estimated = (o.estimatedRawCost || 0) + (o.staffCost || 0) + (o.transportCost || 0);
          const totalExpenses = actualExpenses || estimated;
          const profit = (o.totalAmount || 0) - totalExpenses;
          return {
            orderId: o.id,
            customerName: o.customerName,
            eventDate: o.eventDate,
            guestCount: o.guestCount,
            revenue: o.totalAmount || 0,
            estimatedExpenses: estimated,
            actualExpenses,
            totalExpenses,
            profit,
            margin: o.totalAmount ? Math.round(profit / o.totalAmount * 100) : 0,
            revenuePerGuest: o.guestCount ? Math.round((o.totalAmount || 0) / o.guestCount) : 0,
            costPerGuest: o.guestCount ? Math.round(totalExpenses / o.guestCount) : 0,
            status: o.status
          };
        }).sort((a, b) => new Date(b.eventDate).getTime() - new Date(a.eventDate).getTime());
      },
      // ── Suppliers / ingredients / procurement ──────────────────────────────
      async getSuppliers() {
        return (await pgClient.getAll("Suppliers")).sort((a, b) => (a.name || "").localeCompare(b.name || ""));
      },
      async createSupplier(data) {
        return pgClient.append("Suppliers", data);
      },
      async updateSupplier(id, data) {
        return pgClient.update("Suppliers", id, data);
      },
      async deleteSupplier(id) {
        await pgClient.remove("Suppliers", id);
      },
      async getIngredients() {
        return (await pgClient.getAll("Ingredients")).sort((a, b) => (a.name || "").localeCompare(b.name || ""));
      },
      async createIngredient(data) {
        return pgClient.append("Ingredients", data);
      },
      async updateIngredient(id, data) {
        return pgClient.update("Ingredients", id, data);
      },
      async deleteIngredient(id) {
        await pgClient.remove("Ingredients", id);
      },
      async getPurchaseOrders() {
        return (await pgClient.getAll("PurchaseOrders")).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      async createPurchaseOrder(data) {
        return pgClient.append("PurchaseOrders", data);
      },
      async updatePurchaseOrder(id, data) {
        return pgClient.update("PurchaseOrders", id, data);
      },
      async deletePurchaseOrder(id) {
        await pgClient.remove("PurchaseOrders", id);
      },
      // ── Staff / attendance / delivery ──────────────────────────────────────
      async getStaff() {
        return (await pgClient.getAll("Staff")).sort((a, b) => (a.name || "").localeCompare(b.name || ""));
      },
      async createStaff(data) {
        return pgClient.append("Staff", data);
      },
      async updateStaff(id, data) {
        return pgClient.update("Staff", id, data);
      },
      async deleteStaff(id) {
        await pgClient.remove("Staff", id);
      },
      async getAttendance() {
        return (await pgClient.getAll("Attendance")).sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
      },
      async createAttendance(data) {
        return pgClient.append("Attendance", data);
      },
      async updateAttendance(id, data) {
        return pgClient.update("Attendance", id, data);
      },
      async deleteAttendance(id) {
        await pgClient.remove("Attendance", id);
      },
      async getDeliveries() {
        return (await pgClient.getAll("Deliveries")).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },
      async createDelivery(data) {
        return pgClient.append("Deliveries", data);
      },
      async updateDelivery(id, data) {
        return pgClient.update("Deliveries", id, data);
      },
      async deleteDelivery(id) {
        await pgClient.remove("Deliveries", id);
      }
    };
  }
});

// server/handler.ts
var handler_exports = {};
__export(handler_exports, {
  default: () => handler
});
module.exports = __toCommonJS(handler_exports);

// server/app.ts
var import_express = __toESM(require("express"), 1);
var import_helmet = __toESM(require("helmet"), 1);
var import_express_rate_limit = __toESM(require("express-rate-limit"), 1);
var import_drizzle_orm8 = require("drizzle-orm");

// server/routes.ts
init_storage();

// server/replit_integrations/auth/replitAuth.ts
var import_crypto3 = __toESM(require("crypto"), 1);
var import_bcryptjs = __toESM(require("bcryptjs"), 1);

// server/replit_integrations/auth/storage.ts
init_pgClient();
var import_crypto2 = __toESM(require("crypto"), 1);
function rowToUser(row) {
  return {
    id: String(row.id),
    username: row.username || "",
    password: row.password || "",
    email: row.email || "",
    firstName: row.firstName || null,
    lastName: row.lastName || null,
    profileImageUrl: row.profileImageUrl || null,
    role: row.role || "user",
    adminRole: row.adminRole || "kitchen_staff",
    status: row.status || "active",
    mustChangePassword: row.mustChangePassword === true,
    deletedAt: row.deletedAt ? new Date(row.deletedAt) : null,
    createdAt: row.createdAt ? new Date(row.createdAt) : /* @__PURE__ */ new Date(),
    updatedAt: row.updatedAt ? new Date(row.updatedAt) : /* @__PURE__ */ new Date()
  };
}
var AuthStorage = class {
  async getUser(id) {
    const row = await pgClient.findOneBy("Users", "id", id);
    return row ? rowToUser(row) : void 0;
  }
  async getUserByUsername(username) {
    const row = await pgClient.findOneBy("Users", "username", username);
    return row ? rowToUser(row) : void 0;
  }
  async getUserByUsernameOrEmail(credential) {
    const needle = String(credential || "").trim().toLowerCase();
    const rows = await pgClient.getAll("Users");
    const row = rows.find(
      (r) => String(r.username || "").trim().toLowerCase() === needle || String(r.email || "").trim().toLowerCase() === needle
    );
    return row ? rowToUser(row) : void 0;
  }
  async upsertUser(userData) {
    if (userData.id) {
      const existing = await this.getUser(userData.id);
      if (existing) {
        const updated = await pgClient.update("Users", userData.id, {
          ...userData,
          updatedAt: (/* @__PURE__ */ new Date()).toISOString()
        });
        return rowToUser(updated);
      }
    }
    const id = userData.id || import_crypto2.default.randomUUID();
    const row = await pgClient.append("Users", {
      ...userData,
      id,
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    }, false);
    return rowToUser(row);
  }
  async getAllUsers() {
    const rows = await pgClient.getAll("Users");
    return rows.filter((row) => !row.deletedAt).map(rowToUser);
  }
  async updateUserRole(id, role) {
    const updated = await pgClient.update("Users", id, {
      role,
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    });
    return updated ? rowToUser(updated) : void 0;
  }
  async updateUserPassword(id, passwordHash) {
    const updated = await pgClient.update("Users", id, {
      password: passwordHash,
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    });
    return updated ? rowToUser(updated) : void 0;
  }
  async deleteUser(id) {
    await pgClient.remove("Users", id);
  }
};
var authStorage = new AuthStorage();

// server/replit_integrations/auth/replitAuth.ts
init_env();

// server/admin-rbac.ts
var ADMIN_ROLES = [
  "super_admin",
  "operations_manager",
  "kitchen_staff",
  "finance_manager"
];
var MODULE_ACCESS = {
  super_admin: "*",
  operations_manager: [
    "extra-menu-items",
    "packages",
    "kitchen-orders",
    "orders",
    "kitchens",
    "kitchen-inventory",
    "testimonials",
    "companies",
    "menu",
    "reviews",
    "notifications"
  ],
  kitchen_staff: ["kitchen-orders", "orders", "kitchens", "kitchen-inventory"],
  finance_manager: ["companies", "expenses", "refunds", "packages"]
};
function resolveAdminRole(user) {
  if (!user) return null;
  if (user.deletedAt) return null;
  if (user.status && user.status !== "active") return null;
  if (user.role !== "admin") return null;
  return ADMIN_ROLES.includes(user.adminRole) ? user.adminRole : "super_admin";
}
function canAccessModule(role, module2) {
  if (!role) return false;
  const allowed = MODULE_ACCESS[role];
  return allowed === "*" || allowed.includes(module2);
}
var PATH_MODULES = {
  "packages": "packages",
  "orders": "orders",
  "kitchen-orders": "kitchen-orders",
  "kitchens": "kitchens",
  "kitchen-inventory": "kitchen-inventory",
  "testimonials": "testimonials",
  "companies": "companies",
  "expenses": "expenses",
  "users": "users",
  "admin/users": "users",
  "refunds": "refunds",
  "reviews": "reviews",
  "dish-reviews": "reviews",
  "extra-menu-items": "extra-menu-items",
  "kitchen/inventory": "kitchen-inventory",
  "kitchen/orders": "kitchen-orders"
};
function moduleForApiPath(rawPath) {
  const path3 = String(rawPath || "").replace(/^\/+/, "").replace(/^api\//, "");
  const segments = path3.split("/").filter(Boolean);
  if (!segments.length) return null;
  if (segments[0] === "admin" && segments[1]) {
    return PATH_MODULES[`admin/${segments[1]}`] ?? null;
  }
  if (segments[1] && PATH_MODULES[`${segments[0]}/${segments[1]}`]) {
    return PATH_MODULES[`${segments[0]}/${segments[1]}`];
  }
  return PATH_MODULES[segments[0]] ?? null;
}
function auditIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(",")[0];
  const ip = (raw || req.ip || "").trim();
  if (!ip) return null;
  const cleaned = ip.replace(/^::ffff:/, "").replace(/:\d+$/, "");
  return cleaned || null;
}

// server/replit_integrations/auth/replitAuth.ts
function deriveSecret(base) {
  return import_crypto3.default.createHash("sha256").update(base).digest("hex").slice(0, 64);
}
function getJwtSecret() {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16) {
    return process.env.SESSION_SECRET;
  }
  const dbUrl = getDatabaseUrl();
  if (dbUrl) {
    return deriveSecret(dbUrl + "|jwt");
  }
  return deriveSecret("zaykabox-default-jwt-secret");
}
function timingSafeEqual(a, b) {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return import_crypto3.default.timingSafeEqual(bufA, bufB);
}
function createToken(userId, role, ttlMs) {
  const payload = JSON.stringify({ userId, role, iat: Date.now(), exp: Date.now() + ttlMs });
  const payloadB64 = Buffer.from(payload).toString("base64url");
  const sig = import_crypto3.default.createHmac("sha256", getJwtSecret()).update(payloadB64).digest("base64url");
  return `${payloadB64}.${sig}`;
}
function verifyToken(token) {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts;
  const expectedSig = import_crypto3.default.createHmac("sha256", getJwtSecret()).update(payloadB64).digest("base64url");
  if (!timingSafeEqual(sig, expectedSig)) return null;
  try {
    const payload = JSON.parse(Buffer.from(payloadB64, "base64url").toString());
    if (Date.now() > payload.exp) return null;
    return { userId: payload.userId, role: payload.role };
  } catch {
    return null;
  }
}
async function getUserFromRequest(req) {
  const authHeader = req.headers?.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7);
    const decoded = verifyToken(token);
    if (decoded) {
      const user = await authStorage.getUser(decoded.userId);
      if (user) return user;
    }
  }
  return null;
}
async function setupAuth(app) {
  app.post("/api/login", async (req, res) => {
    const { username, password } = req.body || {};
    if (!username || !password) {
      return res.status(400).json({ message: "Username and password are required" });
    }
    let user;
    try {
      user = await authStorage.getUserByUsernameOrEmail(username);
    } catch (error) {
      console.error("Login lookup error:", error);
      if (!getDatabaseUrl()) {
        return res.status(503).json({
          message: "The server has no database configured. Add DATABASE_URL to the hosting environment and redeploy."
        });
      }
      return res.status(500).json({ message: "Authentication service temporarily unavailable" });
    }
    if (!user || !user.password) {
      console.warn("Login failed: user not found for credential:", username);
      return res.status(401).json({ message: "Invalid username or password" });
    }
    let isValid;
    if (/^\$2[aby]\$/.test(user.password)) {
      isValid = await import_bcryptjs.default.compare(password, user.password);
    } else {
      const stored = Buffer.from(String(user.password));
      const supplied = Buffer.from(String(password));
      isValid = stored.length === supplied.length && import_crypto3.default.timingSafeEqual(stored, supplied);
      if (isValid) {
        try {
          await authStorage.updateUserPassword(user.id, await import_bcryptjs.default.hash(password, 10));
          console.warn("Upgraded legacy plain-text password to bcrypt for user:", username);
        } catch (e) {
          console.warn("Password upgrade failed for user:", username, e.message);
        }
      }
    }
    if (!isValid) {
      console.warn("Login failed: wrong password for user:", username);
      return res.status(401).json({ message: "Invalid username or password" });
    }
    const tokenTtl = 7 * 24 * 60 * 60 * 1e3;
    const token = createToken(user.id, user.role, tokenTtl);
    const { password: _, ...safeUser } = user;
    res.json({ ...safeUser, token });
  });
  app.post("/api/logout", (_req, res) => {
    res.json({ message: "Logged out" });
  });
  app.get("/api/logout", (_req, res) => {
    res.redirect("/admin");
  });
}
var isAuthenticated = async (req, res, next) => {
  const user = await getUserFromRequest(req);
  if (!user) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  req.user = user;
  return next();
};
var isAdmin = async (req, res, next) => {
  const user = await getUserFromRequest(req);
  if (!user) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const role = resolveAdminRole(user);
  if (!role) {
    return res.status(403).json({ message: "Access denied. Admin role required." });
  }
  const requiredModule = moduleForApiPath(req.path);
  if (requiredModule && !canAccessModule(role, requiredModule)) {
    return res.status(403).json({ message: `Access denied. Your role cannot manage ${requiredModule}.` });
  }
  req.user = user;
  req.adminRole = role;
  return next();
};

// server/replit_integrations/auth/routes.ts
var import_bcryptjs2 = __toESM(require("bcryptjs"), 1);
var USER_STATUSES = ["active", "suspended"];
function isAdminRole(value) {
  return typeof value === "string" && ADMIN_ROLES.includes(value);
}
function effectiveAdminRole(user) {
  return isAdminRole(user.adminRole) ? user.adminRole : "super_admin";
}
async function wouldRemoveLastSuperAdmin(target, nextRole, nextAdminRole, nextStatus) {
  if (target.role !== "admin" || effectiveAdminRole(target) !== "super_admin") return false;
  const stillSuper = nextRole === "admin" && nextAdminRole === "super_admin" && nextStatus === "active";
  if (stillSuper) return false;
  const admins = await authStorage.getAllUsers();
  const remaining = admins.filter(
    (u) => u.id !== target.id && u.role === "admin" && effectiveAdminRole(u) === "super_admin" && (!u.status || u.status === "active")
  );
  return remaining.length === 0;
}
function registerAuthRoutes(app) {
  app.get("/api/auth/user", isAuthenticated, async (req, res) => {
    try {
      const { password: _, ...safeUser } = req.user;
      res.json(safeUser);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });
  app.get("/api/admin/users", isAdmin, async (_req, res) => {
    try {
      const allUsers = await authStorage.getAllUsers();
      const safeUsers = allUsers.map(({ password: _, ...u }) => u);
      res.json(safeUsers);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });
  app.post("/api/admin/users", isAdmin, async (req, res) => {
    try {
      const { username, password, email, firstName, lastName, role, adminRole, status } = req.body || {};
      if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
      }
      if (password.length < 6) {
        return res.status(400).json({ message: "Password must be at least 6 characters" });
      }
      const normalizedUsername = String(username).trim();
      const existing = await authStorage.getUserByUsername(normalizedUsername);
      if (existing) {
        return res.status(400).json({ message: "Username already taken" });
      }
      const safeRole = role === "admin" ? "admin" : "user";
      if (safeRole === "admin" && adminRole !== void 0 && !isAdminRole(adminRole)) {
        return res.status(400).json({ message: "Unknown admin role." });
      }
      if (status !== void 0 && !USER_STATUSES.includes(status)) {
        return res.status(400).json({ message: "Unknown user status." });
      }
      const hashedPassword = await import_bcryptjs2.default.hash(password, 10);
      const user = await authStorage.upsertUser({
        username: normalizedUsername,
        password: hashedPassword,
        email: email ? String(email).trim().toLowerCase() : null,
        firstName: firstName || null,
        lastName: lastName || null,
        role: safeRole,
        ...safeRole === "admin" ? { adminRole: isAdminRole(adminRole) ? adminRole : "operations_manager" } : {},
        status: USER_STATUSES.includes(status) ? status : "active"
      });
      const { password: _, ...safeUser } = user;
      res.status(201).json(safeUser);
    } catch (error) {
      console.error("Error creating user:", error);
      res.status(500).json({ message: "Failed to create user" });
    }
  });
  app.patch("/api/admin/users/:id", isAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const { role, password, firstName, lastName, email, adminRole, status } = req.body;
      const user = await authStorage.getUser(id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      if (adminRole !== void 0 && !isAdminRole(adminRole)) {
        return res.status(400).json({ message: "Unknown admin role." });
      }
      if (status !== void 0 && !USER_STATUSES.includes(status)) {
        return res.status(400).json({ message: "Unknown user status." });
      }
      const nextRole = role ?? user.role;
      const nextAdminRole = isAdminRole(adminRole) ? adminRole : effectiveAdminRole(user);
      const nextStatus = status ?? user.status ?? "active";
      if (await wouldRemoveLastSuperAdmin(user, nextRole, nextAdminRole, nextStatus)) {
        return res.status(400).json({ message: "At least one active super admin is required" });
      }
      const updates = { updatedAt: /* @__PURE__ */ new Date() };
      if (role) updates.role = role === "admin" ? "admin" : "user";
      if (firstName !== void 0) updates.firstName = firstName;
      if (lastName !== void 0) updates.lastName = lastName;
      if (email !== void 0) updates.email = email;
      if (status !== void 0) updates.status = status;
      if (nextRole === "admin" && adminRole !== void 0) updates.adminRole = adminRole;
      if (password) {
        if (password.length < 6) {
          return res.status(400).json({ message: "Password must be at least 6 characters" });
        }
        updates.password = await import_bcryptjs2.default.hash(password, 10);
      }
      const updated = await authStorage.upsertUser({ ...user, ...updates });
      const { password: _, ...safeUser } = updated;
      res.json(safeUser);
    } catch (error) {
      console.error("Error updating user:", error);
      res.status(500).json({ message: "Failed to update user" });
    }
  });
  app.delete("/api/admin/users/:id", isAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      if (id === req.user.id) {
        return res.status(400).json({ message: "Cannot delete your own account" });
      }
      const target = await authStorage.getUser(id);
      if (!target) {
        return res.status(404).json({ message: "User not found" });
      }
      if (await wouldRemoveLastSuperAdmin(target, "user", effectiveAdminRole(target), "suspended")) {
        return res.status(400).json({ message: "Cannot delete the last active super admin" });
      }
      await authStorage.deleteUser(id);
      res.json({ message: "User deleted" });
    } catch (error) {
      console.error("Error deleting user:", error);
      res.status(500).json({ message: "Failed to delete user" });
    }
  });
}

// server/admin-bulk.ts
var import_drizzle_orm3 = require("drizzle-orm");
init_db();
init_schema();
var BULK_MODULES = {
  packages: { table: packages, allowDelete: true, allowUpdate: true },
  "extra-menu-items": { table: extraMenuItems, allowDelete: true, allowUpdate: true },
  testimonials: { table: testimonials, allowDelete: true, allowUpdate: true },
  companies: { table: companies, allowDelete: true, allowUpdate: true },
  expenses: { table: expenseConfig, allowDelete: true, allowUpdate: true },
  "kitchen-inventory": { table: kitchenInventory, allowDelete: true, allowUpdate: true },
  kitchens: { table: kitchens, allowDelete: true, allowUpdate: true },
  "kitchen-orders": { table: kitchenOrders, allowDelete: false, allowUpdate: true },
  orders: { table: orders, allowDelete: false, allowUpdate: true }
};
function coerce(column, value) {
  if (value === null || value === void 0) return value;
  switch (column.dataType) {
    case "number":
      return typeof value === "number" ? value : Number(value);
    case "boolean":
      return typeof value === "boolean" ? value : value === "true" || value === 1 || value === "1";
    case "json":
      if (typeof value === "string") {
        const trimmed = value.trim();
        if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
          try {
            return JSON.parse(trimmed);
          } catch {
            return value;
          }
        }
      }
      return value;
    default:
      return value;
  }
}
function cleanPatch(columns, data) {
  const values = {};
  for (const [key, column] of Object.entries(columns)) {
    if (key === "id" || key === "createdAt" || key === "deletedAt") continue;
    if (data[key] === void 0) continue;
    values[key] = coerce(column, data[key]);
  }
  return values;
}
function parseIds(raw) {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 500) return null;
  const ids = raw.map((value) => Number(value));
  if (ids.some((id) => !Number.isInteger(id))) return null;
  return Array.from(new Set(ids));
}
function registerAdminBulkRoutes(app) {
  app.post("/api/admin/bulk", isAdmin, async (req, res) => {
    const role = req.adminRole;
    const body = req.body ?? {};
    const moduleName = String(body.module ?? "");
    const config = BULK_MODULES[moduleName];
    if (!config) {
      return res.status(400).json({ message: "Bulk actions are not supported for this module." });
    }
    if (!role || !canAccessModule(role, moduleName)) {
      return res.status(403).json({ message: `Your role cannot manage ${moduleName}.` });
    }
    const ids = parseIds(body.ids);
    if (!ids) {
      return res.status(400).json({ message: "Select between 1 and 500 valid IDs." });
    }
    const columns = (0, import_drizzle_orm3.getTableColumns)(config.table);
    const idColumn = columns.id;
    if (!idColumn) {
      return res.status(400).json({ message: "This module cannot be bulk-edited." });
    }
    try {
      if (body.action === "delete") {
        if (!config.allowDelete) {
          return res.status(400).json({ message: "Rows in this module cannot be deleted." });
        }
        const deletedAt = columns.deletedAt;
        const affected = await db.transaction(async (tx) => {
          if (deletedAt) {
            const values = { deletedAt: /* @__PURE__ */ new Date() };
            const rows2 = await tx.update(config.table).set(values).where((0, import_drizzle_orm3.inArray)(idColumn, ids)).returning({ id: idColumn });
            return rows2.length;
          }
          const rows = await tx.delete(config.table).where((0, import_drizzle_orm3.inArray)(idColumn, ids)).returning({ id: idColumn });
          return rows.length;
        });
        return res.json({ module: moduleName, action: "delete", affected });
      }
      if (body.action === "update") {
        if (!config.allowUpdate) {
          return res.status(400).json({ message: "Rows in this module cannot be updated." });
        }
        if (!body.data || typeof body.data !== "object" || Array.isArray(body.data)) {
          return res.status(400).json({ message: "A data object is required for bulk updates." });
        }
        const values = cleanPatch(columns, body.data);
        if (columns.updatedAt && values.updatedAt === void 0) {
          values.updatedAt = /* @__PURE__ */ new Date();
        }
        if (Object.keys(values).length === 0) {
          return res.status(400).json({ message: "No editable fields were provided." });
        }
        const affected = await db.transaction(async (tx) => {
          const rows = await tx.update(config.table).set(values).where((0, import_drizzle_orm3.inArray)(idColumn, ids)).returning({ id: idColumn });
          return rows.length;
        });
        return res.json({ module: moduleName, action: "update", affected });
      }
      return res.status(400).json({ message: "Unsupported bulk action." });
    } catch (error) {
      console.error("Bulk action failed:", error);
      return res.status(500).json({ message: "Bulk action failed. No rows were changed." });
    }
  });
  app.get("/api/admin/bulk/modules", isAdmin, (req, res) => {
    const role = req.adminRole;
    const modules = Object.keys(BULK_MODULES).filter(
      (module2) => role && canAccessModule(role, module2)
    );
    res.json({ modules });
  });
}

// server/imageValidation.ts
var MAX_URL_LENGTH = 2048;
var BLOCKED_SCHEMES = ["javascript:", "data:", "vbscript:", "blob:", "file:"];
var PRIVATE_HOST_PATTERNS = [
  /^localhost$/i,
  /^127\.\d+\.\d+\.\d+$/,
  /^0\.0\.0\.0$/,
  /^10\.\d+\.\d+\.\d+$/,
  /^172\.(1[6-9]|2\d|3[01])\.\d+\.\d+$/,
  /^192\.168\.\d+\.\d+$/,
  /^\[?::1\]?$/,
  /^metadata\.google\.internal$/i
];
function isPrivateHost(hostname) {
  return PRIVATE_HOST_PATTERNS.some((re) => re.test(hostname));
}
function validateImageUrl(url) {
  if (url === null || url === void 0 || url === "") {
    return { valid: true };
  }
  if (typeof url !== "string") {
    return { valid: false, error: "Image URL must be a string" };
  }
  const trimmed = url.trim();
  if (trimmed.length > MAX_URL_LENGTH) {
    return { valid: false, error: `Image URL exceeds maximum length of ${MAX_URL_LENGTH} characters` };
  }
  const lower = trimmed.toLowerCase();
  for (const scheme of BLOCKED_SCHEMES) {
    if (lower.startsWith(scheme)) {
      return { valid: false, error: `Image URL scheme "${scheme}" is not permitted` };
    }
  }
  if (trimmed.startsWith("/")) {
    return { valid: true };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") {
      return { valid: false, error: "Image URL must use HTTPS" };
    }
    if (isPrivateHost(parsed.hostname)) {
      return { valid: false, error: "Image URL hostname is not permitted" };
    }
    return { valid: true };
  } catch {
    return { valid: false, error: "Image URL is not a valid URL" };
  }
}
function validateImageUrls(fields) {
  for (const [field, value] of Object.entries(fields)) {
    const result = validateImageUrl(value);
    if (!result.valid) {
      return `Field "${field}": ${result.error}`;
    }
  }
  return null;
}

// server/customerAuth.ts
var import_app = require("firebase-admin/app");
var import_auth3 = require("firebase-admin/auth");
var import_drizzle_orm5 = require("drizzle-orm");
init_db();
init_storage();

// server/customerSession.ts
var import_crypto4 = __toESM(require("crypto"), 1);
var import_drizzle_orm4 = require("drizzle-orm");
init_db();
init_storage();
init_schema();
var SESSION_TOKEN_PREFIX = "zk1_";
var SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1e3;
function sha256(value) {
  return import_crypto4.default.createHash("sha256").update(value).digest("hex");
}
async function createCustomerSession(customerId) {
  const token = SESSION_TOKEN_PREFIX + import_crypto4.default.randomBytes(32).toString("base64url");
  await db.insert(customerSessions).values({
    customerId,
    tokenHash: sha256(token),
    expiresAt: new Date(Date.now() + SESSION_TTL_MS)
  });
  return token;
}
async function getCustomerBySessionToken(token) {
  if (!token.startsWith(SESSION_TOKEN_PREFIX)) return null;
  const [row] = await db.select().from(customerSessions).where((0, import_drizzle_orm4.eq)(customerSessions.tokenHash, sha256(token))).limit(1);
  const now = /* @__PURE__ */ new Date();
  if (!row || row.revokedAt || row.expiresAt.getTime() < now.getTime()) return null;
  const customer = await storage.getCustomerById(row.customerId);
  if (!customer) return null;
  if (now.getTime() - new Date(row.lastUsedAt).getTime() > 60 * 60 * 1e3) {
    await db.update(customerSessions).set({ lastUsedAt: now }).where((0, import_drizzle_orm4.eq)(customerSessions.id, row.id)).catch(() => {
    });
  }
  return customer;
}
async function revokeCustomerSession(token) {
  if (!token.startsWith(SESSION_TOKEN_PREFIX)) return;
  await db.update(customerSessions).set({ revokedAt: /* @__PURE__ */ new Date() }).where((0, import_drizzle_orm4.eq)(customerSessions.tokenHash, sha256(token)));
}

// server/customerAuth.ts
var CustomerAuthError = class extends Error {
  status;
  code;
  constructor(message, status = 401, code = "CUSTOMER_AUTH") {
    super(message);
    this.name = "CustomerAuthError";
    this.status = status;
    this.code = code;
  }
};
function env(name) {
  return (process.env[name] || "").trim();
}
function firebaseProjectId() {
  return env("FIREBASE_PROJECT_ID") || env("VITE_FIREBASE_PROJECT_ID");
}
function isFirebaseConfigured() {
  return Boolean(firebaseProjectId());
}
var appReady = false;
function ensureFirebaseApp() {
  if (appReady) return;
  const projectId = firebaseProjectId();
  if (!projectId) {
    throw new CustomerAuthError("Customer sign-in is not configured on this server.", 503, "AUTH_NOT_CONFIGURED");
  }
  if (!(0, import_app.getApps)().length) {
    const clientEmail = env("FIREBASE_CLIENT_EMAIL");
    const privateKey = env("FIREBASE_PRIVATE_KEY").replace(/\\n/g, "\n");
    (0, import_app.initializeApp)(
      clientEmail && privateKey ? { credential: (0, import_app.cert)({ projectId, clientEmail, privateKey }) } : { projectId }
    );
  }
  appReady = true;
}
async function verifyFirebaseIdToken(idToken) {
  if (!idToken) return null;
  try {
    ensureFirebaseApp();
  } catch {
    return null;
  }
  try {
    return await (0, import_auth3.getAuth)().verifyIdToken(idToken, false);
  } catch {
    return null;
  }
}
function normalizeEmail(email) {
  const value = String(email || "").trim().toLowerCase();
  return value || null;
}
function normalizePhone(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  return digits || null;
}
function publicCustomer(customer) {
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
    status: customer.status || "active"
  };
}
var EMAIL_CLAIM_TABLES = ["orders", "tastings", "quotations"];
var PHONE_CLAIM_TABLES = [
  "orders",
  "tastings",
  "tasting_credits",
  "quotations",
  "refunds",
  "reviews",
  "dish_reviews",
  "addresses",
  "notifications",
  "support_tickets"
];
async function claimLegacyRecords(customerId, identifiers) {
  const email = normalizeEmail(identifiers.email);
  const phone = normalizePhone(identifiers.phone);
  if (email) {
    for (const table of EMAIL_CLAIM_TABLES) {
      await db.execute(import_drizzle_orm5.sql`
        UPDATE ${import_drizzle_orm5.sql.raw(`"${table}"`)}
        SET "customer_id" = ${customerId}
        WHERE "customer_id" IS NULL
          AND lower(btrim(coalesce("customer_email", ''))) = ${email}
      `);
    }
  }
  if (phone) {
    for (const table of PHONE_CLAIM_TABLES) {
      await db.execute(import_drizzle_orm5.sql`
        UPDATE ${import_drizzle_orm5.sql.raw(`"${table}"`)}
        SET "customer_id" = ${customerId}
        WHERE "customer_id" IS NULL
          AND regexp_replace(coalesce("customer_phone", ''), '\\s', '', 'g') = ${phone}
      `);
    }
  }
}
async function provisionCustomer(decoded) {
  const uid = decoded.uid;
  const email = normalizeEmail(decoded.email);
  const emailVerified = decoded.email_verified === true;
  const verifiedPhone = decoded.phone_number_verified === true ? normalizePhone(decoded.phone_number) : null;
  const displayName = String(decoded.name || "").trim() || (email ? email.split("@")[0] : "Customer");
  const photoUrl = decoded.picture || null;
  let customer = await storage.getCustomerByFirebaseUid(uid);
  if (!customer && email) {
    const byEmail = await storage.getCustomerByEmail(email);
    if (byEmail) {
      if (byEmail.firebaseUid && byEmail.firebaseUid !== uid) {
        throw new CustomerAuthError("This email is already linked to another account.", 409, "EMAIL_IN_USE");
      }
      const patch = {
        firebaseUid: uid,
        updatedAt: /* @__PURE__ */ new Date()
      };
      if (!byEmail.name || byEmail.name === "Customer") patch.name = displayName;
      if (photoUrl) patch.photoUrl = photoUrl;
      if (emailVerified && !byEmail.emailVerifiedAt) patch.emailVerifiedAt = /* @__PURE__ */ new Date();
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
        emailVerifiedAt: emailVerified ? /* @__PURE__ */ new Date() : null,
        status: "active"
      });
    } catch (error) {
      customer = await storage.getCustomerByFirebaseUid(uid);
      if (!customer && email) customer = await storage.getCustomerByEmail(email);
      if (!customer) throw error;
    }
  } else {
    const patch = {};
    if (emailVerified && !customer.emailVerifiedAt) patch.emailVerifiedAt = /* @__PURE__ */ new Date();
    if (photoUrl && customer.photoUrl !== photoUrl) patch.photoUrl = photoUrl;
    if (!customer.email && email) patch.email = email;
    if (verifiedPhone && !customer.phone) {
      const owner = await storage.getCustomerByPhone(verifiedPhone);
      if (!owner || owner.id === customer.id) patch.phone = verifiedPhone;
    }
    if (Object.keys(patch).length > 0) {
      patch.updatedAt = /* @__PURE__ */ new Date();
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
async function getRequestCustomer(req) {
  const authHeader = req.headers?.authorization;
  if (!authHeader || !String(authHeader).startsWith("Bearer ")) return null;
  const token = String(authHeader).slice(7);
  if (token.startsWith(SESSION_TOKEN_PREFIX)) {
    return getCustomerBySessionToken(token);
  }
  const decoded = await verifyFirebaseIdToken(token);
  if (!decoded) return null;
  return provisionCustomer(decoded);
}

// server/customerOtp.ts
var import_crypto5 = __toESM(require("crypto"), 1);
var import_drizzle_orm6 = require("drizzle-orm");
init_db();
init_storage();
init_schema();
var OTP_TTL_MS = 5 * 60 * 1e3;
var OTP_RESEND_COOLDOWN_MS = 30 * 1e3;
var OTP_MAX_ATTEMPTS = 5;
var OTP_MAX_PER_HOUR = 5;
var PROVIDER_URL = "https://apitxt.com/api/sendOTP";
var OtpError = class extends Error {
  status;
  code;
  constructor(message, status = 400, code = "OTP_ERROR") {
    super(message);
    this.name = "OtpError";
    this.status = status;
    this.code = code;
  }
};
function isOtpConfigured() {
  return Boolean((process.env.APITXT_AUTH_KEY || "").trim());
}
function hashCode(phone, code) {
  return import_crypto5.default.createHash("sha256").update(`${phone}:${code}`).digest("hex");
}
function safeEqualHex(a, b) {
  if (a.length !== b.length) return false;
  try {
    return import_crypto5.default.timingSafeEqual(Buffer.from(a, "hex"), Buffer.from(b, "hex"));
  } catch {
    return false;
  }
}
function normalizeIndianPhone(input) {
  const digits = normalizePhone(input);
  if (!digits) return null;
  if (digits.length === 10) return digits;
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return null;
}
function toProviderNumber(phone) {
  return `91${phone}`;
}
async function sendViaProvider(phone, code) {
  const key = (process.env.APITXT_AUTH_KEY || "").trim();
  if (!key) {
    throw new OtpError(
      "Mobile login is not configured yet. Please use Google or email login.",
      503,
      "OTP_NOT_CONFIGURED"
    );
  }
  const form = new URLSearchParams();
  form.set("authkey", key);
  form.set("mobile", toProviderNumber(phone));
  form.set("otp", code);
  form.set("channel", (process.env.APITXT_CHANNEL || "sms").trim());
  const optional = [
    ["template_id", process.env.APITXT_TEMPLATE_ID],
    ["template_name", process.env.APITXT_TEMPLATE_NAME],
    ["project_ref_id", process.env.APITXT_PROJECT_REF_ID],
    ["country", process.env.APITXT_COUNTRY]
  ];
  for (const [name, value] of optional) {
    const trimmed = String(value || "").trim();
    if (trimmed) form.set(name, trimmed);
  }
  let status = 0;
  let body = null;
  try {
    const res = await fetch(PROVIDER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString(),
      signal: AbortSignal.timeout(12e3)
    });
    status = res.status;
    body = await res.json().catch(() => null);
  } catch (error) {
    console.error("OTP provider request failed:", error?.name || "network error");
    throw new OtpError("We couldn't send the SMS right now. Please try again.", 502, "OTP_SEND_FAILED");
  }
  const ok = status >= 200 && status < 300 && String(body?.status ?? "").toLowerCase() === "success";
  if (!ok) {
    console.error("OTP provider rejected the request:", status, body?.status || body?.message || "unknown");
    throw new OtpError("We couldn't send the SMS right now. Please try again.", 502, "OTP_SEND_FAILED");
  }
}
async function requestOtp(rawPhone, ip) {
  const phone = normalizeIndianPhone(rawPhone);
  if (!phone) {
    throw new OtpError("Enter a valid 10-digit mobile number.", 400, "INVALID_PHONE");
  }
  const now = /* @__PURE__ */ new Date();
  const hourAgo = new Date(now.getTime() - 60 * 60 * 1e3);
  const recent = await db.select({ id: otpCodes.id, createdAt: otpCodes.createdAt }).from(otpCodes).where((0, import_drizzle_orm6.and)((0, import_drizzle_orm6.eq)(otpCodes.phone, phone), import_drizzle_orm6.sql`${otpCodes.createdAt} > ${hourAgo}`)).orderBy((0, import_drizzle_orm6.desc)(otpCodes.createdAt)).limit(OTP_MAX_PER_HOUR);
  if (recent.length >= OTP_MAX_PER_HOUR) {
    throw new OtpError("Too many codes requested for this number. Please try again later.", 429, "OTP_RATE_LIMITED");
  }
  const last = recent[0];
  if (last && now.getTime() - new Date(last.createdAt).getTime() < OTP_RESEND_COOLDOWN_MS) {
    throw new OtpError("Please wait 30 seconds before requesting another code.", 429, "OTP_COOLDOWN");
  }
  const code = String(import_crypto5.default.randomInt(0, 1e6)).padStart(6, "0");
  const expiresAt = new Date(now.getTime() + OTP_TTL_MS);
  const [row] = await db.insert(otpCodes).values({
    phone,
    codeHash: hashCode(phone, code),
    expiresAt,
    requestedIp: ip ? String(ip).slice(0, 64) : null
  }).returning({ id: otpCodes.id });
  try {
    await sendViaProvider(phone, code);
  } catch (error) {
    await db.delete(otpCodes).where((0, import_drizzle_orm6.eq)(otpCodes.id, row.id));
    throw error;
  }
  await db.delete(otpCodes).where((0, import_drizzle_orm6.lt)(otpCodes.expiresAt, new Date(now.getTime() - 24 * 60 * 60 * 1e3))).catch(() => {
  });
  return { expiresIn: Math.floor(OTP_TTL_MS / 1e3) };
}
async function verifyOtp(rawPhone, rawCode) {
  const phone = normalizeIndianPhone(rawPhone);
  const code = String(rawCode || "").replace(/\D/g, "");
  if (!phone) throw new OtpError("Enter a valid 10-digit mobile number.", 400, "INVALID_PHONE");
  if (code.length !== 6) throw new OtpError("Enter the 6-digit code we sent you.", 400, "INVALID_OTP");
  const now = /* @__PURE__ */ new Date();
  const rows = await db.select().from(otpCodes).where((0, import_drizzle_orm6.and)((0, import_drizzle_orm6.eq)(otpCodes.phone, phone), (0, import_drizzle_orm6.isNull)(otpCodes.consumedAt))).orderBy((0, import_drizzle_orm6.desc)(otpCodes.createdAt)).limit(OTP_MAX_PER_HOUR);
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
    await db.update(otpCodes).set({ attempts: import_drizzle_orm6.sql`${otpCodes.attempts} + 1` }).where((0, import_drizzle_orm6.eq)(otpCodes.id, target.id));
    const remaining = OTP_MAX_ATTEMPTS - (target.attempts + 1);
    throw new OtpError(
      remaining > 0 ? `Incorrect code. ${remaining} attempt${remaining === 1 ? "" : "s"} left.` : "Too many incorrect attempts. Please request a new code.",
      remaining > 0 ? 400 : 429,
      "OTP_INCORRECT"
    );
  }
  await db.update(otpCodes).set({ consumedAt: now }).where((0, import_drizzle_orm6.eq)(otpCodes.id, match.id));
  const customer = await provisionPhoneCustomer(phone);
  const token = await createCustomerSession(customer.id);
  return { token, customer };
}
async function provisionPhoneCustomer(phone) {
  let customer = await storage.getCustomerByPhone(phone) || await storage.getCustomerByPhone(`91${phone}`);
  if (!customer) {
    customer = await storage.createCustomer({
      name: "Customer",
      phone,
      phoneVerifiedAt: /* @__PURE__ */ new Date(),
      status: "active"
    });
  } else {
    const patch = {};
    if (!customer.phoneVerifiedAt) patch.phoneVerifiedAt = /* @__PURE__ */ new Date();
    if (!customer.phone) patch.phone = phone;
    if (Object.keys(patch).length > 0) {
      patch.updatedAt = /* @__PURE__ */ new Date();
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

// server/routes.ts
init_schema();

// shared/pricing.ts
var STAFF_CHARGE_PER_GUEST = 25;
function lineTotal(item, guestCount) {
  const qty = item.quantity && item.quantity > 0 ? item.quantity : 1;
  switch (item.pricingUnit) {
    case "per-person":
    case "per-plate":
      return Math.round((item.price || 0) * guestCount);
    case "per-serving":
    case "per-kg":
    case "per-counter":
    case "fixed":
      return Math.round((item.price || 0) * qty);
    default:
      return Math.round((item.price || 0) * guestCount);
  }
}
function calculateMenuPricing(items, options) {
  const guestCount = Math.max(1, options.guestCount || 1);
  const lines = items.map((item) => ({ ...item, lineTotal: lineTotal(item, guestCount) }));
  const foodSubtotal = lines.reduce((sum, item) => sum + item.lineTotal, 0);
  const serviceCharge = options.serviceCharge ?? guestCount * STAFF_CHARGE_PER_GUEST;
  const deliveryFee = options.deliveryFee ?? 0;
  const taxRate = options.taxRate ?? 0.05;
  const discount = Math.max(0, Math.min(options.discount ?? 0, foodSubtotal));
  const taxable = Math.max(0, foodSubtotal - discount + serviceCharge + deliveryFee);
  const tax = Math.round(taxable * taxRate);
  const total = taxable + tax;
  const advanceRate = options.advanceRate ?? 0.3;
  return {
    lines,
    subtotal: foodSubtotal,
    serviceCharge,
    deliveryFee,
    tax,
    discount,
    total,
    advanceAmount: Math.ceil(total * advanceRate),
    perPerson: Math.ceil(total / guestCount)
  };
}
var DEFAULT_TASTING_RULES = {
  tastingFee: 499,
  minBookingValue: 15e3,
  creditValidityDays: 15
};
function evaluateTastingCredit(rules, bookingTotal, bookingConfirmed, advancePaid) {
  if (!bookingConfirmed || !advancePaid) {
    return { eligible: false, amount: 0, expiresAt: null, reason: "Credit activates only after the event booking and advance payment are verified." };
  }
  if (bookingTotal < rules.minBookingValue) {
    return { eligible: false, amount: 0, expiresAt: null, reason: `Minimum booking value of \u20B9${rules.minBookingValue} not met.` };
  }
  const expires = new Date(Date.now() + rules.creditValidityDays * 24 * 60 * 60 * 1e3);
  return {
    eligible: true,
    amount: rules.tastingFee,
    expiresAt: expires.toISOString().slice(0, 10),
    reason: "Tasting fee is eligible as credit against the final invoice."
  };
}
function applyCoupon(discountType, discountValue, subtotal, maxDiscount = 0) {
  let discount = discountType === "percent" ? Math.round(subtotal * (discountValue / 100)) : Math.round(discountValue);
  if (maxDiscount > 0) discount = Math.min(discount, maxDiscount);
  return Math.max(0, Math.min(discount, subtotal));
}

// shared/menuAssistant.ts
var BUDGET_BUFFER = 1.05;
var MAX_GUESTS = 5e3;
var DEFAULT_TARGET_DISHES = 6;
var MAX_DISHES = 8;
var DISCLAIMER = "Availability and final pricing are confirmed in an approved quotation.";
function normalizeDietPreference(raw) {
  const value = String(raw ?? "").trim().toLowerCase();
  if (!value) return "mixed";
  if (value === "jain" || value === "jain veg" || value === "jain vegetarian") return "jain";
  if (value === "veg" || value === "vegetarian" || value === "pure veg") return "veg";
  if (value === "nonveg" || value === "non-veg" || value === "non veg" || value === "nonvegetarian" || value === "non-vegetarian") {
    return "nonveg";
  }
  return "mixed";
}
function isVegDish(item) {
  const diet = String(item.dietType ?? "").toLowerCase();
  return diet === "veg" || diet === "jain" || diet === "vegetarian";
}
function isNonVegDish(item) {
  const diet = String(item.dietType ?? "").toLowerCase();
  return diet === "nonveg" || diet === "non-veg" || diet === "non veg" || diet === "nonvegetarian";
}
var JAIN_FORBIDDEN = /(onion|pyaz|pyaaz|garlic|lasoon|lasan|lehsun|potato|aloo|\balu\b|carrot|gajar|radish|mooli|beet(root)?\b|arbi|suran|sweet potato|shakarkandi|turnip|ginger|adrak|spring onion|scallion)/i;
function isJainDish(item) {
  if (!isVegDish(item)) return false;
  const diet = String(item.dietType ?? "").toLowerCase();
  if (diet === "jain") return true;
  const haystack = `${item.name || ""} ${item.description || ""}`;
  return !JAIN_FORBIDDEN.test(haystack);
}
function isServiceItem(item) {
  const haystack = `${item.name || ""} ${item.categoryName || ""}`.toLowerCase();
  return /(crockery|cutlery|utensil|tableware|disposable|decoration|decor\b|rental|equipment|staff|manpower|service charge|delivery charge|cleaning|generator|lighting|sound system|buffet service|setup|furniture)/.test(
    haystack
  );
}
function isDietEligible(item, diet) {
  if (diet === "veg") return isVegDish(item);
  if (diet === "jain") return isJainDish(item);
  return true;
}
function roleOf(item) {
  const haystack = `${item.categoryName || ""} ${item.name || ""}`.toLowerCase();
  if (/(starter|appetizer|appetiser|snack|tikka|kebab|chaat|finger food)/.test(haystack)) return "starter";
  if (/(live|counter|station)/.test(haystack)) return "live";
  if (/(biryani|pulao|rice|pulav)/.test(haystack)) return "rice";
  if (/(bread|roti|naan|paratha|kulcha)/.test(haystack)) return "bread";
  if (/(dessert|sweet|mithai|ice ?cream|halwa|kheer|cake|brownie|pastry)/.test(haystack)) return "dessert";
  if (/(beverage|drink|mocktail|juice|shake|tea|coffee)/.test(haystack)) return "beverage";
  if (/(main|curry|sabzi|dal|thali|combo|entree)/.test(haystack)) return "main";
  return "other";
}
var SLOTS = [
  { role: "starter", count: 1 },
  { role: "main", count: 2 },
  { role: "rice", count: 1 },
  { role: "bread", count: 1 },
  { role: "live", count: 1 },
  { role: "dessert", count: 1 },
  { role: "beverage", count: 1 },
  { role: "other", count: 1 }
];
function priceOf(item) {
  const price = Number(item.price);
  return Number.isFinite(price) && price > 0 ? price : 0;
}
function unitCost(item, guestCount) {
  return lineTotal(
    { id: item.id, name: item.name, price: priceOf(item), pricingUnit: item.pricingUnit || void 0, quantity: 1 },
    guestCount
  );
}
function pricingFor(items, guestCount) {
  return calculateMenuPricing(
    items.map((item) => ({
      id: item.id,
      name: item.name,
      price: priceOf(item),
      pricingUnit: item.pricingUnit || void 0,
      quantity: 1
    })),
    { guestCount }
  );
}
function scoreItem(item, guestCount, budget, cuisine, eventType, diet) {
  let score = 0;
  const role = roleOf(item);
  if (role === "main") score += 5;
  if (role === "starter") score += 4;
  if (role === "rice" || role === "bread") score += 3;
  if (role === "dessert") score += 2;
  if (role === "beverage") score += 1;
  if (role === "live") score += eventType === "wedding" ? 4 : 2;
  if (diet === "nonveg" && isNonVegDish(item)) score += 8;
  const haystack = `${item.name || ""} ${item.description || ""} ${item.categoryName || ""}`.toLowerCase();
  if (cuisine && haystack.includes(cuisine)) score += 3;
  if (budget > 0) {
    const perHeadAllowance = budget / guestCount;
    if (priceOf(item) <= perHeadAllowance) score += 3;
    else score -= 2;
  }
  return score;
}
function cheapestCombo(eligible, guestCount) {
  const roles = ["main", "rice", "starter", "bread", "dessert", "other"];
  const picked = [];
  const usedCategories = /* @__PURE__ */ new Set();
  for (const role of roles) {
    if (picked.length >= 3) break;
    const candidate = eligible.filter((item) => roleOf(item) === role && priceOf(item) > 0).sort((a, b) => unitCost(a, guestCount) - unitCost(b, guestCount))[0];
    const key = String(candidate?.categoryId ?? candidate?.categoryName ?? "");
    if (candidate && !usedCategories.has(key)) {
      picked.push(candidate);
      usedCategories.add(key);
    }
  }
  if (picked.length < 3) {
    for (const item of [...eligible].sort((a, b) => unitCost(a, guestCount) - unitCost(b, guestCount))) {
      if (picked.length >= 3) break;
      if (!picked.includes(item) && priceOf(item) > 0) picked.push(item);
    }
  }
  return { items: picked, total: picked.length ? pricingFor(picked, guestCount).total : 0 };
}
function trimToBudget(chosen, guestCount, budget) {
  if (budget <= 0) return chosen;
  const cap = budget * BUDGET_BUFFER;
  const trimmed = [...chosen];
  while (trimmed.length > 1 && pricingFor(trimmed, guestCount).total > cap) {
    let worst = 0;
    for (let i = 1; i < trimmed.length; i += 1) {
      if (unitCost(trimmed[i], guestCount) > unitCost(trimmed[worst], guestCount)) worst = i;
    }
    trimmed.splice(worst, 1);
  }
  return trimmed;
}
function ensureNonVeg(chosen, eligible, guestCount, budget) {
  if (chosen.some(isNonVegDish)) return chosen;
  const nonVeg = eligible.filter(isNonVegDish).sort((a, b) => unitCost(a, guestCount) - unitCost(b, guestCount));
  if (nonVeg.length === 0) return chosen;
  if (chosen.length === 0) return [nonVeg[0]];
  const cap = budget > 0 ? budget * BUDGET_BUFFER : Infinity;
  if (chosen.length < MAX_DISHES) {
    for (const candidate of nonVeg) {
      if (pricingFor([...chosen, candidate], guestCount).total <= cap) {
        return [...chosen, candidate];
      }
    }
  }
  for (const candidate of nonVeg) {
    for (let i = chosen.length - 1; i >= 0; i -= 1) {
      const replaced = [...chosen];
      replaced[i] = candidate;
      if (pricingFor(replaced, guestCount).total <= cap) return replaced;
    }
  }
  return chosen;
}
function buildMenuRecommendation(input) {
  const rawGuestCount = Number(input.guestCount);
  const guestCount = Math.min(MAX_GUESTS, Math.max(1, Number.isFinite(rawGuestCount) ? Math.floor(rawGuestCount) : 20));
  const rawBudget = Number(input.budget);
  const budget = Number.isFinite(rawBudget) && rawBudget > 0 ? Math.round(rawBudget) : 0;
  const diet = normalizeDietPreference(input.dietaryPreference ?? input.diet);
  const eventType = String(input.eventType || "event").toLowerCase();
  const cuisine = String(input.cuisine || "").trim().toLowerCase();
  const catalogue = Array.isArray(input.items) ? input.items : [];
  const eligible = catalogue.filter(
    (item) => priceOf(item) > 0 && !isServiceItem(item) && isDietEligible(item, diet)
  );
  const minimum = cheapestCombo(eligible, guestCount);
  if (eligible.length === 0) {
    return {
      guestCount,
      budget,
      targetBudget: budget,
      diet,
      eventType,
      cuisine,
      recommendedItems: [],
      pricing: pricingFor([], guestCount),
      budgetStatus: budget > 0 ? "over-budget" : "not-set",
      withinBudget: budget <= 0,
      budgetDifference: budget > 0 ? -budget : 0,
      minimumBudget: 0,
      warnings: [
        diet === "veg" ? "No vegetarian dishes are available in the catalogue right now." : "The menu catalogue is empty right now."
      ],
      message: "We could not build a menu yet. Please try again in a moment.",
      alternativeBudgetOptions: [],
      disclaimer: DISCLAIMER,
      generatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
  }
  const scored = eligible.map((item) => ({
    item,
    role: roleOf(item),
    score: scoreItem(item, guestCount, budget, cuisine, eventType, diet)
  })).sort(
    (a, b) => b.score - a.score || unitCost(a.item, guestCount) - unitCost(b.item, guestCount) || priceOf(a.item) - priceOf(b.item)
  );
  if (budget <= 0) {
    const chosen2 = [];
    for (const slot of SLOTS) {
      if (chosen2.length >= DEFAULT_TARGET_DISHES) break;
      const slotItems = scored.filter((row) => row.role === slot.role);
      for (const row of slotItems) {
        if (chosen2.length >= DEFAULT_TARGET_DISHES) break;
        if (chosen2.filter((c) => String(c.categoryId) === String(row.item.categoryId)).length >= 2) continue;
        chosen2.push(row.item);
        if (chosen2.filter((c) => roleOf(c) === slot.role).length >= slot.count) break;
      }
    }
    for (const row of scored) {
      if (chosen2.length >= DEFAULT_TARGET_DISHES) break;
      if (!chosen2.includes(row.item)) chosen2.push(row.item);
    }
    return finalize(
      ensureNonVeg(chosen2, eligible, guestCount, 0),
      guestCount,
      budget,
      diet,
      eventType,
      cuisine,
      minimum,
      eligible
    );
  }
  const cap = budget * BUDGET_BUFFER;
  const chosen = [];
  const chosenCategories = /* @__PURE__ */ new Map();
  const fits = (candidate) => pricingFor([...chosen, candidate], guestCount).total <= cap;
  for (const slot of SLOTS) {
    if (chosen.length >= MAX_DISHES) break;
    const slotItems = scored.filter((row) => row.role === slot.role);
    let added = 0;
    for (const row of slotItems) {
      if (chosen.length >= MAX_DISHES || added >= slot.count) break;
      if (chosen.includes(row.item)) continue;
      const categoryKey = String(row.item.categoryId ?? row.item.categoryName ?? row.item.id);
      if ((chosenCategories.get(categoryKey) || 0) >= 2) continue;
      if (!fits(row.item)) continue;
      chosen.push(row.item);
      chosenCategories.set(categoryKey, (chosenCategories.get(categoryKey) || 0) + 1);
      added += 1;
    }
  }
  if (chosen.length < 3) {
    const remaining = [...eligible].sort(
      (a, b) => unitCost(a, guestCount) - unitCost(b, guestCount)
    );
    for (const item of remaining) {
      if (chosen.length >= 3) break;
      if (chosen.includes(item)) continue;
      if (fits(item)) chosen.push(item);
    }
  }
  if (chosen.length === 0) {
    const cheapest = [...eligible].sort(
      (a, b) => unitCost(a, guestCount) - unitCost(b, guestCount)
    )[0];
    if (cheapest) chosen.push(cheapest);
  }
  return finalize(
    trimToBudget(ensureNonVeg(chosen, eligible, guestCount, budget), guestCount, budget),
    guestCount,
    budget,
    diet,
    eventType,
    cuisine,
    minimum,
    eligible
  );
}
function finalize(chosen, guestCount, budget, diet, eventType, cuisine, minimum, eligible) {
  const pricing = pricingFor(chosen, guestCount);
  const cap = budget * BUDGET_BUFFER;
  const withinBudget = budget <= 0 ? true : pricing.total <= cap;
  const budgetStatus = budget <= 0 ? "not-set" : pricing.total <= budget ? "within-budget" : pricing.total <= cap ? "within-buffer" : "over-budget";
  const warnings = [];
  if (budget > 0 && !withinBudget) {
    warnings.push(
      `Our closest menu for ${guestCount} guests costs \u20B9${pricing.total.toLocaleString("en-IN")}, above your \u20B9${budget.toLocaleString("en-IN")} budget.`
    );
    if (minimum.total > 0) {
      warnings.push(
        `A minimum 3-dish menu for ${guestCount} guests starts at about \u20B9${minimum.total.toLocaleString("en-IN")}.`
      );
    }
  }
  if (budget > 0 && budget < minimum.total && minimum.total > 0) {
    warnings.push("Increase the guest count budget or reduce the number of courses to fit your target.");
  }
  if (diet === "veg") {
    warnings.push("Only vegetarian dishes are included, as requested.");
  }
  if (diet === "jain") {
    warnings.push("Jain menus exclude non-veg and root vegetables such as onion, garlic and potato. Please confirm recipes with our kitchen.");
  }
  const recommendedItems = chosen.map((item) => ({
    id: item.id,
    name: item.name,
    category: item.categoryName || "Menu",
    categoryId: item.categoryId ?? null,
    price: priceOf(item),
    pricingUnit: item.pricingUnit || "per-plate",
    dietType: item.dietType || (diet === "jain" ? "jain" : diet === "veg" ? "veg" : "nonveg"),
    quantity: 1,
    lineTotal: unitCost(item, guestCount),
    reason: budget > 0 ? `Fits your \u20B9${budget.toLocaleString("en-IN")} event budget for ${guestCount} guests` : "Balanced option for this event"
  }));
  const message = budget > 0 ? withinBudget ? `A ${recommendedItems.length}-dish menu for ${guestCount} guests at \u20B9${pricing.total.toLocaleString("en-IN")} \u2014 ${budgetStatus === "within-buffer" ? "just within" : "within"} your \u20B9${budget.toLocaleString("en-IN")} budget.` : `The closest menu we can build is \u20B9${pricing.total.toLocaleString("en-IN")} for ${guestCount} guests. Try increasing the budget or guest count.` : `A ${recommendedItems.length}-dish menu for ${guestCount} guests, estimated at \u20B9${pricing.total.toLocaleString("en-IN")}.`;
  const alternatives = eligible.filter((item) => !chosen.includes(item)).sort((a, b) => unitCost(a, guestCount) - unitCost(b, guestCount)).slice(0, 5).map((item) => ({ id: item.id, name: item.name, price: priceOf(item) }));
  return {
    guestCount,
    budget,
    targetBudget: budget,
    diet,
    eventType,
    cuisine,
    recommendedItems,
    pricing,
    budgetStatus,
    withinBudget,
    budgetDifference: budget > 0 ? budget - pricing.total : 0,
    minimumBudget: minimum.total,
    warnings,
    message,
    alternativeBudgetOptions: alternatives,
    disclaimer: DISCLAIMER,
    generatedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
}
function validateMenuAssistantResult(result) {
  const problems = [];
  if (!result || typeof result !== "object") return ["Result is missing"];
  if (!Array.isArray(result.recommendedItems)) problems.push("recommendedItems must be an array");
  if (!result.pricing || !Number.isFinite(result.pricing.total)) problems.push("pricing.total is invalid");
  if (Array.isArray(result.recommendedItems)) {
    for (const item of result.recommendedItems) {
      if (!item || item.id === void 0 || !item.name) problems.push("A recommended item is malformed");
      if (!Number.isFinite(Number(item.price)) || Number(item.price) < 0) problems.push(`Invalid price for ${item?.name}`);
      if (!Number.isFinite(Number(item.lineTotal))) problems.push(`Invalid line total for ${item?.name}`);
      if (result.diet === "veg" && !/^(veg|jain|vegetarian)$/i.test(String(item.dietType || ""))) {
        problems.push(`Non-veg item ${item?.name} in a vegetarian menu`);
      }
      if (result.diet === "jain") {
        if (!/^(veg|jain|vegetarian)$/i.test(String(item.dietType || ""))) {
          problems.push(`Non-veg item ${item?.name} in a Jain menu`);
        }
        if (JAIN_FORBIDDEN.test(String(item?.name || ""))) {
          problems.push(`Root vegetable item ${item?.name} in a Jain menu`);
        }
      }
    }
    const expected = result.recommendedItems.reduce((sum, item) => sum + Number(item.lineTotal || 0), 0);
    if (Number.isFinite(result.pricing?.subtotal) && Math.abs(expected - result.pricing.subtotal) > 1) {
      problems.push("Item totals do not add up to the menu subtotal");
    }
  }
  if (result.budget > 0 && result.pricing && Number.isFinite(result.pricing.total)) {
    if (result.pricing.total > result.budget * BUDGET_BUFFER + 1) {
      problems.push("Menu total exceeds the customer budget");
    }
  }
  return problems;
}

// server/mailer.ts
var import_nodemailer = __toESM(require("nodemailer"), 1);
function env2(name) {
  return (process.env[name] || "").trim();
}
function smtpPort() {
  const parsed = Number(env2("SMTP_PORT"));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 465;
}
function isMailConfigured() {
  return Boolean(env2("SMTP_HOST") && env2("SMTP_USER") && env2("SMTP_PASS") && (env2("MAIL_FROM") || env2("SMTP_USER")));
}
function mailFrom() {
  const address = env2("MAIL_FROM") || env2("SMTP_USER");
  const name = env2("MAIL_FROM_NAME") || "ZaykaBox";
  return `${name} <${address}>`;
}
function siteUrl() {
  return (env2("PUBLIC_SITE_URL") || "https://www.zaykabox.com").replace(/\/+$/, "");
}
var cached = null;
function transport() {
  if (cached) return cached;
  const port = smtpPort();
  cached = import_nodemailer.default.createTransport({
    host: env2("SMTP_HOST"),
    port,
    secure: port === 465,
    requireTLS: port !== 465,
    auth: { user: env2("SMTP_USER"), pass: env2("SMTP_PASS") },
    connectionTimeout: 12e3,
    greetingTimeout: 12e3,
    socketTimeout: 2e4
  });
  return cached;
}
function escapeHtml(value) {
  return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function money(value) {
  return Number(value || 0).toLocaleString("en-IN");
}
function formatDate(value) {
  const raw = String(value || "");
  const date = raw ? new Date(raw) : null;
  if (!date || Number.isNaN(date.getTime())) return raw || "To be confirmed";
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}
function menuLines(order) {
  const items = Array.isArray(order.customMenuItems) ? order.customMenuItems : [];
  return items.map((item) => {
    const name = String(item?.name || "Dish");
    const quantity = Number(item?.quantity) || 1;
    const unit = String(item?.pricingUnit || "");
    const perPerson = unit === "per-person" || unit === "per-plate";
    return `${name}${perPerson ? "" : ` \xD7 ${quantity}`}`;
  });
}
function buildCustomerEmail(order) {
  const name = order.customerName || "there";
  const lines = menuLines(order);
  const advance = Math.round(Number(order.totalAmount || 0) * 0.3);
  const trackingUrl = `${siteUrl()}/track-order?id=${order.id}`;
  const dishList = lines.length ? `<ul style="margin:8px 0 0;padding-left:20px;color:#3f3f46;">${lines.map((line) => `<li style="margin:2px 0;">${escapeHtml(line)}</li>`).join("")}</ul>` : "";
  const html = `
  <div style="font-family:Arial,Helvetica,sans-serif;background:#fdf8f3;padding:24px;">
    <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #f0e2d2;border-radius:12px;overflow:hidden;">
      <div style="background:#b91c1c;color:#ffffff;padding:18px 24px;">
        <div style="font-size:20px;font-weight:bold;letter-spacing:0.5px;">ZaykaBox</div>
        <div style="font-size:12px;opacity:0.9;">Har Occasion Ka Perfect Taste</div>
      </div>
      <div style="padding:24px;color:#27272a;">
        <h1 style="font-size:20px;margin:0 0 8px;">Booking confirmed</h1>
        <p style="margin:0 0 16px;">Hi ${escapeHtml(name)}, thank you for booking with ZaykaBox. Your order <strong>#${order.id}</strong> has been received.</p>
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tr><td style="padding:6px 0;color:#71717a;">Event date</td><td style="padding:6px 0;text-align:right;font-weight:bold;">${escapeHtml(formatDate(order.eventDate))}</td></tr>
          <tr><td style="padding:6px 0;color:#71717a;">Guests</td><td style="padding:6px 0;text-align:right;font-weight:bold;">${escapeHtml(order.guestCount || 0)}</td></tr>
          <tr><td style="padding:6px 0;color:#71717a;">Occasion</td><td style="padding:6px 0;text-align:right;font-weight:bold;">${escapeHtml(order.occasion || "Event")}</td></tr>
          <tr><td style="padding:6px 0;color:#71717a;">Order total</td><td style="padding:6px 0;text-align:right;font-weight:bold;">\u20B9${money(order.totalAmount)}</td></tr>
          <tr><td style="padding:6px 0;color:#71717a;">Advance (30%)</td><td style="padding:6px 0;text-align:right;font-weight:bold;color:#b91c1c;">\u20B9${money(advance)}</td></tr>
        </table>
        ${dishList ? `<div style="margin-top:18px;"><div style="font-size:13px;font-weight:bold;color:#71717a;text-transform:uppercase;letter-spacing:0.5px;">Your menu</div>${dishList}</div>` : ""}
        ${order.specialRequests ? `<div style="margin-top:18px;font-size:13px;color:#71717a;">Notes: ${escapeHtml(order.specialRequests)}</div>` : ""}
        <div style="margin-top:24px;text-align:center;">
          <a href="${escapeHtml(trackingUrl)}" style="display:inline-block;background:#b91c1c;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:8px;font-weight:bold;">Track your order</a>
        </div>
        <p style="margin:20px 0 0;font-size:12px;color:#71717a;">Our team will call you within 24 hours to confirm the menu and delivery details. If anything changes, reply to this email or call us.</p>
      </div>
    </div>
  </div>`;
  const text2 = [
    `Booking confirmed - ZaykaBox order #${order.id}`,
    `Hi ${name}, thank you for booking with ZaykaBox.`,
    `Event date: ${formatDate(order.eventDate)}`,
    `Guests: ${order.guestCount || 0}`,
    `Occasion: ${order.occasion || "Event"}`,
    `Order total: Rs.${money(order.totalAmount)}`,
    `Advance (30%): Rs.${money(advance)}`,
    lines.length ? `Menu: ${lines.join(", ")}` : "",
    order.specialRequests ? `Notes: ${order.specialRequests}` : "",
    `Track your order: ${trackingUrl}`
  ].filter(Boolean).join("\n");
  return {
    subject: `Booking confirmed \u2013 ZaykaBox order #${order.id}`,
    html,
    text: text2
  };
}
function buildAdminEmail(order) {
  const lines = menuLines(order);
  const html = `
  <div style="font-family:Arial,Helvetica,sans-serif;color:#27272a;">
    <h2 style="margin:0 0 12px;">New booking #${order.id}</h2>
    <table style="border-collapse:collapse;font-size:14px;">
      <tr><td style="padding:4px 12px 4px 0;color:#71717a;">Customer</td><td>${escapeHtml(order.customerName || "\u2014")}</td></tr>
      <tr><td style="padding:4px 12px 4px 0;color:#71717a;">Phone</td><td>${escapeHtml(order.customerPhone || "\u2014")}</td></tr>
      <tr><td style="padding:4px 12px 4px 0;color:#71717a;">Email</td><td>${escapeHtml(order.customerEmail || "\u2014")}</td></tr>
      <tr><td style="padding:4px 12px 4px 0;color:#71717a;">Event date</td><td>${escapeHtml(formatDate(order.eventDate))}</td></tr>
      <tr><td style="padding:4px 12px 4px 0;color:#71717a;">Guests</td><td>${escapeHtml(order.guestCount || 0)}</td></tr>
      <tr><td style="padding:4px 12px 4px 0;color:#71717a;">Occasion</td><td>${escapeHtml(order.occasion || "\u2014")}</td></tr>
      <tr><td style="padding:4px 12px 4px 0;color:#71717a;">Total</td><td>Rs.${money(order.totalAmount)}</td></tr>
    </table>
    ${lines.length ? `<p style="margin:12px 0 4px;"><strong>Menu</strong></p><ul>${lines.map((line) => `<li>${escapeHtml(line)}</li>`).join("")}</ul>` : ""}
    ${order.specialRequests ? `<p style="margin:12px 0 4px;"><strong>Notes</strong></p><p>${escapeHtml(order.specialRequests)}</p>` : ""}
  </div>`;
  return {
    subject: `New booking #${order.id} \u2013 ${order.customerName || "Customer"}`,
    html,
    text: `New booking #${order.id}
Customer: ${order.customerName || "\u2014"}
Phone: ${order.customerPhone || "\u2014"}
Email: ${order.customerEmail || "\u2014"}
Event: ${formatDate(order.eventDate)}
Guests: ${order.guestCount || 0}
Total: Rs.${money(order.totalAmount)}
Menu: ${lines.join(", ") || "\u2014"}
Notes: ${order.specialRequests || "\u2014"}`
  };
}
async function sendOrderConfirmationEmails(order) {
  if (!isMailConfigured()) return false;
  const mailer = transport();
  const from = mailFrom();
  const customerEmail = (order.customerEmail || "").trim();
  if (customerEmail) {
    const message = buildCustomerEmail(order);
    await mailer.sendMail({ from, to: customerEmail, ...message });
  }
  const adminEmail = env2("ADMIN_ORDER_EMAIL");
  if (adminEmail) {
    const message = buildAdminEmail(order);
    await mailer.sendMail({ from, to: adminEmail, ...message });
  }
  return true;
}
function queueOrderConfirmation(order) {
  if (!isMailConfigured()) return;
  void sendOrderConfirmationEmails(order).catch((error) => {
    console.error("Order confirmation email failed:", error?.code || error?.name || "send error");
  });
}

// server/routes.ts
var isDev = process.env.NODE_ENV !== "production";
function serverError(res, e, message = "Internal server error") {
  if (e instanceof CustomerAuthError || e instanceof OtpError) {
    return res.status(e.status).json({ error: e.message, code: e.code });
  }
  console.error(e);
  res.status(500).json({ error: isDev ? e?.message ?? message : message });
}
async function getAuthedCustomer(req) {
  return getRequestCustomer(req);
}
function requireVerifiedEmail(customer, res) {
  if (!customer.emailVerifiedAt && !customer.phoneVerifiedAt) {
    res.status(403).json({
      error: "Please verify your email address or mobile number before continuing.",
      code: "EMAIL_UNVERIFIED"
    });
    return false;
  }
  return true;
}
function registerCrud(app, base, handlers) {
  app.get(base, isAdmin, async (_req, res) => {
    try {
      res.json(await handlers.getAll());
    } catch (e) {
      serverError(res, e);
    }
  });
  app.post(base, isAdmin, async (req, res) => {
    try {
      res.status(201).json(await handlers.create(req.body));
    } catch (e) {
      serverError(res, e);
    }
  });
  app.patch(`${base}/:id`, isAdmin, async (req, res) => {
    try {
      const row = await handlers.update(Number(req.params.id), req.body);
      if (!row) return res.status(404).json({ error: "Not found" });
      res.json(row);
    } catch (e) {
      serverError(res, e);
    }
  });
  app.delete(`${base}/:id`, isAdmin, async (req, res) => {
    try {
      await handlers.remove(Number(req.params.id));
      res.status(204).end();
    } catch (e) {
      serverError(res, e);
    }
  });
}
function registerRoutes(app) {
  registerAdminBulkRoutes(app);
  app.get("/api/public/cities", async (_req, res) => {
    const data = await storage.getActiveCities();
    res.json(data);
  });
  app.get("/api/public/packages", async (_req, res) => {
    const data = await storage.getActivePackages();
    res.json(data);
  });
  app.get("/api/public/packages/:id", async (req, res) => {
    const pkg = await storage.getPackage(Number(req.params.id));
    if (!pkg || !pkg.active) return res.status(404).json({ error: "Not found" });
    if (pkg.cityId) {
      const city = await storage.getCity(pkg.cityId);
      if (!city || !city.active) return res.status(404).json({ error: "Not found" });
    }
    res.json(pkg);
  });
  app.get("/api/public/testimonials", async (_req, res) => {
    const data = await storage.getActiveTestimonials();
    res.json(data);
  });
  app.get("/api/public/gallery", async (_req, res) => {
    const data = await storage.getActiveGalleryItems();
    res.json(data);
  });
  app.get("/api/public/menu-categories", async (_req, res) => {
    try {
      res.json(await storage.getMenuCategories(true));
    } catch (e) {
      serverError(res, e);
    }
  });
  app.get("/api/public/menu-items", async (req, res) => {
    try {
      let items = await storage.getMenuItems(true);
      if (req.query.categoryId) items = items.filter((i) => String(i.categoryId) === String(req.query.categoryId));
      if (req.query.diet) items = items.filter((i) => i.dietType === req.query.diet);
      res.json(items);
    } catch (e) {
      serverError(res, e);
    }
  });
  app.get("/api/public/tasting-rules", async (_req, res) => {
    res.json({
      ...DEFAULT_TASTING_RULES,
      notes: [
        "Tasting must be paid in advance.",
        "One eligible tasting credit per event.",
        "Credit is applied after the final booking and advance payment are verified.",
        "Taxes and delivery charges are excluded from the credit."
      ]
    });
  });
  app.post("/api/public/ai/menu-assistant", async (req, res) => {
    const body = req.body || {};
    const guestCount = Math.min(5e3, Math.max(1, Math.floor(Number(body.guestCount) || 20)));
    const budget = Math.max(0, Math.round(Number(body.budget) || 0));
    const diet = body.dietaryPreference ?? body.diet ?? "mixed";
    let items = [];
    let categories = [];
    let readError = null;
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        [items, categories] = await Promise.all([
          storage.getMenuItems(true),
          storage.getMenuCategories(true)
        ]);
        readError = null;
        break;
      } catch (e) {
        readError = e;
        await new Promise((resolve) => setTimeout(resolve, 150));
      }
    }
    if (readError) {
      console.error("AI menu assistant catalogue read failed:", readError?.message || readError);
      return res.status(503).json({
        error: "The menu assistant is temporarily unavailable. Please try again in a moment.",
        code: "ASSISTANT_UNAVAILABLE",
        retryable: true
      });
    }
    const categoryById = new Map(categories.map((c) => [String(c.id), c]));
    const catalogue = (Array.isArray(items) ? items : []).map((item) => ({
      ...item,
      categoryName: categoryById.get(String(item.categoryId))?.name || "Menu"
    }));
    const input = {
      items: catalogue,
      guestCount,
      budget,
      eventType: body.eventType || "event",
      dietaryPreference: diet,
      cuisine: body.cuisine || ""
    };
    try {
      let result = buildMenuRecommendation(input);
      let problems = validateMenuAssistantResult(result);
      if (problems.length > 0 && budget > 0) {
        result = buildMenuRecommendation({ ...input, budget: Math.max(1, Math.floor(budget * 0.9)) });
        problems = validateMenuAssistantResult(result);
      }
      if (problems.length > 0) {
        console.error("AI menu assistant produced an invalid result:", problems.join("; "));
        return res.status(502).json({
          error: "We could not build a valid menu for that budget. Please try a different amount.",
          code: "ASSISTANT_INVALID_RESULT"
        });
      }
      res.json({ ok: true, ...result });
    } catch (e) {
      console.error("AI menu assistant failed:", e?.message || e);
      res.status(500).json({
        error: "The menu assistant hit a problem. Please try again in a moment.",
        code: "ASSISTANT_ERROR"
      });
    }
  });
  app.get("/api/public/order-tracking/:id", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      const order = await storage.getOrder(Number(req.params.id));
      if (!order) return res.status(404).json({ error: "Not found" });
      if (order.customerId !== customer.id) {
        return res.status(403).json({ error: "You can only track your own orders" });
      }
      const history = await storage.getOrderStatusHistory(order.id);
      res.json({
        orderId: order.id,
        customerName: order.customerName,
        eventDate: order.eventDate,
        trackingStatus: order.trackingStatus,
        status: order.status,
        history
      });
    } catch (e) {
      serverError(res, e);
    }
  });
  app.post("/api/public/send-otp", async (req, res) => {
    try {
      const result = await requestOtp(req.body?.phone, req.ip);
      res.json({ success: true, ...result });
    } catch (e) {
      serverError(res, e);
    }
  });
  app.post("/api/public/verify-otp", async (req, res) => {
    try {
      const result = await verifyOtp(req.body?.phone, req.body?.otp ?? req.body?.code);
      res.json({
        token: result.token,
        customer: publicCustomer(result.customer)
      });
    } catch (e) {
      serverError(res, e);
    }
  });
  app.get("/api/public/customer-me", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Invalid or expired session" });
      res.json(publicCustomer(customer));
    } catch (e) {
      serverError(res, e);
    }
  });
  app.post("/api/public/customer-logout", async (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      if (authHeader?.startsWith("Bearer ")) {
        await revokeCustomerSession(authHeader.slice(7));
      }
      res.json({ success: true });
    } catch (e) {
      serverError(res, e);
    }
  });
  app.get("/api/public/auth-status", (_req, res) => {
    res.json({
      configured: isFirebaseConfigured(),
      otpConfigured: isOtpConfigured()
    });
  });
  app.get("/api/public/me/overview", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      const cid = customer.id;
      const [addresses2, orders2, tastings2, quotations2, refunds2, credits, reviews2, dishReviews2, notifications2, coupons2, tickets] = await Promise.all([
        storage.getAddressesByCustomerId(cid),
        storage.getOrdersByCustomerId(cid),
        storage.getTastingsByCustomerId(cid),
        storage.getQuotationsByCustomerId(cid),
        storage.getRefundsByCustomerId(cid),
        storage.getTastingCreditsByCustomerId(cid),
        storage.getReviewsByCustomerId(cid),
        storage.getDishReviewsByCustomerId(cid),
        storage.getNotificationsByCustomerId(cid),
        storage.getActiveCoupons(),
        storage.getSupportTicketsByCustomerId(cid)
      ]);
      res.json({
        customer: publicCustomer(customer),
        addresses: addresses2,
        orders: orders2,
        tastings: tastings2,
        quotations: quotations2,
        refunds: refunds2,
        credits,
        reviews: reviews2,
        dishReviews: dishReviews2,
        notifications: notifications2,
        coupons: coupons2,
        tickets
      });
    } catch (e) {
      serverError(res, e);
    }
  });
  app.patch("/api/public/me/profile", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      const patch = {};
      if (typeof req.body.name === "string" && req.body.name.trim()) {
        patch.name = req.body.name.trim().slice(0, 200);
      }
      if (req.body.phone !== void 0) {
        const phone = normalizePhone(req.body.phone);
        if (phone && phone.length < 10) {
          return res.status(400).json({ error: "Enter a valid phone number" });
        }
        if (phone) {
          const owner = await storage.getCustomerByPhone(phone);
          if (owner && owner.id !== customer.id) {
            return res.status(409).json({ error: "That phone number is already registered to another account" });
          }
        }
        patch.phone = phone;
      }
      if (Object.keys(patch).length === 0) return res.json(publicCustomer(customer));
      patch.updatedAt = /* @__PURE__ */ new Date();
      const updated = await storage.updateCustomer(customer.id, patch);
      res.json(publicCustomer(updated));
    } catch (e) {
      serverError(res, e);
    }
  });
  app.get("/api/public/me/addresses", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      res.json(await storage.getAddressesByCustomerId(customer.id));
    } catch (e) {
      serverError(res, e);
    }
  });
  app.post("/api/public/me/addresses", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      if (!req.body.line1) return res.status(400).json({ error: "Address line 1 is required" });
      const phone = customer.phone || normalizePhone(req.body.customerPhone);
      if (!phone) return res.status(400).json({ error: "Add a phone number to your profile before saving an address" });
      const address = await storage.createAddress({ ...req.body, customerId: customer.id, customerPhone: phone });
      res.status(201).json(address);
    } catch (e) {
      serverError(res, e);
    }
  });
  app.patch("/api/public/me/addresses/:id", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      const existing = (await storage.getAddressesByCustomerId(customer.id)).find((a) => String(a.id) === req.params.id);
      if (!existing) return res.status(404).json({ error: "Address not found" });
      res.json(await storage.updateAddress(existing.id, { ...req.body, customerId: customer.id, customerPhone: existing.customerPhone }));
    } catch (e) {
      serverError(res, e);
    }
  });
  app.delete("/api/public/me/addresses/:id", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      const existing = (await storage.getAddressesByCustomerId(customer.id)).find((a) => String(a.id) === req.params.id);
      if (!existing) return res.status(404).json({ error: "Address not found" });
      await storage.deleteAddress(existing.id);
      res.status(204).end();
    } catch (e) {
      serverError(res, e);
    }
  });
  app.get("/api/public/me/tastings", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      res.json(await storage.getTastingsByCustomerId(customer.id));
    } catch (e) {
      serverError(res, e);
    }
  });
  app.post("/api/public/tastings", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      if (!requireVerifiedEmail(customer, res)) return;
      const { eventType, tentativeEventDate, guestCount, tastingDate, deliveryMode, address, dishes } = req.body;
      if (!eventType || !tastingDate) return res.status(400).json({ error: "Event type and tasting date are required" });
      if (!Array.isArray(dishes) || dishes.length === 0) return res.status(400).json({ error: "Select at least one dish for tasting" });
      if (!["pickup", "delivery"].includes(deliveryMode || "pickup")) return res.status(400).json({ error: "Invalid delivery mode" });
      if (deliveryMode === "delivery" && !address) return res.status(400).json({ error: "Delivery address is required" });
      const fee = DEFAULT_TASTING_RULES.tastingFee;
      const tasting = await storage.createTasting({
        customerId: customer.id,
        customerPhone: customer.phone || normalizePhone(req.body.customerPhone) || "",
        customerName: customer.name || "Customer",
        customerEmail: customer.email || "",
        eventType,
        tentativeEventDate: tentativeEventDate || "",
        guestCount: Number(guestCount) || 10,
        tastingDate,
        deliveryMode: deliveryMode || "pickup",
        address: address || "",
        selectedDishes: dishes.map((d) => ({ id: d.id, name: d.name, price: d.price || 0 })),
        tastingFee: fee,
        paymentStatus: "pending",
        status: "requested"
      });
      await storage.createNotification({
        audience: "customer",
        customerId: customer.id,
        customerPhone: customer.phone,
        title: "Tasting request received",
        message: `Your tasting on ${tastingDate} is pending payment of \u20B9${fee}.`,
        channel: "in-app",
        isRead: false
      }).catch(() => {
      });
      res.status(201).json(tasting);
    } catch (e) {
      serverError(res, e);
    }
  });
  app.post("/api/public/tastings/:id/mock-pay", async (req, res) => {
    try {
      if (process.env.NODE_ENV === "production") {
        return res.status(503).json({ error: "Payment gateway is not configured in production" });
      }
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      const tasting = await storage.getTasting(Number(req.params.id));
      if (!tasting || tasting.customerId !== customer.id) return res.status(404).json({ error: "Tasting not found" });
      if (tasting.paymentStatus === "paid") return res.json(tasting);
      await storage.createPayment({
        orderId: null,
        amount: tasting.tastingFee,
        method: "mock",
        status: "completed",
        transactionId: `tasting_${tasting.id}_${Date.now()}`
      }).catch(() => {
      });
      const updated = await storage.updateTasting(tasting.id, { paymentStatus: "paid", status: "confirmed" });
      await storage.createNotification({
        audience: "customer",
        customerId: customer.id,
        customerPhone: customer.phone,
        title: "Tasting payment received",
        message: `Your tasting on ${tasting.tastingDate} is confirmed. Our kitchen will prepare your selected dishes.`,
        channel: "in-app",
        isRead: false
      }).catch(() => {
      });
      res.json(updated);
    } catch (e) {
      serverError(res, e);
    }
  });
  app.post("/api/public/tastings/:id/feedback", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      const tasting = await storage.getTasting(Number(req.params.id));
      if (!tasting || tasting.customerId !== customer.id) return res.status(404).json({ error: "Tasting not found" });
      const rating = Number(req.body.rating);
      if (!rating || rating < 1 || rating > 5) return res.status(400).json({ error: "Rating must be between 1 and 5" });
      const updated = await storage.updateTasting(tasting.id, {
        feedback: req.body.feedback || "",
        rating,
        status: "feedback_received"
      });
      res.json(updated);
    } catch (e) {
      serverError(res, e);
    }
  });
  app.get("/api/public/me/quotations", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      res.json(await storage.getQuotationsByCustomerId(customer.id));
    } catch (e) {
      serverError(res, e);
    }
  });
  app.post("/api/public/quotations", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      if (!requireVerifiedEmail(customer, res)) return;
      const { items = [], guestCount = 10, eventDate, occasion, couponCode, notes, serviceCharge, deliveryFee } = req.body;
      if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ error: "Select at least one dish" });
      const menuItems2 = await storage.getMenuItems(true);
      const selected = items.map((sel) => {
        const menuItem = menuItems2.find((m) => String(m.id) === String(sel.id));
        if (!menuItem) return null;
        return {
          id: menuItem.id,
          name: menuItem.name,
          price: menuItem.price,
          pricingUnit: menuItem.pricingUnit,
          quantity: Number(sel.quantity) || 1
        };
      }).filter(Boolean);
      if (selected.length === 0) return res.status(400).json({ error: "No valid menu items selected" });
      let discount = 0;
      if (couponCode) {
        const coupon = await storage.findCouponByCode(couponCode);
        const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
        if (!coupon || coupon.active !== true) return res.status(400).json({ error: "Invalid coupon" });
        if (coupon.expiresAt && coupon.expiresAt < today) return res.status(400).json({ error: "Coupon has expired" });
        if ((coupon.usedCount || 0) >= (coupon.usageLimit || 0) && (coupon.usageLimit || 0) > 0) {
          return res.status(400).json({ error: "Coupon usage limit reached" });
        }
        const provisional = calculateMenuPricing(selected, { guestCount: Number(guestCount) || 10 });
        if (provisional.subtotal < (coupon.minOrderValue || 0)) {
          return res.status(400).json({ error: `Minimum order value for this coupon is \u20B9${coupon.minOrderValue}` });
        }
        discount = applyCoupon(coupon.discountType, coupon.discountValue, provisional.subtotal, coupon.maxDiscount || 0);
      }
      const pricing = calculateMenuPricing(selected, {
        guestCount: Number(guestCount) || 10,
        serviceCharge: serviceCharge != null ? Number(serviceCharge) : void 0,
        deliveryFee: deliveryFee != null ? Number(deliveryFee) : void 0,
        discount
      });
      const validUntil = new Date(Date.now() + 7 * 24 * 60 * 60 * 1e3).toISOString().slice(0, 10);
      const quotation = await storage.createQuotation({
        customerId: customer.id,
        customerPhone: customer.phone || normalizePhone(req.body.customerPhone) || "",
        customerName: customer.name || "Customer",
        customerEmail: customer.email || "",
        eventDate: eventDate || "",
        guestCount: Number(guestCount) || 10,
        occasion: occasion || "",
        items: pricing.lines,
        subtotal: pricing.subtotal,
        serviceCharge: pricing.serviceCharge,
        deliveryFee: pricing.deliveryFee,
        tax: pricing.tax,
        discount: pricing.discount,
        total: pricing.total,
        advanceAmount: pricing.advanceAmount,
        status: "requested",
        validUntil,
        notes: notes || ""
      });
      await storage.createNotification({
        audience: "customer",
        customerId: customer.id,
        customerPhone: customer.phone,
        title: "Quotation request submitted",
        message: `We received your quotation request. Your estimate is \u20B9${pricing.total.toLocaleString("en-IN")}.`,
        channel: "in-app",
        isRead: false
      }).catch(() => {
      });
      res.status(201).json(quotation);
    } catch (e) {
      serverError(res, e);
    }
  });
  app.post("/api/public/quotations/:id/accept", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      const quotation = await storage.getQuotation(Number(req.params.id));
      if (!quotation || quotation.customerId !== customer.id) return res.status(404).json({ error: "Quotation not found" });
      if (!["approved", "sent"].includes(quotation.status)) return res.status(400).json({ error: "Quotation is not ready for acceptance" });
      res.json(await storage.updateQuotation(quotation.id, { status: "accepted" }));
    } catch (e) {
      serverError(res, e);
    }
  });
  const MAX_SAVED_MENUS = 20;
  function sanitizeSavedMenuItems(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.slice(0, 60).map((item) => {
      if (!item || item.id === void 0 || item.id === null) return null;
      const name = String(item.name || "").trim().slice(0, 200);
      const price = Number(item.price);
      const quantity = Math.floor(Number(item.quantity));
      if (!name || !Number.isFinite(price) || price < 0) return null;
      return {
        id: item.id,
        name,
        price,
        pricingUnit: String(item.pricingUnit || "per-plate").slice(0, 40),
        dietType: String(item.dietType || "").slice(0, 20),
        categoryName: String(item.categoryName || "Menu").slice(0, 120),
        quantity: Number.isFinite(quantity) && quantity > 0 ? Math.min(quantity, 999) : 1
      };
    }).filter(Boolean);
  }
  app.get("/api/public/me/saved-menus", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      res.json(await storage.getSavedMenusByCustomerId(customer.id));
    } catch (e) {
      serverError(res, e);
    }
  });
  app.post("/api/public/me/saved-menus", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      const items = sanitizeSavedMenuItems(req.body?.items);
      if (items.length === 0) return res.status(400).json({ error: "Add at least one dish before saving." });
      const guestCount = Math.min(5e3, Math.max(1, Math.floor(Number(req.body?.guestCount) || 10)));
      const occasion = req.body?.occasion ? String(req.body.occasion).slice(0, 60) : null;
      const name = String(req.body?.name || `Menu for ${occasion || "your event"} \xB7 ${guestCount} guests`).trim().slice(0, 200);
      const notes = req.body?.notes ? String(req.body.notes).slice(0, 2e3) : null;
      const aiMeta = req.body?.aiMeta && typeof req.body.aiMeta === "object" ? req.body.aiMeta : null;
      if (req.body?.id) {
        const existing = await storage.getSavedMenu(Number(req.body.id));
        if (!existing || existing.customerId !== customer.id) {
          return res.status(404).json({ error: "Saved menu not found" });
        }
        const updated = await storage.updateSavedMenu(existing.id, {
          name,
          guestCount,
          occasion,
          notes,
          items,
          aiMeta,
          updatedAt: /* @__PURE__ */ new Date()
        });
        return res.json(updated);
      }
      const existingMenus = await storage.getSavedMenusByCustomerId(customer.id);
      if (existingMenus.length >= MAX_SAVED_MENUS) {
        return res.status(400).json({
          error: `You can save up to ${MAX_SAVED_MENUS} menus. Delete an older one first.`,
          code: "SAVED_MENU_LIMIT"
        });
      }
      const created = await storage.createSavedMenu({
        customerId: customer.id,
        name,
        guestCount,
        occasion,
        notes,
        items,
        aiMeta
      });
      res.status(201).json(created);
    } catch (e) {
      serverError(res, e);
    }
  });
  app.delete("/api/public/me/saved-menus/:id", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      const existing = await storage.getSavedMenu(Number(req.params.id));
      if (!existing || existing.customerId !== customer.id) {
        return res.status(404).json({ error: "Saved menu not found" });
      }
      await storage.deleteSavedMenu(existing.id);
      res.status(204).end();
    } catch (e) {
      serverError(res, e);
    }
  });
  app.post("/api/public/coupons/validate", async (req, res) => {
    try {
      const { code, subtotal = 0 } = req.body || {};
      if (!code) return res.status(400).json({ error: "Coupon code is required" });
      const coupon = await storage.findCouponByCode(code);
      const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
      if (!coupon || coupon.active !== true) return res.status(404).json({ error: "Coupon not found" });
      if (coupon.expiresAt && coupon.expiresAt < today) return res.status(400).json({ error: "Coupon has expired" });
      if (Number(subtotal) < (coupon.minOrderValue || 0)) return res.status(400).json({ error: `Minimum order value is \u20B9${coupon.minOrderValue}` });
      const discount = applyCoupon(coupon.discountType, coupon.discountValue, Number(subtotal), coupon.maxDiscount || 0);
      res.json({ valid: true, coupon, discount });
    } catch (e) {
      serverError(res, e);
    }
  });
  app.post("/api/public/reviews", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      const rating = Number(req.body.rating) || 5;
      if (rating < 1 || rating > 5) return res.status(400).json({ error: "Rating must be between 1 and 5" });
      const review = await storage.createReview({
        customerId: customer.id,
        customerPhone: null,
        customerName: customer.name || "Customer",
        orderId: req.body.orderId || null,
        rating,
        foodRating: Number(req.body.foodRating) || rating,
        serviceRating: Number(req.body.serviceRating) || rating,
        comment: req.body.comment || "",
        status: "pending"
      });
      res.status(201).json(review);
    } catch (e) {
      serverError(res, e);
    }
  });
  app.get("/api/public/reviews", async (_req, res) => {
    try {
      const rows = await storage.getReviews(true);
      res.json(rows.map((r) => ({
        id: r.id,
        customerName: r.customerName,
        rating: r.rating,
        foodRating: r.foodRating,
        serviceRating: r.serviceRating,
        comment: r.comment,
        createdAt: r.createdAt
      })));
    } catch (e) {
      serverError(res, e);
    }
  });
  app.get("/api/public/dish-reviews", async (req, res) => {
    try {
      const rows = await storage.getDishReviews(true);
      const dish = typeof req.query.dish === "string" ? req.query.dish : "";
      const safe = (dish ? rows.filter((r) => r.dishName === dish) : rows).map((r) => ({
        id: r.id,
        dishName: r.dishName,
        dishCategory: r.dishCategory,
        customerName: r.customerName,
        rating: r.rating,
        comment: r.comment,
        createdAt: r.createdAt
      }));
      res.json(safe);
    } catch (e) {
      serverError(res, e);
    }
  });
  app.get("/api/public/dish-reviews/summary", async (_req, res) => {
    try {
      res.json(await storage.getDishRatingSummary());
    } catch (e) {
      serverError(res, e);
    }
  });
  app.post("/api/public/dish-reviews", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      const dishName = typeof req.body.dishName === "string" ? req.body.dishName.trim() : "";
      if (!dishName) return res.status(400).json({ error: "Dish name is required" });
      const rating = Number(req.body.rating);
      if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
        return res.status(400).json({ error: "Rating must be between 1 and 5" });
      }
      const review = await storage.createDishReview({
        customerId: customer.id,
        customerPhone: null,
        customerName: customer.name || "Customer",
        orderId: req.body.orderId ? Number(req.body.orderId) : null,
        dishName,
        dishCategory: req.body.dishCategory || null,
        rating: Math.round(rating),
        comment: req.body.comment || "",
        status: "pending"
      });
      res.status(201).json(review);
    } catch (e) {
      serverError(res, e);
    }
  });
  app.get("/api/public/me/dish-reviews", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      res.json(await storage.getDishReviewsByCustomerId(customer.id));
    } catch (e) {
      serverError(res, e);
    }
  });
  app.get("/api/public/me/notifications", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      res.json(await storage.getNotificationsByCustomerId(customer.id));
    } catch (e) {
      serverError(res, e);
    }
  });
  app.patch("/api/public/me/notifications/:id/read", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      const all = await storage.getNotificationsByCustomerId(customer.id);
      const existing = all.find((n) => String(n.id) === req.params.id);
      if (!existing) return res.status(404).json({ error: "Notification not found" });
      res.json(await storage.updateNotification(existing.id, { isRead: true }));
    } catch (e) {
      serverError(res, e);
    }
  });
  app.get("/api/public/me/support-tickets", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      res.json(await storage.getSupportTicketsByCustomerId(customer.id));
    } catch (e) {
      serverError(res, e);
    }
  });
  app.post("/api/public/support-tickets", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      if (!req.body.subject || !req.body.message) return res.status(400).json({ error: "Subject and message are required" });
      res.status(201).json(await storage.createSupportTicket({
        customerId: customer.id,
        customerPhone: null,
        orderId: req.body.orderId || null,
        subject: req.body.subject,
        message: req.body.message,
        priority: req.body.priority || "normal",
        status: "open"
      }));
    } catch (e) {
      serverError(res, e);
    }
  });
  app.post("/api/public/customer-lookup", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) {
        return res.status(401).json({ error: "Invalid or expired session" });
      }
      const customerOrders = await storage.getOrdersByCustomerId(customer.id);
      res.json({ customer: publicCustomer(customer), orders: customerOrders });
    } catch (e) {
      serverError(res, e);
    }
  });
  app.get("/api/customers", isAdmin, async (_req, res) => {
    const data = await storage.getAllCustomersWithOrderCounts();
    res.json(data);
  });
  app.get("/api/cities", async (_req, res) => {
    const data = await storage.getCities();
    res.json(data);
  });
  app.post("/api/cities", isAdmin, async (req, res) => {
    try {
      const city = await storage.createCity(req.body);
      res.status(201).json(city);
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });
  app.patch("/api/cities/:id", isAdmin, async (req, res) => {
    const city = await storage.updateCity(Number(req.params.id), req.body);
    if (!city) return res.status(404).json({ error: "Not found" });
    res.json(city);
  });
  app.delete("/api/cities/:id", isAdmin, async (req, res) => {
    await storage.deleteCity(Number(req.params.id));
    res.status(204).end();
  });
  app.get("/api/packages", async (_req, res) => {
    const data = await storage.getPackages();
    res.json(data);
  });
  app.get("/api/packages/:id", async (req, res) => {
    const pkg = await storage.getPackage(Number(req.params.id));
    if (!pkg) return res.status(404).json({ error: "Not found" });
    res.json(pkg);
  });
  app.post("/api/packages", isAdmin, async (req, res) => {
    try {
      const imgError = validateImageUrls({ image: req.body.image });
      if (imgError) return res.status(400).json({ error: imgError });
      const pkg = await storage.createPackage(req.body);
      res.status(201).json(pkg);
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });
  app.patch("/api/packages/:id", isAdmin, async (req, res) => {
    const imgError = validateImageUrls({ image: req.body.image });
    if (imgError) return res.status(400).json({ error: imgError });
    const pkg = await storage.updatePackage(Number(req.params.id), req.body);
    if (!pkg) return res.status(404).json({ error: "Not found" });
    res.json(pkg);
  });
  app.delete("/api/packages/:id", isAdmin, async (req, res) => {
    await storage.deletePackage(Number(req.params.id));
    res.status(204).end();
  });
  app.get("/api/orders", isAdmin, async (_req, res) => {
    const data = await storage.getOrders();
    res.json(data);
  });
  app.get("/api/orders/:id", isAdmin, async (req, res) => {
    const order = await storage.getOrder(Number(req.params.id));
    if (!order) return res.status(404).json({ error: "Not found" });
    res.json(order);
  });
  app.post("/api/orders", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) {
        return res.status(401).json({ error: "Please sign in to place an order.", code: "AUTH_REQUIRED" });
      }
      if (!requireVerifiedEmail(customer, res)) return;
      const guestCount = Number(req.body.guestCount);
      if (!guestCount || guestCount < 10) {
        return res.status(400).json({ error: "Minimum 10 guests required" });
      }
      const packageId = Number(req.body.packageId) || null;
      const requestedCustomItems = Array.isArray(req.body.customMenuItems) ? req.body.customMenuItems : [];
      if (!packageId && requestedCustomItems.length === 0) {
        return res.status(400).json({ error: "Add dishes to your menu before checking out." });
      }
      const providedEmail = normalizeEmail(req.body.customerEmail);
      const customerEmail = normalizeEmail(customer.email) || providedEmail;
      if (!customerEmail) {
        return res.status(400).json({
          error: "Please add an email address so we can send your booking confirmation.",
          code: "EMAIL_REQUIRED"
        });
      }
      const pkg = packageId ? await storage.getPackage(packageId) : null;
      if (packageId && (!pkg || pkg.active === false)) {
        return res.status(404).json({ error: "Package not found" });
      }
      if (pkg) {
        if (guestCount < (pkg.minGuests || 10) || guestCount > (pkg.maxGuests || 500)) {
          return res.status(400).json({
            error: `Guest count must be between ${pkg.minGuests || 10} and ${pkg.maxGuests || 500}`
          });
        }
      }
      const effectivePrice = pkg ? pkg.priceSlab1 && pkg.priceSlab2 ? guestCount <= 25 ? pkg.priceSlab1 : pkg.priceSlab2 : pkg.pricePerPerson : 0;
      const requestedAddOns = Array.isArray(req.body.selectedAddOns) ? req.body.selectedAddOns.map(String) : [];
      const packageAddOns = pkg && Array.isArray(pkg.addOns) ? pkg.addOns : [];
      const addOnTotal = packageAddOns.filter((a) => requestedAddOns.includes(String(a.name || a.id))).reduce((sum, a) => sum + Number(a.price || a.pricePerPerson || 0) * guestCount, 0);
      const [extraItems, catalogueItems] = await Promise.all([
        storage.getActiveExtraMenuItems(),
        storage.getMenuItems(true)
      ]);
      const pricedCustomItems = requestedCustomItems.map((item) => {
        const rawId = String(item?.id ?? "");
        const extra = extraItems.find((e) => String(e.id) === rawId.replace(/^ex/, ""));
        const catalogue = catalogueItems.find((m) => String(m.id) === rawId.replace(/^ex/, ""));
        const source = extra || catalogue;
        if (!source) throw new Error(`Menu item ${rawId || "(unknown)"} is no longer available`);
        const quantity = Math.max(1, Math.floor(Number(item?.quantity) || 1));
        const unitPrice = Number(source.pricePerPerson ?? source.price ?? 0);
        const pricingUnit = String(source.pricingUnit || "per-person");
        return {
          id: rawId,
          name: source.name,
          category: source.category || null,
          isVeg: source.isVeg ?? null,
          pricePerPerson: unitPrice,
          pricingUnit,
          quantity
        };
      });
      let totalAmount;
      if (pkg) {
        const customItemsTotal = pricedCustomItems.reduce(
          (sum, item) => sum + item.pricePerPerson * guestCount,
          0
        );
        const subtotal = effectivePrice * guestCount + addOnTotal + customItemsTotal;
        const gst = Math.ceil(subtotal * 0.05);
        totalAmount = subtotal + gst + Number(pkg.serviceFee || 0) + Number(pkg.deliveryFee || 0);
      } else {
        const customPricing = calculateMenuPricing(
          pricedCustomItems.map((item) => ({
            id: item.id,
            name: item.name,
            price: item.pricePerPerson,
            pricingUnit: item.pricingUnit,
            quantity: item.quantity
          })),
          { guestCount }
        );
        totalAmount = customPricing.total;
      }
      const order = await storage.createOrder({
        packageId: pkg?.id ?? null,
        cityId: pkg?.cityId ?? (Number(req.body.cityId) || null),
        customerId: customer.id,
        customerName: customer.name || "Customer",
        customerEmail,
        customerPhone: customer.phone || normalizePhone(req.body.customerPhone) || "",
        eventDate: req.body.eventDate,
        guestCount,
        occasion: req.body.occasion || null,
        serviceType: req.body.serviceType || pkg?.serviceType || (pkg ? null : "custom"),
        specialRequests: req.body.specialRequests || null,
        selectedAddOns: requestedAddOns,
        customMenuItems: pricedCustomItems,
        selectedComplimentaryDishId: req.body.selectedComplimentaryDishId || null,
        totalAmount,
        status: "pending",
        trackingStatus: "confirmed"
      });
      const patch = {};
      if (!customer.phone && order.customerPhone) {
        const owner = await storage.getCustomerByPhone(order.customerPhone);
        if (!owner || owner.id === customer.id) patch.phone = order.customerPhone;
      }
      if (!customer.email && customerEmail) {
        const owner = await storage.getCustomerByEmail(customerEmail);
        if (!owner || owner.id === customer.id) patch.email = customerEmail;
      }
      if (Object.keys(patch).length > 0) {
        await storage.updateCustomer(customer.id, { ...patch, updatedAt: /* @__PURE__ */ new Date() });
      }
      queueOrderConfirmation(order);
      res.status(201).json(order);
    } catch (e) {
      if (e?.message?.startsWith("Menu item")) {
        return res.status(400).json({ error: e.message });
      }
      serverError(res, e);
    }
  });
  app.patch("/api/orders/:id", isAdmin, async (req, res) => {
    const order = await storage.updateOrder(Number(req.params.id), req.body);
    if (!order) return res.status(404).json({ error: "Not found" });
    res.json(order);
  });
  app.get("/api/orders/:id/tracking", isAdmin, async (req, res) => {
    const history = await storage.getOrderStatusHistory(Number(req.params.id));
    res.json(history);
  });
  app.post("/api/orders/:id/tracking", isAdmin, async (req, res) => {
    try {
      const orderId = Number(req.params.id);
      const parsed = insertOrderStatusHistorySchema.parse({ ...req.body, orderId });
      const entry = await storage.addOrderStatusEntry(parsed);
      await storage.updateOrder(orderId, { trackingStatus: parsed.status });
      res.status(201).json(entry);
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });
  app.get("/api/payments", isAdmin, async (_req, res) => {
    const data = await storage.getPayments();
    res.json(data);
  });
  app.post("/api/payments", isAdmin, async (req, res) => {
    try {
      const payment = await storage.createPayment(req.body);
      res.status(201).json(payment);
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });
  app.patch("/api/payments/:id", isAdmin, async (req, res) => {
    const payment = await storage.updatePayment(Number(req.params.id), req.body);
    if (!payment) return res.status(404).json({ error: "Not found" });
    res.json(payment);
  });
  app.get("/api/testimonials", isAdmin, async (_req, res) => {
    const data = await storage.getTestimonials();
    res.json(data);
  });
  app.post("/api/testimonials", isAdmin, async (req, res) => {
    try {
      const imgError = validateImageUrls({ clientImage: req.body.clientImage });
      if (imgError) return res.status(400).json({ error: imgError });
      const parsed = insertTestimonialSchema.parse(req.body);
      const t = await storage.createTestimonial(parsed);
      res.status(201).json(t);
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });
  app.patch("/api/testimonials/:id", isAdmin, async (req, res) => {
    try {
      const imgError = validateImageUrls({ clientImage: req.body.clientImage });
      if (imgError) return res.status(400).json({ error: imgError });
      const parsed = insertTestimonialSchema.partial().parse(req.body);
      const t = await storage.updateTestimonial(Number(req.params.id), parsed);
      if (!t) return res.status(404).json({ error: "Not found" });
      res.json(t);
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });
  app.delete("/api/testimonials/:id", isAdmin, async (req, res) => {
    await storage.deleteTestimonial(Number(req.params.id));
    res.status(204).end();
  });
  app.get("/api/gallery", isAdmin, async (_req, res) => {
    const data = await storage.getGalleryItems();
    res.json(data);
  });
  app.post("/api/gallery", isAdmin, async (req, res) => {
    try {
      const imgError = validateImageUrls({ imageUrl: req.body.imageUrl });
      if (imgError) return res.status(400).json({ error: imgError });
      const parsed = insertGalleryItemSchema.parse(req.body);
      const g = await storage.createGalleryItem(parsed);
      res.status(201).json(g);
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });
  app.patch("/api/gallery/:id", isAdmin, async (req, res) => {
    try {
      const imgError = validateImageUrls({ imageUrl: req.body.imageUrl });
      if (imgError) return res.status(400).json({ error: imgError });
      const parsed = insertGalleryItemSchema.partial().parse(req.body);
      const g = await storage.updateGalleryItem(Number(req.params.id), parsed);
      if (!g) return res.status(404).json({ error: "Not found" });
      res.json(g);
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });
  app.delete("/api/gallery/:id", isAdmin, async (req, res) => {
    await storage.deleteGalleryItem(Number(req.params.id));
    res.status(204).end();
  });
  app.get("/api/stats", isAdmin, async (_req, res) => {
    try {
      const stats = await storage.getStats();
      res.json(stats);
    } catch (e) {
      serverError(res, e);
    }
  });
  app.get("/api/export/orders", isAdmin, async (_req, res) => {
    const data = await storage.getOrders();
    const header = "ID,Customer Name,Email,Phone,Event Date,Guests,Occasion,Service Type,Amount,Status,Created At\n";
    const rows = data.map(
      (o) => `${o.id},"${o.customerName}","${o.customerEmail}","${o.customerPhone}","${o.eventDate}",${o.guestCount},"${o.occasion || ""}","${o.serviceType || ""}",${o.totalAmount},"${o.status}","${o.createdAt}"`
    ).join("\n");
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=orders.csv");
    res.send(header + rows);
  });
  app.get("/api/export/payments", isAdmin, async (_req, res) => {
    const data = await storage.getPayments();
    const header = "ID,Order ID,Amount,Method,Status,Transaction ID,Created At\n";
    const rows = data.map(
      (p) => `${p.id},${p.orderId},${p.amount},"${p.method}","${p.status}","${p.transactionId || ""}","${p.createdAt}"`
    ).join("\n");
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=payments.csv");
    res.send(header + rows);
  });
  app.get("/api/public/daily-dish", async (_req, res) => {
    const dish = await storage.getDailyDish();
    res.json(dish || null);
  });
  app.get("/api/daily-dish", isAdmin, async (_req, res) => {
    const dish = await storage.getDailyDish();
    res.json(dish || null);
  });
  app.post("/api/daily-dish", isAdmin, async (req, res) => {
    try {
      const imgError = validateImageUrls({ image: req.body.image });
      if (imgError) return res.status(400).json({ error: imgError });
      const parsed = insertDailyDishSchema.parse(req.body);
      const dish = await storage.upsertDailyDish(parsed);
      res.json(dish);
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });
  app.get("/api/public/extra-menu-items", async (_req, res) => {
    const data = await storage.getActiveExtraMenuItems();
    res.json(data);
  });
  app.get("/api/extra-menu-items", isAdmin, async (_req, res) => {
    const data = await storage.getExtraMenuItems();
    res.json(data);
  });
  app.post("/api/extra-menu-items", isAdmin, async (req, res) => {
    try {
      const parsed = insertExtraMenuItemSchema.parse(req.body);
      const item = await storage.createExtraMenuItem(parsed);
      res.status(201).json(item);
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });
  app.patch("/api/extra-menu-items/:id", isAdmin, async (req, res) => {
    try {
      const parsed = insertExtraMenuItemSchema.partial().parse(req.body);
      const item = await storage.updateExtraMenuItem(Number(req.params.id), parsed);
      if (!item) return res.status(404).json({ error: "Not found" });
      res.json(item);
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });
  app.delete("/api/extra-menu-items/:id", isAdmin, async (req, res) => {
    await storage.deleteExtraMenuItem(Number(req.params.id));
    res.status(204).end();
  });
  app.get("/api/public/banners", async (_req, res) => {
    const data = await storage.getActiveBanners();
    res.json(data);
  });
  app.get("/api/banners", isAdmin, async (_req, res) => {
    const data = await storage.getBanners();
    res.json(data);
  });
  app.post("/api/banners", isAdmin, async (req, res) => {
    try {
      const imgError = validateImageUrls({ imageUrl: req.body.imageUrl });
      if (imgError) return res.status(400).json({ error: imgError });
      const parsed = insertBannerSchema.parse(req.body);
      const banner = await storage.createBanner(parsed);
      res.status(201).json(banner);
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });
  app.patch("/api/banners/:id", isAdmin, async (req, res) => {
    try {
      const imgError = validateImageUrls({ imageUrl: req.body.imageUrl });
      if (imgError) return res.status(400).json({ error: imgError });
      const parsed = insertBannerSchema.partial().parse(req.body);
      const banner = await storage.updateBanner(Number(req.params.id), parsed);
      if (!banner) return res.status(404).json({ error: "Not found" });
      res.json(banner);
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });
  app.delete("/api/banners/:id", isAdmin, async (req, res) => {
    await storage.deleteBanner(Number(req.params.id));
    res.status(204).end();
  });
  app.get("/api/public/promo-banners", async (_req, res) => {
    const data = await storage.getActivePromoBanners();
    res.json(data);
  });
  app.get("/api/promo-banners", isAdmin, async (_req, res) => {
    const data = await storage.getPromoBanners();
    res.json(data);
  });
  app.post("/api/promo-banners", isAdmin, async (req, res) => {
    try {
      const imgError = validateImageUrls({ imageUrl: req.body.imageUrl });
      if (imgError) return res.status(400).json({ error: imgError });
      const parsed = insertPromoBannerSchema.parse(req.body);
      const banner = await storage.createPromoBanner(parsed);
      res.status(201).json(banner);
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });
  app.patch("/api/promo-banners/:id", isAdmin, async (req, res) => {
    try {
      const imgError = validateImageUrls({ imageUrl: req.body.imageUrl });
      if (imgError) return res.status(400).json({ error: imgError });
      const parsed = insertPromoBannerSchema.partial().parse(req.body);
      const banner = await storage.updatePromoBanner(Number(req.params.id), parsed);
      if (!banner) return res.status(404).json({ error: "Not found" });
      res.json(banner);
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });
  app.delete("/api/promo-banners/:id", isAdmin, async (req, res) => {
    await storage.deletePromoBanner(Number(req.params.id));
    res.status(204).end();
  });
  app.get("/api/public/site-settings", async (_req, res) => {
    const data = await storage.getSiteSettings();
    res.json(data);
  });
  app.get("/api/site-settings", isAdmin, async (_req, res) => {
    const data = await storage.getSiteSettings();
    res.json(data);
  });
  app.patch("/api/site-settings", isAdmin, async (req, res) => {
    try {
      const { key, value } = req.body;
      if (!key || typeof key !== "string" || key.trim() === "") {
        return res.status(400).json({ error: "key is required and must be a non-empty string" });
      }
      if (value === void 0 || value === null || String(value).trim() === "") {
        return res.status(400).json({ error: "value is required and must be non-empty" });
      }
      const setting = await storage.updateSiteSetting(key.trim(), String(value).trim());
      if (!setting) return res.status(404).json({ error: "Setting not found" });
      res.json(setting);
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });
  app.get("/api/public/packages/:id/complimentary-dishes", async (req, res) => {
    const dishes = await storage.getActivePackageComplimentaryDishes(Number(req.params.id));
    res.json(dishes);
  });
  app.get("/api/complimentary-dish/:id", isAdmin, async (req, res) => {
    const dish = await storage.getComplimentaryDish(Number(req.params.id));
    if (!dish) return res.status(404).json({ error: "Not found" });
    res.json(dish);
  });
  app.get("/api/complimentary-dishes", isAdmin, async (_req, res) => {
    const dishes = await storage.getComplimentaryDishes();
    res.json(dishes);
  });
  app.post("/api/complimentary-dishes", isAdmin, async (req, res) => {
    try {
      const parsed = insertComplimentaryDishSchema.parse(req.body);
      const dish = await storage.createComplimentaryDish(parsed);
      res.status(201).json(dish);
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });
  app.patch("/api/complimentary-dishes/:id", isAdmin, async (req, res) => {
    try {
      const parsed = insertComplimentaryDishSchema.partial().parse(req.body);
      const dish = await storage.updateComplimentaryDish(Number(req.params.id), parsed);
      if (!dish) return res.status(404).json({ error: "Not found" });
      res.json(dish);
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });
  app.delete("/api/complimentary-dishes/:id", isAdmin, async (req, res) => {
    await storage.deleteComplimentaryDish(Number(req.params.id));
    res.status(204).end();
  });
  app.get("/api/complimentary-dishes/:id/packages", isAdmin, async (req, res) => {
    const packageIds = await storage.getPackagesForDish(Number(req.params.id));
    res.json(packageIds);
  });
  app.post("/api/packages/:id/complimentary-dishes", isAdmin, async (req, res) => {
    const { dishId } = req.body;
    if (!dishId || typeof dishId !== "number") {
      return res.status(400).json({ error: "dishId (number) is required" });
    }
    await storage.addDishToPackage(Number(req.params.id), dishId);
    res.status(201).json({ ok: true });
  });
  app.delete("/api/packages/:id/complimentary-dishes/:dishId", isAdmin, async (req, res) => {
    await storage.unlinkDishFromPackage(Number(req.params.id), Number(req.params.dishId));
    res.status(204).end();
  });
  registerCrud(app, "/api/kitchens", {
    getAll: () => storage.getKitchens(),
    create: (data) => storage.createKitchen(data),
    update: (id, data) => storage.updateKitchen(id, data),
    remove: (id) => storage.deleteKitchen(id)
  });
  app.get("/api/companies", isAdmin, async (_req, res) => {
    res.json(await storage.getAllCompanies());
  });
  app.post("/api/companies", isAdmin, async (req, res) => {
    try {
      const data = insertCompanySchema.parse(req.body);
      res.status(201).json(await storage.createCompany(data));
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });
  app.patch("/api/companies/:id", isAdmin, async (req, res) => {
    try {
      const data = insertCompanySchema.partial().parse(req.body);
      const c = await storage.updateCompany(Number(req.params.id), data);
      if (!c) return res.status(404).json({ error: "Not found" });
      res.json(c);
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });
  app.delete("/api/companies/:id", isAdmin, async (req, res) => {
    await storage.deleteCompany(Number(req.params.id));
    res.status(204).end();
  });
  app.get("/api/kitchen/inventory", isAdmin, async (_req, res) => {
    res.json(await storage.getKitchenInventory());
  });
  app.post("/api/kitchen/inventory", isAdmin, async (req, res) => {
    try {
      const data = insertKitchenInventorySchema.parse(req.body);
      res.status(201).json(await storage.createKitchenItem(data));
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });
  app.patch("/api/kitchen/inventory/:id", isAdmin, async (req, res) => {
    try {
      const data = insertKitchenInventorySchema.partial().parse(req.body);
      const item = await storage.updateKitchenItem(Number(req.params.id), data);
      if (!item) return res.status(404).json({ error: "Not found" });
      res.json(item);
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });
  app.delete("/api/kitchen/inventory/:id", isAdmin, async (req, res) => {
    await storage.deleteKitchenItem(Number(req.params.id));
    res.status(204).end();
  });
  app.get("/api/kitchen/orders", isAdmin, async (_req, res) => {
    res.json(await storage.getKitchenOrders());
  });
  app.post("/api/kitchen/orders", isAdmin, async (req, res) => {
    try {
      const data = insertKitchenOrderSchema.parse(req.body);
      res.status(201).json(await storage.createKitchenOrder(data));
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });
  app.patch("/api/kitchen/orders/:id", isAdmin, async (req, res) => {
    try {
      const data = insertKitchenOrderSchema.partial().parse(req.body);
      const ko = await storage.updateKitchenOrder(Number(req.params.id), data);
      if (!ko) return res.status(404).json({ error: "Not found" });
      res.json(ko);
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });
  app.get("/api/expenses", isAdmin, async (_req, res) => {
    res.json(await storage.getExpenseConfigs());
  });
  app.post("/api/expenses", isAdmin, async (req, res) => {
    try {
      const data = insertExpenseConfigSchema.parse(req.body);
      res.status(201).json(await storage.createExpenseConfig(data));
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });
  app.patch("/api/expenses/:id", isAdmin, async (req, res) => {
    try {
      const data = insertExpenseConfigSchema.partial().parse(req.body);
      const ec = await storage.updateExpenseConfig(Number(req.params.id), data);
      if (!ec) return res.status(404).json({ error: "Not found" });
      res.json(ec);
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });
  app.delete("/api/expenses/:id", isAdmin, async (req, res) => {
    await storage.deleteExpenseConfig(Number(req.params.id));
    res.status(204).end();
  });
  app.get("/api/loyalty", isAdmin, async (_req, res) => {
    res.json(await storage.getLoyaltyAccounts());
  });
  app.patch("/api/loyalty/:id", isAdmin, async (req, res) => {
    try {
      const data = insertLoyaltyAccountSchema.partial().parse(req.body);
      const la = await storage.updateLoyaltyAccount(Number(req.params.id), data);
      if (!la) return res.status(404).json({ error: "Not found" });
      res.json(la);
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });
  app.get("/api/live-events", isAdmin, async (_req, res) => {
    res.json(await storage.getLiveEvents());
  });
  app.get("/api/live-events/order/:orderId", isAdmin, async (req, res) => {
    const le = await storage.getLiveEventByOrder(Number(req.params.orderId));
    if (!le) return res.status(404).json({ error: "Not found" });
    res.json(le);
  });
  app.post("/api/live-events", isAdmin, async (req, res) => {
    try {
      const { orderId, ...rest } = req.body;
      const le = await storage.upsertLiveEvent(Number(orderId), rest);
      res.status(201).json(le);
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });
  app.patch("/api/live-events/:id", isAdmin, async (req, res) => {
    try {
      const data = insertLiveEventSchema.partial().parse(req.body);
      const le = await storage.updateLiveEvent(Number(req.params.id), data);
      if (!le) return res.status(404).json({ error: "Not found" });
      res.json(le);
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });
  registerCrud(app, "/api/menu-categories", {
    getAll: () => storage.getMenuCategories(false),
    create: async (data) => {
      if (!data.name) throw new Error("Category name is required");
      return storage.createMenuCategory({
        ...data,
        slug: data.slug || String(data.name).toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        active: data.active ?? true
      });
    },
    update: (id, data) => storage.updateMenuCategory(id, data),
    remove: (id) => storage.deleteMenuCategory(id)
  });
  registerCrud(app, "/api/menu-items", {
    getAll: () => storage.getMenuItems(false),
    create: async (data) => {
      if (!data.name) throw new Error("Dish name is required");
      if (Number(data.price) < 0) throw new Error("Price cannot be negative");
      return storage.createMenuItem({
        ...data,
        price: Number(data.price) || 0,
        available: data.available ?? true,
        active: data.active ?? true
      });
    },
    update: (id, data) => storage.updateMenuItem(id, data),
    remove: (id) => storage.deleteMenuItem(id)
  });
  app.get("/api/tastings", isAdmin, async (_req, res) => {
    try {
      res.json(await storage.getTastings());
    } catch (e) {
      serverError(res, e);
    }
  });
  app.patch("/api/tastings/:id", isAdmin, async (req, res) => {
    try {
      const tasting = await storage.getTasting(Number(req.params.id));
      if (!tasting) return res.status(404).json({ error: "Not found" });
      const updated = await storage.updateTasting(tasting.id, req.body);
      res.json(updated);
    } catch (e) {
      serverError(res, e);
    }
  });
  app.post("/api/tastings/:id/credit", isAdmin, async (req, res) => {
    try {
      const tasting = await storage.getTasting(Number(req.params.id));
      if (!tasting) return res.status(404).json({ error: "Not found" });
      const bookingTotal = Number(req.body.bookingTotal) || 0;
      const decision = evaluateTastingCredit(
        DEFAULT_TASTING_RULES,
        bookingTotal,
        req.body.bookingConfirmed === true,
        req.body.advancePaid === true
      );
      if (!decision.eligible) return res.status(400).json({ error: decision.reason, decision });
      const updated = await storage.updateTasting(tasting.id, {
        creditEligible: true,
        creditAmount: decision.amount,
        creditExpiry: decision.expiresAt,
        status: "credited"
      });
      const credit = await storage.createTastingCredit({
        customerId: tasting.customerId,
        customerPhone: tasting.customerPhone,
        tastingId: tasting.id,
        amount: decision.amount,
        status: "available",
        expiresAt: decision.expiresAt,
        usedOrderId: null
      });
      await storage.createNotification({
        audience: "customer",
        customerId: tasting.customerId,
        customerPhone: tasting.customerPhone,
        title: "Tasting credit approved",
        message: `\u20B9${decision.amount} tasting credit is available until ${decision.expiresAt}.`,
        channel: "in-app",
        isRead: false
      }).catch(() => {
      });
      res.json({ tasting: updated, credit, decision });
    } catch (e) {
      serverError(res, e);
    }
  });
  registerCrud(app, "/api/tasting-credits", {
    getAll: () => storage.getTastingCredits(),
    create: (data) => storage.createTastingCredit(data),
    update: (id, data) => storage.updateTastingCredit(id, data),
    remove: async () => {
      throw new Error("Tasting credits are retained for audit");
    }
  });
  app.get("/api/quotations", isAdmin, async (_req, res) => {
    try {
      res.json(await storage.getQuotations());
    } catch (e) {
      serverError(res, e);
    }
  });
  app.post("/api/quotations", isAdmin, async (req, res) => {
    try {
      const q = await storage.createQuotation(req.body);
      res.status(201).json(q);
    } catch (e) {
      serverError(res, e);
    }
  });
  app.patch("/api/quotations/:id", isAdmin, async (req, res) => {
    try {
      const existing = await storage.getQuotation(Number(req.params.id));
      if (!existing) return res.status(404).json({ error: "Not found" });
      let update = { ...req.body };
      if (Array.isArray(req.body.items) && req.body.items.length > 0) {
        const guestCount = Number(req.body.guestCount || existing.guestCount || 10);
        const pricing = calculateMenuPricing(req.body.items, {
          guestCount,
          serviceCharge: Number(req.body.serviceCharge ?? existing.serviceCharge ?? 0),
          deliveryFee: Number(req.body.deliveryFee ?? existing.deliveryFee ?? 0),
          discount: Number(req.body.discount ?? existing.discount ?? 0)
        });
        update = {
          ...update,
          items: pricing.lines,
          subtotal: pricing.subtotal,
          tax: pricing.tax,
          total: pricing.total,
          advanceAmount: pricing.advanceAmount,
          guestCount
        };
      }
      const q = await storage.updateQuotation(existing.id, update);
      if (req.body.status && req.body.status !== existing.status) {
        await storage.createNotification({
          audience: "customer",
          customerId: existing.customerId,
          customerPhone: existing.customerPhone,
          title: `Quotation ${req.body.status}`,
          message: `Your quotation #${existing.id} is now ${req.body.status}.`,
          channel: "in-app",
          isRead: false
        }).catch(() => {
        });
      }
      res.json(q);
    } catch (e) {
      serverError(res, e);
    }
  });
  app.delete("/api/quotations/:id", isAdmin, async (req, res) => {
    try {
      await storage.updateQuotation(Number(req.params.id), { status: "cancelled" });
      res.status(204).end();
    } catch (e) {
      serverError(res, e);
    }
  });
  app.get("/api/refunds", isAdmin, async (_req, res) => {
    try {
      res.json(await storage.getRefunds());
    } catch (e) {
      serverError(res, e);
    }
  });
  app.post("/api/refunds", isAdmin, async (req, res) => {
    try {
      const amount = Number(req.body.amount);
      if (!amount || amount <= 0) return res.status(400).json({ error: "Refund amount must be positive" });
      if (req.body.status === "completed" && !req.body.providerRef) {
        return res.status(400).json({ error: "Provider reference is required before marking a refund completed" });
      }
      const refund = await storage.createRefund({
        ...req.body,
        amount,
        status: req.body.status || "requested",
        refundType: req.body.refundType || "cash"
      });
      res.status(201).json(refund);
    } catch (e) {
      serverError(res, e);
    }
  });
  app.patch("/api/refunds/:id", isAdmin, async (req, res) => {
    try {
      const existing = await storage.getRefund(Number(req.params.id));
      if (!existing) return res.status(404).json({ error: "Not found" });
      const nextStatus = req.body.status;
      if (nextStatus === "completed" && !req.body.providerRef && !existing.providerRef) {
        return res.status(400).json({ error: "Provider reference is required before marking a refund completed" });
      }
      const refund = await storage.updateRefund(existing.id, req.body);
      res.json(refund);
    } catch (e) {
      serverError(res, e);
    }
  });
  app.delete("/api/refunds/:id", isAdmin, async (req, res) => {
    try {
      await storage.updateRefund(Number(req.params.id), { status: "cancelled" });
      res.status(204).end();
    } catch (e) {
      serverError(res, e);
    }
  });
  registerCrud(app, "/api/coupons", {
    getAll: () => storage.getCoupons(),
    create: (data) => storage.createCoupon(data),
    update: (id, data) => storage.updateCoupon(id, data),
    remove: (id) => storage.deleteCoupon(id)
  });
  registerCrud(app, "/api/reviews", {
    getAll: () => storage.getReviews(false),
    create: (data) => storage.createReview({ ...data, status: data.status || "pending" }),
    update: (id, data) => storage.updateReview(id, data),
    remove: (id) => storage.deleteReview(id)
  });
  registerCrud(app, "/api/dish-reviews", {
    getAll: () => storage.getDishReviews(false),
    create: (data) => storage.createDishReview({ ...data, status: data.status || "pending" }),
    update: (id, data) => storage.updateDishReview(id, data),
    remove: (id) => storage.deleteDishReview(id)
  });
  registerCrud(app, "/api/event-expenses", {
    getAll: () => storage.getEventExpenses(),
    create: (data) => storage.createEventExpense(data),
    update: (id, data) => storage.updateEventExpense(id, data),
    remove: (id) => storage.deleteEventExpense(id)
  });
  registerCrud(app, "/api/suppliers", {
    getAll: () => storage.getSuppliers(),
    create: (data) => storage.createSupplier(data),
    update: (id, data) => storage.updateSupplier(id, data),
    remove: (id) => storage.deleteSupplier(id)
  });
  registerCrud(app, "/api/ingredients", {
    getAll: () => storage.getIngredients(),
    create: (data) => storage.createIngredient(data),
    update: (id, data) => storage.updateIngredient(id, data),
    remove: (id) => storage.deleteIngredient(id)
  });
  registerCrud(app, "/api/purchase-orders", {
    getAll: () => storage.getPurchaseOrders(),
    create: (data) => storage.createPurchaseOrder({
      ...data,
      total: Number(data.total) || (Number(data.quantity) || 0) * (Number(data.unitCost) || 0)
    }),
    update: (id, data) => storage.updatePurchaseOrder(id, data),
    remove: (id) => storage.deletePurchaseOrder(id)
  });
  registerCrud(app, "/api/staff", {
    getAll: () => storage.getStaff(),
    create: (data) => storage.createStaff(data),
    update: (id, data) => storage.updateStaff(id, data),
    remove: (id) => storage.deleteStaff(id)
  });
  registerCrud(app, "/api/attendance", {
    getAll: () => storage.getAttendance(),
    create: (data) => storage.createAttendance(data),
    update: (id, data) => storage.updateAttendance(id, data),
    remove: (id) => storage.deleteAttendance(id)
  });
  registerCrud(app, "/api/deliveries", {
    getAll: () => storage.getDeliveries(),
    create: (data) => storage.createDelivery(data),
    update: (id, data) => storage.updateDelivery(id, data),
    remove: (id) => storage.deleteDelivery(id)
  });
  registerCrud(app, "/api/notifications", {
    getAll: () => storage.getNotifications(),
    create: (data) => storage.createNotification(data),
    update: (id, data) => storage.updateNotification(id, data),
    remove: (id) => storage.deleteNotification(id)
  });
  registerCrud(app, "/api/support-tickets", {
    getAll: () => storage.getSupportTickets(),
    create: (data) => storage.createSupportTicket(data),
    update: (id, data) => storage.updateSupportTicket(id, data),
    remove: (id) => storage.deleteSupportTicket(id)
  });
  app.get("/api/profitability", isAdmin, async (_req, res) => {
    try {
      res.json(await storage.getProfitability());
    } catch (e) {
      serverError(res, e);
    }
  });
}

// server/admin-audit.ts
init_db();
init_schema();
var MUTATING_METHODS = /* @__PURE__ */ new Set(["POST", "PUT", "PATCH", "DELETE"]);
var SECRET_KEY = /password|token|secret|authorization/i;
var MAX_STRING = 300;
var MAX_JSON = 4e3;
function scrub(value, depth = 0) {
  if (value === null || value === void 0) return value;
  if (typeof value === "string") {
    const trimmed = value.length > MAX_STRING ? `${value.slice(0, MAX_STRING)}\u2026` : value;
    return trimmed;
  }
  if (typeof value !== "object") return value;
  if (depth > 2) return "[truncated]";
  if (Array.isArray(value)) return value.slice(0, 50).map((entry) => scrub(entry, depth + 1));
  const result = {};
  for (const [key, entry] of Object.entries(value)) {
    if (SECRET_KEY.test(key)) {
      result[key] = "[redacted]";
      continue;
    }
    result[key] = scrub(entry, depth + 1);
  }
  return result;
}
function safePayload(body) {
  const scrubbed = scrub(body ?? {});
  try {
    const serialized = JSON.stringify(scrubbed);
    if (serialized.length <= MAX_JSON) return scrubbed;
    return { note: "payload too large", preview: serialized.slice(0, MAX_JSON) };
  } catch {
    return { note: "payload not serializable" };
  }
}
function affectedIdsFrom(req) {
  const body = req.body ?? {};
  if (Array.isArray(body.ids)) {
    return body.ids.slice(0, 500).map((id) => String(id));
  }
  if (req.params?.id !== void 0) return [String(req.params.id)];
  return [];
}
function actionFrom(req) {
  const body = req.body ?? {};
  const module2 = body.module || moduleForApiPath(req.path) || "unknown";
  let action;
  switch (req.method) {
    case "POST":
      action = body.action ? String(body.action) : "create";
      break;
    case "PATCH":
    case "PUT":
      action = body.action ? `update:${body.action}` : "update";
      break;
    case "DELETE":
      action = "delete";
      break;
    default:
      action = req.method.toLowerCase();
  }
  return { module: String(module2).slice(0, 80), action: action.slice(0, 80) };
}
function auditAdminMutations(req, res, next) {
  if (!MUTATING_METHODS.has(req.method)) return next();
  res.on("finish", () => {
    if (res.statusCode >= 400) return;
    const user = req.user;
    if (!user?.id) return;
    const { module: module2, action } = actionFrom(req);
    const payloadDiff = safePayload(req.body);
    void db.insert(adminAuditLogs).values({
      actorId: String(user.id).slice(0, 64),
      moduleName: module2,
      actionType: action,
      affectedIds: affectedIdsFrom(req),
      payloadDiff,
      ipAddress: auditIp(req)
    }).catch((error) => {
      console.warn("Audit log write failed:", error.message);
    });
  });
  return next();
}

// server/app.ts
init_db();

// server/uploadRoute.ts
var import_multer = __toESM(require("multer"), 1);
var import_path = __toESM(require("path"), 1);
var import_drizzle_orm7 = require("drizzle-orm");
init_db();
init_schema();

// server/r2.ts
var import_client_s3 = require("@aws-sdk/client-s3");
var import_s3_request_presigner = require("@aws-sdk/s3-request-presigner");
var import_crypto6 = require("crypto");
var REQUIRED_VARS = [
  "CLOUDFLARE_ACCOUNT_ID",
  "CLOUDFLARE_R2_ACCESS_KEY_ID",
  "CLOUDFLARE_R2_SECRET_ACCESS_KEY",
  "R2_BUCKET_NAME"
];
function isR2Configured() {
  return REQUIRED_VARS.every((name) => Boolean(process.env[name]));
}
function env3(name) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not configured`);
  return value;
}
var client = null;
function getClient() {
  if (!isR2Configured()) {
    throw new Error("Cloudflare R2 is not configured");
  }
  if (!client) {
    client = new import_client_s3.S3Client({
      region: "auto",
      endpoint: `https://${env3("CLOUDFLARE_ACCOUNT_ID")}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: env3("CLOUDFLARE_R2_ACCESS_KEY_ID"),
        secretAccessKey: env3("CLOUDFLARE_R2_SECRET_ACCESS_KEY")
      }
    });
  }
  return client;
}
function r2Bucket() {
  return env3("R2_BUCKET_NAME");
}
function publicBase() {
  const raw = process.env.R2_PUBLIC_URL?.trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:") return null;
    if (/\.r2\.cloudflarestorage\.com$/i.test(url.hostname)) return null;
    return `${url.origin}${url.pathname.replace(/\/+$/, "")}`;
  } catch {
    return null;
  }
}
function buildObjectKey(filename) {
  const now = /* @__PURE__ */ new Date();
  const yyyy = now.getUTCFullYear();
  const mm = String(now.getUTCMonth() + 1).padStart(2, "0");
  const safe = String(filename || "image").replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/-+/g, "-").slice(-100).replace(/^-+/, "") || "image";
  return `uploads/${yyyy}/${mm}/${(0, import_crypto6.randomUUID)()}-${safe}`;
}
function publicUrlFor(key) {
  const base = publicBase();
  if (!base) return null;
  return `${base}/${key.replace(/^\/+/, "")}`;
}
async function putObject(key, body, contentType) {
  await getClient().send(
    new import_client_s3.PutObjectCommand({
      Bucket: r2Bucket(),
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: "public, max-age=31536000, immutable"
    })
  );
  return { key, url: publicUrlFor(key) };
}
async function getObject(key) {
  return getClient().send(
    new import_client_s3.GetObjectCommand({ Bucket: r2Bucket(), Key: key })
  );
}
async function presignUpload(key, contentType, expiresIn = 600) {
  return (0, import_s3_request_presigner.getSignedUrl)(
    getClient(),
    new import_client_s3.PutObjectCommand({ Bucket: r2Bucket(), Key: key, ContentType: contentType }),
    { expiresIn }
  );
}

// server/uploadRoute.ts
var ALLOWED_MIME_TYPES = /* @__PURE__ */ new Set(["image/jpeg", "image/png", "image/webp"]);
var ALLOWED_EXTENSIONS = /* @__PURE__ */ new Set([".jpg", ".jpeg", ".png", ".webp"]);
var MAX_SIZE_BYTES = 2 * 1024 * 1024;
var upload = (0, import_multer.default)({
  storage: import_multer.default.memoryStorage(),
  limits: { fileSize: MAX_SIZE_BYTES, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, PNG, and WebP images are allowed"));
    }
  }
});
function normalizeFilename(originalName) {
  const rawExt = import_path.default.extname(originalName || "").toLowerCase();
  const ext = ALLOWED_EXTENSIONS.has(rawExt) ? rawExt : ".jpg";
  const baseName = import_path.default.basename(originalName || "image", rawExt).replace(/[^a-zA-Z0-9_-]+/g, "-").slice(0, 80) || "image";
  return `${baseName}${ext}`;
}
function registerUploadRoutes(app) {
  app.post(
    "/api/uploads/file",
    isAdmin,
    (req, res, next) => {
      upload.single("file")(req, res, (err) => {
        if (err instanceof import_multer.default.MulterError) {
          if (err.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({ error: "File size must be under 2MB" });
          }
          return res.status(400).json({ error: err.message });
        }
        if (err) {
          return res.status(400).json({ error: err.message });
        }
        next();
      });
    },
    async (req, res) => {
      try {
        if (!req.file) {
          return res.status(400).json({ error: "No file provided" });
        }
        const filename = normalizeFilename(req.file.originalname);
        const mimeType = req.file.mimetype;
        if (isR2Configured()) {
          const key = buildObjectKey(filename);
          const { url } = await putObject(key, req.file.buffer, mimeType);
          const [row2] = await db.insert(uploadedFiles).values({
            filename,
            mimeType,
            size: req.file.size,
            data: "",
            r2Key: key,
            publicUrl: url
          }).returning({ id: uploadedFiles.id });
          console.log(`[upload] stored ${filename} in R2 as file #${row2.id}`);
          return res.status(201).json({
            url: url ?? `/api/uploads/${row2.id}`,
            id: row2.id,
            storage: "r2"
          });
        }
        const [row] = await db.insert(uploadedFiles).values({
          filename,
          mimeType,
          size: req.file.size,
          data: req.file.buffer.toString("base64")
        }).returning({ id: uploadedFiles.id });
        console.log(`[upload] stored ${filename} in Postgres as file #${row.id}`);
        res.status(201).json({ url: `/api/uploads/${row.id}`, id: row.id, storage: "database" });
      } catch (e) {
        console.error("Upload failed:", e);
        res.status(500).json({ error: "Upload failed. Please try again." });
      }
    }
  );
  app.get("/api/uploads/:id", async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(404).json({ error: "Not found" });
      }
      const [row] = await db.select().from(uploadedFiles).where((0, import_drizzle_orm7.eq)(uploadedFiles.id, id)).limit(1);
      if (!row) return res.status(404).json({ error: "Not found" });
      const directUrl = row.publicUrl || (row.r2Key ? publicUrlFor(row.r2Key) : null);
      if (directUrl) {
        return res.status(302).set("Cache-Control", "public, max-age=31536000, immutable").redirect(directUrl);
      }
      if (row.r2Key) {
        const object = await getObject(row.r2Key);
        res.set("Cache-Control", "public, max-age=31536000, immutable");
        if (object.ContentType) res.set("Content-Type", object.ContentType);
        if (object.ContentLength) res.set("Content-Length", String(object.ContentLength));
        return object.Body.pipe(res);
      }
      if (!row.data) return res.status(404).json({ error: "Not found" });
      res.status(200).set("Content-Type", row.mimeType).set("Cache-Control", "public, max-age=31536000, immutable").send(Buffer.from(row.data, "base64"));
    } catch (e) {
      console.error("Upload fetch failed:", e);
      res.status(500).json({ error: "Could not load image" });
    }
  });
  app.post("/api/uploads/request-url", isAdmin, async (req, res) => {
    if (!isR2Configured()) {
      return res.status(503).json({
        error: "Object storage is not configured. Use POST /api/uploads/file with multipart/form-data instead."
      });
    }
    try {
      const { name, size, contentType } = req.body || {};
      if (!name || typeof name !== "string") {
        return res.status(400).json({ error: "Missing required field: name" });
      }
      if (!ALLOWED_MIME_TYPES.has(String(contentType))) {
        return res.status(400).json({ error: "Only JPG, PNG, and WebP images are allowed" });
      }
      if (size !== void 0 && (Number(size) <= 0 || Number(size) > MAX_SIZE_BYTES)) {
        return res.status(400).json({ error: "File size must be under 2MB" });
      }
      const filename = normalizeFilename(name);
      const key = buildObjectKey(filename);
      const uploadURL = await presignUpload(key, String(contentType));
      const publicUrl = publicUrlFor(key);
      res.json({
        uploadURL,
        key,
        objectPath: publicUrl,
        publicUrl,
        metadata: { name: filename, size, contentType }
      });
    } catch (error) {
      console.error("Error generating upload URL:", error);
      res.status(500).json({ error: "Failed to generate upload URL" });
    }
  });
}

// server/seed.ts
init_pgClient();
var import_bcryptjs3 = __toESM(require("bcryptjs"), 1);
var import_crypto7 = __toESM(require("crypto"), 1);
async function seed() {
  const existingCities = await pgClient.getAll("Cities");
  if (existingCities.length > 0) return;
  const cityData = [
    { name: "Delhi NCR", slug: "delhi", active: true },
    { name: "Mumbai", slug: "mumbai", active: true },
    { name: "Bangalore", slug: "bangalore", active: true },
    { name: "Hyderabad", slug: "hyderabad", active: true },
    { name: "Chennai", slug: "chennai", active: true },
    { name: "Pune", slug: "pune", active: true }
  ];
  const insertedCities = [];
  for (const c of cityData) {
    const inserted = await pgClient.append("Cities", c);
    insertedCities.push(inserted);
  }
  const delhiId = insertedCities.find((c) => c.slug === "delhi").id;
  const packageData = [
    {
      name: "Royal Wedding Feast",
      description: "A grand vegetarian spread perfect for wedding celebrations with traditional North Indian flavors.",
      image: "/assets/package-wedding.jpg",
      cityId: delhiId,
      serviceType: "zayka-buffet",
      pricePerPerson: 799,
      minGuests: 50,
      maxGuests: 500,
      isVeg: true,
      occasion: ["wedding", "engagement"],
      menuItems: [
        { id: "s1", name: "Paneer Tikka", category: "Starters", isVeg: true },
        { id: "s2", name: "Hara Bhara Kebab", category: "Starters", isVeg: true },
        { id: "m1", name: "Shahi Paneer", category: "Main Course", isVeg: true },
        { id: "m2", name: "Dal Makhani", category: "Main Course", isVeg: true },
        { id: "b1", name: "Butter Naan", category: "Breads & Rice", isVeg: true },
        { id: "b2", name: "Veg Biryani", category: "Breads & Rice", isVeg: true },
        { id: "d1", name: "Gulab Jamun", category: "Desserts", isVeg: true },
        { id: "d2", name: "Rasmalai", category: "Desserts", isVeg: true }
      ],
      addOns: [
        { id: "a1", name: "Live Chaat Counter", pricePerPerson: 99 },
        { id: "a2", name: "Ice Cream Station", pricePerPerson: 79 }
      ],
      serviceFee: 5e3,
      deliveryFee: 0,
      active: true
    },
    {
      name: "Corporate Classic",
      description: "Professional boxed meal service ideal for corporate meetings, seminars, and office events.",
      image: "/assets/package-corporate.jpg",
      cityId: delhiId,
      serviceType: "zayka-box",
      pricePerPerson: 399,
      minGuests: 20,
      maxGuests: 200,
      isVeg: false,
      occasion: ["corporate"],
      menuItems: [
        { id: "s4", name: "Chicken Tikka", category: "Starters", isVeg: false },
        { id: "s5", name: "Veg Spring Rolls", category: "Starters", isVeg: true },
        { id: "m5", name: "Butter Chicken", category: "Main Course", isVeg: false },
        { id: "m6", name: "Paneer Butter Masala", category: "Main Course", isVeg: true },
        { id: "b4", name: "Tandoori Roti", category: "Breads & Rice", isVeg: true },
        { id: "d3", name: "Fruit Custard", category: "Desserts", isVeg: true }
      ],
      addOns: [
        { id: "a4", name: "Extra Starter", pricePerPerson: 59 },
        { id: "a5", name: "Beverages Pack", pricePerPerson: 39 }
      ],
      serviceFee: 0,
      deliveryFee: 1500,
      active: true
    },
    {
      name: "Birthday Bash Special",
      description: "Fun-filled menu curated for birthday celebrations with crowd-pleasing favorites for all ages.",
      image: "/assets/package-birthday.jpg",
      cityId: delhiId,
      serviceType: "zayka-buffet",
      pricePerPerson: 599,
      minGuests: 25,
      maxGuests: 150,
      isVeg: false,
      occasion: ["birthday", "kitty-party"],
      menuItems: [
        { id: "s6", name: "Chicken Lollipop", category: "Starters", isVeg: false },
        { id: "s7", name: "Paneer Tikka", category: "Starters", isVeg: true },
        { id: "m8", name: "Kadhai Chicken", category: "Main Course", isVeg: false },
        { id: "m9", name: "Paneer Do Pyaza", category: "Main Course", isVeg: true },
        { id: "b6", name: "Garlic Naan", category: "Breads & Rice", isVeg: true },
        { id: "b7", name: "Chicken Biryani", category: "Breads & Rice", isVeg: false },
        { id: "d4", name: "Chocolate Brownie", category: "Desserts", isVeg: true }
      ],
      addOns: [
        { id: "a6", name: "Birthday Cake (2kg)", pricePerPerson: 25 },
        { id: "a7", name: "Mocktail Bar", pricePerPerson: 89 }
      ],
      serviceFee: 3e3,
      deliveryFee: 0,
      active: true
    },
    {
      name: "House Party Platter",
      description: "Casual yet delicious spread for intimate gatherings, house parties, and family get-togethers.",
      image: "/assets/package-party.jpg",
      cityId: delhiId,
      serviceType: "zayka-box",
      pricePerPerson: 449,
      minGuests: 10,
      maxGuests: 50,
      isVeg: true,
      occasion: ["housewarming", "kitty-party", "other"],
      menuItems: [
        { id: "s9", name: "Aloo Tikki", category: "Starters", isVeg: true },
        { id: "s10", name: "Samosa", category: "Starters", isVeg: true },
        { id: "m11", name: "Rajma Masala", category: "Main Course", isVeg: true },
        { id: "m12", name: "Matar Paneer", category: "Main Course", isVeg: true },
        { id: "b8", name: "Butter Naan", category: "Breads & Rice", isVeg: true },
        { id: "d6", name: "Kheer", category: "Desserts", isVeg: true }
      ],
      addOns: [
        { id: "a9", name: "Raita & Papad", pricePerPerson: 29 },
        { id: "a10", name: "Sweet Box", pricePerPerson: 69 }
      ],
      serviceFee: 0,
      deliveryFee: 500,
      active: true
    }
  ];
  for (const pkg of packageData) {
    await pgClient.append("Packages", pkg);
  }
  console.log("Base data seeded successfully");
}
async function seedMenuCatalogue() {
  const existing = await pgClient.getAll("MenuCategories");
  if (existing.length > 0) return;
  const categories = [
    { name: "Welcome Drinks", slug: "welcome-drinks", description: "Refreshing welcome beverages", sortOrder: 1 },
    { name: "Soups", slug: "soups", description: "Warm and comforting soups", sortOrder: 2 },
    { name: "Veg Starters", slug: "veg-starters", description: "Vegetarian appetisers", sortOrder: 3 },
    { name: "Non-Veg Starters", slug: "non-veg-starters", description: "Meat and seafood appetisers", sortOrder: 4 },
    { name: "Chaat", slug: "chaat", description: "Indian street-style chaat", sortOrder: 5 },
    { name: "Main Course Veg", slug: "main-course-veg", description: "Vegetarian main dishes", sortOrder: 6 },
    { name: "Main Course Non-Veg", slug: "main-course-non-veg", description: "Non-vegetarian main dishes", sortOrder: 7 },
    { name: "Dal", slug: "dal", description: "Slow-cooked lentils", sortOrder: 8 },
    { name: "Rice", slug: "rice", description: "Rice preparations", sortOrder: 9 },
    { name: "Biryani", slug: "biryani", description: "Aromatic biryani", sortOrder: 10 },
    { name: "Indian Breads", slug: "indian-breads", description: "Freshly baked breads", sortOrder: 11 },
    { name: "Salads", slug: "salads", description: "Fresh salads and raita", sortOrder: 12 },
    { name: "Desserts", slug: "desserts", description: "Indian sweets and desserts", sortOrder: 13 },
    { name: "Live Counters", slug: "live-counters", description: "Chef-attended live stations", sortOrder: 14 },
    { name: "Add-ons", slug: "add-ons", description: "Celebration extras and services", sortOrder: 15 }
  ];
  const inserted = {};
  for (const cat of categories) {
    const row = await pgClient.append("MenuCategories", { ...cat, active: true });
    inserted[cat.slug] = row.id;
  }
  const dishes = [
    ["welcome-drinks", "Masala Lemonade", 49, "veg", "Fresh lime, mint and roasted cumin"],
    ["welcome-drinks", "Rose Falooda", 89, "veg", "Rose syrup, basil seeds and vermicelli"],
    ["welcome-drinks", "Cold Coffee", 79, "veg", "Creamy chilled coffee"],
    ["soups", "Tomato Shorba", 69, "veg", "Slow-roasted tomato soup with herbs"],
    ["soups", "Sweet Corn Soup", 79, "veg", "Sweet corn and vegetable broth"],
    ["soups", "Chicken Clear Soup", 99, "nonveg", "Light chicken broth with pepper"],
    ["veg-starters", "Paneer Tikka", 189, "veg", "Char-grilled cottage cheese with spices"],
    ["veg-starters", "Hara Bhara Kebab", 149, "veg", "Spinach, peas and potato patties"],
    ["veg-starters", "Crispy Corn", 139, "veg", "Golden fried corn with pepper and herbs"],
    ["non-veg-starters", "Chicken Tikka", 229, "nonveg", "Yogurt-marinated tandoori chicken"],
    ["non-veg-starters", "Chicken Lollipop", 249, "nonveg", "Spiced chicken winglets"],
    ["non-veg-starters", "Fish Amritsari", 269, "nonveg", "Gram-flour fried fish with ajwain"],
    ["chaat", "Pani Puri Counter", 799, "veg", "Live pani puri station (per counter)"],
    ["chaat", "Dahi Bhalla", 119, "veg", "Lentil dumplings with yogurt and chutney"],
    ["chaat", "Sev Puri", 109, "veg", "Crisp puris with potato, chutney and sev"],
    ["main-course-veg", "Shahi Paneer", 219, "veg", "Paneer in rich tomato-cashew gravy"],
    ["main-course-veg", "Paneer Butter Masala", 229, "veg", "Creamy tomato butter gravy"],
    ["main-course-veg", "Kadhai Veg", 189, "veg", "Seasonal vegetables with kadhai masala"],
    ["main-course-non-veg", "Butter Chicken", 289, "nonveg", "Tandoori chicken in silky tomato gravy"],
    ["main-course-non-veg", "Kadhai Chicken", 269, "nonveg", "Chicken cooked with peppers and spices"],
    ["main-course-non-veg", "Mutton Rogan Josh", 349, "nonveg", "Kashmiri-style slow-cooked mutton"],
    ["dal", "Dal Makhani", 179, "veg", "Black lentils simmered overnight"],
    ["dal", "Dal Tadka", 149, "veg", "Yellow lentils with ghee tempering"],
    ["rice", "Jeera Rice", 129, "veg", "Basmati rice with cumin"],
    ["rice", "Veg Pulao", 159, "veg", "Fragrant rice with vegetables"],
    ["biryani", "Veg Dum Biryani", 249, "veg", "Layered basmati biryani with vegetables"],
    ["biryani", "Chicken Dum Biryani", 319, "nonveg", "Hyderabadi-style chicken biryani"],
    ["indian-breads", "Butter Naan", 39, "veg", "Tandoori naan brushed with butter"],
    ["indian-breads", "Garlic Naan", 49, "veg", "Naan topped with garlic and coriander"],
    ["indian-breads", "Tandoori Roti", 25, "veg", "Whole-wheat tandoori roti"],
    ["salads", "Green Salad", 59, "veg", "Fresh cucumber, tomato and onion"],
    ["salads", "Boondi Raita", 69, "veg", "Yogurt with crisp gram-flour pearls"],
    ["desserts", "Gulab Jamun", 79, "veg", "Warm milk dumplings in sugar syrup"],
    ["desserts", "Rasmalai", 99, "veg", "Cottage cheese discs in saffron milk"],
    ["desserts", "Chocolate Brownie", 89, "veg", "Fudgy brownie with chocolate sauce"],
    ["live-counters", "Chaat Counter", 1499, "veg", "Chef-attended chaat station (per counter)"],
    ["live-counters", "Dosa Counter", 1799, "veg", "Live dosa station (per counter)"],
    ["live-counters", "Pasta Counter", 1899, "veg", "Live pasta station (per counter)"],
    ["live-counters", "Mocktail Counter", 1599, "veg", "Live mocktail bar (per counter)"],
    ["add-ons", "Celebration Cake 2kg", 1499, "veg", "Custom celebration cake (per cake)"],
    ["add-ons", "Crockery & Cutlery", 39, "veg", "Premium disposable crockery (per guest)"],
    ["add-ons", "Event Decoration", 8999, "veg", "Themed decoration setup (per event)"]
  ];
  const unitForSlug = (slug) => {
    if (slug === "live-counters") return "per-counter";
    if (slug === "add-ons") return "fixed";
    if (slug === "indian-breads") return "per-plate";
    return "per-person";
  };
  for (let i = 0; i < dishes.length; i++) {
    const [slug, name, price, dietType, description] = dishes[i];
    await pgClient.append("MenuItems", {
      categoryId: inserted[slug],
      name,
      description,
      ingredients: "",
      allergens: dietType === "nonveg" ? "May contain dairy" : "May contain dairy, gluten",
      dietType,
      price,
      pricingUnit: unitForSlug(slug),
      minQuantity: 1,
      recommendedPerGuest: 1,
      imageUrl: "",
      available: true,
      active: true,
      sortOrder: i + 1
    });
  }
  console.log("Menu catalogue seeded successfully");
}
async function seedGrowthData() {
  const existingCoupons = await pgClient.getAll("Coupons");
  if (existingCoupons.length === 0) {
    await pgClient.append("Coupons", {
      code: "WELCOME10",
      description: "10% off your first event booking",
      discountType: "percent",
      discountValue: 10,
      minOrderValue: 5e3,
      maxDiscount: 1e3,
      usageLimit: 500,
      usedCount: 0,
      active: true,
      expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1e3).toISOString().slice(0, 10)
    });
    await pgClient.append("Coupons", {
      code: "TASTE500",
      description: "\u20B9500 off after a completed tasting",
      discountType: "fixed",
      discountValue: 500,
      minOrderValue: 1e4,
      maxDiscount: 500,
      usageLimit: 500,
      usedCount: 0,
      active: true,
      expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1e3).toISOString().slice(0, 10)
    });
  }
  const existingSuppliers = await pgClient.getAll("Suppliers");
  if (existingSuppliers.length === 0) {
    const supplier = await pgClient.append("Suppliers", {
      name: "Mumbai Fresh Produce",
      contactName: "Imran Shaikh",
      phone: "9820012345",
      email: "orders@mumbaifresh.in",
      category: "Vegetables",
      active: true
    });
    await pgClient.append("Ingredients", {
      name: "Paneer",
      unit: "kg",
      stockQuantity: 40,
      reorderLevel: 10,
      costPerUnit: 320,
      supplierId: supplier.id,
      active: true
    });
    await pgClient.append("Ingredients", {
      name: "Basmati Rice",
      unit: "kg",
      stockQuantity: 80,
      reorderLevel: 20,
      costPerUnit: 110,
      supplierId: supplier.id,
      active: true
    });
  }
  const existingStaff = await pgClient.getAll("Staff");
  if (existingStaff.length === 0) {
    await pgClient.append("Staff", { name: "Ramesh Yadav", phone: "9820023456", role: "kitchen", dailyRate: 900, active: true });
    await pgClient.append("Staff", { name: "Suresh Patil", phone: "9820034567", role: "delivery", dailyRate: 750, active: true });
    await pgClient.append("Staff", { name: "Anita More", phone: "9820045678", role: "coordinator", dailyRate: 1e3, active: true });
  }
}
async function seedKitchenInventory() {
  const existingKitchen = await pgClient.getAll("KitchenInventory");
  if (existingKitchen.length > 0) return;
  const items = [
    { itemName: "Chicken Biryani", quantityAvailable: 150, pricePerPerson: 250, cuisineType: "North Indian", prepTimeMinutes: 45, isVeg: false, active: true },
    { itemName: "Paneer Tikka", quantityAvailable: 80, pricePerPerson: 220, cuisineType: "North Indian", prepTimeMinutes: 30, isVeg: true, active: true },
    { itemName: "Gulab Jamun", quantityAvailable: 200, pricePerPerson: 50, cuisineType: "Dessert", prepTimeMinutes: 15, isVeg: true, active: true },
    { itemName: "Dal Makhani", quantityAvailable: 120, pricePerPerson: 180, cuisineType: "North Indian", prepTimeMinutes: 35, isVeg: true, active: true },
    { itemName: "Paneer Butter Masala", quantityAvailable: 100, pricePerPerson: 200, cuisineType: "North Indian", prepTimeMinutes: 30, isVeg: true, active: true }
  ];
  for (const item of items) {
    await pgClient.append("KitchenInventory", item);
  }
  console.log("Kitchen inventory seeded successfully");
}
async function seedAdminUser() {
  const existingUsers = await pgClient.getAll("Users");
  const existingByUsername = existingUsers.find((u) => u.username === "admin");
  if (existingByUsername) return;
  const existingByEmail = existingUsers.find((u) => u.email === "admin@zaykabox.com");
  if (existingByEmail) return;
  const hashedPassword = await import_bcryptjs3.default.hash("ZaykaAdmin@2026", 10);
  const id = import_crypto7.default.randomUUID();
  await pgClient.append("Users", {
    id,
    username: "admin",
    password: hashedPassword,
    email: "admin@zaykabox.com",
    firstName: "Admin",
    lastName: "User",
    role: "admin",
    createdAt: (/* @__PURE__ */ new Date()).toISOString(),
    updatedAt: (/* @__PURE__ */ new Date()).toISOString()
  }, false);
  console.log("Admin user seeded successfully");
}

// server/app.ts
init_pgClient();
init_env();
var import_path2 = __toESM(require("path"), 1);
var import_fs = __toESM(require("fs"), 1);
var import_crypto8 = __toESM(require("crypto"), 1);
async function createApp(options = {}) {
  const { serveStatic = false } = options;
  const app = (0, import_express.default)();
  app.set("trust proxy", 1);
  const distPath = import_path2.default.resolve(process.cwd(), "dist");
  app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
  });
  app.use((0, import_helmet.default)({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    // Firebase Google sign-in opens a popup that must keep its opener link.
    // The helmet default ("same-origin") makes the popup close immediately.
    crossOriginOpenerPolicy: { policy: "same-origin-allow-popups" }
  }));
  const apiLimiter = (0, import_express_rate_limit.default)({
    windowMs: 15 * 60 * 1e3,
    max: 200,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many requests, please try again later.", error: "Too many requests, please try again later." },
    skip: (req) => req.path.startsWith("/api/public/cities") || req.path.startsWith("/api/public/packages")
  });
  const loginLimiter = (0, import_express_rate_limit.default)({
    windowMs: 15 * 60 * 1e3,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many login attempts, please try again in 15 minutes.", error: "Too many login attempts, please try again in 15 minutes." }
  });
  const customerKey = (req) => {
    const auth = String(req.headers?.authorization || "");
    const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
    if (token) {
      return "token:" + import_crypto8.default.createHash("sha256").update(token).digest("hex").slice(0, 32);
    }
    return "ip:" + (0, import_express_rate_limit.ipKeyGenerator)(req.ip, 56);
  };
  const customerReadLimiter = (0, import_express_rate_limit.default)({
    windowMs: 15 * 60 * 1e3,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: customerKey,
    message: { message: "Too many requests, please try again later.", error: "Too many requests, please try again later." }
  });
  const customerWriteLimiter = (0, import_express_rate_limit.default)({
    windowMs: 15 * 60 * 1e3,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: customerKey,
    message: { message: "Too many changes in a short time. Please wait a few minutes and try again.", error: "Too many changes in a short time. Please wait a few minutes and try again." }
  });
  const orderLimiter = (0, import_express_rate_limit.default)({
    windowMs: 60 * 60 * 1e3,
    max: 15,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: customerKey,
    message: { message: "You have submitted too many orders. Please contact us on WhatsApp for help.", error: "Too many order attempts. Please try again later." }
  });
  const signupProbeLimiter = (0, import_express_rate_limit.default)({
    windowMs: 15 * 60 * 1e3,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many requests, please try again later.", error: "Too many requests, please try again later." }
  });
  const otpSendLimiter = (0, import_express_rate_limit.default)({
    windowMs: 15 * 60 * 1e3,
    max: 8,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => "otp-send:" + (0, import_express_rate_limit.ipKeyGenerator)(req.ip, 56),
    message: { message: "Too many code requests. Please wait and try again.", error: "Too many code requests. Please wait and try again." }
  });
  const otpVerifyLimiter = (0, import_express_rate_limit.default)({
    windowMs: 15 * 60 * 1e3,
    max: 25,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => "otp-verify:" + (0, import_express_rate_limit.ipKeyGenerator)(req.ip, 56),
    message: { message: "Too many verification attempts. Please wait and try again.", error: "Too many verification attempts. Please wait and try again." }
  });
  app.use("/api/", apiLimiter);
  app.use("/api/login", loginLimiter);
  app.use("/api/public/send-otp", otpSendLimiter);
  app.use("/api/public/verify-otp", otpVerifyLimiter);
  app.use("/api/public/customer-me", customerReadLimiter);
  app.use("/api/public/customer-lookup", customerReadLimiter);
  app.use("/api/public/auth-status", signupProbeLimiter);
  app.use("/api/public/me", customerReadLimiter);
  app.post("/api/public/me", customerWriteLimiter);
  app.use("/api/public/tastings", customerWriteLimiter);
  app.use("/api/public/quotations", customerWriteLimiter);
  app.use("/api/public/reviews", customerWriteLimiter);
  app.use("/api/public/dish-reviews", customerWriteLimiter);
  app.use("/api/public/support-tickets", customerWriteLimiter);
  app.post("/api/orders", orderLimiter);
  app.use(import_express.default.json({ limit: "2mb" }));
  app.use("/api", auditAdminMutations);
  app.use("/api/public", (_req, res, next) => {
    res.set("Cache-Control", "no-store, max-age=0");
    next();
  });
  app.get("/api/health", async (_req, res) => {
    const config = envSnapshot();
    try {
      await db.execute(import_drizzle_orm8.sql`SELECT 1`);
      res.json({ status: "ok", db: "connected", config });
    } catch (e) {
      console.error("Health check DB error:", e);
      const scrub2 = (s) => String(s ?? "").replace(/postgres(ql)?:\/\/\S+/gi, "[redacted-connection-string]").slice(0, 400);
      res.status(500).json({
        status: "error",
        db: "disconnected",
        config,
        error: scrub2(e?.message || e),
        code: e?.code || e?.cause?.code || null,
        detail: scrub2(e?.cause?.message || "")
      });
    }
  });
  await setupAuth(app);
  registerAuthRoutes(app);
  registerRoutes(app);
  registerUploadRoutes(app);
  const uploadsDir = import_path2.default.resolve(process.cwd(), "public/uploads");
  try {
    if (!import_fs.default.existsSync(uploadsDir)) {
      import_fs.default.mkdirSync(uploadsDir, { recursive: true });
    }
    app.use("/uploads", import_express.default.static(uploadsDir, { maxAge: "30d", immutable: true }));
  } catch (e) {
    console.warn("Uploads directory unavailable:", e.message);
  }
  if (serveStatic) {
    const indexPath = import_path2.default.join(distPath, "index.html");
    const indexHtml = import_fs.default.existsSync(indexPath) ? import_fs.default.readFileSync(indexPath, "utf-8") : "<!doctype html><html><body>Starting\u2026</body></html>";
    const bimiLogoPath = import_path2.default.join(distPath, "bimi-logo.svg");
    app.get("/bimi-logo.svg", (_req, res) => {
      if (!import_fs.default.existsSync(bimiLogoPath)) return res.status(404).type("text/plain").send("Not found");
      res.set("Content-Type", "image/svg+xml");
      res.set("Cache-Control", "public, max-age=86400");
      return res.sendFile(bimiLogoPath);
    });
    app.use(import_express.default.static(distPath, { maxAge: "1h" }));
    app.get("/{*splat}", (_req, res) => {
      res.status(200).type("html").set("Cache-Control", "no-cache").send(indexHtml);
    });
  }
  return app;
}
var readyPromise = null;
function ensureDatabaseReady() {
  if (!readyPromise) {
    readyPromise = (async () => {
      console.log("Initializing database...");
      try {
        await pgClient.init();
      } catch (e) {
        console.error("Database init failed:", e.message);
        readyPromise = null;
        throw e;
      }
      console.log("Database initialized");
      try {
        await seed();
        await seedAdminUser();
        await seedKitchenInventory();
        await seedMenuCatalogue();
        await seedGrowthData();
        const { storage: storageModule } = await Promise.resolve().then(() => (init_storage(), storage_exports));
        await storageModule.seedSiteSettings();
      } catch (e) {
        console.error("Seeding failed:", e.message, e);
        readyPromise = null;
        throw e;
      }
    })();
  }
  return readyPromise;
}

// server/handler.ts
init_env();
var appPromise = null;
function configSnapshot() {
  return envSnapshot();
}
function getApp() {
  if (!appPromise) {
    appPromise = (async () => {
      const app = await createApp({ serveStatic: false });
      try {
        await ensureDatabaseReady();
      } catch (e) {
        console.error("ensureDatabaseReady failed:", e?.message || e);
      }
      return app;
    })();
  }
  return appPromise;
}
async function handler(req, res) {
  try {
    const app = await getApp();
    return app(req, res);
  } catch (e) {
    console.error("Serverless handler failed to start:", e?.stack || e);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader("Content-Type", "application/json");
      res.end(
        JSON.stringify({
          error: "Backend failed to start",
          message: e?.message || String(e),
          config: configSnapshot()
        })
      );
      return;
    }
    res.end();
  }
}
