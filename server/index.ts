import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { createServer as createViteServer } from "vite";
import { registerRoutes } from "./routes";
import { registerUploadRoutes } from "./uploadRoute";
import { seed, seedAdminUser, seedKitchenInventory } from "./seed";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { registerObjectStorageRoutes } from "./replit_integrations/object_storage";
import path from "path";
import fs from "fs";

async function start() {
  const app = express();
  const port = 5000;

  /*
   * Detect production by whether the Vite build output exists, NOT by NODE_ENV.
   * The deployment run command (`node --import tsx server/index.ts`) does not
   * set NODE_ENV=production, so relying on it always results in isDev=true,
   * which starts a full Vite dev server and adds 4+ seconds to startup time.
   * Checking for dist/index.html is reliable: it exists after `npm run build`
   * (production) and is absent in a fresh dev checkout.
   */
  const distPath = path.resolve(process.cwd(), "dist");
  /*
   * Two-signal production detection:
   *  1. If NODE_ENV is explicitly "development", always use Vite (dev mode).
   *     The dev npm script sets this so HMR always works locally.
   *  2. Otherwise, check whether dist/index.html exists (built by npm run build).
   *     Deployment always runs `npm run build` first, so dist/ is present.
   *     A dev environment without a build has no dist/ and falls into Vite mode.
   */
  const isDev =
    process.env.NODE_ENV === "development" ||
    !fs.existsSync(path.join(distPath, "index.html"));

  /* ── Step 1: Health check ─────────────────────────────────────────────────
   * Registered FIRST so it matches before any other middleware or route.
   * The deployment health probe hits this and gets an instant 200.
   */
  app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
  });

  /* ── Step 2: Production SPA static handler ────────────────────────────────
   * Register static file serving BEFORE app.listen() so that the health
   * check at the root path (/) gets a real 200 from the built index.html
   * even during the async setup that follows.  Only runs in production;
   * in dev, Vite takes over further down.
   */
  if (!isDev) {
    const indexPath = path.join(distPath, "index.html");

    app.use(express.static(distPath, { maxAge: "1h" }));

    app.get("/{*splat}", (_req, res) => {
      res.setHeader("Cache-Control", "no-cache");
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        /* Fallback: index.html missing (e.g. build not yet complete) */
        res.status(200).json({ status: "ok", message: "Server starting up" });
      }
    });
  }

  /* ── Step 3: Listen immediately ───────────────────────────────────────────
   * The port opens here — in milliseconds, before any DB calls, session
   * setup, or seeding.  The health probe can now connect and receive 200
   * from /health or from the static index.html above.
   */
  await new Promise<void>((resolve) => {
    app.listen(port, "0.0.0.0", () => {
      console.log(`Server running on http://0.0.0.0:${port}`);
      resolve();
    });
  });

  /* ── Step 4: Security + body parsing ─────────────────────────────────────
   * Synchronous middleware registration (no await), so these are added to
   * the chain before the event loop can dispatch the first real request.
   */
  app.use(helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  }));

  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many requests, please try again later." },
    skip: (req) =>
      req.path.startsWith("/api/public/cities") ||
      req.path.startsWith("/api/public/packages"),
  });

  const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many login attempts, please try again in 15 minutes." },
  });

  app.use("/api/", apiLimiter);
  app.use("/api/login", loginLimiter);
  app.use(express.json({ limit: "2mb" }));

  /* ── Step 5: Auth + API routes ────────────────────────────────────────────
   * setupAuth creates the session table in the DB; this is the expensive
   * async step that previously blocked app.listen().  Now it runs while
   * the server is already serving health-check responses.
   */
  await setupAuth(app);
  registerAuthRoutes(app);
  registerRoutes(app);
  registerUploadRoutes(app);
  registerObjectStorageRoutes(app);

  /* ── Step 6: Uploads static serving ──────────────────────────────────────
   * Must be before the Vite / dist handler so runtime-uploaded files in
   * public/uploads/ are served from the live filesystem, not from the
   * build-time snapshot in dist/.
   */
  const uploadsDir = path.resolve(process.cwd(), "public/uploads");
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  app.use(
    "/uploads",
    express.static(uploadsDir, { maxAge: "30d", immutable: true })
  );

  /* ── Step 7: Dev mode — Vite middleware ───────────────────────────────────
   * Vite handles all non-API routes in development. In production the
   * static handler was already registered in Step 2.
   */
  if (isDev) {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: { server: undefined } },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  /* ── Step 8: Seeding ──────────────────────────────────────────────────────
   * Idempotent seeds — safe to run after the server is live.
   */
  await seed().catch(console.error);
  await seedAdminUser().catch(console.error);
  await seedKitchenInventory().catch(console.error);

  const { storage: storageModule } = await import("./storage");
  await storageModule.seedSiteSettings().catch(console.error);
}

start().catch(console.error);
