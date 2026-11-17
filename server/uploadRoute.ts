/**
 * uploadRoute.ts
 *
 * Admin image upload endpoint. Files are stored in Cloudflare R2 when the R2
 * environment variables are configured; otherwise they fall back to Postgres
 * (base64) so local development keeps working.
 *
 * URLs are stable: `/api/uploads/<id>` redirects to the public R2 object (or
 * streams from Postgres for legacy rows), so links saved before the R2
 * migration continue to work.
 *
 * Security:
 *  - isAdmin middleware: only authenticated admins can upload.
 *  - MIME allowlist + extension allowlist: rejects non-image content types.
 *  - 2 MB hard size cap enforced by multer before the file is persisted.
 */

import type { Express, Request, Response } from "express";
import { Readable } from "stream";
import multer from "multer";
import path from "path";
import { eq } from "drizzle-orm";
import { db } from "./db";
import { uploadedFiles } from "../shared/schema";
import { isAdmin } from "./replit_integrations/auth";
import {
  buildObjectKey,
  getObject,
  isR2Configured,
  presignUpload,
  publicUrlFor,
  putObject,
} from "./r2";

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

function normalizeFilename(originalName: string | undefined): string {
  const rawExt = path.extname(originalName || "").toLowerCase();
  const ext = ALLOWED_EXTENSIONS.has(rawExt) ? rawExt : ".jpg";
  const baseName =
    path
      .basename(originalName || "image", rawExt)
      .replace(/[^a-zA-Z0-9_-]+/g, "-")
      .slice(0, 80) || "image";
  return `${baseName}${ext}`;
}

export function registerUploadRoutes(app: Express): void {
  /**
   * POST /api/uploads/file
   *
   * Accepts: multipart/form-data with a single field named "file".
   * Returns: { url, id, storage }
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

        const filename = normalizeFilename(req.file.originalname);
        const mimeType = req.file.mimetype;

        if (isR2Configured()) {
          const key = buildObjectKey(filename);
          const { url } = await putObject(key, req.file.buffer, mimeType);
          const [row] = await db
            .insert(uploadedFiles)
            .values({
              filename,
              mimeType,
              size: req.file.size,
              data: "",
              r2Key: key,
              publicUrl: url,
            })
            .returning({ id: uploadedFiles.id });

          console.log(`[upload] stored ${filename} in R2 as file #${row.id}`);
          return res.status(201).json({
            url: url ?? `/api/uploads/${row.id}`,
            id: row.id,
            storage: "r2",
          });
        }

        const [row] = await db
          .insert(uploadedFiles)
          .values({
            filename,
            mimeType,
            size: req.file.size,
            data: req.file.buffer.toString("base64"),
          })
          .returning({ id: uploadedFiles.id });

        console.log(`[upload] stored ${filename} in Postgres as file #${row.id}`);
        res.status(201).json({ url: `/api/uploads/${row.id}`, id: row.id, storage: "database" });
      } catch (e: any) {
        console.error("Upload failed:", e);
        res.status(500).json({ error: "Upload failed. Please try again." });
      }
    }
  );

  /**
   * GET /api/uploads/:id
   *
   * Stable image URL. Redirects to R2 for migrated/new files, streams from R2
   * if no public URL is configured, and falls back to the legacy base64 column.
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

      const directUrl = row.publicUrl || (row.r2Key ? publicUrlFor(row.r2Key) : null);

      if (directUrl) {
        return res
          .status(302)
          .set("Cache-Control", "public, max-age=31536000, immutable")
          .redirect(directUrl);
      }

      if (row.r2Key) {
        const object = await getObject(row.r2Key);
        res.set("Cache-Control", "public, max-age=31536000, immutable");
        if (object.ContentType) res.set("Content-Type", object.ContentType);
        if (object.ContentLength) res.set("Content-Length", String(object.ContentLength));
        return (object.Body as Readable).pipe(res);
      }

      if (!row.data) return res.status(404).json({ error: "Not found" });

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
   * POST /api/uploads/request-url
   *
   * Returns a short-lived presigned PUT URL so an admin browser can upload
   * directly to R2 without routing the body through the serverless function.
   */
  app.post("/api/uploads/request-url", isAdmin, async (req: Request, res: Response) => {
    if (!isR2Configured()) {
      return res.status(503).json({
        error:
          "Object storage is not configured. Use POST /api/uploads/file with multipart/form-data instead.",
      });
    }

    try {
      const { name, size, contentType } = req.body || {};
      if (!name || typeof name !== "string") {
        return res.status(400).json({ error: "Missing required field: name" });
      }
      if (!ALLOWED_MIME_TYPES.has(String(contentType))) {
        return res.status(400).json({ error: "Only JPG, PNG, and WebP images are allowed" });
      }
      if (size !== undefined && (Number(size) <= 0 || Number(size) > MAX_SIZE_BYTES)) {
        return res.status(400).json({ error: "File size must be under 2MB" });
      }

      const filename = normalizeFilename(name);
      const key = buildObjectKey(filename);
      const uploadURL = await presignUpload(key, String(contentType));
      const publicUrl = publicUrlFor(key);

      res.json({
        uploadURL,
        key,
        objectPath: publicUrl,
        publicUrl,
        metadata: { name: filename, size, contentType },
      });
    } catch (error) {
      console.error("Error generating upload URL:", error);
      res.status(500).json({ error: "Failed to generate upload URL" });
    }
  });
}
