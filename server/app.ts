import express from "express";
import helmet from "helmet";
import rateLimit, { ipKeyGenerator } from "express-rate-limit";
import { sql } from "drizzle-orm";
import { registerRoutes } from "./routes";
import { auditAdminMutations } from "./admin-audit";
import { db } from "./db";
import { registerUploadRoutes } from "./uploadRoute";
import { seed, seedAdminUser, seedKitchenInventory, seedMenuCatalogue, seedGrowthData } from "./seed";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { pgClient } from "./pgClient";
import { envSnapshot, logRuntimeConfig, runtimeConfigReport } from "./env";
import { requestContext } from "./observability";
import path from "path";
import fs from "fs";
import crypto from "crypto";

export async function createApp(options: { serveStatic?: boolean } = {}) {
  const { serveStatic = false } = options;
  const app = express();
  // Vercel/Replit sit behind a proxy. Without this every visitor shares ONE rate-limit bucket
  // (the proxy's IP), so after 10 login hits in 15 min nobody can log in.
  app.set("trust proxy", 1);
  const distPath = path.resolve(process.cwd(), "dist");
  const configReport = logRuntimeConfig();

  app.use(requestContext);

  app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
  });

  app.use(helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    // Firebase Google sign-in opens a popup that must keep its opener link.
    // The helmet default ("same-origin") makes the popup close immediately.
    crossOriginOpenerPolicy: { policy: "same-origin-allow-popups" },
  }));

  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many requests, please try again later.", error: "Too many requests, please try again later." },
    skip: (req) =>
      req.path.startsWith("/api/public/cities") ||
      req.path.startsWith("/api/public/packages"),
  });

  const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many login attempts, please try again in 15 minutes.", error: "Too many login attempts, please try again in 15 minutes." },
  });

  // Customers authenticate with a Firebase ID token in the Authorization header
  // (Google or email/password). Firebase itself is rate limited by Google, but
  // our API still needs its own protection: limit authenticated traffic per
  // account token, and fall back to IP for anonymous callers.
  const customerKey = (req: any) => {
    const auth = String(req.headers?.authorization || "");
    const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
    if (token) {
      return "token:" + crypto.createHash("sha256").update(token).digest("hex").slice(0, 32);
    }
    return "ip:" + ipKeyGenerator(req.ip, 56);
  };

  const customerReadLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: customerKey,
    message: { message: "Too many requests, please try again later.", error: "Too many requests, please try again later." },
  });

  const customerWriteLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: customerKey,
    message: { message: "Too many changes in a short time. Please wait a few minutes and try again.", error: "Too many changes in a short time. Please wait a few minutes and try again." },
  });

  const orderLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 15,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: customerKey,
    message: { message: "You have submitted too many orders. Please contact us on WhatsApp for help.", error: "Too many order attempts. Please try again later." },
  });

  const signupProbeLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many requests, please try again later.", error: "Too many requests, please try again later." },
  });

  // SMS costs money per message, so sending is tightened beyond the global API
  // cap. Per-number cooldowns and a 5-per-hour cap also live in customerOtp.
  const otpSendLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 8,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => "otp-send:" + ipKeyGenerator(req.ip, 56),
    message: { message: "Too many code requests. Please wait and try again.", error: "Too many code requests. Please wait and try again." },
  });

  const otpVerifyLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 25,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => "otp-verify:" + ipKeyGenerator(req.ip, 56),
    message: { message: "Too many verification attempts. Please wait and try again.", error: "Too many verification attempts. Please wait and try again." },
  });

  // The planner is cheap today (local rules engine), but it is the one endpoint
  // most likely to gain an external model. Limit it separately so adding a
  // provider later cannot silently become an unbounded bill.
  const assistantLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => "assistant:" + ipKeyGenerator(req.ip, 56),
    message: {
      message: "You have used the menu assistant a lot. Please try again later.",
      error: "Too many assistant requests. Please wait a few minutes.",
      code: "ASSISTANT_RATE_LIMITED",
      retryable: true,
    },
  });

  const assistantDaily = new Map<string, { day: string; count: number }>();
  const ASSISTANT_DAILY_LIMIT = Math.max(10, Number(process.env.ASSISTANT_DAILY_LIMIT || 100) || 100);

  const assistantDailyLimiter = (req: any, res: any, next: any) => {
    const key = ipKeyGenerator(req.ip, 56);
    const day = new Date().toISOString().slice(0, 10);
    if (assistantDaily.size > 5000) assistantDaily.clear();
    const entry = assistantDaily.get(key);
    if (!entry || entry.day !== day) {
      assistantDaily.set(key, { day, count: 1 });
      return next();
    }
    if (entry.count >= ASSISTANT_DAILY_LIMIT) {
      return res.status(429).json({
        error: "Daily limit reached for the menu assistant. Please try again tomorrow.",
        code: "ASSISTANT_DAILY_LIMIT",
        retryable: false,
      });
    }
    entry.count += 1;
    return next();
  };

  app.use("/api/", apiLimiter);
  app.use("/api/login", loginLimiter);
  app.use("/api/public/ai/menu-assistant", assistantLimiter);
  app.use("/api/public/ai/menu-assistant", assistantDailyLimiter);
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
  app.use(express.json({ limit: "2mb" }));
  app.use("/api", auditAdminMutations);

  // Public content is admin-editable (stats, banners, packages, gallery...).
  // Never let a browser or CDN serve a stale copy after an admin update.
  app.use("/api/public", (_req, res, next) => {
    res.set("Cache-Control", "no-store, max-age=0");
    next();
  });

  app.get("/api/health", async (req, res) => {
    const config = envSnapshot();
    try {
      await db.execute(sql`SELECT 1`);
      res.json({
        status: "ok",
        db: "connected",
        config,
        configIssues: { blocking: configReport.blocking, optional: configReport.optional },
      });
    } catch (e: any) {
      // Details stay in the server log. The browser gets a reference only.
      console.error("Health check DB error:", e?.code || e?.name || "unknown");
      res.status(500).json({
        status: "error",
        db: "disconnected",
        config,
        configIssues: { blocking: configReport.blocking, optional: configReport.optional },
        error: "Database health check failed.",
        code: e?.code || e?.cause?.code || null,
        reference: `ZK-${String((req as any).requestId || "").replace(/[^a-z0-9]/gi, "").slice(0, 8).toUpperCase()}`,
      });
    }
  });

  await setupAuth(app);
  registerAuthRoutes(app);
  registerRoutes(app);
  registerUploadRoutes(app);

  const uploadsDir = path.resolve(process.cwd(), "public/uploads");
  try {
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    app.use("/uploads", express.static(uploadsDir, { maxAge: "30d", immutable: true }));
  } catch (e) {
    console.warn("Uploads directory unavailable:", (e as Error).message);
  }

  if (serveStatic) {
    const indexPath = path.join(distPath, "index.html");
    const indexHtml = fs.existsSync(indexPath)
      ? fs.readFileSync(indexPath, "utf-8")
      : "<!doctype html><html><body>Starting…</body></html>";

    // BIMI logo lives at the build root. Serve it from disk with the correct
    // type so it can never fall through to the SPA shell or a 404 page.
    const bimiLogoPath = path.join(distPath, "bimi-logo.svg");
    app.get("/bimi-logo.svg", (_req, res) => {
      if (!fs.existsSync(bimiLogoPath)) return res.status(404).type("text/plain").send("Not found");
      res.set("Content-Type", "image/svg+xml");
      res.set("Cache-Control", "public, max-age=86400");
      return res.sendFile(bimiLogoPath);
    });

    app.use(express.static(distPath, { maxAge: "1h" }));

    app.get("/{*splat}", (_req, res) => {
      res.status(200).type("html").set("Cache-Control", "no-cache").send(indexHtml);
    });
  }

  return app;
}

let readyPromise: Promise<void> | null = null;

export function ensureDatabaseReady(): Promise<void> {
  if (!readyPromise) {
    readyPromise = (async () => {
      console.log("Initializing database...");
      try {
        await pgClient.init();
      } catch (e) {
        console.error("Database init failed:", (e as Error).message);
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
        const { storage: storageModule } = await import("./storage");
        await storageModule.seedSiteSettings();
      } catch (e) {
        console.error("Seeding failed:", (e as Error).message, e);
        readyPromise = null; // allow a retry on the next cold start instead of caching the failure
        throw e;
      }
    })();
  }
  return readyPromise;
}