/**
 * imageValidation.ts  — server-side image URL validation.
 *
 * Security goals:
 *  - HTTPS-only external URLs (prevents mixed-content and leak of internal traffic)
 *  - Block private/loopback network ranges (SSRF prevention)
 *  - Block javascript:, data:, blob: and vbscript: URI schemes (XSS prevention)
 *  - Allow Replit Object Storage relative paths that start with "/" — these are
 *    served through the app's own authenticated endpoint, not fetched by the server.
 *  - Cap URL length to prevent DoS via huge strings in DB columns.
 */

const MAX_URL_LENGTH = 2048;

const BLOCKED_SCHEMES = ["javascript:", "data:", "vbscript:", "blob:", "file:"];

/** IPv4 private / loopback ranges (SSRF prevention). */
const PRIVATE_HOST_PATTERNS = [
  /^localhost$/i,
  /^127\.\d+\.\d+\.\d+$/,
  /^0\.0\.0\.0$/,
  /^10\.\d+\.\d+\.\d+$/,
  /^172\.(1[6-9]|2\d|3[01])\.\d+\.\d+$/,
  /^192\.168\.\d+\.\d+$/,
  /^\[?::1\]?$/,
  /^metadata\.google\.internal$/i,
];

function isPrivateHost(hostname: string): boolean {
  return PRIVATE_HOST_PATTERNS.some((re) => re.test(hostname));
}

export interface ImageUrlValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validates an image URL string before it is persisted to the database.
 * Call this in any route handler that accepts imageUrl / image fields.
 */
export function validateImageUrl(url: unknown): ImageUrlValidationResult {
  if (url === null || url === undefined || url === "") {
    return { valid: true };
  }

  if (typeof url !== "string") {
    return { valid: false, error: "Image URL must be a string" };
  }

  const trimmed = url.trim();

  if (trimmed.length > MAX_URL_LENGTH) {
    return { valid: false, error: `Image URL exceeds maximum length of ${MAX_URL_LENGTH} characters` };
  }

  const lower = trimmed.toLowerCase();

  for (const scheme of BLOCKED_SCHEMES) {
    if (lower.startsWith(scheme)) {
      return { valid: false, error: `Image URL scheme "${scheme}" is not permitted` };
    }
  }

  if (trimmed.startsWith("/")) {
    return { valid: true };
  }

  try {
    const parsed = new URL(trimmed);

    if (parsed.protocol !== "https:") {
      return { valid: false, error: "Image URL must use HTTPS" };
    }

    if (isPrivateHost(parsed.hostname)) {
      return { valid: false, error: "Image URL hostname is not permitted" };
    }

    return { valid: true };
  } catch {
    return { valid: false, error: "Image URL is not a valid URL" };
  }
}

/**
 * Validates multiple image URL fields at once.
 * Returns a combined error string, or null if all fields are valid.
 */
export function validateImageUrls(fields: Record<string, unknown>): string | null {
  for (const [field, value] of Object.entries(fields)) {
    const result = validateImageUrl(value);
    if (!result.valid) {
      return `Field "${field}": ${result.error}`;
    }
  }
  return null;
}
