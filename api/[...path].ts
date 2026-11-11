import type { IncomingMessage, ServerResponse } from "http";
// Pre-bundled by `npm run build:api`. Shipping a single plain-JS artifact keeps
// Vercel from having to trace/compile the whole server/ tree (dynamic imports
// there previously produced "Cannot find module '/var/task/server/app'").
import bundled from "../server/vercel-handler.cjs";

type Handler = (req: IncomingMessage, res: ServerResponse) => Promise<unknown>;

// CJS interop: Node's ESM loader hands back module.exports, TypeScript's helper
// hands back .default. Accept either so the bundle works under any loader.
const mod = bundled as unknown as Handler & { default?: Handler };

export default (typeof mod === "function" ? mod : mod.default) as Handler;
