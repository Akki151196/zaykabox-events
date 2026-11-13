import type { NextFunction, Request, Response } from "express";
import { db } from "./db";
import { adminAuditLogs } from "../shared/schema";
import { auditIp, moduleForApiPath } from "./admin-rbac";

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const SECRET_KEY = /password|token|secret|authorization/i;
const MAX_STRING = 300;
const MAX_JSON = 4000;

function scrub(value: any, depth = 0): any {
  if (value === null || value === undefined) return value;
  if (typeof value === "string") {
    const trimmed = value.length > MAX_STRING ? `${value.slice(0, MAX_STRING)}…` : value;
    return trimmed;
  }
  if (typeof value !== "object") return value;
  if (depth > 2) return "[truncated]";
  if (Array.isArray(value)) return value.slice(0, 50).map((entry) => scrub(entry, depth + 1));
  const result: Record<string, any> = {};
  for (const [key, entry] of Object.entries(value)) {
    if (SECRET_KEY.test(key)) {
      result[key] = "[redacted]";
      continue;
    }
    result[key] = scrub(entry, depth + 1);
  }
  return result;
}

function safePayload(body: any): Record<string, any> {
  const scrubbed = scrub(body ?? {});
  try {
    const serialized = JSON.stringify(scrubbed);
    if (serialized.length <= MAX_JSON) return scrubbed;
    return { note: "payload too large", preview: serialized.slice(0, MAX_JSON) };
  } catch {
    return { note: "payload not serializable" };
  }
}

function affectedIdsFrom(req: Request): string[] {
  const body = (req.body ?? {}) as any;
  if (Array.isArray(body.ids)) {
    return body.ids.slice(0, 500).map((id: unknown) => String(id));
  }
  if (req.params?.id !== undefined) return [String(req.params.id)];
  return [];
}

function actionFrom(req: Request): { module: string; action: string } {
  const body = (req.body ?? {}) as any;
  const module = body.module || moduleForApiPath(req.path) || "unknown";
  let action: string;
  switch (req.method) {
    case "POST":
      action = body.action ? String(body.action) : "create";
      break;
    case "PATCH":
    case "PUT":
      action = body.action ? `update:${body.action}` : "update";
      break;
    case "DELETE":
      action = "delete";
      break;
    default:
      action = req.method.toLowerCase();
  }
  return { module: String(module).slice(0, 80), action: action.slice(0, 80) };
}

/**
 * Records every successful admin mutation (create/update/delete/bulk) in the
 * immutable `admin_audit_logs` table. It listens for `finish` so the audit row
 * never delays or fails the actual response.
 */
export function auditAdminMutations(req: Request, res: Response, next: NextFunction): void {
  if (!MUTATING_METHODS.has(req.method)) return next();

  res.on("finish", () => {
    if (res.statusCode >= 400) return;
    const user = (req as any).user;
    if (!user?.id) return;

    const { module, action } = actionFrom(req);
    const payloadDiff = safePayload(req.body);

    void db
      .insert(adminAuditLogs)
      .values({
        actorId: String(user.id).slice(0, 64),
        moduleName: module,
        actionType: action,
        affectedIds: affectedIdsFrom(req),
        payloadDiff,
        ipAddress: auditIp(req),
      })
      .catch((error) => {
        console.warn("Audit log write failed:", (error as Error).message);
      });
  });

  return next();
}
