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

  await seed().catch(console.error);
  await seedAdminUser().catch(console.error);
  await seedKitchenInventory().catch(console.error);
  
  const { storage: storageModule } = await import("./storage");
  await storageModule.seedSiteSettings().catch(console.error);

  const isDev = process.env.NODE_ENV !== "production";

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
   *
   * WHY this works in production:
   *   Replit deployments keep the workspace filesystem alive between requests
   *   (it is not a read-only container). Files written to public/uploads/ by
   *   the upload endpoint survive as long as the deployment is running. If the
   *   deployment is restarted or redeployed the files are lost — for permanent
   *   persistence, migrate to Replit Object Storage (PRIVATE_OBJECT_DIR).
   */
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
  } else {
    const distPath = path.resolve(process.cwd(), "dist");
    app.use(express.static(distPath, { maxAge: "1h" }));
    app.get("*", (_req, res) => {
      res.setHeader("Cache-Control", "no-cache");
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  const port = 5000;
  app.listen(port, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${port}`);
  });
}

start().catch(console.error);
