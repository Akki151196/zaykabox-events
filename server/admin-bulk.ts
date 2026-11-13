import type { Express, Request, Response } from "express";
import { getTableColumns, inArray } from "drizzle-orm";
import type { PgColumn, PgTable } from "drizzle-orm/pg-core";
import { db } from "./db";
import { isAdmin } from "./replit_integrations/auth";
import { canAccessModule, type AdminModule, type AdminRole } from "./admin-rbac";
import {
  companies,
  expenseConfig,
  extraMenuItems,
  kitchenInventory,
  kitchenOrders,
  kitchens,
  orders,
  packages,
  testimonials,
} from "../shared/schema";

type BulkConfig = {
  table: PgTable;
  allowDelete: boolean;
  allowUpdate: boolean;
};

const BULK_MODULES: Partial<Record<AdminModule, BulkConfig>> = {
  packages: { table: packages, allowDelete: true, allowUpdate: true },
  "extra-menu-items": { table: extraMenuItems, allowDelete: true, allowUpdate: true },
  testimonials: { table: testimonials, allowDelete: true, allowUpdate: true },
  companies: { table: companies, allowDelete: true, allowUpdate: true },
  expenses: { table: expenseConfig, allowDelete: true, allowUpdate: true },
  "kitchen-inventory": { table: kitchenInventory, allowDelete: true, allowUpdate: true },
  kitchens: { table: kitchens, allowDelete: true, allowUpdate: true },
  "kitchen-orders": { table: kitchenOrders, allowDelete: false, allowUpdate: true },
  orders: { table: orders, allowDelete: false, allowUpdate: true },
};

function coerce(column: PgColumn, value: any): any {
  if (value === null || value === undefined) return value;
  switch (column.dataType) {
    case "number":
      return typeof value === "number" ? value : Number(value);
    case "boolean":
      return typeof value === "boolean" ? value : value === "true" || value === 1 || value === "1";
    case "json":
      if (typeof value === "string") {
        const trimmed = value.trim();
        if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
          try {
            return JSON.parse(trimmed);
          } catch {
            return value;
          }
        }
      }
      return value;
    default:
      return value;
  }
}

function cleanPatch(columns: Record<string, PgColumn>, data: Record<string, any>) {
  const values: Record<string, any> = {};
  for (const [key, column] of Object.entries(columns)) {
    if (key === "id" || key === "createdAt" || key === "deletedAt") continue;
    if (data[key] === undefined) continue;
    values[key] = coerce(column, data[key]);
  }
  return values;
}

function parseIds(raw: unknown): number[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 500) return null;
  const ids = raw.map((value) => Number(value));
  if (ids.some((id) => !Number.isInteger(id))) return null;
  return Array.from(new Set(ids));
}

/**
 * Single transactional entry point for every bulk action in the admin UI.
 *
 * `POST /api/admin/bulk` with `{ module, action: "update" | "delete", ids, data }`
 * updates or soft-deletes all selected rows in one transaction. The generic
 * audit middleware records the request (module, action, affected IDs).
 */
export function registerAdminBulkRoutes(app: Express): void {
  app.post("/api/admin/bulk", isAdmin, async (req: Request, res: Response) => {
    const role = (req as any).adminRole as AdminRole | undefined;
    const body = (req.body ?? {}) as any;
    const moduleName = String(body.module ?? "") as AdminModule;
    const config = BULK_MODULES[moduleName];

    if (!config) {
      return res.status(400).json({ message: "Bulk actions are not supported for this module." });
    }
    if (!role || !canAccessModule(role, moduleName)) {
      return res.status(403).json({ message: `Your role cannot manage ${moduleName}.` });
    }

    const ids = parseIds(body.ids);
    if (!ids) {
      return res.status(400).json({ message: "Select between 1 and 500 valid IDs." });
    }

    const columns = getTableColumns(config.table) as unknown as Record<string, PgColumn>;
    const idColumn = columns.id;
    if (!idColumn) {
      return res.status(400).json({ message: "This module cannot be bulk-edited." });
    }

    try {
      if (body.action === "delete") {
        if (!config.allowDelete) {
          return res.status(400).json({ message: "Rows in this module cannot be deleted." });
        }
        const deletedAt = columns.deletedAt;
        const affected = await db.transaction(async (tx) => {
          if (deletedAt) {
            const values: Record<string, any> = { deletedAt: new Date() };
            const rows = await tx
              .update(config.table)
              .set(values)
              .where(inArray(idColumn, ids))
              .returning({ id: idColumn });
            return rows.length;
          }
          const rows = await tx
            .delete(config.table)
            .where(inArray(idColumn, ids))
            .returning({ id: idColumn });
          return rows.length;
        });
        return res.json({ module: moduleName, action: "delete", affected });
      }

      if (body.action === "update") {
        if (!config.allowUpdate) {
          return res.status(400).json({ message: "Rows in this module cannot be updated." });
        }
        if (!body.data || typeof body.data !== "object" || Array.isArray(body.data)) {
          return res.status(400).json({ message: "A data object is required for bulk updates." });
        }
        const values = cleanPatch(columns, body.data);
        if (columns.updatedAt && values.updatedAt === undefined) {
          values.updatedAt = new Date();
        }
        if (Object.keys(values).length === 0) {
          return res.status(400).json({ message: "No editable fields were provided." });
        }
        const affected = await db.transaction(async (tx) => {
          const rows = await tx
            .update(config.table)
            .set(values)
            .where(inArray(idColumn, ids))
            .returning({ id: idColumn });
          return rows.length;
        });
        return res.json({ module: moduleName, action: "update", affected });
      }

      return res.status(400).json({ message: "Unsupported bulk action." });
    } catch (error) {
      console.error("Bulk action failed:", error);
      return res.status(500).json({ message: "Bulk action failed. No rows were changed." });
    }
  });

  // Expose the module map so the UI can fail fast with a clear message.
  app.get("/api/admin/bulk/modules", isAdmin, (req: Request, res: Response) => {
    const role = (req as any).adminRole as AdminRole | undefined;
    const modules = Object.keys(BULK_MODULES).filter(
      (module) => role && canAccessModule(role, module as AdminModule)
    );
    res.json({ modules });
  });
}
