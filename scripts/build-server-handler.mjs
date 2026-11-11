import { build } from "esbuild";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

await build({
  entryPoints: [path.join(root, "server/handler.ts")],
  outfile: path.join(root, "server/vercel-handler.cjs"),
  bundle: true,
  platform: "node",
  format: "cjs",
  target: "node20",
  packages: "external",
  sourcemap: false,
  logLevel: "info",
});

console.log("Bundled server/vercel-handler.cjs");
