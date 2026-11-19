/**
 * Resolve the Postgres connection string from whichever name the host injected.
 * Vercel's Neon integration and older projects don't always use DATABASE_URL,
 * and hand-pasted values often arrive as `DATABASE_URL=postgres://...` or wrapped
 * in quotes. Never log the value — only the presence of each variable.
 */
export const DATABASE_URL_VARS = [
  "DATABASE_URL",
  "POSTGRES_URL",
  "POSTGRES_PRISMA_URL",
  "NEON_DATABASE_URL",
  "PG_CONNECTION_STRING",
  "DATABASE_URI",
  "POSTGRES_DATABASE_URL",
  "NEON_URL",
  "DB_URL",
] as const;

function looksLikePostgres(value: string): boolean {
  return /^postgres(ql)?:\/\//i.test(value);
}

/** Strip common copy/paste artefacts so a slightly dirty value still works. */
export function normalizeConnectionString(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  let value = raw.trim();
  if (!value) return undefined;

  // Pasting a whole dotenv line into the value field: DATABASE_URL=postgres://...
  value = value.replace(/^export\s+/i, "");
  const assignment = value.match(/^[A-Za-z_][A-Za-z0-9_]*\s*=\s*(.+)$/s);
  if (assignment) value = assignment[1].trim();

  // Drop leading junk before the scheme (e.g. a stray `require` or `psql '`).
  const scheme = value.search(/postgres(ql)?:\/\//i);
  if (scheme > 0) value = value.slice(scheme);

  // Surrounding quotes from a shell export or JSON value.
  if (/^(['"]).*\1$/s.test(value)) value = value.slice(1, -1).trim();

  return value || undefined;
}

/** Any env var whose value is a Postgres URL, regardless of the name used. */
function findPostgresEnvValue(): string | undefined {
  for (const [name, value] of Object.entries(process.env)) {
    if (!value) continue;
    const normalized = normalizeConnectionString(value);
    if (!normalized || !looksLikePostgres(normalized)) continue;
    if (/DATABASE|POSTGRES|NEON|PG|DB/i.test(name)) return normalized;
  }
  return undefined;
}

export function getDatabaseUrl(): string | undefined {
  for (const name of DATABASE_URL_VARS) {
    const value = normalizeConnectionString(process.env[name]);
    if (value && looksLikePostgres(value)) return value;
  }
  return findPostgresEnvValue();
}

/** Names only (never values) of env vars that look database-related. */
export function databaseEnvNames(): string[] {
  return Object.entries(process.env)
    .filter(([name, value]) => {
      if (!value) return false;
      if (/DATABASE|POSTGRES|NEON/i.test(name)) return true;
      return /DATABASE|POSTGRES|NEON|PG|DB/i.test(name) && looksLikePostgres(normalizeConnectionString(value) || "");
    })
    .map(([name]) => name)
    .sort();
}

export function databaseUrlVarsPresent(): Record<string, boolean> {
  const result: Record<string, boolean> = {};
  for (const name of DATABASE_URL_VARS) result[name] = !!process.env[name];
  return result;
}

export interface RuntimeConfigReport {
  blocking: string[];
  optional: string[];
  production: boolean;
}

/**
 * Names only. A blocking issue means a core flow cannot work at all; optional
 * issues disable a feature (email, OTP) but must not take the site down.
 */
export function runtimeConfigReport(): RuntimeConfigReport {
  const production = process.env.NODE_ENV === "production";
  const blocking: string[] = [];
  const optional: string[] = [];

  if (!getDatabaseUrl()) blocking.push("DATABASE_URL");
  if (!(process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID)) {
    blocking.push("FIREBASE_PROJECT_ID");
  }
  if (production && !process.env.SESSION_SECRET) blocking.push("SESSION_SECRET");

  if (!(process.env.APITXT_AUTH_KEY || "").trim()) optional.push("APITXT_AUTH_KEY (mobile OTP disabled)");
  if (!(process.env.SMTP_HOST || "").trim() || !(process.env.SMTP_PASS || "").trim()) {
    optional.push("SMTP_HOST/SMTP_PASS (email disabled)");
  }

  return { blocking, optional, production };
}

export function logRuntimeConfig(): RuntimeConfigReport {
  const report = runtimeConfigReport();
  if (report.blocking.length > 0) {
    console.error(
      `[config] Missing required environment variables: ${report.blocking.join(", ")}. ` +
        "Core sign-in, database or session features will fail until these are set."
    );
  }
  if (report.optional.length > 0) {
    console.warn(`[config] Optional integrations disabled: ${report.optional.join(", ")}`);
  }
  if (report.blocking.length === 0 && report.optional.length === 0) {
    console.log("[config] Environment configuration complete.");
  }
  return report;
}

export function envSnapshot() {
  return {
    databaseUrlPresent: !!getDatabaseUrl(),
    databaseUrlVars: databaseUrlVarsPresent(),
    databaseEnvNames: databaseEnvNames(),
    sessionSecretPresent: !!process.env.SESSION_SECRET,
    nodeEnv: process.env.NODE_ENV || "development",
    // "production" vs "preview" tells us which Vercel environment this function
    // actually runs in — a domain aliased to a preview deploy won't see
    // Production-only variables.
    vercelEnv: process.env.VERCEL_ENV || null,
    vercelRegion: process.env.VERCEL_REGION || null,
  };
}
