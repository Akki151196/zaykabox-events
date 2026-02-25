/**
 * uploadRoute.ts
 *
 * Direct file-to-disk upload endpoint for admin image management.
 *
 * Why this approach:
 *  - Replaces the broken GCS presigned-URL flow that requires an unconfigured
 *    Object Storage bucket (`PRIVATE_OBJECT_DIR` env var not set).
 *  - Files land in public/uploads/ and are served as plain static assets — no
 *    external service, no env vars, no CORS complexity.
 *
 * Security decisions:
 *  - isAdmin middleware: only authenticated admins can upload.
 *  - MIME allowlist + extension allowlist: rejects non-image content types.
 *  - UUID filename: prevents path traversal and filename-based injection.
 *  - 2 MB hard size cap enforced by multer before the file hits disk.
 *  - Static serving uses immutable-friendly 30-day cache (filename changes on
 *    every upload so stale cache is never an issue).
 */

import express, { type Express, type Request, type Response } from "express";
import multer from "multer";
import path from "path";
import { randomUUID } from "crypto";
import fs from "fs";
import { isAdmin } from "./replit_integrations/auth";

const UPLOADS_DIR = path.resolve(process.cwd(), "public/uploads");

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const MAX_SIZE_BYTES = 2 * 1024 * 1024;

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const raw = path.extname(file.originalname).toLowerCase();
    const ext = ALLOWED_EXTENSIONS.has(raw) ? raw : ".jpg";
    cb(null, `${randomUUID()}${ext}`);
  },
});

const upload = multer({
  storage,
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
  /* Serve uploaded images from public/uploads/ in all environments.
   * In dev the Vite middleware already covers public/, so this is mainly
   * needed in production where Express is the only static file server. */
  app.use(
    "/uploads",
    express.static(UPLOADS_DIR, {
      maxAge: "30d",
      immutable: true,
    })
  );

  /**
   * POST /api/uploads/file
   *
   * Accepts: multipart/form-data with a single field named "file".
   * Returns: { url: "/uploads/<uuid>.<ext>" }
   *
   * The returned URL is a public relative path served by this same server,
   * safe to store in the database as an imageUrl value.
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
    (req: Request, res: Response) => {
      if (!req.file) {
        return res.status(400).json({ error: "No file provided" });
      }
      const url = `/uploads/${req.file.filename}`;
      console.log(`[upload] saved ${req.file.originalname} → ${url}`);
      res.status(201).json({ url });
    }
  );

  /**
   * Override the broken Object Storage presigned-URL endpoint with a clear
   * error message instead of an opaque 500, so the frontend knows to use
   * the new /api/uploads/file endpoint instead.
   */
  app.post("/api/uploads/request-url", (_req: Request, res: Response) => {
    res.status(503).json({
      error:
        "Object Storage is not configured. Use POST /api/uploads/file with multipart/form-data instead.",
    });
  });
}
