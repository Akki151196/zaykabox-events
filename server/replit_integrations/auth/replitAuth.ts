import crypto from "crypto";
import session from "express-session";
import type { Express, RequestHandler } from "express";
import connectPg from "connect-pg-simple";
import bcrypt from "bcryptjs";
import { authStorage } from "./storage";
import { db } from "../../db";
import { sql } from "drizzle-orm";

function generateToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

async function saveToken(token: string, userId: string, expiresAt: number): Promise<void> {
  await db.execute(sql`INSERT INTO auth_tokens (token, user_id, expires_at) VALUES (${token}, ${userId}, ${expiresAt})`);
}

async function getTokenUserId(token: string): Promise<string | null> {
  const result = await db.execute(sql`SELECT user_id FROM auth_tokens WHERE token = ${token} AND expires_at > ${Date.now()}`);
  const rows = result as any;
  if (rows?.length > 0) return rows[0].user_id;
  if (rows?.rows?.length > 0) return rows.rows[0].user_id;
  return null;
}

async function deleteToken(token: string): Promise<void> {
  await db.execute(sql`DELETE FROM auth_tokens WHERE token = ${token}`);
}

async function cleanExpiredTokens(): Promise<void> {
  await db.execute(sql`DELETE FROM auth_tokens WHERE expires_at < ${Date.now()}`);
}

setInterval(() => { cleanExpiredTokens().catch(() => {}); }, 60 * 60 * 1000);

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
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    /*
     * Use conObject instead of conString so we can pass explicit SSL settings.
     * conString passes the raw DATABASE_URL to pg-connection-string which
     * reads the `sslmode=require` parameter and triggers a deprecation warning
     * in pg ≥ 8.11. By supplying ssl: { rejectUnauthorized: false } directly
     * we override that behavior and silence the warning.
     */
    conObject: {
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
    },
    createTableIfMissing: false,
    ttl: sessionTtl,
    tableName: "sessions",
  });
  return session({
    secret: getSessionSecret(),
    store: sessionStore,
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
    const userId = await getTokenUserId(token);
    if (userId) {
      const user = await authStorage.getUser(userId);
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

      const token = generateToken();
      const tokenTtl = 7 * 24 * 60 * 60 * 1000;
      await saveToken(token, user.id, Date.now() + tokenTtl);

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
    const authHeader = req.headers?.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      await deleteToken(authHeader.slice(7)).catch(() => {});
    }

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
    const authHeader = req.headers?.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      await deleteToken(authHeader.slice(7)).catch(() => {});
    }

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
