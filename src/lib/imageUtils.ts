/**
 * imageUtils.ts
 * Client-side image URL validation and sanitisation.
 *
 * Security decisions:
 *  - Only HTTPS (and relative /path) URLs are allowed; http://, data:, javascript:
 *    and blob: schemes are blocked to prevent XSS and mixed-content warnings.
 *  - Replit Object Storage paths (starting with "/") are allowed as-is because
 *    the server proxies them through authenticated endpoints.
 *  - URL length is capped to prevent denial-of-service via huge attribute values.
 */

const MAX_URL_LENGTH = 2048;

const BLOCKED_SCHEMES = ["javascript:", "data:", "vbscript:", "blob:"];

/**
 * Returns true when the string is a safe image URL that can be rendered in an
 * <img> src attribute without risk of XSS or mixed-content.
 */
export function isValidImageUrl(url: string | null | undefined): boolean {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_URL_LENGTH) return false;

  const lower = trimmed.toLowerCase();

  for (const scheme of BLOCKED_SCHEMES) {
    if (lower.startsWith(scheme)) return false;
  }

  if (trimmed.startsWith("/")) return true;

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Returns the URL if it is safe, or null if it fails validation.
 * Use this before placing any dynamic URL into an <img src>.
 */
export function sanitizeImageUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  return isValidImageUrl(url) ? url.trim() : null;
}

/**
 * Returns a safe link href for banner/promo link URLs.
 * External links must use https. Internal links must start with "/".
 * Returns null for anything else (no open-redirect via javascript:, etc.).
 */
export function sanitizeLinkUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (trimmed.startsWith("/")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:") return trimmed;
  } catch {
    // fall through
  }
  return null;
}
