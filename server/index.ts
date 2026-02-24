import express from "express";
import { createServer as createViteServer } from "vite";
import { registerRoutes } from "./routes";
import { seed, seedAdminUser } from "./seed";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { registerObjectStorageRoutes } from "./replit_integrations/object_storage";
import path from "path";

async function start() {
  const app = express();
  app.use(express.json());

  await setupAuth(app);
  registerAuthRoutes(app);

  registerRoutes(app);
  registerObjectStorageRoutes(app);

  await seed().catch(console.error);
  await seedAdminUser().catch(console.error);
  
  const { storage: storageModule } = await import("./storage");
  await storageModule.seedSiteSettings().catch(console.error);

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
