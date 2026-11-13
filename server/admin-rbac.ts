import type { NextFunction, Request, RequestHandler, Response } from "express";

export type AdminRole = "super_admin" | "operations_manager" | "kitchen_staff" | "finance_manager";

export const ADMIN_ROLES: AdminRole[] = [
  "super_admin",
  "operations_manager",
  "kitchen_staff",
  "finance_manager",
];

export type AdminModule =
  | "extra-menu-items"
  | "packages"
  | "kitchen-orders"
  | "orders"
  | "kitchens"
  | "kitchen-inventory"
  | "testimonials"
  | "companies"
  | "expenses"
  | "users"
  | "refunds"
  | "reviews"
  | "menu"
  | "notifications";

const MODULE_ACCESS: Record<AdminRole, AdminModule[] | "*"> = {
  super_admin: "*",
  operations_manager: [
    "extra-menu-items",
    "packages",
    "kitchen-orders",
    "orders",
    "kitchens",
    "kitchen-inventory",
    "testimonials",
    "companies",
    "menu",
    "reviews",
    "notifications",
  ],
  kitchen_staff: ["kitchen-orders", "orders", "kitchens", "kitchen-inventory"],
  finance_manager: ["companies", "expenses", "refunds", "packages"],
};

/**
 * Resolve the effective admin role. Admin access still requires `role = admin`;
 * `adminRole` only narrows what that admin can do. This prevents a normal
 * `role = user` account from inheriting admin access from the column default.
 */
export function resolveAdminRole(user: any): AdminRole | null {
  if (!user) return null;
  if (user.deletedAt) return null;
  if (user.status && user.status !== "active") return null;
  if (user.role !== "admin") return null;
  return ADMIN_ROLES.includes(user.adminRole) ? (user.adminRole as AdminRole) : "super_admin";
}

export function isAdminUser(user: any): boolean {
  return resolveAdminRole(user) !== null;
}

export function canAccessModule(role: AdminRole | null, module: AdminModule): boolean {
  if (!role) return false;
  const allowed = MODULE_ACCESS[role];
  return allowed === "*" || allowed.includes(module);
}

export function canManageUsers(role: AdminRole | null): boolean {
  return role === "super_admin";
}

/**
 * Map an API path to the admin module that governs it. Only the explicitly
 * listed modules are enforced here; unmapped admin routes remain available to
 * every admin role so a new page cannot accidentally lock people out.
 */
const PATH_MODULES: Record<string, AdminModule> = {
  "packages": "packages",
  "orders": "orders",
  "kitchen-orders": "kitchen-orders",
  "kitchens": "kitchens",
  "kitchen-inventory": "kitchen-inventory",
  "testimonials": "testimonials",
  "companies": "companies",
  "expenses": "expenses",
  "users": "users",
  "admin/users": "users",
  "refunds": "refunds",
  "reviews": "reviews",
  "dish-reviews": "reviews",
  "extra-menu-items": "extra-menu-items",
  "kitchen/inventory": "kitchen-inventory",
  "kitchen/orders": "kitchen-orders",
};

export function moduleForApiPath(rawPath: string): AdminModule | null {
  const path = String(rawPath || "")
    .replace(/^\/+/, "")
    .replace(/^api\//, "");
  const segments = path.split("/").filter(Boolean);
  if (!segments.length) return null;
  if (segments[0] === "admin" && segments[1]) {
    return PATH_MODULES[`admin/${segments[1]}`] ?? null;
  }
  if (segments[1] && PATH_MODULES[`${segments[0]}/${segments[1]}`]) {
    return PATH_MODULES[`${segments[0]}/${segments[1]}`];
  }
  return PATH_MODULES[segments[0]] ?? null;
}

/** Route guard: the caller must already have passed `isAdmin`. */
export function requireModule(module: AdminModule): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    const role = (req as any).adminRole ?? resolveAdminRole((req as any).user);
    if (!role) {
      return res.status(403).json({ message: "Access denied. Admin role required." });
    }
    if (!canAccessModule(role, module)) {
      return res.status(403).json({ message: `Access denied. Your role cannot manage ${module}.` });
    }
    return next();
  };
}

export function auditIp(req: Request): string | null {
  const forwarded = req.headers["x-forwarded-for"];
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(",")[0];
  const ip = (raw || req.ip || "").trim();
  if (!ip) return null;
  // inet accepts IPv4/IPv6 but not ports or "unknown" placeholders.
  const cleaned = ip.replace(/^::ffff:/, "").replace(/:\d+$/, "");
  return cleaned || null;
}
