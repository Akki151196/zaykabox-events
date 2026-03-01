import crypto from "crypto";
import { sheetsClient } from "./sheetsClient";

export const storage = {
  // ── Cities ──────────────────────────────────────────────────────────────
  async getCities(): Promise<any[]> {
    return sheetsClient.getAll("Cities");
  },
  async getActiveCities(): Promise<any[]> {
    const rows = await sheetsClient.getAll("Cities");
    return rows.filter(r => r.active === true);
  },
  async getCity(id: number): Promise<any | undefined> {
    return sheetsClient.getById("Cities", id);
  },
  async createCity(data: any): Promise<any> {
    return sheetsClient.append("Cities", data);
  },
  async updateCity(id: number, data: any): Promise<any | undefined> {
    return sheetsClient.update("Cities", id, data);
  },
  async deleteCity(id: number): Promise<void> {
    await sheetsClient.remove("Cities", id);
  },

  // ── Packages ────────────────────────────────────────────────────────────
  async getPackages(): Promise<any[]> {
    return sheetsClient.getAll("Packages");
  },
  async getActivePackages(): Promise<any[]> {
    const allActive = (await sheetsClient.getAll("Packages")).filter(p => p.active === true);
    const activeCities = (await sheetsClient.getAll("Cities")).filter(c => c.active === true);
    const activeCityIds = new Set(activeCities.map(c => c.id));
    return allActive.filter(p => !p.cityId || activeCityIds.has(p.cityId));
  },
  async getPackage(id: number): Promise<any | undefined> {
    return sheetsClient.getById("Packages", id);
  },
  async createPackage(data: any): Promise<any> {
    return sheetsClient.append("Packages", data);
  },
  async updatePackage(id: number, data: any): Promise<any | undefined> {
    return sheetsClient.update("Packages", id, data);
  },
  async deletePackage(id: number): Promise<void> {
    await sheetsClient.remove("Packages", id);
  },

  // ── Orders ──────────────────────────────────────────────────────────────
  async getOrders(): Promise<any[]> {
    const rows = await sheetsClient.getAll("Orders");
    return rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },
  async getOrder(id: number): Promise<any | undefined> {
    return sheetsClient.getById("Orders", id);
  },
  async createOrder(data: any): Promise<any> {
    const order = await sheetsClient.append("Orders", data);
    await sheetsClient.append("OrderStatusHistory", {
      orderId: order.id,
      status: "confirmed",
      note: "Order placed by customer",
    });
    return order;
  },
  async updateOrder(id: number, data: any): Promise<any | undefined> {
    return sheetsClient.update("Orders", id, data);
  },

  // ── Payments ────────────────────────────────────────────────────────────
  async getPayments(): Promise<any[]> {
    const rows = await sheetsClient.getAll("Payments");
    return rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },
  async getPayment(id: number): Promise<any | undefined> {
    return sheetsClient.getById("Payments", id);
  },
  async createPayment(data: any): Promise<any> {
    return sheetsClient.append("Payments", data);
  },
  async updatePayment(id: number, data: any): Promise<any | undefined> {
    return sheetsClient.update("Payments", id, data);
  },

  // ── Testimonials ────────────────────────────────────────────────────────
  async getTestimonials(): Promise<any[]> {
    const rows = await sheetsClient.getAll("Testimonials");
    return rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },
  async getActiveTestimonials(): Promise<any[]> {
    const rows = await sheetsClient.getAll("Testimonials");
    return rows.filter(r => r.active === true)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },
  async createTestimonial(data: any): Promise<any> {
    return sheetsClient.append("Testimonials", data);
  },
  async updateTestimonial(id: number, data: any): Promise<any | undefined> {
    return sheetsClient.update("Testimonials", id, data);
  },
  async deleteTestimonial(id: number): Promise<void> {
    await sheetsClient.remove("Testimonials", id);
  },

  // ── Gallery Items ───────────────────────────────────────────────────────
  async getGalleryItems(): Promise<any[]> {
    const rows = await sheetsClient.getAll("GalleryItems");
    return rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },
  async getActiveGalleryItems(): Promise<any[]> {
    const rows = await sheetsClient.getAll("GalleryItems");
    return rows.filter(r => r.active === true)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },
  async createGalleryItem(data: any): Promise<any> {
    return sheetsClient.append("GalleryItems", data);
  },
  async updateGalleryItem(id: number, data: any): Promise<any | undefined> {
    return sheetsClient.update("GalleryItems", id, data);
  },
  async deleteGalleryItem(id: number): Promise<void> {
    await sheetsClient.remove("GalleryItems", id);
  },

  // ── Order Status History ────────────────────────────────────────────────
  async getOrderStatusHistory(orderId: number): Promise<any[]> {
    const rows = await sheetsClient.findBy("OrderStatusHistory", "orderId", orderId);
    return rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },
  async addOrderStatusEntry(data: any): Promise<any> {
    return sheetsClient.append("OrderStatusHistory", data);
  },

  // ── Stats ───────────────────────────────────────────────────────────────
  async getStats() {
    const allOrders = await sheetsClient.getAll("Orders");
    const allPackages = await sheetsClient.getAll("Packages");
    const allCities = await sheetsClient.getAll("Cities");
    const allPayments = await sheetsClient.getAll("Payments");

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

  // ── Daily Dish ──────────────────────────────────────────────────────────
  async getDailyDish(): Promise<any | undefined> {
    const rows = await sheetsClient.getAll("DailyDish");
    if (rows.length === 0) return undefined;
    return rows.sort((a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime())[0];
  },
  async upsertDailyDish(data: any): Promise<any> {
    const existing = await this.getDailyDish();
    if (existing) {
      return sheetsClient.update("DailyDish", existing.id, { ...data, updatedAt: new Date().toISOString() });
    }
    return sheetsClient.append("DailyDish", { ...data, updatedAt: new Date().toISOString() });
  },

  // ── Extra Menu Items ────────────────────────────────────────────────────
  async getExtraMenuItems(): Promise<any[]> {
    const rows = await sheetsClient.getAll("ExtraMenuItems");
    return rows.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0) || (a.id || 0) - (b.id || 0));
  },
  async getActiveExtraMenuItems(): Promise<any[]> {
    const rows = await sheetsClient.getAll("ExtraMenuItems");
    return rows.filter(r => r.active === true)
      .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0) || (a.id || 0) - (b.id || 0));
  },
  async createExtraMenuItem(data: any): Promise<any> {
    return sheetsClient.append("ExtraMenuItems", data);
  },
  async updateExtraMenuItem(id: number, data: any): Promise<any | undefined> {
    return sheetsClient.update("ExtraMenuItems", id, data);
  },
  async deleteExtraMenuItem(id: number): Promise<void> {
    await sheetsClient.remove("ExtraMenuItems", id);
  },

  // ── Banners ─────────────────────────────────────────────────────────────
  async getBanners(): Promise<any[]> {
    const rows = await sheetsClient.getAll("Banners");
    return rows.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0) || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },
  async getActiveBanners(): Promise<any[]> {
    const rows = await sheetsClient.getAll("Banners");
    return rows.filter(r => r.active === true)
      .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0) || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },
  async createBanner(data: any): Promise<any> {
    return sheetsClient.append("Banners", data);
  },
  async updateBanner(id: number, data: any): Promise<any | undefined> {
    return sheetsClient.update("Banners", id, data);
  },
  async deleteBanner(id: number): Promise<void> {
    await sheetsClient.remove("Banners", id);
  },

  // ── Promo Banners ───────────────────────────────────────────────────────
  async getPromoBanners(): Promise<any[]> {
    const rows = await sheetsClient.getAll("PromoBanners");
    return rows.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0) || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },
  async getActivePromoBanners(): Promise<any[]> {
    const rows = await sheetsClient.getAll("PromoBanners");
    return rows.filter(r => r.active === true)
      .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  },
  async createPromoBanner(data: any): Promise<any> {
    return sheetsClient.append("PromoBanners", data);
  },
  async updatePromoBanner(id: number, data: any): Promise<any | undefined> {
    return sheetsClient.update("PromoBanners", id, data);
  },
  async deletePromoBanner(id: number): Promise<void> {
    await sheetsClient.remove("PromoBanners", id);
  },

  // ── Site Settings ───────────────────────────────────────────────────────
  async getSiteSettings(): Promise<any[]> {
    return sheetsClient.getAll("SiteSettings");
  },
  async updateSiteSetting(key: string, value: string): Promise<any | undefined> {
    const rows = await sheetsClient.getAll("SiteSettings");
    const existing = rows.find(r => r.key === key);
    if (existing) {
      return sheetsClient.update("SiteSettings", existing.id, { value });
    }
    const label = key.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
    return sheetsClient.append("SiteSettings", { key, value, label });
  },
  async seedSiteSettings(): Promise<void> {
    const existing = await sheetsClient.getAll("SiteSettings");
    if (existing.length === 0) {
      const defaults = [
        { key: "events_served", value: "500+", label: "Events Served" },
        { key: "cities_count", value: "50+", label: "Cities" },
        { key: "happy_guests", value: "10,000+", label: "Happy Guests" },
        { key: "average_rating", value: "4.9", label: "Average Rating" },
        { key: "whatsapp_number", value: "919876543210", label: "WhatsApp Number" },
      ];
      for (const s of defaults) {
        await sheetsClient.append("SiteSettings", s);
      }
    }
  },

  // ── Complimentary Dishes ────────────────────────────────────────────────
  async getComplimentaryDishes(): Promise<any[]> {
    const rows = await sheetsClient.getAll("ComplimentaryDishes");
    return rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },
  async getActiveComplimentaryDishes(): Promise<any[]> {
    const rows = await sheetsClient.getAll("ComplimentaryDishes");
    return rows.filter(r => r.isActive === true)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },
  async getComplimentaryDish(id: number): Promise<any | undefined> {
    return sheetsClient.getById("ComplimentaryDishes", id);
  },
  async createComplimentaryDish(data: any): Promise<any> {
    return sheetsClient.append("ComplimentaryDishes", data);
  },
  async updateComplimentaryDish(id: number, data: any): Promise<any | undefined> {
    return sheetsClient.update("ComplimentaryDishes", id, data);
  },
  async deleteComplimentaryDish(id: number): Promise<void> {
    await sheetsClient.removeBy("PackageComplimentaryDishes", "complimentaryDishId", id);
    await sheetsClient.remove("ComplimentaryDishes", id);
  },

  // ── Package Complimentary Dishes (junction) ─────────────────────────────
  async getPackageComplimentaryDishes(packageId: number): Promise<any[]> {
    const mappings = await sheetsClient.findBy("PackageComplimentaryDishes", "packageId", packageId);
    if (mappings.length === 0) return [];
    const allDishes = await sheetsClient.getAll("ComplimentaryDishes");
    const dishIds = new Set(mappings.map(m => m.complimentaryDishId));
    return allDishes.filter(d => dishIds.has(d.id));
  },
  async getActivePackageComplimentaryDishes(packageId: number): Promise<any[]> {
    const mappings = await sheetsClient.findBy("PackageComplimentaryDishes", "packageId", packageId);
    if (mappings.length === 0) return [];
    const allDishes = await sheetsClient.getAll("ComplimentaryDishes");
    const dishIds = new Set(mappings.map(m => m.complimentaryDishId));
    return allDishes.filter(d => dishIds.has(d.id) && d.isActive === true);
  },
  async addDishToPackage(packageId: number, complimentaryDishId: number): Promise<void> {
    const existing = await sheetsClient.findBy("PackageComplimentaryDishes", "packageId", packageId);
    const alreadyLinked = existing.find(m => m.complimentaryDishId === complimentaryDishId);
    if (!alreadyLinked) {
      await sheetsClient.append("PackageComplimentaryDishes", { packageId, complimentaryDishId });
    }
  },
  async unlinkDishFromPackage(packageId: number, complimentaryDishId: number): Promise<void> {
    const rows = await sheetsClient.getAll("PackageComplimentaryDishes");
    const match = rows.find(r => r.packageId === packageId && r.complimentaryDishId === complimentaryDishId);
    if (match) {
      await sheetsClient.remove("PackageComplimentaryDishes", match.id);
    }
  },
  async getPackagesForDish(complimentaryDishId: number): Promise<number[]> {
    const mappings = await sheetsClient.findBy("PackageComplimentaryDishes", "complimentaryDishId", complimentaryDishId);
    return mappings.map(m => m.packageId);
  },

  // ── Customers ───────────────────────────────────────────────────────────
  async getOrCreateCustomer(phone: string, name: string, email?: string): Promise<any> {
    const normalized = phone.replace(/\s/g, "");
    const existing = await sheetsClient.findOneBy("Customers", "phone", normalized);
    if (existing) {
      return sheetsClient.update("Customers", existing.id, { name, ...(email ? { email } : {}) });
    }
    return sheetsClient.append("Customers", { name, phone: normalized, email: email || "" });
  },
  async getCustomerByPhone(phone: string): Promise<any | undefined> {
    const normalized = phone.replace(/\s/g, "");
    return sheetsClient.findOneBy("Customers", "phone", normalized);
  },
  async getCustomerOrders(phone: string): Promise<any[]> {
    const normalized = phone.replace(/\s/g, "");
    const allOrders = await sheetsClient.getAll("Orders");
    const phoneOrders = allOrders.filter(o => o.customerPhone === normalized);
    const allPackages = await sheetsClient.getAll("Packages");
    const pkgMap = new Map(allPackages.map(p => [p.id, p]));

    return phoneOrders
      .map(o => {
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
        };
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },
  async getAllCustomersWithOrderCounts(): Promise<any[]> {
    const allCustomers = await sheetsClient.getAll("Customers");
    const allOrders = await sheetsClient.getAll("Orders");

    return allCustomers.map(c => {
      const customerOrders = allOrders
        .filter(o => o.customerPhone === c.phone)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      return {
        ...c,
        orderCount: customerOrders.length,
        lastOrderDate: customerOrders.length > 0 ? customerOrders[0].createdAt : null,
      };
    }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  // ── OTP (in-memory) ────────────────────────────────────────────────────
  _otpStore: new Map<string, { id: number; phone: string; otpCode: string; expiresAt: Date; attempts: number; isVerified: boolean; createdAt: Date }>(),
  _otpIdCounter: 0,

  async createOtp(phone: string): Promise<{ otpCode: string; id: number }> {
    const normalized = phone.replace(/\s/g, "");
    for (const [key, val] of this._otpStore) {
      if (val.phone === normalized && !val.isVerified) this._otpStore.delete(key);
    }
    const otpCode = String(Math.floor(1000 + Math.random() * 9000));
    const id = ++this._otpIdCounter;
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
    this._otpStore.set(String(id), { id, phone: normalized, otpCode, expiresAt, attempts: 0, isVerified: false, createdAt: new Date() });
    return { otpCode, id };
  },

  async verifyOtp(phone: string, code: string): Promise<boolean> {
    const normalized = phone.replace(/\s/g, "");
    let found: any = null;
    let foundKey: string | null = null;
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
    if (new Date() > found.expiresAt) return false;
    found.isVerified = true;
    return true;
  },

  async incrementOtpAttempts(phone: string): Promise<void> {
    const normalized = phone.replace(/\s/g, "");
    let latest: any = null;
    for (const val of this._otpStore.values()) {
      if (val.phone === normalized && !val.isVerified) {
        if (!latest || val.createdAt > latest.createdAt) latest = val;
      }
    }
    if (latest) latest.attempts++;
  },

  async getRecentOtpCount(phone: string): Promise<number> {
    const normalized = phone.replace(/\s/g, "");
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
    let count = 0;
    for (const val of this._otpStore.values()) {
      if (val.phone === normalized && val.createdAt > tenMinutesAgo) count++;
    }
    return count;
  },

  // ── Customer Tokens (JWT-based, stateless) ─────────────────────────────
  _getCustomerTokenSecret(): string {
    if (process.env.SESSION_SECRET) return "customer_" + process.env.SESSION_SECRET;
    if (!(globalThis as any).__customerTokenSecret) {
      (globalThis as any).__customerTokenSecret = crypto.randomBytes(32).toString("hex");
    }
    return (globalThis as any).__customerTokenSecret;
  },

  async createCustomerToken(phone: string): Promise<string> {
    const normalized = phone.replace(/\s/g, "");
    const ttlMs = 7 * 24 * 60 * 60 * 1000;
    const payload = JSON.stringify({ phone: normalized, exp: Date.now() + ttlMs });
    const payloadB64 = Buffer.from(payload).toString("base64url");
    const secret = this._getCustomerTokenSecret();
    const sig = crypto.createHmac("sha256", secret).update(payloadB64).digest("base64url");
    return `${payloadB64}.${sig}`;
  },

  async getCustomerByToken(token: string): Promise<any | null> {
    const parts = token.split(".");
    if (parts.length !== 2) return null;
    const [payloadB64, sig] = parts;
    const secret = this._getCustomerTokenSecret();
    const expectedSig = crypto.createHmac("sha256", secret).update(payloadB64).digest("base64url");
    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;
    try {
      const payload = JSON.parse(Buffer.from(payloadB64, "base64url").toString());
      if (Date.now() > payload.exp) return null;
      const customer = await sheetsClient.findOneBy("Customers", "phone", payload.phone);
      return customer || null;
    } catch {
      return null;
    }
  },

  async deleteCustomerToken(_token: string): Promise<void> {
  },

  // ── Feature 1: Companies ────────────────────────────────────────────────
  async getAllCompanies(): Promise<any[]> {
    const rows = await sheetsClient.getAll("Companies");
    return rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },
  async getCompanyById(id: number): Promise<any | undefined> {
    return sheetsClient.getById("Companies", id);
  },
  async createCompany(data: any): Promise<any> {
    return sheetsClient.append("Companies", data);
  },
  async updateCompany(id: number, data: any): Promise<any | undefined> {
    return sheetsClient.update("Companies", id, data);
  },
  async deleteCompany(id: number): Promise<void> {
    await sheetsClient.remove("Companies", id);
  },

  // ── Feature 3: Kitchen Inventory ────────────────────────────────────────
  async getKitchenInventory(): Promise<any[]> {
    const rows = await sheetsClient.getAll("KitchenInventory");
    return rows.sort((a, b) => (a.itemName || "").localeCompare(b.itemName || ""));
  },
  async createKitchenItem(data: any): Promise<any> {
    return sheetsClient.append("KitchenInventory", data);
  },
  async updateKitchenItem(id: number, data: any): Promise<any | undefined> {
    return sheetsClient.update("KitchenInventory", id, { ...data, updatedAt: new Date().toISOString() });
  },
  async deleteKitchenItem(id: number): Promise<void> {
    await sheetsClient.remove("KitchenInventory", id);
  },
  async getKitchenOrders(): Promise<any[]> {
    const rows = await sheetsClient.getAll("KitchenOrders");
    return rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },
  async createKitchenOrder(data: any): Promise<any> {
    return sheetsClient.append("KitchenOrders", data);
  },
  async updateKitchenOrder(id: number, data: any): Promise<any | undefined> {
    return sheetsClient.update("KitchenOrders", id, { ...data, updatedAt: new Date().toISOString() });
  },

  // ── Feature 4: Expense Management ───────────────────────────────────────
  async getExpenseConfigs(): Promise<any[]> {
    const rows = await sheetsClient.getAll("ExpenseConfig");
    return rows.sort((a, b) => (a.department || "").localeCompare(b.department || ""));
  },
  async getExpenseConfigsByCompany(companyId: number): Promise<any[]> {
    return sheetsClient.findBy("ExpenseConfig", "companyId", companyId);
  },
  async createExpenseConfig(data: any): Promise<any> {
    return sheetsClient.append("ExpenseConfig", data);
  },
  async updateExpenseConfig(id: number, data: any): Promise<any | undefined> {
    return sheetsClient.update("ExpenseConfig", id, { ...data, updatedAt: new Date().toISOString() });
  },
  async deleteExpenseConfig(id: number): Promise<void> {
    await sheetsClient.remove("ExpenseConfig", id);
  },

  // ── Feature 5: Loyalty Program ──────────────────────────────────────────
  async getLoyaltyAccounts(): Promise<any[]> {
    const rows = await sheetsClient.getAll("LoyaltyAccounts");
    return rows.sort((a, b) => (b.pointsBalance || 0) - (a.pointsBalance || 0));
  },
  async getLoyaltyByCustomer(customerId: number): Promise<any | undefined> {
    return sheetsClient.findOneBy("LoyaltyAccounts", "customerId", customerId);
  },
  async getOrCreateLoyaltyAccount(customerId: number): Promise<any> {
    const existing = await sheetsClient.findOneBy("LoyaltyAccounts", "customerId", customerId);
    if (existing) return existing;
    const referralCode = crypto.randomBytes(4).toString("hex").toUpperCase();
    return sheetsClient.append("LoyaltyAccounts", { customerId, referralCode, pointsBalance: 0, tier: "Silver", totalOrders: 0, totalSpend: 0 });
  },
  async updateLoyaltyAccount(id: number, data: any): Promise<any | undefined> {
    return sheetsClient.update("LoyaltyAccounts", id, { ...data, updatedAt: new Date().toISOString() });
  },
  async addLoyaltyPoints(customerId: number, points: number, spendAmount: number): Promise<any> {
    const account = await this.getOrCreateLoyaltyAccount(customerId);
    const newBalance = (account.pointsBalance || 0) + points;
    const newSpend = (account.totalSpend || 0) + spendAmount;
    const newOrders = (account.totalOrders || 0) + 1;
    const tier = newSpend >= 50000 ? "Platinum" : newSpend >= 20000 ? "Gold" : "Silver";
    return sheetsClient.update("LoyaltyAccounts", account.id, {
      pointsBalance: newBalance, totalSpend: newSpend, totalOrders: newOrders, tier, updatedAt: new Date().toISOString()
    });
  },

  // ── Feature 6: Live Events ──────────────────────────────────────────────
  async getLiveEvents(): Promise<any[]> {
    const rows = await sheetsClient.getAll("LiveEvents");
    return rows.sort((a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime());
  },
  async getLiveEventByOrder(orderId: number): Promise<any | undefined> {
    return sheetsClient.findOneBy("LiveEvents", "orderId", orderId);
  },
  async createLiveEvent(data: any): Promise<any> {
    return sheetsClient.append("LiveEvents", { ...data, updatedAt: new Date().toISOString() });
  },
  async updateLiveEvent(id: number, data: any): Promise<any | undefined> {
    return sheetsClient.update("LiveEvents", id, { ...data, updatedAt: new Date().toISOString() });
  },
  async upsertLiveEvent(orderId: number, data: any): Promise<any> {
    const existing = await this.getLiveEventByOrder(orderId);
    if (existing) {
      return this.updateLiveEvent(existing.id, data);
    }
    return this.createLiveEvent({ orderId, ...data });
  },
};
