import crypto from "crypto";
import session from "express-session";
import type { Express, RequestHandler } from "express";
import bcrypt from "bcryptjs";
import { authStorage } from "./storage";

function getJwtSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret && process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET must be set in production for JWT auth to work across instances");
  }
  if (secret) return secret;
  if (!(globalThis as any).__jwtSecret) {
    (globalThis as any).__jwtSecret = crypto.randomBytes(32).toString("hex");
    console.warn("SESSION_SECRET not set — generated ephemeral JWT secret (dev only)");
  }
  return (globalThis as any).__jwtSecret;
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

function getSessionSecret(): string {
  if (process.env.SESSION_SECRET) {
    return process.env.SESSION_SECRET;
  }
  const generated = crypto.randomBytes(32).toString("hex");
  console.warn("SESSION_SECRET not set. Generated a random one for this session. Sessions will not persist across restarts.");
  return generated;
}

export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000;
  return session({
    secret: getSessionSecret(),
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: true,
      sameSite: "none" as const,
      maxAge: sessionTtl,
    },
  });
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

  const userId = (req.session as any)?.userId;
  if (userId) {
    const user = await authStorage.getUser(userId);
    if (user) return user;
  }

  return null;
}

export async function setupAuth(app: Express) {
  app.set("trust proxy", 1);
  app.use(getSession());

  app.post("/api/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
      }

      const user = await authStorage.getUserByUsernameOrEmail(username);
      if (!user || !user.password) {
        return res.status(401).json({ message: "Invalid username or password" });
      }

      const isValid = await bcrypt.compare(password, user.password);
      if (!isValid) {
        return res.status(401).json({ message: "Invalid username or password" });
      }

      (req.session as any).userId = user.id;
      (req.session as any).role = user.role;

      const tokenTtl = 7 * 24 * 60 * 60 * 1000;
      const token = createToken(user.id, user.role, tokenTtl);

      req.session.save((err) => {
        if (err) {
          console.error("Session save error:", err);
        }
        const { password: _, ...safeUser } = user;
        res.json({ ...safeUser, token });
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Login failed" });
    }
  });

  app.post("/api/logout", async (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        console.error("Logout error:", err);
        return res.status(500).json({ message: "Logout failed" });
      }
      res.clearCookie("connect.sid");
      res.json({ message: "Logged out" });
    });
  });

  app.get("/api/logout", async (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        console.error("Logout error:", err);
      }
      res.clearCookie("connect.sid");
      res.redirect("/admin");
    });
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
  if (user.role !== "admin") {
    return res.status(403).json({ message: "Access denied. Admin role required." });
  }
  (req as any).user = user;
  return next();
};
