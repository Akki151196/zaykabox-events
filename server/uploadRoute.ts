/**
 * uploadRoute.ts
 *
 * Admin image upload endpoint backed by PostgreSQL.
 *
 * Why the database instead of the local filesystem:
 *  - Serverless platforms (Vercel) have a read-only, ephemeral filesystem, so
 *    files written to public/uploads disappear and can crash the function.
 *  - Uploaded images are small (2 MB cap) and few, so storing them in Postgres
 *    keeps admin image management working on every host with no extra service.
 *
 * Security:
 *  - isAdmin middleware: only authenticated admins can upload.
 *  - MIME allowlist + extension allowlist: rejects non-image content types.
 *  - 2 MB hard size cap enforced by multer before the file is persisted.
 *  - Files are served with an immutable cache header and their stored MIME type.
 */

import type { Express, Request, Response } from "express";
import multer from "multer";
import path from "path";
import { eq } from "drizzle-orm";
import { db } from "./db";
import { uploadedFiles } from "../shared/schema";
import { isAdmin } from "./replit_integrations/auth";

const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const MAX_SIZE_BYTES = 2 * 1024 * 1024;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_SIZE_BYTES, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, PNG, and WebP images are allowed"));
    }
  },
});

export function registerUploadRoutes(app: Express): void {
  /**
   * POST /api/uploads/file
   *
   * Accepts: multipart/form-data with a single field named "file".
   * Returns: { url: "/api/uploads/<id>", id }
   */
  app.post(
    "/api/uploads/file",
    isAdmin,
    (req: Request, res: Response, next: any) => {
      upload.single("file")(req, res, (err) => {
        if (err instanceof multer.MulterError) {
          if (err.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({ error: "File size must be under 2MB" });
          }
          return res.status(400).json({ error: err.message });
        }
        if (err) {
          return res.status(400).json({ error: err.message });
        }
        next();
      });
    },
    async (req: Request, res: Response) => {
      try {
        if (!req.file) {
          return res.status(400).json({ error: "No file provided" });
        }

        const rawExt = path.extname(req.file.originalname || "").toLowerCase();
        const ext = ALLOWED_EXTENSIONS.has(rawExt) ? rawExt : ".jpg";
        const baseName = path
          .basename(req.file.originalname || "image", rawExt)
          .replace(/[^a-zA-Z0-9_-]+/g, "-")
          .slice(0, 80) || "image";

        const [row] = await db
          .insert(uploadedFiles)
          .values({
            filename: `${baseName}${ext}`,
            mimeType: req.file.mimetype,
            size: req.file.size,
            data: req.file.buffer.toString("base64"),
          })
          .returning({ id: uploadedFiles.id });

        console.log(`[upload] stored ${req.file.originalname} as file #${row.id}`);
        res.status(201).json({ url: `/api/uploads/${row.id}`, id: row.id });
      } catch (e: any) {
        console.error("Upload failed:", e);
        res.status(500).json({ error: "Upload failed. Please try again." });
      }
    }
  );

  /**
   * GET /api/uploads/:id
   *
   * Serves an uploaded image. The URL is stable and cacheable, so admin-managed
   * content keeps working across deploys and cold starts.
   */
  app.get("/api/uploads/:id", async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(404).json({ error: "Not found" });
      }

      const [row] = await db
        .select()
        .from(uploadedFiles)
        .where(eq(uploadedFiles.id, id))
        .limit(1);

      if (!row) return res.status(404).json({ error: "Not found" });

      res
        .status(200)
        .set("Content-Type", row.mimeType)
        .set("Cache-Control", "public, max-age=31536000, immutable")
        .send(Buffer.from(row.data, "base64"));
    } catch (e: any) {
      console.error("Upload fetch failed:", e);
      res.status(500).json({ error: "Could not load image" });
    }
  });

  /**
   * Legacy endpoint: object storage is not configured. Point clients at the
   * database-backed upload route instead of returning an opaque 500.
   */
  app.post("/api/uploads/request-url", (_req: Request, res: Response) => {
    res.status(503).json({
      error:
        "Object Storage is not configured. Use POST /api/uploads/file with multipart/form-data instead.",
    });
  });
}
