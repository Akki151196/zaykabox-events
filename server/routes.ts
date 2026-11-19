import type { Express, Request, Response } from "express";
import { storage } from "./storage";
import { isAdmin } from "./replit_integrations/auth";
import { registerAdminBulkRoutes } from "./admin-bulk";
import { validateImageUrls } from "./imageValidation";
import { CustomerAuthError, getRequestCustomer, isFirebaseConfigured, normalizeEmail, normalizePhone, publicCustomer } from "./customerAuth";
import { OtpError, isOtpConfigured, requestOtp, verifyOtp } from "./customerOtp";
import { revokeCustomerSession } from "./customerSession";
import { insertTestimonialSchema, insertGalleryItemSchema, insertOrderStatusHistorySchema, insertDailyDishSchema, insertExtraMenuItemSchema, insertBannerSchema, insertPromoBannerSchema, insertSiteSettingSchema, insertComplimentaryDishSchema, insertCompanySchema, insertKitchenInventorySchema, insertKitchenOrderSchema, insertExpenseConfigSchema, insertLoyaltyAccountSchema, insertLiveEventSchema } from "../shared/schema";
import { calculateMenuPricing, evaluateTastingCredit, applyCoupon, DEFAULT_TASTING_RULES } from "../shared/pricing";
import { buildMenuRecommendation, validateMenuAssistantResult } from "../shared/menuAssistant";
import { queueOrderConfirmation } from "./mailer";

const isDev = process.env.NODE_ENV !== "production";
function serverError(res: Response, e: any, message = "Internal server error") {
  if (e instanceof CustomerAuthError || e instanceof OtpError) {
    return res.status(e.status).json({ error: e.message, code: e.code });
  }
  console.error(e);
  res.status(500).json({ error: isDev ? (e?.message ?? message) : message });
}

async function getAuthedCustomer(req: Request) {
  return getRequestCustomer(req);
}

function requireVerifiedEmail(customer: any, res: Response): boolean {
  if (!customer.emailVerifiedAt && !customer.phoneVerifiedAt) {
    res.status(403).json({
      error: "Please verify your email address or mobile number before continuing.",
      code: "EMAIL_UNVERIFIED",
    });
    return false;
  }
  return true;
}

function registerCrud(
  app: Express,
  base: string,
  handlers: {
    getAll: () => Promise<any[]>;
    create: (data: any) => Promise<any>;
    update: (id: number, data: any) => Promise<any | undefined>;
    remove: (id: number) => Promise<void>;
  }
) {
  app.get(base, isAdmin, async (_req, res) => {
    try { res.json(await handlers.getAll()); } catch (e) { serverError(res, e); }
  });
  app.post(base, isAdmin, async (req, res) => {
    try { res.status(201).json(await handlers.create(req.body)); } catch (e) { serverError(res, e); }
  });
  app.patch(`${base}/:id`, isAdmin, async (req, res) => {
    try {
      const row = await handlers.update(Number(req.params.id), req.body);
      if (!row) return res.status(404).json({ error: "Not found" });
      res.json(row);
    } catch (e) { serverError(res, e); }
  });
  app.delete(`${base}/:id`, isAdmin, async (req, res) => {
    try { await handlers.remove(Number(req.params.id)); res.status(204).end(); } catch (e) { serverError(res, e); }
  });
}

export function registerRoutes(app: Express) {
  registerAdminBulkRoutes(app);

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

  // ── Public menu catalogue ───────────────────────────────────────────────
  app.get("/api/public/menu-categories", async (_req: Request, res: Response) => {
    try {
      res.json(await storage.getMenuCategories(true));
    } catch (e) { serverError(res, e); }
  });

  app.get("/api/public/menu-items", async (req: Request, res: Response) => {
    try {
      let items = await storage.getMenuItems(true);
      if (req.query.categoryId) items = items.filter(i => String(i.categoryId) === String(req.query.categoryId));
      if (req.query.diet) items = items.filter(i => i.dietType === req.query.diet);
      res.json(items);
    } catch (e) { serverError(res, e); }
  });

  app.get("/api/public/tasting-rules", async (_req: Request, res: Response) => {
    res.json({
      ...DEFAULT_TASTING_RULES,
      notes: [
        "Tasting must be paid in advance.",
        "One eligible tasting credit per event.",
        "Credit is applied after the final booking and advance payment are verified.",
        "Taxes and delivery charges are excluded from the credit.",
      ],
    });
  });

  // ── AI menu assistant (deterministic, never invents prices/stock) ───────
  // The "assistant" is a rules engine over the live catalogue. It must always
  // return structured JSON, respect the whole-event budget, and never crash a
  // request: transient catalogue reads are retried, failures fall back.
  app.post("/api/public/ai/menu-assistant", async (req: Request, res: Response) => {
    const body = req.body || {};
    const guestCount = Math.min(5000, Math.max(1, Math.floor(Number(body.guestCount) || 20)));
    const budget = Math.max(0, Math.round(Number(body.budget) || 0));
    const diet = body.dietaryPreference ?? body.diet ?? "mixed";

    let items: any[] = [];
    let categories: any[] = [];
    let readError: any = null;
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        [items, categories] = await Promise.all([
          storage.getMenuItems(true),
          storage.getMenuCategories(true),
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
        retryable: true,
      });
    }

    const categoryById = new Map(categories.map((c) => [String(c.id), c]));
    const catalogue = (Array.isArray(items) ? items : []).map((item) => ({
      ...item,
      categoryName: categoryById.get(String(item.categoryId))?.name || "Menu",
    }));

    const input = {
      items: catalogue,
      guestCount,
      budget,
      eventType: body.eventType || "event",
      dietaryPreference: diet,
      cuisine: body.cuisine || "",
    };

    try {
      let result = buildMenuRecommendation(input);
      let problems = validateMenuAssistantResult(result);
      // A second, tighter pass is enough to recover from rounding or an
      // especially tight budget. Anything still invalid is not sent.
      if (problems.length > 0 && budget > 0) {
        result = buildMenuRecommendation({ ...input, budget: Math.max(1, Math.floor(budget * 0.9)) });
        problems = validateMenuAssistantResult(result);
      }
      if (problems.length > 0) {
        console.error("AI menu assistant produced an invalid result:", problems.join("; "));
        return res.status(502).json({
          error: "We could not build a valid menu for that budget. Please try a different amount.",
          code: "ASSISTANT_INVALID_RESULT",
        });
      }
      res.json({ ok: true, ...result });
    } catch (e: any) {
      console.error("AI menu assistant failed:", e?.message || e);
      res.status(500).json({
        error: "The menu assistant hit a problem. Please try again in a moment.",
        code: "ASSISTANT_ERROR",
      });
    }
  });

  app.get("/api/public/order-tracking/:id", async (req: Request, res: Response) => {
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
        history,
      });
    } catch (e) { serverError(res, e); }
  });

  // ── Mobile OTP login (APITxT) ───────────────────────────────────────────
  app.post("/api/public/send-otp", async (req: Request, res: Response) => {
    try {
      const result = await requestOtp(req.body?.phone, req.ip);
      res.json({ success: true, ...result });
    } catch (e) {
      serverError(res, e);
    }
  });

  app.post("/api/public/verify-otp", async (req: Request, res: Response) => {
    try {
      const result = await verifyOtp(req.body?.phone, req.body?.otp ?? req.body?.code);
      res.json({
        token: result.token,
        customer: publicCustomer(result.customer),
      });
    } catch (e) {
      serverError(res, e);
    }
  });

  app.get("/api/public/customer-me", async (req: Request, res: Response) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Invalid or expired session" });
      res.json(publicCustomer(customer));
    } catch (e: any) {
      serverError(res, e);
    }
  });

  // Revokes a mobile-OTP session. Firebase sessions are ended in the browser.
  app.post("/api/public/customer-logout", async (req: Request, res: Response) => {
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

  app.get("/api/public/auth-status", (_req: Request, res: Response) => {
    res.json({
      configured: isFirebaseConfigured(),
      otpConfigured: isOtpConfigured(),
    });
  });

  // ── Customer account: addresses ─────────────────────────────────────────
  app.get("/api/public/me/overview", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      const cid = customer.id;
      const [addresses, orders, tastings, quotations, refunds, credits, reviews, dishReviews, notifications, coupons, tickets] = await Promise.all([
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
        storage.getSupportTicketsByCustomerId(cid),
      ]);
      res.json({
        customer: publicCustomer(customer),
        addresses,
        orders,
        tastings,
        quotations,
        refunds,
        credits,
        reviews,
        dishReviews,
        notifications,
        coupons,
        tickets,
      });
    } catch (e) { serverError(res, e); }
  });

  app.patch("/api/public/me/profile", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      const patch: any = {};
      if (typeof req.body.name === "string" && req.body.name.trim()) {
        patch.name = req.body.name.trim().slice(0, 200);
      }
      if (req.body.phone !== undefined) {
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
      patch.updatedAt = new Date();
      const updated = await storage.updateCustomer(customer.id, patch);
      res.json(publicCustomer(updated));
    } catch (e) { serverError(res, e); }
  });

  app.get("/api/public/me/addresses", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      res.json(await storage.getAddressesByCustomerId(customer.id));
    } catch (e) { serverError(res, e); }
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
    } catch (e) { serverError(res, e); }
  });

  app.patch("/api/public/me/addresses/:id", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      const existing = (await storage.getAddressesByCustomerId(customer.id)).find(a => String(a.id) === req.params.id);
      if (!existing) return res.status(404).json({ error: "Address not found" });
      res.json(await storage.updateAddress(existing.id, { ...req.body, customerId: customer.id, customerPhone: existing.customerPhone }));
    } catch (e) { serverError(res, e); }
  });

  app.delete("/api/public/me/addresses/:id", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      const existing = (await storage.getAddressesByCustomerId(customer.id)).find(a => String(a.id) === req.params.id);
      if (!existing) return res.status(404).json({ error: "Address not found" });
      await storage.deleteAddress(existing.id);
      res.status(204).end();
    } catch (e) { serverError(res, e); }
  });

  // ── Tastings ────────────────────────────────────────────────────────────
  app.get("/api/public/me/tastings", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      res.json(await storage.getTastingsByCustomerId(customer.id));
    } catch (e) { serverError(res, e); }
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
        selectedDishes: dishes.map((d: any) => ({ id: d.id, name: d.name, price: d.price || 0 })),
        tastingFee: fee,
        paymentStatus: "pending",
        status: "requested",
      });
      await storage.createNotification({
        audience: "customer", customerId: customer.id, customerPhone: customer.phone,
        title: "Tasting request received",
        message: `Your tasting on ${tastingDate} is pending payment of ₹${fee}.`,
        channel: "in-app", isRead: false,
      }).catch(() => {});
      res.status(201).json(tasting);
    } catch (e) { serverError(res, e); }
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
        transactionId: `tasting_${tasting.id}_${Date.now()}`,
      }).catch(() => {});
      const updated = await storage.updateTasting(tasting.id, { paymentStatus: "paid", status: "confirmed" });
      await storage.createNotification({
        audience: "customer", customerId: customer.id, customerPhone: customer.phone,
        title: "Tasting payment received",
        message: `Your tasting on ${tasting.tastingDate} is confirmed. Our kitchen will prepare your selected dishes.`,
        channel: "in-app", isRead: false,
      }).catch(() => {});
      res.json(updated);
    } catch (e) { serverError(res, e); }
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
        status: "feedback_received",
      });
      res.json(updated);
    } catch (e) { serverError(res, e); }
  });

  // ── Quotations (server-side pricing only) ───────────────────────────────
  app.get("/api/public/me/quotations", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      res.json(await storage.getQuotationsByCustomerId(customer.id));
    } catch (e) { serverError(res, e); }
  });

  app.post("/api/public/quotations", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      if (!requireVerifiedEmail(customer, res)) return;
      const { items = [], guestCount = 10, eventDate, occasion, couponCode, notes, serviceCharge, deliveryFee } = req.body;
      if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ error: "Select at least one dish" });
      const menuItems = await storage.getMenuItems(true);
      const selected = items.map((sel: any) => {
        const menuItem = menuItems.find(m => String(m.id) === String(sel.id));
        if (!menuItem) return null;
        return {
          id: menuItem.id, name: menuItem.name, price: menuItem.price,
          pricingUnit: menuItem.pricingUnit, quantity: Number(sel.quantity) || 1,
        };
      }).filter(Boolean) as any[];
      if (selected.length === 0) return res.status(400).json({ error: "No valid menu items selected" });

      let discount = 0;
      if (couponCode) {
        const coupon = await storage.findCouponByCode(couponCode);
        const today = new Date().toISOString().slice(0, 10);
        if (!coupon || coupon.active !== true) return res.status(400).json({ error: "Invalid coupon" });
        if (coupon.expiresAt && coupon.expiresAt < today) return res.status(400).json({ error: "Coupon has expired" });
        if ((coupon.usedCount || 0) >= (coupon.usageLimit || 0) && (coupon.usageLimit || 0) > 0) {
          return res.status(400).json({ error: "Coupon usage limit reached" });
        }
        const provisional = calculateMenuPricing(selected, { guestCount: Number(guestCount) || 10 });
        if (provisional.subtotal < (coupon.minOrderValue || 0)) {
          return res.status(400).json({ error: `Minimum order value for this coupon is ₹${coupon.minOrderValue}` });
        }
        discount = applyCoupon(coupon.discountType, coupon.discountValue, provisional.subtotal, coupon.maxDiscount || 0);
      }

      const pricing = calculateMenuPricing(selected, {
        guestCount: Number(guestCount) || 10,
        serviceCharge: serviceCharge != null ? Number(serviceCharge) : undefined,
        deliveryFee: deliveryFee != null ? Number(deliveryFee) : undefined,
        discount,
      });
      const validUntil = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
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
        notes: notes || "",
      });
      await storage.createNotification({
        audience: "customer", customerId: customer.id, customerPhone: customer.phone,
        title: "Quotation request submitted",
        message: `We received your quotation request. Your estimate is ₹${pricing.total.toLocaleString("en-IN")}.`,
        channel: "in-app", isRead: false,
      }).catch(() => {});
      res.status(201).json(quotation);
    } catch (e) { serverError(res, e); }
  });

  app.post("/api/public/quotations/:id/accept", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      const quotation = await storage.getQuotation(Number(req.params.id));
      if (!quotation || quotation.customerId !== customer.id) return res.status(404).json({ error: "Quotation not found" });
      if (!["approved", "sent"].includes(quotation.status)) return res.status(400).json({ error: "Quotation is not ready for acceptance" });
      res.json(await storage.updateQuotation(quotation.id, { status: "accepted" }));
    } catch (e) { serverError(res, e); }
  });

  // ── Saved menus (menu builder) ─────────────────────────────────────────
  // Menus live in the database for signed-in customers so they survive a new
  // device, a cleared cache or an in-app browser that blocks localStorage.
  const MAX_SAVED_MENUS = 20;

  function sanitizeSavedMenuItems(raw: any): any[] {
    if (!Array.isArray(raw)) return [];
    return raw
      .slice(0, 60)
      .map((item: any) => {
        if (!item || item.id === undefined || item.id === null) return null;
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
          quantity: Number.isFinite(quantity) && quantity > 0 ? Math.min(quantity, 999) : 1,
        };
      })
      .filter(Boolean);
  }

  app.get("/api/public/me/saved-menus", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      res.json(await storage.getSavedMenusByCustomerId(customer.id));
    } catch (e) { serverError(res, e); }
  });

  app.post("/api/public/me/saved-menus", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });

      const items = sanitizeSavedMenuItems(req.body?.items);
      if (items.length === 0) return res.status(400).json({ error: "Add at least one dish before saving." });

      const guestCount = Math.min(5000, Math.max(1, Math.floor(Number(req.body?.guestCount) || 10)));
      const occasion = req.body?.occasion ? String(req.body.occasion).slice(0, 60) : null;
      const name = String(req.body?.name || `Menu for ${occasion || "your event"} · ${guestCount} guests`).trim().slice(0, 200);
      const notes = req.body?.notes ? String(req.body.notes).slice(0, 2000) : null;
      const aiMeta = req.body?.aiMeta && typeof req.body.aiMeta === "object" ? req.body.aiMeta : null;

      if (req.body?.id) {
        const existing = await storage.getSavedMenu(Number(req.body.id));
        if (!existing || existing.customerId !== customer.id) {
          return res.status(404).json({ error: "Saved menu not found" });
        }
        const updated = await storage.updateSavedMenu(existing.id, {
          name, guestCount, occasion, notes, items, aiMeta, updatedAt: new Date(),
        });
        return res.json(updated);
      }

      const existingMenus = await storage.getSavedMenusByCustomerId(customer.id);
      if (existingMenus.length >= MAX_SAVED_MENUS) {
        return res.status(400).json({
          error: `You can save up to ${MAX_SAVED_MENUS} menus. Delete an older one first.`,
          code: "SAVED_MENU_LIMIT",
        });
      }

      const created = await storage.createSavedMenu({
        customerId: customer.id,
        name, guestCount, occasion, notes, items, aiMeta,
      });
      res.status(201).json(created);
    } catch (e) { serverError(res, e); }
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
    } catch (e) { serverError(res, e); }
  });

  // ── Coupons, reviews, support, notifications ───────────────────────────
  app.post("/api/public/coupons/validate", async (req, res) => {
    try {
      const { code, subtotal = 0 } = req.body || {};
      if (!code) return res.status(400).json({ error: "Coupon code is required" });
      const coupon = await storage.findCouponByCode(code);
      const today = new Date().toISOString().slice(0, 10);
      if (!coupon || coupon.active !== true) return res.status(404).json({ error: "Coupon not found" });
      if (coupon.expiresAt && coupon.expiresAt < today) return res.status(400).json({ error: "Coupon has expired" });
      if (Number(subtotal) < (coupon.minOrderValue || 0)) return res.status(400).json({ error: `Minimum order value is ₹${coupon.minOrderValue}` });
      const discount = applyCoupon(coupon.discountType, coupon.discountValue, Number(subtotal), coupon.maxDiscount || 0);
      res.json({ valid: true, coupon, discount });
    } catch (e) { serverError(res, e); }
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
        status: "pending",
      });
      res.status(201).json(review);
    } catch (e) { serverError(res, e); }
  });

  // Public review feeds must never expose personal contact details.
  app.get("/api/public/reviews", async (_req, res) => {
    try {
      const rows = await storage.getReviews(true);
      res.json(rows.map((r: any) => ({
        id: r.id,
        customerName: r.customerName,
        rating: r.rating,
        foodRating: r.foodRating,
        serviceRating: r.serviceRating,
        comment: r.comment,
        createdAt: r.createdAt,
      })));
    } catch (e) { serverError(res, e); }
  });

  // ── Per-dish reviews ──────────────────────────────────────────────────
  app.get("/api/public/dish-reviews", async (req, res) => {
    try {
      const rows = await storage.getDishReviews(true);
      const dish = typeof req.query.dish === "string" ? req.query.dish : "";
      const safe = (dish ? rows.filter(r => r.dishName === dish) : rows).map((r: any) => ({
        id: r.id,
        dishName: r.dishName,
        dishCategory: r.dishCategory,
        customerName: r.customerName,
        rating: r.rating,
        comment: r.comment,
        createdAt: r.createdAt,
      }));
      res.json(safe);
    } catch (e) { serverError(res, e); }
  });

  app.get("/api/public/dish-reviews/summary", async (_req, res) => {
    try { res.json(await storage.getDishRatingSummary()); } catch (e) { serverError(res, e); }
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
        status: "pending",
      });
      res.status(201).json(review);
    } catch (e) { serverError(res, e); }
  });

  app.get("/api/public/me/dish-reviews", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      res.json(await storage.getDishReviewsByCustomerId(customer.id));
    } catch (e) { serverError(res, e); }
  });

  app.get("/api/public/me/notifications", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      res.json(await storage.getNotificationsByCustomerId(customer.id));
    } catch (e) { serverError(res, e); }
  });

  app.patch("/api/public/me/notifications/:id/read", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      const all = await storage.getNotificationsByCustomerId(customer.id);
      const existing = all.find(n => String(n.id) === req.params.id);
      if (!existing) return res.status(404).json({ error: "Notification not found" });
      res.json(await storage.updateNotification(existing.id, { isRead: true }));
    } catch (e) { serverError(res, e); }
  });

  app.get("/api/public/me/support-tickets", async (req, res) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) return res.status(401).json({ error: "Authentication required" });
      res.json(await storage.getSupportTicketsByCustomerId(customer.id));
    } catch (e) { serverError(res, e); }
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
        status: "open",
      }));
    } catch (e) { serverError(res, e); }
  });

  app.post("/api/public/customer-lookup", async (req: Request, res: Response) => {
    try {
      const customer = await getAuthedCustomer(req);
      if (!customer) {
        return res.status(401).json({ error: "Invalid or expired session" });
      }
      const customerOrders = await storage.getOrdersByCustomerId(customer.id);
      res.json({ customer: publicCustomer(customer), orders: customerOrders });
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

      // Customer must have an email on file so the confirmation can be sent.
      // A mobile-only account gets the address supplied at checkout.
      const providedEmail = normalizeEmail(req.body.customerEmail);
      const customerEmail = normalizeEmail(customer.email) || providedEmail;
      if (!customerEmail) {
        return res.status(400).json({
          error: "Please add an email address so we can send your booking confirmation.",
          code: "EMAIL_REQUIRED",
        });
      }

      // Never trust client-submitted prices. Rebuild the total from the package
      // and catalogue records, exactly like the public package page does.
      const pkg = packageId ? await storage.getPackage(packageId) : null;
      if (packageId && (!pkg || pkg.active === false)) {
        return res.status(404).json({ error: "Package not found" });
      }
      if (pkg) {
        if (guestCount < (pkg.minGuests || 10) || guestCount > (pkg.maxGuests || 500)) {
          return res.status(400).json({
            error: `Guest count must be between ${pkg.minGuests || 10} and ${pkg.maxGuests || 500}`,
          });
        }
      }

      const effectivePrice = pkg
        ? (pkg.priceSlab1 && pkg.priceSlab2
            ? (guestCount <= 25 ? pkg.priceSlab1 : pkg.priceSlab2)
            : pkg.pricePerPerson)
        : 0;

      const requestedAddOns = Array.isArray(req.body.selectedAddOns)
        ? req.body.selectedAddOns.map(String)
        : [];
      const packageAddOns = pkg && Array.isArray(pkg.addOns) ? pkg.addOns : [];
      const addOnTotal = packageAddOns
        .filter((a: any) => requestedAddOns.includes(String(a.name || a.id)))
        .reduce((sum: number, a: any) => sum + Number(a.price || a.pricePerPerson || 0) * guestCount, 0);

      const [extraItems, catalogueItems] = await Promise.all([
        storage.getActiveExtraMenuItems(),
        storage.getMenuItems(true),
      ]);
      const pricedCustomItems = requestedCustomItems.map((item: any) => {
        const rawId = String(item?.id ?? "");
        const extra = extraItems.find((e: any) => String(e.id) === rawId.replace(/^ex/, ""));
        const catalogue = catalogueItems.find((m: any) => String(m.id) === rawId.replace(/^ex/, ""));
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
          quantity,
        };
      });

      let totalAmount: number;
      if (pkg) {
        const customItemsTotal = pricedCustomItems.reduce(
          (sum: number, item: any) => sum + item.pricePerPerson * guestCount,
          0
        );
        const subtotal = effectivePrice * guestCount + addOnTotal + customItemsTotal;
        const gst = Math.ceil(subtotal * 0.05);
        totalAmount = subtotal + gst + Number(pkg.serviceFee || 0) + Number(pkg.deliveryFee || 0);
      } else {
        // Custom menu checkout: food + staff charge + GST, priced entirely here.
        const customPricing = calculateMenuPricing(
          pricedCustomItems.map((item: any) => ({
            id: item.id,
            name: item.name,
            price: item.pricePerPerson,
            pricingUnit: item.pricingUnit,
            quantity: item.quantity,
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
        trackingStatus: "confirmed",
      });

      // Keep the account in sync with the contact details supplied at checkout.
      const patch: any = {};
      if (!customer.phone && order.customerPhone) {
        const owner = await storage.getCustomerByPhone(order.customerPhone);
        if (!owner || owner.id === customer.id) patch.phone = order.customerPhone;
      }
      if (!customer.email && customerEmail) {
        const owner = await storage.getCustomerByEmail(customerEmail);
        if (!owner || owner.id === customer.id) patch.email = customerEmail;
      }
      if (Object.keys(patch).length > 0) {
        await storage.updateCustomer(customer.id, { ...patch, updatedAt: new Date() });
      }
      queueOrderConfirmation(order);
      res.status(201).json(order);
    } catch (e: any) {
      if (e?.message?.startsWith("Menu item")) {
        return res.status(400).json({ error: e.message });
      }
      serverError(res, e);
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

  // ── Kitchens (fulfilment centres) ────────────────────────────────────
  registerCrud(app, "/api/kitchens", {
    getAll: () => storage.getKitchens(),
    create: (data) => storage.createKitchen(data),
    update: (id, data) => storage.updateKitchen(id, data),
    remove: (id) => storage.deleteKitchen(id),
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

  // ── Menu catalogue admin ───────────────────────────────────────────────
  registerCrud(app, "/api/menu-categories", {
    getAll: () => storage.getMenuCategories(false),
    create: async (data) => {
      if (!data.name) throw new Error("Category name is required");
      return storage.createMenuCategory({
        ...data,
        slug: data.slug || String(data.name).toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        active: data.active ?? true,
      });
    },
    update: (id, data) => storage.updateMenuCategory(id, data),
    remove: (id) => storage.deleteMenuCategory(id),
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
        active: data.active ?? true,
      });
    },
    update: (id, data) => storage.updateMenuItem(id, data),
    remove: (id) => storage.deleteMenuItem(id),
  });

  // ── Tastings admin ────────────────────────────────────────────────────
  app.get("/api/tastings", isAdmin, async (_req, res) => {
    try { res.json(await storage.getTastings()); } catch (e) { serverError(res, e); }
  });
  app.patch("/api/tastings/:id", isAdmin, async (req, res) => {
    try {
      const tasting = await storage.getTasting(Number(req.params.id));
      if (!tasting) return res.status(404).json({ error: "Not found" });
      const updated = await storage.updateTasting(tasting.id, req.body);
      res.json(updated);
    } catch (e) { serverError(res, e); }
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
        status: "credited",
      });
      const credit = await storage.createTastingCredit({
        customerId: tasting.customerId,
        customerPhone: tasting.customerPhone,
        tastingId: tasting.id,
        amount: decision.amount,
        status: "available",
        expiresAt: decision.expiresAt,
        usedOrderId: null,
      });
      await storage.createNotification({
        audience: "customer", customerId: tasting.customerId, customerPhone: tasting.customerPhone,
        title: "Tasting credit approved",
        message: `₹${decision.amount} tasting credit is available until ${decision.expiresAt}.`,
        channel: "in-app", isRead: false,
      }).catch(() => {});
      res.json({ tasting: updated, credit, decision });
    } catch (e) { serverError(res, e); }
  });
  registerCrud(app, "/api/tasting-credits", {
    getAll: () => storage.getTastingCredits(),
    create: (data) => storage.createTastingCredit(data),
    update: (id, data) => storage.updateTastingCredit(id, data),
    remove: async () => { throw new Error("Tasting credits are retained for audit"); },
  });

  // ── Quotations admin ──────────────────────────────────────────────────
  app.get("/api/quotations", isAdmin, async (_req, res) => {
    try { res.json(await storage.getQuotations()); } catch (e) { serverError(res, e); }
  });
  app.post("/api/quotations", isAdmin, async (req, res) => {
    try {
      const q = await storage.createQuotation(req.body);
      res.status(201).json(q);
    } catch (e) { serverError(res, e); }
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
          discount: Number(req.body.discount ?? existing.discount ?? 0),
        });
        update = {
          ...update,
          items: pricing.lines,
          subtotal: pricing.subtotal,
          tax: pricing.tax,
          total: pricing.total,
          advanceAmount: pricing.advanceAmount,
          guestCount,
        };
      }
      const q = await storage.updateQuotation(existing.id, update);
      if (req.body.status && req.body.status !== existing.status) {
        await storage.createNotification({
          audience: "customer", customerId: existing.customerId, customerPhone: existing.customerPhone,
          title: `Quotation ${req.body.status}`,
          message: `Your quotation #${existing.id} is now ${req.body.status}.`,
          channel: "in-app", isRead: false,
        }).catch(() => {});
      }
      res.json(q);
    } catch (e) { serverError(res, e); }
  });
  app.delete("/api/quotations/:id", isAdmin, async (req, res) => {
    try { await storage.updateQuotation(Number(req.params.id), { status: "cancelled" }); res.status(204).end(); }
    catch (e) { serverError(res, e); }
  });

  // ── Refunds admin (verified provider reference required) ──────────────
  app.get("/api/refunds", isAdmin, async (_req, res) => {
    try { res.json(await storage.getRefunds()); } catch (e) { serverError(res, e); }
  });
  app.post("/api/refunds", isAdmin, async (req, res) => {
    try {
      const amount = Number(req.body.amount);
      if (!amount || amount <= 0) return res.status(400).json({ error: "Refund amount must be positive" });
      if ((req.body.status === "completed") && !req.body.providerRef) {
        return res.status(400).json({ error: "Provider reference is required before marking a refund completed" });
      }
      const refund = await storage.createRefund({
        ...req.body,
        amount,
        status: req.body.status || "requested",
        refundType: req.body.refundType || "cash",
      });
      res.status(201).json(refund);
    } catch (e) { serverError(res, e); }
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
    } catch (e) { serverError(res, e); }
  });
  app.delete("/api/refunds/:id", isAdmin, async (req, res) => {
    try { await storage.updateRefund(Number(req.params.id), { status: "cancelled" }); res.status(204).end(); }
    catch (e) { serverError(res, e); }
  });

  // ── Coupons / reviews / expenses / operations ─────────────────────────
  registerCrud(app, "/api/coupons", {
    getAll: () => storage.getCoupons(),
    create: (data) => storage.createCoupon(data),
    update: (id, data) => storage.updateCoupon(id, data),
    remove: (id) => storage.deleteCoupon(id),
  });
  registerCrud(app, "/api/reviews", {
    getAll: () => storage.getReviews(false),
    create: (data) => storage.createReview({ ...data, status: data.status || "pending" }),
    update: (id, data) => storage.updateReview(id, data),
    remove: (id) => storage.deleteReview(id),
  });
  registerCrud(app, "/api/dish-reviews", {
    getAll: () => storage.getDishReviews(false),
    create: (data) => storage.createDishReview({ ...data, status: data.status || "pending" }),
    update: (id, data) => storage.updateDishReview(id, data),
    remove: (id) => storage.deleteDishReview(id),
  });
  registerCrud(app, "/api/event-expenses", {
    getAll: () => storage.getEventExpenses(),
    create: (data) => storage.createEventExpense(data),
    update: (id, data) => storage.updateEventExpense(id, data),
    remove: (id) => storage.deleteEventExpense(id),
  });
  registerCrud(app, "/api/suppliers", {
    getAll: () => storage.getSuppliers(),
    create: (data) => storage.createSupplier(data),
    update: (id, data) => storage.updateSupplier(id, data),
    remove: (id) => storage.deleteSupplier(id),
  });
  registerCrud(app, "/api/ingredients", {
    getAll: () => storage.getIngredients(),
    create: (data) => storage.createIngredient(data),
    update: (id, data) => storage.updateIngredient(id, data),
    remove: (id) => storage.deleteIngredient(id),
  });
  registerCrud(app, "/api/purchase-orders", {
    getAll: () => storage.getPurchaseOrders(),
    create: (data) => storage.createPurchaseOrder({
      ...data,
      total: Number(data.total) || (Number(data.quantity) || 0) * (Number(data.unitCost) || 0),
    }),
    update: (id, data) => storage.updatePurchaseOrder(id, data),
    remove: (id) => storage.deletePurchaseOrder(id),
  });
  registerCrud(app, "/api/staff", {
    getAll: () => storage.getStaff(),
    create: (data) => storage.createStaff(data),
    update: (id, data) => storage.updateStaff(id, data),
    remove: (id) => storage.deleteStaff(id),
  });
  registerCrud(app, "/api/attendance", {
    getAll: () => storage.getAttendance(),
    create: (data) => storage.createAttendance(data),
    update: (id, data) => storage.updateAttendance(id, data),
    remove: (id) => storage.deleteAttendance(id),
  });
  registerCrud(app, "/api/deliveries", {
    getAll: () => storage.getDeliveries(),
    create: (data) => storage.createDelivery(data),
    update: (id, data) => storage.updateDelivery(id, data),
    remove: (id) => storage.deleteDelivery(id),
  });
  registerCrud(app, "/api/notifications", {
    getAll: () => storage.getNotifications(),
    create: (data) => storage.createNotification(data),
    update: (id, data) => storage.updateNotification(id, data),
    remove: (id) => storage.deleteNotification(id),
  });
  registerCrud(app, "/api/support-tickets", {
    getAll: () => storage.getSupportTickets(),
    create: (data) => storage.createSupportTicket(data),
    update: (id, data) => storage.updateSupportTicket(id, data),
    remove: (id) => storage.deleteSupportTicket(id),
  });
  app.get("/api/profitability", isAdmin, async (_req, res) => {
    try { res.json(await storage.getProfitability()); } catch (e) { serverError(res, e); }
  });
}
