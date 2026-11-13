import { pgClient as sheetsClient } from "../../pgClient";
import bcrypt from "bcryptjs";
import crypto from "crypto";

export interface User {
  id: string;
  username: string;
  password: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
  role: string;
  adminRole: string;
  status: string;
  mustChangePassword: boolean;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface UpsertUser {
  id: string;
  username: string;
  password?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  profileImageUrl?: string;
  role?: string;
  adminRole?: string | null;
  status?: string;
}

export interface IAuthStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByUsernameOrEmail(credential: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getAllUsers(): Promise<User[]>;
  updateUserRole(id: string, role: string): Promise<User | undefined>;
  updateUserPassword(id: string, passwordHash: string): Promise<User | undefined>;
  deleteUser(id: string): Promise<void>;
}

function rowToUser(row: Record<string, any>): User {
  return {
    id: String(row.id),
    username: row.username || "",
    password: row.password || "",
    email: row.email || "",
    firstName: row.firstName || null,
    lastName: row.lastName || null,
    profileImageUrl: row.profileImageUrl || null,
    role: row.role || "user",
    adminRole: row.adminRole || "kitchen_staff",
    status: row.status || "active",
    mustChangePassword: row.mustChangePassword === true,
    deletedAt: row.deletedAt ? new Date(row.deletedAt) : null,
    createdAt: row.createdAt ? new Date(row.createdAt) : new Date(),
    updatedAt: row.updatedAt ? new Date(row.updatedAt) : new Date(),
  };
}

class AuthStorage implements IAuthStorage {
  async getUser(id: string): Promise<User | undefined> {
    const row = await sheetsClient.findOneBy("Users", "id", id);
    return row ? rowToUser(row) : undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const row = await sheetsClient.findOneBy("Users", "username", username);
    return row ? rowToUser(row) : undefined;
  }

  async getUserByUsernameOrEmail(credential: string): Promise<User | undefined> {
    const needle = String(credential || "").trim().toLowerCase();
    const rows = await sheetsClient.getAll("Users");
    const row = rows.find(
      r =>
        String(r.username || "").trim().toLowerCase() === needle ||
        String(r.email || "").trim().toLowerCase() === needle
    );
    return row ? rowToUser(row) : undefined;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    if (userData.id) {
      const existing = await this.getUser(userData.id);
      if (existing) {
        const updated = await sheetsClient.update("Users", userData.id, {
          ...userData,
          updatedAt: new Date().toISOString(),
        });
        return rowToUser(updated!);
      }
    }
    const id = userData.id || crypto.randomUUID();
    const row = await sheetsClient.append("Users", {
      ...userData,
      id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }, false);
    return rowToUser(row);
  }

  async getAllUsers(): Promise<User[]> {
    const rows = await sheetsClient.getAll("Users");
    return rows.filter((row: any) => !row.deletedAt).map(rowToUser);
  }

  async updateUserRole(id: string, role: string): Promise<User | undefined> {
    const updated = await sheetsClient.update("Users", id, {
      role,
      updatedAt: new Date().toISOString(),
    });
    return updated ? rowToUser(updated) : undefined;
  }

  async updateUserPassword(id: string, passwordHash: string): Promise<User | undefined> {
    const updated = await sheetsClient.update("Users", id, {
      password: passwordHash,
      updatedAt: new Date().toISOString(),
    });
    return updated ? rowToUser(updated) : undefined;
  }

  async deleteUser(id: string): Promise<void> {
    await sheetsClient.remove("Users", id);
  }
}

export const authStorage = new AuthStorage();