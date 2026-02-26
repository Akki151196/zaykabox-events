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

  /*
   * ── Health check ──────────────────────────────────────────────────────────
   * Must be the VERY FIRST route registered — before Helmet, rate limiters,
   * auth middleware, or any async seeding — so the deployment health probe
   * always gets an instant 200 even while the server is still warming up.
   */
  app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
  });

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
    skip: (req) => req.path.startsWith("/api/public/cities") || req.path.startsWith("/api/public/packages"),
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

  await setupAuth(app);
  registerAuthRoutes(app);

  registerRoutes(app);
  registerUploadRoutes(app);
  registerObjectStorageRoutes(app);

  /*
   * Serve user-uploaded images from the persistent public/uploads directory.
   *
   * WHY this is here (and not inside uploadRoute.ts):
   *   In production the Vite build outputs to dist/ which is a snapshot of
   *   public/ taken at build time. Files uploaded at runtime (after the build)
   *   never appear in dist/, so the Express static(distPath) handler below can
   *   never serve them. By mounting this route BEFORE the dist handler we
   *   intercept every /uploads/* request and serve it from the live filesystem
   *   path, which persists for the lifetime of the running container.
   */
  const uploadsDir = path.resolve(process.cwd(), "public/uploads");
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  app.use(
    "/uploads",
    express.static(uploadsDir, { maxAge: "30d", immutable: true })
  );

  const isDev = process.env.NODE_ENV !== "production";

  if (isDev) {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: { server: undefined } },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), "dist");
    app.use(express.static(distPath, { maxAge: "1h" }));
    app.get("*", (_req, res) => {
      const indexPath = path.join(distPath, "index.html");
      if (fs.existsSync(indexPath)) {
        res.setHeader("Cache-Control", "no-cache");
        res.sendFile(indexPath);
      } else {
        res.status(200).json({ status: "ok", message: "Server is running" });
      }
    });
  }

  /*
   * ── Start listening BEFORE seeding ────────────────────────────────────────
   * The port must be open before seeding runs so that:
   *   1. The deployment health check never sees a "connection refused"
   *   2. The /health endpoint above can respond instantly
   * Seeding is safe to run after listen() because every seed function is
   * idempotent (it checks for existing data before inserting).
   */
  const port = 5000;
  await new Promise<void>((resolve) => {
    app.listen(port, "0.0.0.0", () => {
      console.log(`Server running on http://0.0.0.0:${port}`);
      resolve();
    });
  });

  await seed().catch(console.error);
  await seedAdminUser().catch(console.error);
  await seedKitchenInventory().catch(console.error);

  const { storage: storageModule } = await import("./storage");
  await storageModule.seedSiteSettings().catch(console.error);
}

start().catch(console.error);
