import type { IncomingMessage, ServerResponse } from "http";
import { createApp, ensureDatabaseReady } from "../server/app";

let appPromise: ReturnType<typeof createApp> | null = null;

async function getApp() {
  if (!appPromise) {
    appPromise = (async () => {
      const app = await createApp({ serveStatic: false });
      await ensureDatabaseReady();
      return app;
    })();
  }
  return appPromise;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const app = await getApp();
  return app(req as any, res as any);
}
