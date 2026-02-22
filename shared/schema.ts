import { pgTable, serial, text, integer, boolean, timestamp, varchar, jsonb } from "drizzle-orm/pg-core";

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
  pricePerPerson: integer("price_per_person").notNull(),
  minGuests: integer("min_guests").notNull().default(10),
  maxGuests: integer("max_guests").notNull().default(500),
  isVeg: boolean("is_veg").notNull().default(true),
  occasion: text("occasion").array().notNull().default([]),
  menuItems: jsonb("menu_items").notNull().default([]),
  addOns: jsonb("add_ons").notNull().default([]),
  serviceFee: integer("service_fee").notNull().default(0),
  deliveryFee: integer("delivery_fee").notNull().default(0),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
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
  totalAmount: integer("total_amount").notNull(),
  status: varchar("status", { length: 30 }).notNull().default("pending"),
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

export type City = typeof cities.$inferSelect;
export type InsertCity = typeof cities.$inferInsert;
export type Package = typeof packages.$inferSelect;
export type InsertPackage = typeof packages.$inferInsert;
export type Order = typeof orders.$inferSelect;
export type InsertOrder = typeof orders.$inferInsert;
export type Payment = typeof payments.$inferSelect;
export type InsertPayment = typeof payments.$inferInsert;

export * from "./models/auth";
