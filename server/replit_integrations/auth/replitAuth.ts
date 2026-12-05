import crypto from "crypto";
import type { Express, RequestHandler } from "express";
import bcrypt from "bcryptjs";
import { authStorage } from "./storage";
import { getDatabaseUrl } from "../../env";
import { canAccessModule, moduleForApiPath, resolveAdminRole } from "../../admin-rbac";

function deriveSecret(base: string): string {
  return crypto.createHash("sha256").update(base).digest("hex").slice(0, 64);
}

function getSessionSecret(): string {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16) {
    return process.env.SESSION_SECRET;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "SESSION_SECRET is required in production and must be at least 16 characters long."
    );
  }
  // Development-only fallback so local dev still works without configuration.
  return deriveSecret("zaykabox-dev-only-session-secret");
}

function getJwtSecret(): string {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16) {
    return process.env.SESSION_SECRET;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "SESSION_SECRET is required in production and must be at least 16 characters long."
    );
  }
  // Development-only fallback so local dev still works without configuration.
  return deriveSecret("zaykabox-dev-only-jwt-secret");
}

function timingSafeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function createToken(userId: string, role: string, ttlMs: number): string {
  const payload = JSON.stringify({ userId, role, iat: Date.now(), exp: Date.now() + ttlMs });
  const payloadB64 = Buffer.from(payload).toString("base64url");
  const sig = crypto.createHmac("sha256", getJwtSecret()).update(payloadB64).digest("base64url");
  return `${payloadB64}.${sig}`;
}

function verifyToken(token: string): { userId: string; role: string } | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts;
  const expectedSig = crypto.createHmac("sha256", getJwtSecret()).update(payloadB64).digest("base64url");
  if (!timingSafeEqual(sig, expectedSig)) return null;
  try {
    const payload = JSON.parse(Buffer.from(payloadB64, "base64url").toString());
    if (Date.now() > payload.exp) return null;
    return { userId: payload.userId, role: payload.role };
  } catch {
    return null;
  }
}

async function getUserFromRequest(req: any): Promise<any | null> {
  const authHeader = req.headers?.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7);
    const decoded = verifyToken(token);
    if (decoded) {
      const user = await authStorage.getUser(decoded.userId);
      if (user) return user;
    }
  }
  return null;
}

export async function setupAuth(app: Express) {
  app.post("/api/login", async (req, res) => {
    const { username, password } = req.body || {};
    if (!username || !password) {
      return res.status(400).json({ message: "Username and password are required" });
    }

    let user: { id?: string; password?: string } | undefined;
    try {
      user = await authStorage.getUserByUsernameOrEmail(username);
    } catch (error) {
      console.error("Login lookup error:", error);
      if (!getDatabaseUrl()) {
        return res.status(503).json({
          message:
            "The server has no database configured. Add DATABASE_URL to the hosting environment and redeploy.",
        });
      }
      return res.status(500).json({ message: "Authentication service temporarily unavailable" });
    }

    if (!user || !user.password) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    // Only bcrypt hashes are accepted. Plain-text passwords are never supported.
    if (!/^\$2[aby]\$/.test(user.password)) {
      return res.status(401).json({ message: "Invalid username or password" });
    }
    const isValid = await bcrypt.compare(password, user.password);

    if (!isValid) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    const tokenTtl = 7 * 24 * 60 * 60 * 1000;
    const token = createToken(user.id!, (user as any).role, tokenTtl);
    const { password: _, ...safeUser } = user;
    res.json({ ...safeUser, token });
  });

  app.post("/api/logout", (_req, res) => {
    res.json({ message: "Logged out" });
  });

  app.get("/api/logout", (_req, res) => {
    res.redirect("/admin");
  });
}

export const isAuthenticated: RequestHandler = async (req, res, next) => {
  const user = await getUserFromRequest(req);
  if (!user) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  (req as any).user = user;
  return next();
};

export const isAdmin: RequestHandler = async (req, res, next) => {
  const user = await getUserFromRequest(req);
  if (!user) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const role = resolveAdminRole(user);
  if (!role) {
    return res.status(403).json({ message: "Access denied. Admin role required." });
  }
  const requiredModule = moduleForApiPath(req.path);
  if (requiredModule && !canAccessModule(role, requiredModule)) {
    return res
      .status(403)
      .json({ message: `Access denied. Your role cannot manage ${requiredModule}.` });
  }
  (req as any).user = user;
  (req as any).adminRole = role;
  return next();
};

export { getSessionSecret };