import { calculateMenuPricing, lineTotal, type PricingResult } from "./pricing";

export type DietPreference = "veg" | "nonveg" | "jain" | "mixed";

export type BudgetStatus = "not-set" | "within-budget" | "within-buffer" | "over-budget";

export interface CatalogueItem {
  id: number | string;
  name: string;
  price: number;
  pricingUnit?: string | null;
  dietType?: string | null;
  categoryId?: number | string | null;
  categoryName?: string | null;
  description?: string | null;
}

export interface MenuAssistantInput {
  items: CatalogueItem[];
  guestCount?: number;
  budget?: number;
  eventType?: string;
  diet?: string | null;
  dietaryPreference?: string | null;
  cuisine?: string | null;
}

export interface RecommendedItem {
  id: number | string;
  name: string;
  category: string;
  categoryId: number | string | null;
  price: number;
  pricingUnit: string;
  dietType: string;
  quantity: number;
  lineTotal: number;
  reason: string;
}

export interface MenuAssistantResult {
  guestCount: number;
  budget: number;
  targetBudget: number;
  diet: DietPreference;
  eventType: string;
  cuisine: string;
  recommendedItems: RecommendedItem[];
  pricing: PricingResult;
  budgetStatus: BudgetStatus;
  withinBudget: boolean;
  budgetDifference: number;
  minimumBudget: number;
  warnings: string[];
  message: string;
  alternativeBudgetOptions: Array<{ id: number | string; name: string; price: number }>;
  disclaimer: string;
  generatedAt: string;
}

const BUDGET_BUFFER = 1.05;
const MAX_GUESTS = 5000;
const DEFAULT_TARGET_DISHES = 6;
const MAX_DISHES = 8;

const DISCLAIMER =
  "Availability and final pricing are confirmed in an approved quotation.";

/** Map every spelling the UI, API or older clients may send onto one value. */
export function normalizeDietPreference(raw?: string | null): DietPreference {
  const value = String(raw ?? "").trim().toLowerCase();
  if (!value) return "mixed";
  if (value === "jain" || value === "jain veg" || value === "jain vegetarian") return "jain";
  if (value === "veg" || value === "vegetarian" || value === "pure veg") return "veg";
  if (
    value === "nonveg" ||
    value === "non-veg" ||
    value === "non veg" ||
    value === "nonvegetarian" ||
    value === "non-vegetarian"
  ) {
    return "nonveg";
  }
  return "mixed";
}

function isVegDish(item: CatalogueItem): boolean {
  const diet = String(item.dietType ?? "").toLowerCase();
  return diet === "veg" || diet === "jain" || diet === "vegetarian";
}

function isNonVegDish(item: CatalogueItem): boolean {
  const diet = String(item.dietType ?? "").toLowerCase();
  return diet === "nonveg" || diet === "non-veg" || diet === "non veg" || diet === "nonvegetarian";
}

/**
 * Jain food avoids non-veg and root vegetables (onion, garlic, potato, carrot,
 * radish, beetroot, ginger). We can only detect these from the dish name and
 * description, so the result carries a confirmation warning.
 */
const JAIN_FORBIDDEN = /(onion|pyaz|pyaaz|garlic|lasoon|lasan|lehsun|potato|aloo|\balu\b|carrot|gajar|radish|mooli|beet(root)?\b|arbi|suran|sweet potato|shakarkandi|turnip|ginger|adrak|spring onion|scallion)/i;

export function isJainDish(item: CatalogueItem): boolean {
  if (!isVegDish(item)) return false;
  const diet = String(item.dietType ?? "").toLowerCase();
  if (diet === "jain") return true;
  const haystack = `${item.name || ""} ${item.description || ""}`;
  return !JAIN_FORBIDDEN.test(haystack);
}

/**
 * Things like cutlery, staffing and decoration are valid upsells but not food,
 * so they must never be recommended as part of an edible menu.
 */
function isServiceItem(item: CatalogueItem): boolean {
  const haystack = `${item.name || ""} ${item.categoryName || ""}`.toLowerCase();
  return /(crockery|cutlery|utensil|tableware|disposable|decoration|decor\b|rental|equipment|staff|manpower|service charge|delivery charge|cleaning|generator|lighting|sound system|buffet service|setup|furniture)/.test(
    haystack
  );
}

/** Veg must never see non-veg; Jain must also exclude root vegetables. */
export function isDietEligible(item: CatalogueItem, diet: DietPreference): boolean {
  if (diet === "veg") return isVegDish(item);
  if (diet === "jain") return isJainDish(item);
  return true;
}

type Role = "starter" | "main" | "rice" | "bread" | "live" | "dessert" | "beverage" | "other";

function roleOf(item: CatalogueItem): Role {
  const haystack = `${item.categoryName || ""} ${item.name || ""}`.toLowerCase();
  if (/(starter|appetizer|appetiser|snack|tikka|kebab|chaat|finger food)/.test(haystack)) return "starter";
  if (/(live|counter|station)/.test(haystack)) return "live";
  if (/(biryani|pulao|rice|pulav)/.test(haystack)) return "rice";
  if (/(bread|roti|naan|paratha|kulcha)/.test(haystack)) return "bread";
  if (/(dessert|sweet|mithai|ice ?cream|halwa|kheer|cake|brownie|pastry)/.test(haystack)) return "dessert";
  if (/(beverage|drink|mocktail|juice|shake|tea|coffee)/.test(haystack)) return "beverage";
  if (/(main|curry|sabzi|dal|thali|combo|entree)/.test(haystack)) return "main";
  return "other";
}

const SLOTS: Array<{ role: Role; count: number }> = [
  { role: "starter", count: 1 },
  { role: "main", count: 2 },
  { role: "rice", count: 1 },
  { role: "bread", count: 1 },
  { role: "live", count: 1 },
  { role: "dessert", count: 1 },
  { role: "beverage", count: 1 },
  { role: "other", count: 1 },
];

function priceOf(item: CatalogueItem): number {
  const price = Number(item.price);
  return Number.isFinite(price) && price > 0 ? price : 0;
}

function unitCost(item: CatalogueItem, guestCount: number): number {
  return lineTotal(
    { id: item.id, name: item.name, price: priceOf(item), pricingUnit: item.pricingUnit || undefined, quantity: 1 },
    guestCount
  );
}

function pricingFor(items: CatalogueItem[], guestCount: number): PricingResult {
  return calculateMenuPricing(
    items.map((item) => ({
      id: item.id,
      name: item.name,
      price: priceOf(item),
      pricingUnit: item.pricingUnit || undefined,
      quantity: 1,
    })),
    { guestCount }
  );
}

function scoreItem(
  item: CatalogueItem,
  guestCount: number,
  budget: number,
  cuisine: string,
  eventType: string,
  diet: DietPreference
): number {
  let score = 0;
  const role = roleOf(item);
  if (role === "main") score += 5;
  if (role === "starter") score += 4;
  if (role === "rice" || role === "bread") score += 3;
  if (role === "dessert") score += 2;
  if (role === "beverage") score += 1;
  if (role === "live") score += eventType === "wedding" ? 4 : 2;

  // A non-veg guest should actually get non-veg dishes, otherwise the cheapest
  // veg item wins every tie and the menu looks vegetarian.
  if (diet === "nonveg" && isNonVegDish(item)) score += 8;

  const haystack = `${item.name || ""} ${item.description || ""} ${item.categoryName || ""}`.toLowerCase();
  if (cuisine && haystack.includes(cuisine)) score += 3;

  if (budget > 0) {
    const perHeadAllowance = budget / guestCount;
    if (priceOf(item) <= perHeadAllowance) score += 3;
    else score -= 2;
  }
  return score;
}

function cheapestCombo(eligible: CatalogueItem[], guestCount: number): { items: CatalogueItem[]; total: number } {
  // Prefer one dish from each of three core roles so a "minimum menu" still
  // looks like a menu rather than three desserts.
  const roles: Role[] = ["main", "rice", "starter", "bread", "dessert", "other"];
  const picked: CatalogueItem[] = [];
  const usedCategories = new Set<string>();
  for (const role of roles) {
    if (picked.length >= 3) break;
    const candidate = eligible
      .filter((item) => roleOf(item) === role && priceOf(item) > 0)
      .sort((a, b) => unitCost(a, guestCount) - unitCost(b, guestCount))[0];
    const key = String(candidate?.categoryId ?? candidate?.categoryName ?? "");
    if (candidate && !usedCategories.has(key)) {
      picked.push(candidate);
      usedCategories.add(key);
    }
  }
  if (picked.length < 3) {
    for (const item of [...eligible].sort((a, b) => unitCost(a, guestCount) - unitCost(b, guestCount))) {
      if (picked.length >= 3) break;
      if (!picked.includes(item) && priceOf(item) > 0) picked.push(item);
    }
  }
  return { items: picked, total: picked.length ? pricingFor(picked, guestCount).total : 0 };
}

function trimToBudget(
  chosen: CatalogueItem[],
  guestCount: number,
  budget: number
): CatalogueItem[] {
  if (budget <= 0) return chosen;
  const cap = budget * BUDGET_BUFFER;
  const trimmed = [...chosen];
  // Drop the single most expensive line until the payable total fits.
  while (trimmed.length > 1 && pricingFor(trimmed, guestCount).total > cap) {
    let worst = 0;
    for (let i = 1; i < trimmed.length; i += 1) {
      if (unitCost(trimmed[i], guestCount) > unitCost(trimmed[worst], guestCount)) worst = i;
    }
    trimmed.splice(worst, 1);
  }
  return trimmed;
}

/** A "Non-Veg" request must include at least one non-veg dish when affordable. */
function ensureNonVeg(
  chosen: CatalogueItem[],
  eligible: CatalogueItem[],
  guestCount: number,
  budget: number
): CatalogueItem[] {
  if (chosen.some(isNonVegDish)) return chosen;
  const nonVeg = eligible
    .filter(isNonVegDish)
    .sort((a, b) => unitCost(a, guestCount) - unitCost(b, guestCount));
  if (nonVeg.length === 0) return chosen;
  if (chosen.length === 0) return [nonVeg[0]];

  const cap = budget > 0 ? budget * BUDGET_BUFFER : Infinity;
  if (chosen.length < MAX_DISHES) {
    for (const candidate of nonVeg) {
      if (pricingFor([...chosen, candidate], guestCount).total <= cap) {
        return [...chosen, candidate];
      }
    }
  }
  for (const candidate of nonVeg) {
    for (let i = chosen.length - 1; i >= 0; i -= 1) {
      const replaced = [...chosen];
      replaced[i] = candidate;
      if (pricingFor(replaced, guestCount).total <= cap) return replaced;
    }
  }
  return chosen;
}

/**
 * Build a menu whose *payable total* (food + service charge + GST) fits the
 * customer's whole-event budget. Budget is never treated as a per-dish or
 * per-guest cap by itself.
 */
export function buildMenuRecommendation(input: MenuAssistantInput): MenuAssistantResult {
  const rawGuestCount = Number(input.guestCount);
  const guestCount = Math.min(MAX_GUESTS, Math.max(1, Number.isFinite(rawGuestCount) ? Math.floor(rawGuestCount) : 20));
  const rawBudget = Number(input.budget);
  const budget = Number.isFinite(rawBudget) && rawBudget > 0 ? Math.round(rawBudget) : 0;
  const diet = normalizeDietPreference(input.dietaryPreference ?? input.diet);
  const eventType = String(input.eventType || "event").toLowerCase();
  const cuisine = String(input.cuisine || "").trim().toLowerCase();

  const catalogue = Array.isArray(input.items) ? input.items : [];
  const eligible = catalogue.filter(
    (item) => priceOf(item) > 0 && !isServiceItem(item) && isDietEligible(item, diet)
  );

  const minimum = cheapestCombo(eligible, guestCount);

  if (eligible.length === 0) {
    return {
      guestCount,
      budget,
      targetBudget: budget,
      diet,
      eventType,
      cuisine,
      recommendedItems: [],
      pricing: pricingFor([], guestCount),
      budgetStatus: budget > 0 ? "over-budget" : "not-set",
      withinBudget: budget <= 0,
      budgetDifference: budget > 0 ? -budget : 0,
      minimumBudget: 0,
      warnings: [
        diet === "veg"
          ? "No vegetarian dishes are available in the catalogue right now."
          : "The menu catalogue is empty right now.",
      ],
      message: "We could not build a menu yet. Please try again in a moment.",
      alternativeBudgetOptions: [],
      disclaimer: DISCLAIMER,
      generatedAt: new Date().toISOString(),
    };
  }

  const scored = eligible
    .map((item) => ({
      item,
      role: roleOf(item),
      score: scoreItem(item, guestCount, budget, cuisine, eventType, diet),
    }))
    .sort(
      (a, b) =>
        b.score - a.score ||
        unitCost(a.item, guestCount) - unitCost(b.item, guestCount) ||
        priceOf(a.item) - priceOf(b.item)
    );

  // Fast path: no budget, just take a balanced menu.
  if (budget <= 0) {
    const chosen: CatalogueItem[] = [];
    for (const slot of SLOTS) {
      if (chosen.length >= DEFAULT_TARGET_DISHES) break;
      const slotItems = scored.filter((row) => row.role === slot.role);
      for (const row of slotItems) {
        if (chosen.length >= DEFAULT_TARGET_DISHES) break;
        if (chosen.filter((c) => String(c.categoryId) === String(row.item.categoryId)).length >= 2) continue;
        chosen.push(row.item);
        if (chosen.filter((c) => roleOf(c) === slot.role).length >= slot.count) break;
      }
    }
    for (const row of scored) {
      if (chosen.length >= DEFAULT_TARGET_DISHES) break;
      if (!chosen.includes(row.item)) chosen.push(row.item);
    }
    return finalize(
      ensureNonVeg(chosen, eligible, guestCount, 0),
      guestCount, budget, diet, eventType, cuisine, minimum, eligible
    );
  }

  const cap = budget * BUDGET_BUFFER;
  const chosen: CatalogueItem[] = [];
  const chosenCategories = new Map<string, number>();

  const fits = (candidate: CatalogueItem) =>
    pricingFor([...chosen, candidate], guestCount).total <= cap;

  for (const slot of SLOTS) {
    if (chosen.length >= MAX_DISHES) break;
    const slotItems = scored.filter((row) => row.role === slot.role);
    let added = 0;
    for (const row of slotItems) {
      if (chosen.length >= MAX_DISHES || added >= slot.count) break;
      if (chosen.includes(row.item)) continue;
      const categoryKey = String(row.item.categoryId ?? row.item.categoryName ?? row.item.id);
      if ((chosenCategories.get(categoryKey) || 0) >= 2) continue;
      if (!fits(row.item)) continue;
      chosen.push(row.item);
      chosenCategories.set(categoryKey, (chosenCategories.get(categoryKey) || 0) + 1);
      added += 1;
    }
  }

  // Too tight for a full course structure: keep adding the cheapest dishes
  // that still fit so the customer always gets a usable menu.
  if (chosen.length < 3) {
    const remaining = [...eligible].sort(
      (a, b) => unitCost(a, guestCount) - unitCost(b, guestCount)
    );
    for (const item of remaining) {
      if (chosen.length >= 3) break;
      if (chosen.includes(item)) continue;
      if (fits(item)) chosen.push(item);
    }
  }

  if (chosen.length === 0) {
    // Even the cheapest dish is over budget. Return the closest option instead
    // of an empty menu, and say so clearly.
    const cheapest = [...eligible].sort(
      (a, b) => unitCost(a, guestCount) - unitCost(b, guestCount)
    )[0];
    if (cheapest) chosen.push(cheapest);
  }

  return finalize(
    trimToBudget(ensureNonVeg(chosen, eligible, guestCount, budget), guestCount, budget),
    guestCount,
    budget,
    diet,
    eventType,
    cuisine,
    minimum,
    eligible
  );
}

function finalize(
  chosen: CatalogueItem[],
  guestCount: number,
  budget: number,
  diet: DietPreference,
  eventType: string,
  cuisine: string,
  minimum: { items: CatalogueItem[]; total: number },
  eligible: CatalogueItem[]
): MenuAssistantResult {
  const pricing = pricingFor(chosen, guestCount);
  const cap = budget * BUDGET_BUFFER;
  const withinBudget = budget <= 0 ? true : pricing.total <= cap;
  const budgetStatus: BudgetStatus =
    budget <= 0
      ? "not-set"
      : pricing.total <= budget
        ? "within-budget"
        : pricing.total <= cap
          ? "within-buffer"
          : "over-budget";

  const warnings: string[] = [];
  if (budget > 0 && !withinBudget) {
    warnings.push(
      `Our closest menu for ${guestCount} guests costs ₹${pricing.total.toLocaleString("en-IN")}, above your ₹${budget.toLocaleString("en-IN")} budget.`
    );
    if (minimum.total > 0) {
      warnings.push(
        `A minimum 3-dish menu for ${guestCount} guests starts at about ₹${minimum.total.toLocaleString("en-IN")}.`
      );
    }
  }
  if (budget > 0 && budget < minimum.total && minimum.total > 0) {
    warnings.push("Increase the guest count budget or reduce the number of courses to fit your target.");
  }
  if (diet === "veg") {
    warnings.push("Only vegetarian dishes are included, as requested.");
  }
  if (diet === "jain") {
    warnings.push("Jain menus exclude non-veg and root vegetables such as onion, garlic and potato. Please confirm recipes with our kitchen.");
  }

  const recommendedItems: RecommendedItem[] = chosen.map((item) => ({
    id: item.id,
    name: item.name,
    category: item.categoryName || "Menu",
    categoryId: item.categoryId ?? null,
    price: priceOf(item),
    pricingUnit: item.pricingUnit || "per-plate",
    dietType: item.dietType || (diet === "jain" ? "jain" : diet === "veg" ? "veg" : "nonveg"),
    quantity: 1,
    lineTotal: unitCost(item, guestCount),
    reason:
      budget > 0
        ? `Fits your ₹${budget.toLocaleString("en-IN")} event budget for ${guestCount} guests`
        : "Balanced option for this event",
  }));

  const message =
    budget > 0
      ? withinBudget
        ? `A ${recommendedItems.length}-dish menu for ${guestCount} guests at ₹${pricing.total.toLocaleString("en-IN")} — ${budgetStatus === "within-buffer" ? "just within" : "within"} your ₹${budget.toLocaleString("en-IN")} budget.`
        : `The closest menu we can build is ₹${pricing.total.toLocaleString("en-IN")} for ${guestCount} guests. Try increasing the budget or guest count.`
      : `A ${recommendedItems.length}-dish menu for ${guestCount} guests, estimated at ₹${pricing.total.toLocaleString("en-IN")}.`;

  const alternatives = eligible
    .filter((item) => !chosen.includes(item))
    .sort((a, b) => unitCost(a, guestCount) - unitCost(b, guestCount))
    .slice(0, 5)
    .map((item) => ({ id: item.id, name: item.name, price: priceOf(item) }));

  return {
    guestCount,
    budget,
    targetBudget: budget,
    diet,
    eventType,
    cuisine,
    recommendedItems,
    pricing,
    budgetStatus,
    withinBudget,
    budgetDifference: budget > 0 ? budget - pricing.total : 0,
    minimumBudget: minimum.total,
    warnings,
    message,
    alternativeBudgetOptions: alternatives,
    disclaimer: DISCLAIMER,
    generatedAt: new Date().toISOString(),
  };
}

/**
 * Re-check a generated result before it leaves the server. Any failure means
 * the response is unsafe to show, so the route can fall back instead of
 * sending a menu that ignores the budget or the diet.
 */
export function validateMenuAssistantResult(result: MenuAssistantResult): string[] {
  const problems: string[] = [];
  if (!result || typeof result !== "object") return ["Result is missing"];
  if (!Array.isArray(result.recommendedItems)) problems.push("recommendedItems must be an array");
  if (!result.pricing || !Number.isFinite(result.pricing.total)) problems.push("pricing.total is invalid");

  if (Array.isArray(result.recommendedItems)) {
    for (const item of result.recommendedItems) {
      if (!item || item.id === undefined || !item.name) problems.push("A recommended item is malformed");
      if (!Number.isFinite(Number(item.price)) || Number(item.price) < 0) problems.push(`Invalid price for ${item?.name}`);
      if (!Number.isFinite(Number(item.lineTotal))) problems.push(`Invalid line total for ${item?.name}`);
      if (result.diet === "veg" && !/^(veg|jain|vegetarian)$/i.test(String(item.dietType || ""))) {
        problems.push(`Non-veg item ${item?.name} in a vegetarian menu`);
      }
      if (result.diet === "jain") {
        if (!/^(veg|jain|vegetarian)$/i.test(String(item.dietType || ""))) {
          problems.push(`Non-veg item ${item?.name} in a Jain menu`);
        }
        if (JAIN_FORBIDDEN.test(String(item?.name || ""))) {
          problems.push(`Root vegetable item ${item?.name} in a Jain menu`);
        }
      }
    }
    const expected = result.recommendedItems.reduce((sum, item) => sum + Number(item.lineTotal || 0), 0);
    if (Number.isFinite(result.pricing?.subtotal) && Math.abs(expected - result.pricing.subtotal) > 1) {
      problems.push("Item totals do not add up to the menu subtotal");
    }
  }

  if (result.budget > 0 && result.pricing && Number.isFinite(result.pricing.total)) {
    if (result.pricing.total > result.budget * BUDGET_BUFFER + 1) {
      problems.push("Menu total exceeds the customer budget");
    }
  }

  return problems;
}
