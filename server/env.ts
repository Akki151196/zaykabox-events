/**
 * Resolve the Postgres connection string from whichever name the host injected.
 * Vercel's Neon integration and older projects don't always use DATABASE_URL.
 * Never log the value — only the presence of each variable.
 */
export const DATABASE_URL_VARS = [
  "DATABASE_URL",
  "POSTGRES_URL",
  "POSTGRES_PRISMA_URL",
  "NEON_DATABASE_URL",
  "PG_CONNECTION_STRING",
] as const;

export function getDatabaseUrl(): string | undefined {
  for (const name of DATABASE_URL_VARS) {
    const value = process.env[name];
    if (value && value.trim()) return value.trim();
  }
  return undefined;
}

export function databaseUrlVarsPresent(): Record<string, boolean> {
  return Object.fromEntries(DATABASE_URL_VARS.map((name) => [name, !!process.env[name]]));
}

export function envSnapshot() {
  return {
    databaseUrlPresent: !!getDatabaseUrl(),
    databaseUrlVars: databaseUrlVarsPresent(),
    sessionSecretPresent: !!process.env.SESSION_SECRET,
    nodeEnv: process.env.NODE_ENV || "development",
    // "production" vs "preview" tells us which Vercel environment this function
    // actually runs in — a domain aliased to a preview deploy won't see
    // Production-only variables.
    vercelEnv: process.env.VERCEL_ENV || null,
    vercelRegion: process.env.VERCEL_REGION || null,
  };
}
