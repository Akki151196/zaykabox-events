import { describe, expect, it } from "vitest";
import {
  canAccessModule,
  canManageUsers,
  moduleForApiPath,
  resolveAdminRole,
} from "../../server/admin-rbac";

describe("resolveAdminRole", () => {
  it("keeps legacy admins working as super admins", () => {
    expect(resolveAdminRole({ role: "admin" })).toBe("super_admin");
  });

  it("honours narrower admin roles", () => {
    expect(resolveAdminRole({ role: "admin", adminRole: "finance_manager" })).toBe("finance_manager");
  });

  it("never grants admin access to non-admin accounts", () => {
    expect(resolveAdminRole({ role: "user", adminRole: "kitchen_staff" })).toBeNull();
  });

  it("rejects suspended and deleted accounts", () => {
    expect(resolveAdminRole({ role: "admin", status: "suspended" })).toBeNull();
    expect(resolveAdminRole({ role: "admin", deletedAt: new Date() })).toBeNull();
  });
});

describe("moduleForApiPath", () => {
  it("maps admin module paths", () => {
    expect(moduleForApiPath("/api/packages")).toBe("packages");
    expect(moduleForApiPath("/api/extra-menu-items")).toBe("extra-menu-items");
    expect(moduleForApiPath("/api/admin/users")).toBe("users");
    expect(moduleForApiPath("/api/kitchen/inventory")).toBe("kitchen-inventory");
    expect(moduleForApiPath("/api/kitchen/orders")).toBe("kitchen-orders");
  });

  it("leaves unmapped routes unrestricted", () => {
    expect(moduleForApiPath("/api/public/packages")).toBeNull();
    expect(moduleForApiPath("/api/admin/bulk")).toBeNull();
    expect(moduleForApiPath("/api/stats")).toBeNull();
  });
});

describe("canAccessModule", () => {
  it("lets super admins into every module", () => {
    expect(canAccessModule("super_admin", "users")).toBe(true);
    expect(canAccessModule("super_admin", "expenses")).toBe(true);
  });

  it("limits kitchen staff to kitchen work", () => {
    expect(canAccessModule("kitchen_staff", "kitchen-orders")).toBe(true);
    expect(canAccessModule("kitchen_staff", "users")).toBe(false);
    expect(canAccessModule("kitchen_staff", "companies")).toBe(false);
  });

  it("limits finance managers to money modules", () => {
    expect(canAccessModule("finance_manager", "expenses")).toBe(true);
    expect(canAccessModule("finance_manager", "kitchen-orders")).toBe(false);
  });

  it("only super admins manage users", () => {
    expect(canManageUsers("super_admin")).toBe(true);
    expect(canManageUsers("operations_manager")).toBe(false);
    expect(canManageUsers(null)).toBe(false);
  });
});
