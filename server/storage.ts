import crypto from "crypto";
import { db } from "./db";
import { cities, packages, orders, payments, testimonials, galleryItems, orderStatusHistory, dailyDish, extraMenuItems, banners, promoBanners, siteSettings, complimentaryDishes, packageComplimentaryDishes, customers, otpVerifications, customerTokens, companies, kitchenInventory, kitchenOrders, expenseConfig, loyaltyAccounts, liveEvents } from "../shared/schema";
import type {
  City, InsertCity, Package, InsertPackage, Order, InsertOrder,
  Payment, InsertPayment, Testimonial, InsertTestimonial,
  GalleryItem, InsertGalleryItem, OrderStatusHistory, InsertOrderStatusHistory,
  DailyDish, InsertDailyDish, ExtraMenuItem, InsertExtraMenuItem,
  Banner, InsertBanner, SiteSetting,
  ComplimentaryDish, InsertComplimentaryDish,
  Customer,
  PromoBanner, InsertPromoBanner,
  Company, InsertCompany,
  KitchenInventoryItem, InsertKitchenInventoryItem,
  KitchenOrder, InsertKitchenOrder,
  ExpenseConfig, InsertExpenseConfig,
  LoyaltyAccount, InsertLoyaltyAccount,
  LiveEvent, InsertLiveEvent
} from "../shared/schema";
import { eq, desc, sql, asc, inArray, and } from "drizzle-orm";

export const storage = {
  async getCities(): Promise<City[]> {
    return db.select().from(cities);
  },
  async getActiveCities(): Promise<City[]> {
    return db.select().from(cities).where(eq(cities.active, true));
  },
  async getCity(id: number): Promise<City | undefined> {
    const [city] = await db.select().from(cities).where(eq(cities.id, id));
    return city;
  },
  async createCity(data: InsertCity): Promise<City> {
    const [city] = await db.insert(cities).values(data).returning();
    return city;
  },
  async updateCity(id: number, data: Partial<InsertCity>): Promise<City | undefined> {
    const [city] = await db.update(cities).set(data).where(eq(cities.id, id)).returning();
    return city;
  },
  async deleteCity(id: number): Promise<void> {
    await db.delete(cities).where(eq(cities.id, id));
  },

  async getPackages(): Promise<Package[]> {
    return db.select().from(packages);
  },
  async getActivePackages(): Promise<Package[]> {
    const activeCityIds = await db.select({ id: cities.id }).from(cities).where(eq(cities.active, true));
    const activeCityIdSet = new Set(activeCityIds.map(c => c.id));
    const allActive = await db.select().from(packages).where(eq(packages.active, true));
    return allActive.filter(p => !p.cityId || activeCityIdSet.has(p.cityId));
  },
  async getPackage(id: number): Promise<Package | undefined> {
    const [pkg] = await db.select().from(packages).where(eq(packages.id, id));
    return pkg;
  },
  async createPackage(data: InsertPackage): Promise<Package> {
    const [pkg] = await db.insert(packages).values(data).returning();
    return pkg;
  },
  async updatePackage(id: number, data: Partial<InsertPackage>): Promise<Package | undefined> {
    const [pkg] = await db.update(packages).set(data).where(eq(packages.id, id)).returning();
    return pkg;
  },
  async deletePackage(id: number): Promise<void> {
    await db.delete(packages).where(eq(packages.id, id));
  },

  async getOrders(): Promise<Order[]> {
    return db.select().from(orders).orderBy(desc(orders.createdAt));
  },
  async getOrder(id: number): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  },
  async createOrder(data: InsertOrder): Promise<Order> {
    const [order] = await db.insert(orders).values(data).returning();
    await db.insert(orderStatusHistory).values({
      orderId: order.id,
      status: "confirmed",
      note: "Order placed by customer",
    });
    return order;
  },
  async updateOrder(id: number, data: Partial<InsertOrder>): Promise<Order | undefined> {
    const [order] = await db.update(orders).set(data).where(eq(orders.id, id)).returning();
    return order;
  },

  async getPayments(): Promise<Payment[]> {
    return db.select().from(payments).orderBy(desc(payments.createdAt));
  },
  async getPayment(id: number): Promise<Payment | undefined> {
    const [payment] = await db.select().from(payments).where(eq(payments.id, id));
    return payment;
  },
  async createPayment(data: InsertPayment): Promise<Payment> {
    const [payment] = await db.insert(payments).values(data).returning();
    return payment;
  },
  async updatePayment(id: number, data: Partial<InsertPayment>): Promise<Payment | undefined> {
    const [payment] = await db.update(payments).set(data).where(eq(payments.id, id)).returning();
    return payment;
  },

  async getTestimonials(): Promise<Testimonial[]> {
    return db.select().from(testimonials).orderBy(desc(testimonials.createdAt));
  },
  async getActiveTestimonials(): Promise<Testimonial[]> {
    return db.select().from(testimonials).where(eq(testimonials.active, true)).orderBy(desc(testimonials.createdAt));
  },
  async createTestimonial(data: InsertTestimonial): Promise<Testimonial> {
    const [t] = await db.insert(testimonials).values(data).returning();
    return t;
  },
  async updateTestimonial(id: number, data: Partial<InsertTestimonial>): Promise<Testimonial | undefined> {
    const [t] = await db.update(testimonials).set(data).where(eq(testimonials.id, id)).returning();
    return t;
  },
  async deleteTestimonial(id: number): Promise<void> {
    await db.delete(testimonials).where(eq(testimonials.id, id));
  },

  async getGalleryItems(): Promise<GalleryItem[]> {
    return db.select().from(galleryItems).orderBy(desc(galleryItems.createdAt));
  },
  async getActiveGalleryItems(): Promise<GalleryItem[]> {
    return db.select().from(galleryItems).where(eq(galleryItems.active, true)).orderBy(desc(galleryItems.createdAt));
  },
  async createGalleryItem(data: InsertGalleryItem): Promise<GalleryItem> {
    const [g] = await db.insert(galleryItems).values(data).returning();
    return g;
  },
  async updateGalleryItem(id: number, data: Partial<InsertGalleryItem>): Promise<GalleryItem | undefined> {
    const [g] = await db.update(galleryItems).set(data).where(eq(galleryItems.id, id)).returning();
    return g;
  },
  async deleteGalleryItem(id: number): Promise<void> {
    await db.delete(galleryItems).where(eq(galleryItems.id, id));
  },

  async getOrderStatusHistory(orderId: number): Promise<OrderStatusHistory[]> {
    return db.select().from(orderStatusHistory)
      .where(eq(orderStatusHistory.orderId, orderId))
      .orderBy(desc(orderStatusHistory.createdAt));
  },
  async addOrderStatusEntry(data: InsertOrderStatusHistory): Promise<OrderStatusHistory> {
    const [entry] = await db.insert(orderStatusHistory).values(data).returning();
    return entry;
  },

  async getStats() {
    const allOrders = await db.select().from(orders);
    const allPackages = await db.select().from(packages);
    const allCities = await db.select().from(cities);
    const allPayments = await db.select().from(payments);

    const totalRevenue = allOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const completedPayments = allPayments.filter(p => p.status === "completed");
    const collectedRevenue = completedPayments.reduce((sum, p) => sum + (p.amount || 0), 0);

    const statusBreakdown: Record<string, number> = {};
    allOrders.forEach(o => {
      statusBreakdown[o.status] = (statusBreakdown[o.status] || 0) + 1;
    });

    const packageOrderCounts: Record<number, number> = {};
    allOrders.forEach(o => {
      if (o.packageId) packageOrderCounts[o.packageId] = (packageOrderCounts[o.packageId] || 0) + 1;
    });

    const popularPackages = allPackages
      .map(p => ({ ...p, orderCount: packageOrderCounts[p.id] || 0 }))
      .sort((a, b) => b.orderCount - a.orderCount)
      .slice(0, 5);

    const monthlyRevenue: Record<string, number> = {};
    allOrders.forEach(o => {
      if (o.createdAt) {
        const month = new Date(o.createdAt).toISOString().slice(0, 7);
        monthlyRevenue[month] = (monthlyRevenue[month] || 0) + (o.totalAmount || 0);
      }
    });

    const recentOrders = [...allOrders]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);

    const now = new Date();
    const overdueOrders = allOrders.filter(o => {
      if (o.status === "delivered" || o.status === "cancelled") return false;
      const eventDate = new Date(o.eventDate);
      return eventDate < now && o.status !== "delivered";
    });

    const totalCosts = allOrders.reduce((sum, o) =>
      sum + (o.estimatedRawCost || 0) + (o.staffCost || 0) + (o.transportCost || 0), 0);
    const totalProfit = totalRevenue - totalCosts;

    const avgBookingValue = allOrders.length > 0 ? Math.round(totalRevenue / allOrders.length) : 0;

    const tierBreakdown: Record<string, number> = {};
    allPackages.forEach(p => {
      tierBreakdown[p.tier] = (tierBreakdown[p.tier] || 0) + 1;
    });

    const profitByPackage = allPackages.map(p => {
      const pkgOrders = allOrders.filter(o => o.packageId === p.id);
      const rev = pkgOrders.reduce((s, o) => s + (o.totalAmount || 0), 0);
      const cost = pkgOrders.reduce((s, o) => s + (o.estimatedRawCost || 0) + (o.staffCost || 0) + (o.transportCost || 0), 0);
      return { id: p.id, name: p.name, tier: p.tier, revenue: rev, cost, profit: rev - cost, orders: pkgOrders.length };
    }).filter(p => p.orders > 0).sort((a, b) => b.profit - a.profit);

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
      profitMargin: totalRevenue > 0 ? Math.round((totalProfit / totalRevenue) * 100) : 0,
      avgBookingValue,
      tierBreakdown,
      profitByPackage,
    };
  },

  async getDailyDish(): Promise<DailyDish | undefined> {
    const [dish] = await db.select().from(dailyDish).orderBy(desc(dailyDish.updatedAt)).limit(1);
    return dish;
  },
  async upsertDailyDish(data: InsertDailyDish): Promise<DailyDish> {
    const existing = await this.getDailyDish();
    if (existing) {
      const [updated] = await db.update(dailyDish)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(dailyDish.id, existing.id))
        .returning();
      return updated;
    }
    const [created] = await db.insert(dailyDish).values(data).returning();
    return created;
  },

  async getExtraMenuItems(): Promise<ExtraMenuItem[]> {
    return db.select().from(extraMenuItems).orderBy(asc(extraMenuItems.sortOrder), asc(extraMenuItems.id));
  },
  async getActiveExtraMenuItems(): Promise<ExtraMenuItem[]> {
    return db.select().from(extraMenuItems).where(eq(extraMenuItems.active, true)).orderBy(asc(extraMenuItems.sortOrder), asc(extraMenuItems.id));
  },
  async createExtraMenuItem(data: InsertExtraMenuItem): Promise<ExtraMenuItem> {
    const [item] = await db.insert(extraMenuItems).values(data).returning();
    return item;
  },
  async updateExtraMenuItem(id: number, data: Partial<InsertExtraMenuItem>): Promise<ExtraMenuItem | undefined> {
    const [item] = await db.update(extraMenuItems).set(data).where(eq(extraMenuItems.id, id)).returning();
    return item;
  },
  async deleteExtraMenuItem(id: number): Promise<void> {
    await db.delete(extraMenuItems).where(eq(extraMenuItems.id, id));
  },

  async getBanners(): Promise<Banner[]> {
    return db.select().from(banners).orderBy(asc(banners.sortOrder), desc(banners.createdAt));
  },
  async getActiveBanners(): Promise<Banner[]> {
    return db.select().from(banners).where(eq(banners.active, true)).orderBy(asc(banners.sortOrder), desc(banners.createdAt));
  },
  async createBanner(data: InsertBanner): Promise<Banner> {
    const [banner] = await db.insert(banners).values(data).returning();
    return banner;
  },
  async updateBanner(id: number, data: Partial<InsertBanner>): Promise<Banner | undefined> {
    const [banner] = await db.update(banners).set(data).where(eq(banners.id, id)).returning();
    return banner;
  },
  async deleteBanner(id: number): Promise<void> {
    await db.delete(banners).where(eq(banners.id, id));
  },

  async getPromoBanners(): Promise<PromoBanner[]> {
    return db.select().from(promoBanners).orderBy(asc(promoBanners.sortOrder), desc(promoBanners.createdAt));
  },
  async getActivePromoBanners(): Promise<PromoBanner[]> {
    return db.select().from(promoBanners).where(eq(promoBanners.active, true)).orderBy(asc(promoBanners.sortOrder));
  },
  async createPromoBanner(data: InsertPromoBanner): Promise<PromoBanner> {
    const [banner] = await db.insert(promoBanners).values(data).returning();
    return banner;
  },
  async updatePromoBanner(id: number, data: Partial<InsertPromoBanner>): Promise<PromoBanner | undefined> {
    const [banner] = await db.update(promoBanners).set(data).where(eq(promoBanners.id, id)).returning();
    return banner;
  },
  async deletePromoBanner(id: number): Promise<void> {
    await db.delete(promoBanners).where(eq(promoBanners.id, id));
  },

  async getSiteSettings(): Promise<SiteSetting[]> {
    return db.select().from(siteSettings);
  },
  async updateSiteSetting(key: string, value: string): Promise<SiteSetting | undefined> {
    const [existing] = await db.select().from(siteSettings).where(eq(siteSettings.key, key));
    if (existing) {
      const [setting] = await db.update(siteSettings).set({ value }).where(eq(siteSettings.key, key)).returning();
      return setting;
    }
    const label = key.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
    const [setting] = await db.insert(siteSettings).values({ key, value, label }).returning();
    return setting;
  },
  async seedSiteSettings(): Promise<void> {
    const existing = await db.select().from(siteSettings);
    if (existing.length === 0) {
      await db.insert(siteSettings).values([
        { key: "events_served", value: "500+", label: "Events Served" },
        { key: "cities_count", value: "50+", label: "Cities" },
        { key: "happy_guests", value: "10,000+", label: "Happy Guests" },
        { key: "average_rating", value: "4.9", label: "Average Rating" },
        { key: "whatsapp_number", value: "919876543210", label: "WhatsApp Number" },
      ]);
    }
  },

  async getComplimentaryDishes(): Promise<ComplimentaryDish[]> {
    return db.select().from(complimentaryDishes).orderBy(desc(complimentaryDishes.createdAt));
  },
  async getActiveComplimentaryDishes(): Promise<ComplimentaryDish[]> {
    return db.select().from(complimentaryDishes).where(eq(complimentaryDishes.isActive, true)).orderBy(desc(complimentaryDishes.createdAt));
  },
  async getComplimentaryDish(id: number): Promise<ComplimentaryDish | undefined> {
    const [dish] = await db.select().from(complimentaryDishes).where(eq(complimentaryDishes.id, id));
    return dish;
  },
  async createComplimentaryDish(data: InsertComplimentaryDish): Promise<ComplimentaryDish> {
    const [dish] = await db.insert(complimentaryDishes).values(data).returning();
    return dish;
  },
  async updateComplimentaryDish(id: number, data: Partial<InsertComplimentaryDish>): Promise<ComplimentaryDish | undefined> {
    const [dish] = await db.update(complimentaryDishes).set(data).where(eq(complimentaryDishes.id, id)).returning();
    return dish;
  },
  async deleteComplimentaryDish(id: number): Promise<void> {
    await db.delete(packageComplimentaryDishes).where(eq(packageComplimentaryDishes.complimentaryDishId, id));
    await db.delete(complimentaryDishes).where(eq(complimentaryDishes.id, id));
  },

  async getPackageComplimentaryDishes(packageId: number): Promise<ComplimentaryDish[]> {
    const mappings = await db.select().from(packageComplimentaryDishes)
      .where(eq(packageComplimentaryDishes.packageId, packageId));
    if (mappings.length === 0) return [];
    const dishIds = mappings.map(m => m.complimentaryDishId);
    return db.select().from(complimentaryDishes).where(inArray(complimentaryDishes.id, dishIds));
  },
  async getActivePackageComplimentaryDishes(packageId: number): Promise<ComplimentaryDish[]> {
    const mappings = await db.select().from(packageComplimentaryDishes)
      .where(eq(packageComplimentaryDishes.packageId, packageId));
    if (mappings.length === 0) return [];
    const dishIds = mappings.map(m => m.complimentaryDishId);
    return db.select().from(complimentaryDishes)
      .where(and(inArray(complimentaryDishes.id, dishIds), eq(complimentaryDishes.isActive, true)));
  },
  async addDishToPackage(packageId: number, complimentaryDishId: number): Promise<void> {
    const existing = await db.select().from(packageComplimentaryDishes)
      .where(eq(packageComplimentaryDishes.packageId, packageId));
    const alreadyLinked = existing.find(m => m.complimentaryDishId === complimentaryDishId);
    if (!alreadyLinked) {
      await db.insert(packageComplimentaryDishes).values({ packageId, complimentaryDishId });
    }
  },
  async unlinkDishFromPackage(packageId: number, complimentaryDishId: number): Promise<void> {
    await db.delete(packageComplimentaryDishes)
      .where(sql`${packageComplimentaryDishes.packageId} = ${packageId} AND ${packageComplimentaryDishes.complimentaryDishId} = ${complimentaryDishId}`);
  },
  async getPackagesForDish(complimentaryDishId: number): Promise<number[]> {
    const mappings = await db.select().from(packageComplimentaryDishes)
      .where(eq(packageComplimentaryDishes.complimentaryDishId, complimentaryDishId));
    return mappings.map(m => m.packageId);
  },
  async getOrCreateCustomer(phone: string, name: string, email?: string): Promise<Customer> {
    const normalized = phone.replace(/\s/g, "");
    const [existing] = await db.select().from(customers).where(eq(customers.phone, normalized));
    if (existing) {
      const [updated] = await db.update(customers)
        .set({ name, ...(email ? { email } : {}) })
        .where(eq(customers.id, existing.id))
        .returning();
      return updated;
    }
    const [customer] = await db.insert(customers)
      .values({ name, phone: normalized, email: email || null })
      .returning();
    return customer;
  },
  async getCustomerByPhone(phone: string): Promise<Customer | undefined> {
    const normalized = phone.replace(/\s/g, "");
    const [customer] = await db.select().from(customers).where(eq(customers.phone, normalized));
    return customer;
  },
  async getCustomerOrders(phone: string): Promise<any[]> {
    const normalized = phone.replace(/\s/g, "");
    const result = await db.select({
      id: orders.id,
      customerName: orders.customerName,
      customerPhone: orders.customerPhone,
      eventDate: orders.eventDate,
      guestCount: orders.guestCount,
      totalAmount: orders.totalAmount,
      status: orders.status,
      trackingStatus: orders.trackingStatus,
      serviceType: orders.serviceType,
      createdAt: orders.createdAt,
      packageName: packages.name,
      packageImage: packages.image,
    })
      .from(orders)
      .leftJoin(packages, eq(orders.packageId, packages.id))
      .where(eq(orders.customerPhone, normalized))
      .orderBy(desc(orders.createdAt));
    return result;
  },
  async getAllCustomersWithOrderCounts(): Promise<any[]> {
    const allCustomers = await db.select().from(customers).orderBy(desc(customers.createdAt));
    const result = [];
    for (const c of allCustomers) {
      const orderList = await db.select({ id: orders.id, createdAt: orders.createdAt })
        .from(orders)
        .where(eq(orders.customerPhone, c.phone))
        .orderBy(desc(orders.createdAt));
      result.push({
        ...c,
        orderCount: orderList.length,
        lastOrderDate: orderList.length > 0 ? orderList[0].createdAt : null,
      });
    }
    return result;
  },

  async createOtp(phone: string): Promise<{ otpCode: string; id: number }> {
    const normalized = phone.replace(/\s/g, "");
    await db.delete(otpVerifications)
      .where(and(eq(otpVerifications.phone, normalized), eq(otpVerifications.isVerified, false)));
    const otpCode = String(Math.floor(1000 + Math.random() * 9000));
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
    const [otp] = await db.insert(otpVerifications)
      .values({ phone: normalized, otpCode, expiresAt })
      .returning();
    return { otpCode, id: otp.id };
  },

  async verifyOtp(phone: string, code: string): Promise<boolean> {
    const normalized = phone.replace(/\s/g, "");
    const [otp] = await db.select().from(otpVerifications)
      .where(and(
        eq(otpVerifications.phone, normalized),
        eq(otpVerifications.otpCode, code),
        eq(otpVerifications.isVerified, false)
      ))
      .orderBy(desc(otpVerifications.createdAt))
      .limit(1);
    if (!otp) return false;
    if (otp.attempts >= 5) return false;
    if (new Date() > otp.expiresAt) return false;
    await db.update(otpVerifications)
      .set({ isVerified: true })
      .where(eq(otpVerifications.id, otp.id));
    return true;
  },

  async incrementOtpAttempts(phone: string): Promise<void> {
    const normalized = phone.replace(/\s/g, "");
    const [otp] = await db.select().from(otpVerifications)
      .where(and(
        eq(otpVerifications.phone, normalized),
        eq(otpVerifications.isVerified, false)
      ))
      .orderBy(desc(otpVerifications.createdAt))
      .limit(1);
    if (otp) {
      await db.update(otpVerifications)
        .set({ attempts: otp.attempts + 1 })
        .where(eq(otpVerifications.id, otp.id));
    }
  },

  async getRecentOtpCount(phone: string): Promise<number> {
    const normalized = phone.replace(/\s/g, "");
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
    const otps = await db.select().from(otpVerifications)
      .where(and(
        eq(otpVerifications.phone, normalized),
        sql`${otpVerifications.createdAt} > ${tenMinutesAgo}`
      ));
    return otps.length;
  },

  async createCustomerToken(phone: string): Promise<string> {
    const normalized = phone.replace(/\s/g, "");
    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await db.insert(customerTokens).values({ token, phone: normalized, expiresAt });
    return token;
  },

  async getCustomerByToken(token: string): Promise<Customer | null> {
    const [ct] = await db.select().from(customerTokens)
      .where(eq(customerTokens.token, token));
    if (!ct || new Date() > ct.expiresAt) return null;
    const [customer] = await db.select().from(customers)
      .where(eq(customers.phone, ct.phone));
    return customer || null;
  },

  async deleteCustomerToken(token: string): Promise<void> {
    await db.delete(customerTokens).where(eq(customerTokens.token, token));
  },

  // ── Feature 1: Companies ──────────────────────────────────────────────
  async getAllCompanies(): Promise<Company[]> {
    return db.select().from(companies).orderBy(desc(companies.createdAt));
  },
  async getCompanyById(id: number): Promise<Company | undefined> {
    const [c] = await db.select().from(companies).where(eq(companies.id, id));
    return c;
  },
  async createCompany(data: InsertCompany): Promise<Company> {
    const [c] = await db.insert(companies).values(data).returning();
    return c;
  },
  async updateCompany(id: number, data: Partial<InsertCompany>): Promise<Company | undefined> {
    const [c] = await db.update(companies).set(data).where(eq(companies.id, id)).returning();
    return c;
  },
  async deleteCompany(id: number): Promise<void> {
    await db.delete(companies).where(eq(companies.id, id));
  },

  // ── Feature 3: Kitchen Inventory ─────────────────────────────────────
  async getKitchenInventory(): Promise<KitchenInventoryItem[]> {
    return db.select().from(kitchenInventory).orderBy(asc(kitchenInventory.itemName));
  },
  async createKitchenItem(data: InsertKitchenInventoryItem): Promise<KitchenInventoryItem> {
    const [item] = await db.insert(kitchenInventory).values(data).returning();
    return item;
  },
  async updateKitchenItem(id: number, data: Partial<InsertKitchenInventoryItem>): Promise<KitchenInventoryItem | undefined> {
    const [item] = await db.update(kitchenInventory).set({ ...data, updatedAt: new Date() }).where(eq(kitchenInventory.id, id)).returning();
    return item;
  },
  async deleteKitchenItem(id: number): Promise<void> {
    await db.delete(kitchenInventory).where(eq(kitchenInventory.id, id));
  },
  async getKitchenOrders(): Promise<KitchenOrder[]> {
    return db.select().from(kitchenOrders).orderBy(desc(kitchenOrders.createdAt));
  },
  async createKitchenOrder(data: InsertKitchenOrder): Promise<KitchenOrder> {
    const [ko] = await db.insert(kitchenOrders).values(data).returning();
    return ko;
  },
  async updateKitchenOrder(id: number, data: Partial<InsertKitchenOrder>): Promise<KitchenOrder | undefined> {
    const [ko] = await db.update(kitchenOrders).set({ ...data, updatedAt: new Date() }).where(eq(kitchenOrders.id, id)).returning();
    return ko;
  },

  // ── Feature 4: Expense Management ────────────────────────────────────
  async getExpenseConfigs(): Promise<ExpenseConfig[]> {
    return db.select().from(expenseConfig).orderBy(asc(expenseConfig.department));
  },
  async getExpenseConfigsByCompany(companyId: number): Promise<ExpenseConfig[]> {
    return db.select().from(expenseConfig).where(eq(expenseConfig.companyId, companyId));
  },
  async createExpenseConfig(data: InsertExpenseConfig): Promise<ExpenseConfig> {
    const [ec] = await db.insert(expenseConfig).values(data).returning();
    return ec;
  },
  async updateExpenseConfig(id: number, data: Partial<InsertExpenseConfig>): Promise<ExpenseConfig | undefined> {
    const [ec] = await db.update(expenseConfig).set({ ...data, updatedAt: new Date() }).where(eq(expenseConfig.id, id)).returning();
    return ec;
  },
  async deleteExpenseConfig(id: number): Promise<void> {
    await db.delete(expenseConfig).where(eq(expenseConfig.id, id));
  },

  // ── Feature 5: Loyalty Program ────────────────────────────────────────
  async getLoyaltyAccounts(): Promise<LoyaltyAccount[]> {
    return db.select().from(loyaltyAccounts).orderBy(desc(loyaltyAccounts.pointsBalance));
  },
  async getLoyaltyByCustomer(customerId: number): Promise<LoyaltyAccount | undefined> {
    const [la] = await db.select().from(loyaltyAccounts).where(eq(loyaltyAccounts.customerId, customerId));
    return la;
  },
  async getOrCreateLoyaltyAccount(customerId: number): Promise<LoyaltyAccount> {
    const existing = await this.getLoyaltyByCustomer(customerId);
    if (existing) return existing;
    const referralCode = crypto.randomBytes(4).toString("hex").toUpperCase();
    const [la] = await db.insert(loyaltyAccounts).values({ customerId, referralCode }).returning();
    return la;
  },
  async updateLoyaltyAccount(id: number, data: Partial<InsertLoyaltyAccount>): Promise<LoyaltyAccount | undefined> {
    const [la] = await db.update(loyaltyAccounts).set({ ...data, updatedAt: new Date() }).where(eq(loyaltyAccounts.id, id)).returning();
    return la;
  },
  async addLoyaltyPoints(customerId: number, points: number, spendAmount: number): Promise<LoyaltyAccount> {
    const account = await this.getOrCreateLoyaltyAccount(customerId);
    const newBalance = account.pointsBalance + points;
    const newSpend = account.totalSpend + spendAmount;
    const newOrders = account.totalOrders + 1;
    const tier = newSpend >= 50000 ? "Platinum" : newSpend >= 20000 ? "Gold" : "Silver";
    const [la] = await db.update(loyaltyAccounts)
      .set({ pointsBalance: newBalance, totalSpend: newSpend, totalOrders: newOrders, tier, updatedAt: new Date() })
      .where(eq(loyaltyAccounts.id, account.id)).returning();
    return la;
  },

  // ── Feature 6: Live Events ────────────────────────────────────────────
  async getLiveEvents(): Promise<LiveEvent[]> {
    return db.select().from(liveEvents).orderBy(desc(liveEvents.updatedAt));
  },
  async getLiveEventByOrder(orderId: number): Promise<LiveEvent | undefined> {
    const [le] = await db.select().from(liveEvents).where(eq(liveEvents.orderId, orderId));
    return le;
  },
  async createLiveEvent(data: InsertLiveEvent): Promise<LiveEvent> {
    const [le] = await db.insert(liveEvents).values(data).returning();
    return le;
  },
  async updateLiveEvent(id: number, data: Partial<InsertLiveEvent>): Promise<LiveEvent | undefined> {
    const [le] = await db.update(liveEvents).set({ ...data, updatedAt: new Date() }).where(eq(liveEvents.id, id)).returning();
    return le;
  },
  async upsertLiveEvent(orderId: number, data: Partial<InsertLiveEvent>): Promise<LiveEvent> {
    const existing = await this.getLiveEventByOrder(orderId);
    if (existing) {
      const updated = await this.updateLiveEvent(existing.id, data);
      return updated!;
    }
    return this.createLiveEvent({ orderId, ...data } as InsertLiveEvent);
  },
};
