import type { Request, Response } from "express";
import {
  buildMenuRecommendation,
  validateMenuAssistantResult,
  type MenuAssistantInput,
  type MenuAssistantResult,
} from "../shared/menuAssistant";
import { logEvent, logServerError, referenceFor, sendError } from "./observability";

const ALLOWED_FIELDS = new Set([
  "guestCount",
  "budget",
  "eventType",
  "diet",
  "dietaryPreference",
  "cuisine",
]);
const MAX_GUESTS = 5000;
const MAX_BUDGET = 10_000_000;
const MAX_CATALOGUE_ROWS = 2000;
const CACHE_TTL_MS = 30 * 60 * 1000;

export interface ParsedAssistantInput {
  guestCount: number;
  budget: number;
  eventType: string;
  dietaryPreference: string;
  cuisine: string;
}

export type ParseResult =
  | { ok: true; value: ParsedAssistantInput }
  | { ok: false; error: string };

function readNumber(value: unknown, label: string, min: number, max: number): number | { error: string } {
  if (value === undefined || value === null || value === "") return 0;
  if (Array.isArray(value) || (typeof value === "object" && value !== null)) {
    return { error: `${label} must be a number.` };
  }
  const parsed = typeof value === "string" ? Number(value.trim()) : Number(value);
  if (!Number.isFinite(parsed)) return { error: `${label} must be a number.` };
  if (parsed < min || parsed > max) return { error: `${label} must be between ${min} and ${max}.` };
  return parsed;
}

function readString(value: unknown, label: string, maxLength: number, required = false): string | { error: string } {
  if (value === undefined || value === null) {
    if (required) return { error: `${label} is required.` };
    return "";
  }
  if (typeof value !== "string") return { error: `${label} must be text.` };
  const trimmed = value.trim();
  if (required && !trimmed) return { error: `${label} is required.` };
  if (trimmed.length > maxLength) return { error: `${label} is too long.` };
  return trimmed;
}

export function parseMenuAssistantBody(raw: unknown): ParseResult {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, error: "Request body must be a JSON object." };
  }
  const body = raw as Record<string, unknown>;
  const unknown = Object.keys(body).filter((key) => !ALLOWED_FIELDS.has(key));
  if (unknown.length > 0) {
    return { ok: false, error: `Unexpected field: ${unknown[0]}.` };
  }

  const guests = readNumber(body.guestCount, "guestCount", 1, MAX_GUESTS);
  if (typeof guests === "object") return { ok: false, error: guests.error };
  const guestCount = body.guestCount === undefined ? 20 : Math.floor(guests as number);

  const budgetValue = readNumber(body.budget, "budget", 0, MAX_BUDGET);
  if (typeof budgetValue === "object") return { ok: false, error: budgetValue.error };
  const budget = Math.round(budgetValue as number);

  const eventType = readString(body.eventType, "eventType", 50);
  if (typeof eventType === "object") return { ok: false, error: eventType.error };

  const dietaryPreference = readString(
    body.dietaryPreference ?? body.diet,
    "dietaryPreference",
    30
  );
  if (typeof dietaryPreference === "object") {
    return { ok: false, error: dietaryPreference.error };
  }

  const cuisine = readString(body.cuisine, "cuisine", 100);
  if (typeof cuisine === "object") return { ok: false, error: cuisine.error };

  return {
    ok: true,
    value: {
      guestCount,
      budget,
      eventType: eventType || "event",
      dietaryPreference: dietaryPreference || "mixed",
      cuisine,
    },
  };
}

interface CatalogueRow {
  id?: unknown;
  name?: unknown;
  price?: unknown;
  pricingUnit?: unknown;
  dietType?: unknown;
  categoryId?: unknown;
}

export function sanitizeCatalogue(
  rawItems: unknown,
  rawCategories: unknown
): { items: any[]; categories: any[] } {
  const categories = Array.isArray(rawCategories) ? rawCategories.slice(0, 500) : [];
  const categoryById = new Map<string, string>();
  for (const category of categories) {
    if (!category || typeof category !== "object") continue;
    const row = category as Record<string, unknown>;
    if (row.id === undefined || row.id === null) continue;
    categoryById.set(String(row.id), String(row.name || "Menu"));
  }

  const rows = Array.isArray(rawItems) ? rawItems.slice(0, MAX_CATALOGUE_ROWS) : [];
  const items = rows
    .filter((row): row is CatalogueRow => Boolean(row) && typeof row === "object" && !Array.isArray(row))
    .map((row) => {
      const id = row.id;
      const name = typeof row.name === "string" ? row.name.trim() : "";
      const price = Number(row.price);
      if (id === undefined || id === null || !name || !Number.isFinite(price) || price < 0) return null;
      return {
        id: id as number | string,
        name: name.slice(0, 200),
        price,
        pricingUnit: typeof row.pricingUnit === "string" ? row.pricingUnit : "per-person",
        dietType: typeof row.dietType === "string" ? row.dietType : "veg",
        categoryId: (row.categoryId ?? null) as number | string | null,
        categoryName: categoryById.get(String(row.categoryId)) || "Menu",
      };
    })
    .filter((row): row is NonNullable<typeof row> => row !== null);

  return { items, categories };
}

let catalogueCache: { items: any[]; categories: any[]; at: number } | null = null;

export function resetCatalogueCacheForTests(): void {
  catalogueCache = null;
}

export interface CatalogueLoader {
  (): Promise<{ items: unknown; categories: unknown }>;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function loadCatalogue(
  loader: CatalogueLoader
): Promise<{ items: any[]; categories: any[]; source: "live" | "cache" }> {
  let lastError: unknown = null;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const raw = await loader();
      const clean = sanitizeCatalogue(raw?.items, raw?.categories);
      catalogueCache = { ...clean, at: Date.now() };
      return { ...clean, source: "live" };
    } catch (error) {
      lastError = error;
      if (attempt === 0) await sleep(150 + Math.floor(Math.random() * 100));
    }
  }

  if (catalogueCache && Date.now() - catalogueCache.at < CACHE_TTL_MS) {
    logEvent("warn", "assistant_catalogue_cache_used", {
      ageMs: Date.now() - catalogueCache.at,
      errorName: (lastError as any)?.name || "Error",
    });
    return { items: catalogueCache.items, categories: catalogueCache.categories, source: "cache" };
  }
  throw lastError instanceof Error ? lastError : new Error("Catalogue unavailable");
}

export type AssistantRun =
  | { kind: "ok"; result: MenuAssistantResult }
  | { kind: "over-budget"; result: MenuAssistantResult; problems: string[] }
  | { kind: "invalid"; problems: string[] }
  | { kind: "error"; error: unknown };

function budgetOnly(problems: string[]): boolean {
  return problems.length > 0 && problems.every((problem) => /budget/i.test(problem));
}

export function runAssistant(
  catalogue: { items: any[]; categories: any[] },
  input: ParsedAssistantInput
): AssistantRun {
  const engineInput: MenuAssistantInput = {
    items: catalogue.items,
    guestCount: input.guestCount,
    budget: input.budget,
    eventType: input.eventType,
    dietaryPreference: input.dietaryPreference,
    cuisine: input.cuisine,
  };

  try {
    let result = buildMenuRecommendation(engineInput);
    let problems = validateMenuAssistantResult(result);
    if (problems.length > 0 && input.budget > 0) {
      result = buildMenuRecommendation({
        ...engineInput,
        budget: Math.max(1, Math.floor(input.budget * 0.9)),
      });
      problems = validateMenuAssistantResult(result);
    }
    if (problems.length === 0) return { kind: "ok", result };
    if (budgetOnly(problems)) return { kind: "over-budget", result, problems };
    return { kind: "invalid", problems };
  } catch (error) {
    return { kind: "error", error };
  }
}

export interface AssistantDeps {
  loadCatalogue: CatalogueLoader;
}

export async function handleMenuAssistant(req: Request, res: Response, deps: AssistantDeps): Promise<void> {
  const parsed = parseMenuAssistantBody(req.body);
  if (!parsed.ok) {
    sendError(req, res, 400, "INVALID_INPUT", parsed.error);
    return;
  }

  let catalogue: { items: any[]; categories: any[]; source: "live" | "cache" };
  try {
    catalogue = await loadCatalogue(deps.loadCatalogue);
  } catch (error) {
    logServerError(req, "assistant_catalogue_unavailable", error);
    sendError(
      req,
      res,
      503,
      "ASSISTANT_UNAVAILABLE",
      "The menu assistant is temporarily unavailable. Please try again in a moment.",
      { retryable: true }
    );
    return;
  }

  const run = runAssistant(catalogue, parsed.value);
  const reference = referenceFor(req);

  if (run.kind === "error") {
    logServerError(req, "assistant_engine_error", run.error);
    sendError(
      req,
      res,
      500,
      "ASSISTANT_ERROR",
      "The menu assistant hit a problem. Please try again in a moment.",
      { retryable: true }
    );
    return;
  }

  if (run.kind === "invalid") {
    logEvent("error", "assistant_invalid_result", { requestId: reference, problems: run.problems });
    sendError(
      req,
      res,
      502,
      "ASSISTANT_INVALID_RESULT",
      "We could not build a valid menu for that budget. Please try a different amount.",
      { retryable: true }
    );
    return;
  }

  if (run.kind === "over-budget") {
    logEvent("warn", "assistant_over_budget_result", { reference, problems: run.problems });
  }

  res.json({
    ok: true,
    ...run.result,
    fallback: run.kind === "over-budget",
    meta: {
      reference,
      catalogueSource: catalogue.source,
      warnings: run.kind === "over-budget" ? run.problems : [],
    },
  });
}
