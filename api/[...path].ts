import type { IncomingMessage, ServerResponse } from "http";

let appPromise: Promise<any> | null = null;

function configSnapshot() {
  return {
    databaseUrlPresent: !!process.env.DATABASE_URL,
    sessionSecretPresent: !!process.env.SESSION_SECRET,
    nodeEnv: process.env.NODE_ENV || "development",
  };
}

async function getApp() {
  if (!appPromise) {
    appPromise = (async () => {
      const { createApp, ensureDatabaseReady } = await import("../server/app");
      const app = await createApp({ serveStatic: false });
      try {
        await ensureDatabaseReady();
      } catch (e: any) {
        // A database hiccup must not crash the entire function. The /api/health
        // route and JSON error responses are far more useful than an HTML 500.
        console.error("ensureDatabaseReady failed:", e?.message || e);
      }
      return app;
    })();
  }
  return appPromise;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    const app = await getApp();
    return app(req as any, res as any);
  } catch (e: any) {
    console.error("Serverless handler failed to start:", e?.stack || e);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader("Content-Type", "application/json");
      res.end(
        JSON.stringify({
          error: "Backend failed to start",
          message: e?.message || String(e),
          config: configSnapshot(),
        })
      );
      return;
    }
    res.end();
  }
}
