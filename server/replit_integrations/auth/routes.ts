import type { Express } from "express";
import { authStorage } from "./storage";
import { isAuthenticated, isAdmin } from "./replitAuth";
import { ADMIN_ROLES, type AdminRole } from "../../admin-rbac";
import bcrypt from "bcryptjs";

const USER_STATUSES: string[] = ["active", "suspended"];

function isAdminRole(value: unknown): value is AdminRole {
  return typeof value === "string" && (ADMIN_ROLES as string[]).includes(value);
}

function effectiveAdminRole(user: any): AdminRole {
  return isAdminRole(user.adminRole) ? user.adminRole : "super_admin";
}

async function wouldRemoveLastSuperAdmin(target: any, nextRole: string, nextAdminRole: AdminRole, nextStatus: string) {
  if (target.role !== "admin" || effectiveAdminRole(target) !== "super_admin") return false;
  const stillSuper = nextRole === "admin" && nextAdminRole === "super_admin" && nextStatus === "active";
  if (stillSuper) return false;
  const admins = await authStorage.getAllUsers();
  const remaining = admins.filter(
    (u) =>
      u.id !== target.id &&
      u.role === "admin" &&
      effectiveAdminRole(u) === "super_admin" &&
      (!u.status || u.status === "active")
  );
  return remaining.length === 0;
}

export function registerAuthRoutes(app: Express): void {
  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const { password: _, ...safeUser } = req.user;
      res.json(safeUser);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.get("/api/admin/users", isAdmin, async (_req, res) => {
    try {
      const allUsers = await authStorage.getAllUsers();
      const safeUsers = allUsers.map(({ password: _, ...u }) => u);
      res.json(safeUsers);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.post("/api/admin/users", isAdmin, async (req, res) => {
    try {
      const { username, password, email, firstName, lastName, role, adminRole, status } = req.body || {};
      if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
      }
      if (password.length < 6) {
        return res.status(400).json({ message: "Password must be at least 6 characters" });
      }

      const normalizedUsername = String(username).trim();
      const existing = await authStorage.getUserByUsername(normalizedUsername);
      if (existing) {
        return res.status(400).json({ message: "Username already taken" });
      }

      const safeRole = role === "admin" ? "admin" : "user";
      if (safeRole === "admin" && adminRole !== undefined && !isAdminRole(adminRole)) {
        return res.status(400).json({ message: "Unknown admin role." });
      }
      if (status !== undefined && !USER_STATUSES.includes(status)) {
        return res.status(400).json({ message: "Unknown user status." });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await authStorage.upsertUser({
        username: normalizedUsername,
        password: hashedPassword,
        email: email ? String(email).trim().toLowerCase() : null,
        firstName: firstName || null,
        lastName: lastName || null,
        role: safeRole,
        ...(safeRole === "admin" ? { adminRole: isAdminRole(adminRole) ? adminRole : "operations_manager" } : {}),
        status: USER_STATUSES.includes(status) ? status : "active",
      });

      const { password: _, ...safeUser } = user;
      res.status(201).json(safeUser);
    } catch (error) {
      console.error("Error creating user:", error);
      res.status(500).json({ message: "Failed to create user" });
    }
  });

  app.patch("/api/admin/users/:id", isAdmin, async (req: any, res) => {
    try {
      const { id } = req.params;
      const { role, password, firstName, lastName, email, adminRole, status } = req.body;

      const user = await authStorage.getUser(id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      if (adminRole !== undefined && !isAdminRole(adminRole)) {
        return res.status(400).json({ message: "Unknown admin role." });
      }
      if (status !== undefined && !USER_STATUSES.includes(status)) {
        return res.status(400).json({ message: "Unknown user status." });
      }

      const nextRole = role ?? user.role;
      const nextAdminRole = isAdminRole(adminRole) ? adminRole : effectiveAdminRole(user);
      const nextStatus = status ?? user.status ?? "active";

      if (await wouldRemoveLastSuperAdmin(user, nextRole, nextAdminRole, nextStatus)) {
        return res.status(400).json({ message: "At least one active super admin is required" });
      }

      const updates: any = { updatedAt: new Date() };
      if (role) updates.role = role === "admin" ? "admin" : "user";
      if (firstName !== undefined) updates.firstName = firstName;
      if (lastName !== undefined) updates.lastName = lastName;
      if (email !== undefined) updates.email = email;
      if (status !== undefined) updates.status = status;
      if (nextRole === "admin" && adminRole !== undefined) updates.adminRole = adminRole;
      if (password) {
        if (password.length < 6) {
          return res.status(400).json({ message: "Password must be at least 6 characters" });
        }
        updates.password = await bcrypt.hash(password, 10);
      }

      const updated = await authStorage.upsertUser({ ...user, ...updates });
      const { password: _, ...safeUser } = updated;
      res.json(safeUser);
    } catch (error) {
      console.error("Error updating user:", error);
      res.status(500).json({ message: "Failed to update user" });
    }
  });

  app.delete("/api/admin/users/:id", isAdmin, async (req: any, res) => {
    try {
      const { id } = req.params;

      if (id === req.user.id) {
        return res.status(400).json({ message: "Cannot delete your own account" });
      }

      const target = await authStorage.getUser(id);
      if (!target) {
        return res.status(404).json({ message: "User not found" });
      }
      if (await wouldRemoveLastSuperAdmin(target, "user", effectiveAdminRole(target), "suspended")) {
        return res.status(400).json({ message: "Cannot delete the last active super admin" });
      }

      await authStorage.deleteUser(id);
      res.json({ message: "User deleted" });
    } catch (error) {
      console.error("Error deleting user:", error);
      res.status(500).json({ message: "Failed to delete user" });
    }
  });
}
