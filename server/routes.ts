import type { Express, Request, Response } from "express";
import { storage } from "./storage";
import { isAdmin } from "./replit_integrations/auth";
import { validateImageUrls } from "./imageValidation";
import { insertTestimonialSchema, insertGalleryItemSchema, insertOrderStatusHistorySchema, insertDailyDishSchema, insertExtraMenuItemSchema, insertBannerSchema, insertPromoBannerSchema, insertSiteSettingSchema, insertComplimentaryDishSchema, insertCompanySchema, insertKitchenInventorySchema, insertKitchenOrderSchema, insertExpenseConfigSchema, insertLoyaltyAccountSchema, insertLiveEventSchema } from "../shared/schema";

const isDev = process.env.NODE_ENV !== "production";
function serverError(res: Response, e: any, message = "Internal server error") {
  console.error(e);
  res.status(500).json({ error: isDev ? (e?.message ?? message) : message });
}

export function registerRoutes(app: Express) {
  app.get("/api/public/cities", async (_req: Request, res: Response) => {
    const data = await storage.getActiveCities();
    res.json(data);
  });

  app.get("/api/public/packages", async (_req: Request, res: Response) => {
    const data = await storage.getActivePackages();
    res.json(data);
  });

  app.get("/api/public/packages/:id", async (req: Request, res: Response) => {
    const pkg = await storage.getPackage(Number(req.params.id));
    if (!pkg || !pkg.active) return res.status(404).json({ error: "Not found" });
    if (pkg.cityId) {
      const city = await storage.getCity(pkg.cityId);
      if (!city || !city.active) return res.status(404).json({ error: "Not found" });
    }
    res.json(pkg);
  });

  app.get("/api/public/testimonials", async (_req: Request, res: Response) => {
    const data = await storage.getActiveTestimonials();
    res.json(data);
  });

  app.get("/api/public/gallery", async (_req: Request, res: Response) => {
    const data = await storage.getActiveGalleryItems();
    res.json(data);
  });

  app.get("/api/public/order-tracking/:id", async (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Authentication required" });
    }
    const tokenCustomer = await storage.getCustomerByToken(authHeader.slice(7));
    if (!tokenCustomer) {
      return res.status(401).json({ error: "Invalid or expired session" });
    }
    const order = await storage.getOrder(Number(req.params.id));
    if (!order) return res.status(404).json({ error: "Not found" });
    const normalizedOrderPhone = order.customerPhone?.replace(/\s/g, "") || "";
    if (normalizedOrderPhone !== tokenCustomer.phone) {
      return res.status(403).json({ error: "You can only track your own orders" });
    }
    const history = await storage.getOrderStatusHistory(order.id);
    res.json({
      orderId: order.id,
      customerName: order.customerName,
      eventDate: order.eventDate,
      trackingStatus: order.trackingStatus,
      status: order.status,
      history,
    });
  });

  app.post("/api/public/send-otp", async (req: Request, res: Response) => {
    try {
      const { phone } = req.body;
      if (!phone || typeof phone !== "string") {
        return res.status(400).json({ error: "Phone number is required" });
      }
      const normalized = phone.replace(/\s/g, "");
      if (!/^\d{10,15}$/.test(normalized)) {
        return res.status(400).json({ error: "Invalid phone number format" });
      }
      const recentCount = await storage.getRecentOtpCount(normalized);
      if (recentCount >= 5) {
        return res.status(429).json({ error: "Too many OTP requests. Please try again later." });
      }
      const { otpCode } = await storage.createOtp(normalized);
      console.log(`[OTP] Code for ${normalized}: ${otpCode}`);
      const isDev = process.env.NODE_ENV !== "production";
      res.json({
        success: true,
        message: "OTP sent successfully",
        ...(isDev && { debug_otp: otpCode }),
      });
    } catch (e: any) {
      serverError(res, e);
    }
  });

  app.post("/api/public/verify-otp", async (req: Request, res: Response) => {
    try {
      const { phone, otp } = req.body;
      if (!phone || !otp) {
        return res.status(400).json({ error: "Phone and OTP are required" });
      }
      const normalized = phone.replace(/\s/g, "");
      const valid = await storage.verifyOtp(normalized, otp);
      if (!valid) {
        await storage.incrementOtpAttempts(normalized);
        return res.status(401).json({ error: "Invalid or expired OTP" });
      }
      let customer = await storage.getCustomerByPhone(normalized);
      if (!customer) {
        customer = await storage.getOrCreateCustomer(normalized, "Customer");
      }
      const token = await storage.createCustomerToken(normalized);
      res.json({ success: true, token, customer });
    } catch (e: any) {
      serverError(res, e);
    }
  });

  app.get("/api/public/customer-me", async (req: Request, res: Response) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const token = authHeader.slice(7);
      const customer = await storage.getCustomerByToken(token);
      if (!customer) {
        return res.status(401).json({ error: "Invalid or expired session" });
      }
      res.json(customer);
    } catch (e: any) {
      serverError(res, e);
    }
  });

  app.post("/api/public/customer-logout", async (req: Request, res: Response) => {
    try {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith("Bearer ")) {
        await storage.deleteCustomerToken(authHeader.slice(7));
      }
      res.json({ success: true });
    } catch (e: any) {
      serverError(res, e);
    }
  });

  app.post("/api/public/customer-lookup", async (req: Request, res: Response) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Authentication required" });
      }
      const tokenCustomer = await storage.getCustomerByToken(authHeader.slice(7));
      if (!tokenCustomer) {
        return res.status(401).json({ error: "Invalid or expired session" });
      }
      const customerOrders = await storage.getCustomerOrders(tokenCustomer.phone);
      res.json({ customer: tokenCustomer, orders: customerOrders });
    } catch (e: any) {
      serverError(res, e);
    }
  });

  app.get("/api/customers", isAdmin, async (_req: Request, res: Response) => {
    const data = await storage.getAllCustomersWithOrderCounts();
    res.json(data);
  });

  app.get("/api/cities", async (_req: Request, res: Response) => {
    const data = await storage.getCities();
    res.json(data);
  });

  app.post("/api/cities", isAdmin, async (req: Request, res: Response) => {
    try {
      const city = await storage.createCity(req.body);
      res.status(201).json(city);
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  app.patch("/api/cities/:id", isAdmin, async (req: Request, res: Response) => {
    const city = await storage.updateCity(Number(req.params.id), req.body);
    if (!city) return res.status(404).json({ error: "Not found" });
    res.json(city);
  });

  app.delete("/api/cities/:id", isAdmin, async (req: Request, res: Response) => {
    await storage.deleteCity(Number(req.params.id));
    res.status(204).end();
  });

  app.get("/api/packages", async (_req: Request, res: Response) => {
    const data = await storage.getPackages();
    res.json(data);
  });

  app.get("/api/packages/:id", async (req: Request, res: Response) => {
    const pkg = await storage.getPackage(Number(req.params.id));
    if (!pkg) return res.status(404).json({ error: "Not found" });
    res.json(pkg);
  });

  app.post("/api/packages", isAdmin, async (req: Request, res: Response) => {
    try {
      const imgError = validateImageUrls({ image: req.body.image });
      if (imgError) return res.status(400).json({ error: imgError });
      const pkg = await storage.createPackage(req.body);
      res.status(201).json(pkg);
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  app.patch("/api/packages/:id", isAdmin, async (req: Request, res: Response) => {
    const imgError = validateImageUrls({ image: req.body.image });
    if (imgError) return res.status(400).json({ error: imgError });
    const pkg = await storage.updatePackage(Number(req.params.id), req.body);
    if (!pkg) return res.status(404).json({ error: "Not found" });
    res.json(pkg);
  });

  app.delete("/api/packages/:id", isAdmin, async (req: Request, res: Response) => {
    await storage.deletePackage(Number(req.params.id));
    res.status(204).end();
  });

  app.get("/api/orders", isAdmin, async (_req: Request, res: Response) => {
    const data = await storage.getOrders();
    res.json(data);
  });

  app.get("/api/orders/:id", isAdmin, async (req: Request, res: Response) => {
    const order = await storage.getOrder(Number(req.params.id));
    if (!order) return res.status(404).json({ error: "Not found" });
    res.json(order);
  });

  app.post("/api/orders", async (req: Request, res: Response) => {
    try {
      if (!req.body.guestCount || req.body.guestCount < 10) {
        return res.status(400).json({ error: "Minimum 10 guests required" });
      }
      if (!req.body.packageId) {
        return res.status(400).json({ error: "Package selection is required" });
      }
      const order = await storage.createOrder(req.body);
      if (req.body.customerPhone && req.body.customerName) {
        try {
          await storage.getOrCreateCustomer(
            req.body.customerPhone,
            req.body.customerName,
            req.body.customerEmail || undefined
          );
        } catch (e) {
          console.error("Failed to upsert customer record:", e);
        }
      }
      res.status(201).json(order);
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  app.patch("/api/orders/:id", isAdmin, async (req: Request, res: Response) => {
    const order = await storage.updateOrder(Number(req.params.id), req.body);
    if (!order) return res.status(404).json({ error: "Not found" });
    res.json(order);
  });

  app.get("/api/orders/:id/tracking", isAdmin, async (req: Request, res: Response) => {
    const history = await storage.getOrderStatusHistory(Number(req.params.id));
    res.json(history);
  });

  app.post("/api/orders/:id/tracking", isAdmin, async (req: Request, res: Response) => {
    try {
      const orderId = Number(req.params.id);
      const parsed = insertOrderStatusHistorySchema.parse({ ...req.body, orderId });
      const entry = await storage.addOrderStatusEntry(parsed);
      await storage.updateOrder(orderId, { trackingStatus: parsed.status });
      res.status(201).json(entry);
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  app.get("/api/payments", isAdmin, async (_req: Request, res: Response) => {
    const data = await storage.getPayments();
    res.json(data);
  });

  app.post("/api/payments", isAdmin, async (req: Request, res: Response) => {
    try {
      const payment = await storage.createPayment(req.body);
      res.status(201).json(payment);
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  app.patch("/api/payments/:id", isAdmin, async (req: Request, res: Response) => {
    const payment = await storage.updatePayment(Number(req.params.id), req.body);
    if (!payment) return res.status(404).json({ error: "Not found" });
    res.json(payment);
  });

  app.get("/api/testimonials", isAdmin, async (_req: Request, res: Response) => {
    const data = await storage.getTestimonials();
    res.json(data);
  });

  app.post("/api/testimonials", isAdmin, async (req: Request, res: Response) => {
    try {
      const imgError = validateImageUrls({ clientImage: req.body.clientImage });
      if (imgError) return res.status(400).json({ error: imgError });
      const parsed = insertTestimonialSchema.parse(req.body);
      const t = await storage.createTestimonial(parsed);
      res.status(201).json(t);
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  app.patch("/api/testimonials/:id", isAdmin, async (req: Request, res: Response) => {
    try {
      const imgError = validateImageUrls({ clientImage: req.body.clientImage });
      if (imgError) return res.status(400).json({ error: imgError });
      const parsed = insertTestimonialSchema.partial().parse(req.body);
      const t = await storage.updateTestimonial(Number(req.params.id), parsed);
      if (!t) return res.status(404).json({ error: "Not found" });
      res.json(t);
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  app.delete("/api/testimonials/:id", isAdmin, async (req: Request, res: Response) => {
    await storage.deleteTestimonial(Number(req.params.id));
    res.status(204).end();
  });

  app.get("/api/gallery", isAdmin, async (_req: Request, res: Response) => {
    const data = await storage.getGalleryItems();
    res.json(data);
  });

  app.post("/api/gallery", isAdmin, async (req: Request, res: Response) => {
    try {
      const imgError = validateImageUrls({ imageUrl: req.body.imageUrl });
      if (imgError) return res.status(400).json({ error: imgError });
      const parsed = insertGalleryItemSchema.parse(req.body);
      const g = await storage.createGalleryItem(parsed);
      res.status(201).json(g);
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  app.patch("/api/gallery/:id", isAdmin, async (req: Request, res: Response) => {
    try {
      const imgError = validateImageUrls({ imageUrl: req.body.imageUrl });
      if (imgError) return res.status(400).json({ error: imgError });
      const parsed = insertGalleryItemSchema.partial().parse(req.body);
      const g = await storage.updateGalleryItem(Number(req.params.id), parsed);
      if (!g) return res.status(404).json({ error: "Not found" });
      res.json(g);
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  app.delete("/api/gallery/:id", isAdmin, async (req: Request, res: Response) => {
    await storage.deleteGalleryItem(Number(req.params.id));
    res.status(204).end();
  });

  app.get("/api/stats", isAdmin, async (_req: Request, res: Response) => {
    try {
      const stats = await storage.getStats();
      res.json(stats);
    } catch (e: any) {
      serverError(res, e);
    }
  });

  app.get("/api/export/orders", isAdmin, async (_req: Request, res: Response) => {
    const data = await storage.getOrders();
    const header = "ID,Customer Name,Email,Phone,Event Date,Guests,Occasion,Service Type,Amount,Status,Created At\n";
    const rows = data.map(o =>
      `${o.id},"${o.customerName}","${o.customerEmail}","${o.customerPhone}","${o.eventDate}",${o.guestCount},"${o.occasion || ""}","${o.serviceType || ""}",${o.totalAmount},"${o.status}","${o.createdAt}"`
    ).join("\n");
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=orders.csv");
    res.send(header + rows);
  });

  app.get("/api/export/payments", isAdmin, async (_req: Request, res: Response) => {
    const data = await storage.getPayments();
    const header = "ID,Order ID,Amount,Method,Status,Transaction ID,Created At\n";
    const rows = data.map(p =>
      `${p.id},${p.orderId},${p.amount},"${p.method}","${p.status}","${p.transactionId || ""}","${p.createdAt}"`
    ).join("\n");
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=payments.csv");
    res.send(header + rows);
  });

  app.get("/api/public/daily-dish", async (_req: Request, res: Response) => {
    const dish = await storage.getDailyDish();
    res.json(dish || null);
  });

  app.get("/api/daily-dish", isAdmin, async (_req: Request, res: Response) => {
    const dish = await storage.getDailyDish();
    res.json(dish || null);
  });

  app.post("/api/daily-dish", isAdmin, async (req: Request, res: Response) => {
    try {
      const imgError = validateImageUrls({ image: req.body.image });
      if (imgError) return res.status(400).json({ error: imgError });
      const parsed = insertDailyDishSchema.parse(req.body);
      const dish = await storage.upsertDailyDish(parsed);
      res.json(dish);
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  app.get("/api/public/extra-menu-items", async (_req: Request, res: Response) => {
    const data = await storage.getActiveExtraMenuItems();
    res.json(data);
  });

  app.get("/api/extra-menu-items", isAdmin, async (_req: Request, res: Response) => {
    const data = await storage.getExtraMenuItems();
    res.json(data);
  });

  app.post("/api/extra-menu-items", isAdmin, async (req: Request, res: Response) => {
    try {
      const parsed = insertExtraMenuItemSchema.parse(req.body);
      const item = await storage.createExtraMenuItem(parsed);
      res.status(201).json(item);
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  app.patch("/api/extra-menu-items/:id", isAdmin, async (req: Request, res: Response) => {
    try {
      const parsed = insertExtraMenuItemSchema.partial().parse(req.body);
      const item = await storage.updateExtraMenuItem(Number(req.params.id), parsed);
      if (!item) return res.status(404).json({ error: "Not found" });
      res.json(item);
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  app.delete("/api/extra-menu-items/:id", isAdmin, async (req: Request, res: Response) => {
    await storage.deleteExtraMenuItem(Number(req.params.id));
    res.status(204).end();
  });

  app.get("/api/public/banners", async (_req: Request, res: Response) => {
    const data = await storage.getActiveBanners();
    res.json(data);
  });

  app.get("/api/banners", isAdmin, async (_req: Request, res: Response) => {
    const data = await storage.getBanners();
    res.json(data);
  });

  app.post("/api/banners", isAdmin, async (req: Request, res: Response) => {
    try {
      const imgError = validateImageUrls({ imageUrl: req.body.imageUrl });
      if (imgError) return res.status(400).json({ error: imgError });
      const parsed = insertBannerSchema.parse(req.body);
      const banner = await storage.createBanner(parsed);
      res.status(201).json(banner);
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  app.patch("/api/banners/:id", isAdmin, async (req: Request, res: Response) => {
    try {
      const imgError = validateImageUrls({ imageUrl: req.body.imageUrl });
      if (imgError) return res.status(400).json({ error: imgError });
      const parsed = insertBannerSchema.partial().parse(req.body);
      const banner = await storage.updateBanner(Number(req.params.id), parsed);
      if (!banner) return res.status(404).json({ error: "Not found" });
      res.json(banner);
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  app.delete("/api/banners/:id", isAdmin, async (req: Request, res: Response) => {
    await storage.deleteBanner(Number(req.params.id));
    res.status(204).end();
  });

  app.get("/api/public/promo-banners", async (_req: Request, res: Response) => {
    const data = await storage.getActivePromoBanners();
    res.json(data);
  });

  app.get("/api/promo-banners", isAdmin, async (_req: Request, res: Response) => {
    const data = await storage.getPromoBanners();
    res.json(data);
  });

  app.post("/api/promo-banners", isAdmin, async (req: Request, res: Response) => {
    try {
      const imgError = validateImageUrls({ imageUrl: req.body.imageUrl });
      if (imgError) return res.status(400).json({ error: imgError });
      const parsed = insertPromoBannerSchema.parse(req.body);
      const banner = await storage.createPromoBanner(parsed);
      res.status(201).json(banner);
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  app.patch("/api/promo-banners/:id", isAdmin, async (req: Request, res: Response) => {
    try {
      const imgError = validateImageUrls({ imageUrl: req.body.imageUrl });
      if (imgError) return res.status(400).json({ error: imgError });
      const parsed = insertPromoBannerSchema.partial().parse(req.body);
      const banner = await storage.updatePromoBanner(Number(req.params.id), parsed);
      if (!banner) return res.status(404).json({ error: "Not found" });
      res.json(banner);
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  app.delete("/api/promo-banners/:id", isAdmin, async (req: Request, res: Response) => {
    await storage.deletePromoBanner(Number(req.params.id));
    res.status(204).end();
  });

  app.get("/api/public/site-settings", async (_req: Request, res: Response) => {
    const data = await storage.getSiteSettings();
    res.json(data);
  });

  app.get("/api/site-settings", isAdmin, async (_req: Request, res: Response) => {
    const data = await storage.getSiteSettings();
    res.json(data);
  });

  app.patch("/api/site-settings", isAdmin, async (req: Request, res: Response) => {
    try {
      const { key, value } = req.body;
      if (!key || typeof key !== "string" || key.trim() === "") {
        return res.status(400).json({ error: "key is required and must be a non-empty string" });
      }
      if (value === undefined || value === null || String(value).trim() === "") {
        return res.status(400).json({ error: "value is required and must be non-empty" });
      }
      const setting = await storage.updateSiteSetting(key.trim(), String(value).trim());
      if (!setting) return res.status(404).json({ error: "Setting not found" });
      res.json(setting);
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  app.get("/api/public/packages/:id/complimentary-dishes", async (req: Request, res: Response) => {
    const dishes = await storage.getActivePackageComplimentaryDishes(Number(req.params.id));
    res.json(dishes);
  });

  app.get("/api/complimentary-dish/:id", isAdmin, async (req: Request, res: Response) => {
    const dish = await storage.getComplimentaryDish(Number(req.params.id));
    if (!dish) return res.status(404).json({ error: "Not found" });
    res.json(dish);
  });

  app.get("/api/complimentary-dishes", isAdmin, async (_req: Request, res: Response) => {
    const dishes = await storage.getComplimentaryDishes();
    res.json(dishes);
  });

  app.post("/api/complimentary-dishes", isAdmin, async (req: Request, res: Response) => {
    try {
      const parsed = insertComplimentaryDishSchema.parse(req.body);
      const dish = await storage.createComplimentaryDish(parsed);
      res.status(201).json(dish);
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  app.patch("/api/complimentary-dishes/:id", isAdmin, async (req: Request, res: Response) => {
    try {
      const parsed = insertComplimentaryDishSchema.partial().parse(req.body);
      const dish = await storage.updateComplimentaryDish(Number(req.params.id), parsed);
      if (!dish) return res.status(404).json({ error: "Not found" });
      res.json(dish);
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  app.delete("/api/complimentary-dishes/:id", isAdmin, async (req: Request, res: Response) => {
    await storage.deleteComplimentaryDish(Number(req.params.id));
    res.status(204).end();
  });

  app.get("/api/complimentary-dishes/:id/packages", isAdmin, async (req: Request, res: Response) => {
    const packageIds = await storage.getPackagesForDish(Number(req.params.id));
    res.json(packageIds);
  });

  app.post("/api/packages/:id/complimentary-dishes", isAdmin, async (req: Request, res: Response) => {
    const { dishId } = req.body;
    if (!dishId || typeof dishId !== "number") {
      return res.status(400).json({ error: "dishId (number) is required" });
    }
    await storage.addDishToPackage(Number(req.params.id), dishId);
    res.status(201).json({ ok: true });
  });

  app.delete("/api/packages/:id/complimentary-dishes/:dishId", isAdmin, async (req: Request, res: Response) => {
    await storage.unlinkDishFromPackage(Number(req.params.id), Number(req.params.dishId));
    res.status(204).end();
  });

  // ── Feature 1: Companies ─────────────────────────────────────────────
  app.get("/api/companies", isAdmin, async (_req, res) => {
    res.json(await storage.getAllCompanies());
  });
  app.post("/api/companies", isAdmin, async (req, res) => {
    try {
      const data = insertCompanySchema.parse(req.body);
      res.status(201).json(await storage.createCompany(data));
    } catch (e: any) { res.status(400).json({ error: e.message }); }
  });
  app.patch("/api/companies/:id", isAdmin, async (req, res) => {
    try {
      const data = insertCompanySchema.partial().parse(req.body);
      const c = await storage.updateCompany(Number(req.params.id), data);
      if (!c) return res.status(404).json({ error: "Not found" });
      res.json(c);
    } catch (e: any) { res.status(400).json({ error: e.message }); }
  });
  app.delete("/api/companies/:id", isAdmin, async (req, res) => {
    await storage.deleteCompany(Number(req.params.id));
    res.status(204).end();
  });

  // ── Feature 3: Kitchen Inventory ─────────────────────────────────────
  app.get("/api/kitchen/inventory", isAdmin, async (_req, res) => {
    res.json(await storage.getKitchenInventory());
  });
  app.post("/api/kitchen/inventory", isAdmin, async (req, res) => {
    try {
      const data = insertKitchenInventorySchema.parse(req.body);
      res.status(201).json(await storage.createKitchenItem(data));
    } catch (e: any) { res.status(400).json({ error: e.message }); }
  });
  app.patch("/api/kitchen/inventory/:id", isAdmin, async (req, res) => {
    try {
      const data = insertKitchenInventorySchema.partial().parse(req.body);
      const item = await storage.updateKitchenItem(Number(req.params.id), data);
      if (!item) return res.status(404).json({ error: "Not found" });
      res.json(item);
    } catch (e: any) { res.status(400).json({ error: e.message }); }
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
    } catch (e: any) { res.status(400).json({ error: e.message }); }
  });
  app.patch("/api/kitchen/orders/:id", isAdmin, async (req, res) => {
    try {
      const data = insertKitchenOrderSchema.partial().parse(req.body);
      const ko = await storage.updateKitchenOrder(Number(req.params.id), data);
      if (!ko) return res.status(404).json({ error: "Not found" });
      res.json(ko);
    } catch (e: any) { res.status(400).json({ error: e.message }); }
  });

  // ── Feature 4: Expense Management ────────────────────────────────────
  app.get("/api/expenses", isAdmin, async (_req, res) => {
    res.json(await storage.getExpenseConfigs());
  });
  app.post("/api/expenses", isAdmin, async (req, res) => {
    try {
      const data = insertExpenseConfigSchema.parse(req.body);
      res.status(201).json(await storage.createExpenseConfig(data));
    } catch (e: any) { res.status(400).json({ error: e.message }); }
  });
  app.patch("/api/expenses/:id", isAdmin, async (req, res) => {
    try {
      const data = insertExpenseConfigSchema.partial().parse(req.body);
      const ec = await storage.updateExpenseConfig(Number(req.params.id), data);
      if (!ec) return res.status(404).json({ error: "Not found" });
      res.json(ec);
    } catch (e: any) { res.status(400).json({ error: e.message }); }
  });
  app.delete("/api/expenses/:id", isAdmin, async (req, res) => {
    await storage.deleteExpenseConfig(Number(req.params.id));
    res.status(204).end();
  });

  // ── Feature 5: Loyalty Program ───────────────────────────────────────
  app.get("/api/loyalty", isAdmin, async (_req, res) => {
    res.json(await storage.getLoyaltyAccounts());
  });
  app.patch("/api/loyalty/:id", isAdmin, async (req, res) => {
    try {
      const data = insertLoyaltyAccountSchema.partial().parse(req.body);
      const la = await storage.updateLoyaltyAccount(Number(req.params.id), data);
      if (!la) return res.status(404).json({ error: "Not found" });
      res.json(la);
    } catch (e: any) { res.status(400).json({ error: e.message }); }
  });

  // ── Feature 6: Live Events ───────────────────────────────────────────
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
    } catch (e: any) { res.status(400).json({ error: e.message }); }
  });
  app.patch("/api/live-events/:id", isAdmin, async (req, res) => {
    try {
      const data = insertLiveEventSchema.partial().parse(req.body);
      const le = await storage.updateLiveEvent(Number(req.params.id), data);
      if (!le) return res.status(404).json({ error: "Not found" });
      res.json(le);
    } catch (e: any) { res.status(400).json({ error: e.message }); }
  });
}
