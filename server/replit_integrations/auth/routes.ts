import type { Express } from "express";
import { authStorage } from "./storage";
import { isAuthenticated, isAdmin } from "./replitAuth";
import bcrypt from "bcryptjs";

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
      const { username, password, email, firstName, lastName, role } = req.body || {};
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

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await authStorage.upsertUser({
        username: normalizedUsername,
        password: hashedPassword,
        email: email ? String(email).trim().toLowerCase() : null,
        firstName: firstName || null,
        lastName: lastName || null,
        role: role || "user",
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
      const { role, password, firstName, lastName, email } = req.body;

      const user = await authStorage.getUser(id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      if (role && role !== "admin" && user.role === "admin") {
        const admins = (await authStorage.getAllUsers()).filter((u) => u.role === "admin");
        if (admins.length <= 1) {
          return res.status(400).json({ message: "Cannot remove the last admin account" });
        }
      }

      const updates: any = { updatedAt: new Date() };
      if (role) updates.role = role;
      if (firstName !== undefined) updates.firstName = firstName;
      if (lastName !== undefined) updates.lastName = lastName;
      if (email !== undefined) updates.email = email;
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
      if (target.role === "admin") {
        const admins = (await authStorage.getAllUsers()).filter((u) => u.role === "admin");
        if (admins.length <= 1) {
          return res.status(400).json({ message: "Cannot delete the last admin account" });
        }
      }

      await authStorage.deleteUser(id);
      res.json({ message: "User deleted" });
    } catch (error) {
      console.error("Error deleting user:", error);
      res.status(500).json({ message: "Failed to delete user" });
    }
  });
}
