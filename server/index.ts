import { createServer as createViteServer } from "vite";
import { createApp, ensureDatabaseReady } from "./app";
import path from "path";
import fs from "fs";

async function start() {
  const port = Number(process.env.PORT) || 5000;
  const distPath = path.resolve(process.cwd(), "dist");
  const isDev =
    process.env.NODE_ENV === "development" ||
    !fs.existsSync(path.join(distPath, "index.html"));

  const app = await createApp({ serveStatic: !isDev });

  if (isDev) {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: { server: undefined } },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  await new Promise<void>((resolve) => {
    app.listen(port, "0.0.0.0", () => {
      console.log(`Server running on http://0.0.0.0:${port}`);
      resolve();
    });
  });

  await ensureDatabaseReady();
}

start().catch(console.error);
