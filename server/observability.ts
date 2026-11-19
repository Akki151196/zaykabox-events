import crypto from "crypto";
import type { NextFunction, Request, Response } from "express";

const SENSITIVE_KEY = /pass(word)?|token|secret|authorization|otp|api[_-]?key|cookie|session/i;
const EMAIL = /([a-z0-9._%+-])([a-z0-9._%+-]*)(@[a-z0-9.-]+\.[a-z]{2,})/i;
const PHONE = /(\+?\d[\d\s-]{7,}\d)/;

type Level = "info" | "warn" | "error";

function maskString(value: string): string {
  return value
    .replace(EMAIL, (_m, first: string, _rest: string, domain: string) => `${first}***${domain}`)
    .replace(PHONE, (match) => `${match.slice(0, 2)}****${match.slice(-2)}`);
}

export function scrubFields(input: unknown, depth = 0): unknown {
  if (depth > 3) return "[truncated]";
  if (input === null || input === undefined) return input;
  if (typeof input === "string") return maskString(input).slice(0, 500);
  if (typeof input === "number" || typeof input === "boolean") return input;
  if (Array.isArray(input)) return input.slice(0, 20).map((item) => scrubFields(item, depth + 1));
  if (typeof input === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(input as Record<string, unknown>).slice(0, 30)) {
      out[key] = SENSITIVE_KEY.test(key) ? "[redacted]" : scrubFields(value, depth + 1);
    }
    return out;
  }
  return String(input).slice(0, 100);
}

export function logEvent(level: Level, event: string, fields: Record<string, unknown> = {}): void {
  const line = JSON.stringify({
    ts: new Date().toISOString(),
    level,
    event,
    ...(scrubFields(fields) as Record<string, unknown>),
  });
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}

export function getRequestId(req: Request): string {
  const id = (req as any).requestId;
  return typeof id === "string" && id ? id : "unknown";
}

export function referenceFor(req: Request): string {
  return `ZK-${getRequestId(req).replace(/[^a-z0-9]/gi, "").slice(0, 8).toUpperCase()}`;
}

export function requestContext(req: Request, res: Response, next: NextFunction): void {
  const incoming = String(req.headers["x-request-id"] || "");
  const id = /^[A-Za-z0-9._-]{6,64}$/.test(incoming) ? incoming : crypto.randomUUID();
  (req as any).requestId = id;
  res.locals.requestId = id;
  res.setHeader("x-request-id", id);

  const started = Date.now();
  res.on("finish", () => {
    if (req.path === "/health" || req.path === "/api/health") return;
    logEvent("info", "http_request", {
      requestId: id,
      method: req.method,
      path: String(req.path || "").slice(0, 200),
      status: res.statusCode,
      durationMs: Date.now() - started,
    });
  });
  next();
}

export interface ErrorPayload {
  error: string;
  code: string;
  reference: string;
  requestId: string;
  retryable?: boolean;
}

export function sendError(
  req: Request,
  res: Response,
  status: number,
  code: string,
  message: string,
  extra: Record<string, unknown> = {}
): void {
  const payload: ErrorPayload = {
    error: message,
    code,
    reference: referenceFor(req),
    requestId: getRequestId(req),
    ...(typeof extra.retryable === "boolean" ? { retryable: extra.retryable } : {}),
  };
  res.status(status).json({ ...payload, ...extra });
}

export function logServerError(req: Request, event: string, error: unknown): void {
  const err = error as any;
  logEvent("error", event, {
    requestId: getRequestId(req),
    errorName: err?.name || "Error",
    errorCode: err?.code || null,
    message: err?.message || String(error),
  });
}
