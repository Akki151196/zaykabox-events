import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { registerRoutes } from "./routes";
import { registerUploadRoutes } from "./uploadRoute";
import { seed, seedAdminUser, seedKitchenInventory, seedMenuCatalogue, seedGrowthData } from "./seed";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { registerObjectStorageRoutes } from "./replit_integrations/object_storage";
import { pgClient } from "./pgClient";
import path from "path";
import fs from "fs";

export async function createApp(options: { serveStatic?: boolean } = {}) {
  const { serveStatic = false } = options;
  const app = express();
  const distPath = path.resolve(process.cwd(), "dist");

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

  await setupAuth(app);
  registerAuthRoutes(app);
  registerRoutes(app);
  registerUploadRoutes(app);
  registerObjectStorageRoutes(app);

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
      await pgClient.init();
      console.log("Database initialized");

      await seed().catch(console.error);
      await seedAdminUser().catch(console.error);
      await seedKitchenInventory().catch(console.error);
      await seedMenuCatalogue().catch(console.error);
      await seedGrowthData().catch(console.error);

      const { storage: storageModule } = await import("./storage");
      await storageModule.seedSiteSettings().catch(console.error);
    })();
  }
  return readyPromise;
}
