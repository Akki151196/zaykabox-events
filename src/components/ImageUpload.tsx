/**
 * ImageUpload.tsx
 *
 * Admin image upload component.
 *
 * Upload flow (single step, no presigned URL):
 *  1. User selects a file via the hidden <input type="file">.
 *  2. Client validates MIME type and size before even hitting the network.
 *  3. File is POSTed directly to POST /api/uploads/file as multipart/form-data.
 *  4. Server saves the file, returns { url: "/uploads/<uuid>.<ext>" }.
 *  5. The parent form receives the URL via onChange() and stores it.
 *
 * Security:
 *  - Client-side MIME + size guard (UX fast-fail).
 *  - Server enforces the same rules independently (real security gate).
 *  - Bearer token from sessionStorage sent on every upload request.
 *  - credentials: "include" also sends the session cookie as a fallback.
 */

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Upload, X, Loader2 } from "lucide-react";
import { SafeImage } from "@/components/SafeImage";
import { getAuthToken } from "@/hooks/use-auth";

interface ImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  accept?: string;
  maxSizeMB?: number;
}

export function ImageUpload({
  value,
  onChange,
  accept = "image/jpeg,image/png,image/webp",
  maxSizeMB = 2,
}: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    /* ── Client-side validation ── */
    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`File size must be under ${maxSizeMB}MB`);
      return;
    }

    const allowedTypes = accept.split(",").map((t) => t.trim());
    if (!allowedTypes.includes(file.type)) {
      setError("Only JPG, PNG, and WebP images are allowed");
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      /* Build multipart payload */
      const formData = new FormData();
      formData.append("file", file);

      /* Include admin auth token so the upload route can verify identity */
      const headers: Record<string, string> = {};
      const token = getAuthToken();
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const res = await fetch("/api/uploads/file", {
        method: "POST",
        headers,
        body: formData,
        credentials: "include",
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({ error: "Upload failed" }));
        throw new Error(body.error || "Upload failed");
      }

      const { url } = await res.json();
      onChange(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setIsUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleFileChange}
        className="hidden"
        data-testid="input-image-file"
      />

      {value ? (
        <div className="relative w-full h-32 rounded-lg overflow-hidden border border-border bg-muted">
          <SafeImage
            src={value}
            alt="Preview"
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 hover:bg-black/80"
            data-testid="button-remove-image"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      ) : null}

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => inputRef.current?.click()}
        disabled={isUploading}
        data-testid="button-upload-image"
      >
        {isUploading ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Uploading...
          </>
        ) : (
          <>
            <Upload className="h-4 w-4 mr-2" />{" "}
            {value ? "Change Image" : "Upload Image"}
          </>
        )}
      </Button>

      {error && <p className="text-destructive text-xs">{error}</p>}
    </div>
  );
}
