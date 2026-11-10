import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { createServer as createViteServer } from "vite";
import { registerRoutes } from "./routes";
import { registerUploadRoutes } from "./uploadRoute";
import { seed, seedAdminUser, seedKitchenInventory, seedMenuCatalogue, seedGrowthData } from "./seed";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { registerObjectStorageRoutes } from "./replit_integrations/object_storage";
import { sheetsClient } from "./sheetsClient";
import path from "path";
import fs from "fs";

async function start() {
  const app = express();
  const port = Number(process.env.PORT) || 5000;

  const distPath = path.resolve(process.cwd(), "dist");
  const isDev =
    process.env.NODE_ENV === "development" ||
    !fs.existsSync(path.join(distPath, "index.html"));

  app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
  });

  if (!isDev) {
    const indexPath = path.join(distPath, "index.html");
    const indexHtml = fs.existsSync(indexPath)
      ? fs.readFileSync(indexPath, "utf-8")
      : "<!doctype html><html><body>Starting…</body></html>";

    app.get("/", (_req, res) => {
      res.status(200).type("html").send(indexHtml);
    });

    app.use(express.static(distPath, { maxAge: "1h" }));

    app.get("/{*splat}", (_req, res) => {
      res.status(200).type("html").set("Cache-Control", "no-cache").send(indexHtml);
    });
  }

  await new Promise<void>((resolve) => {
    app.listen(port, "0.0.0.0", () => {
      console.log(`Server running on http://0.0.0.0:${port}`);
      resolve();
    });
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
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  app.use(
    "/uploads",
    express.static(uploadsDir, { maxAge: "30d", immutable: true })
  );

  if (isDev) {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: { server: undefined } },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  console.log("Initializing Google Sheets...");
  await sheetsClient.init();
  console.log("Google Sheets initialized");

  await seed().catch(console.error);
  await seedAdminUser().catch(console.error);
  await seedKitchenInventory().catch(console.error);
  await seedMenuCatalogue().catch(console.error);
  await seedGrowthData().catch(console.error);

  const { storage: storageModule } = await import("./storage");
  await storageModule.seedSiteSettings().catch(console.error);
}

start().catch(console.error);
