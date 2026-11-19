import { describe, expect, it } from "vitest";
import {
  buildMenuRecommendation,
  normalizeDietPreference,
  validateMenuAssistantResult,
  type CatalogueItem,
} from "../../shared/menuAssistant";

const catalogue: CatalogueItem[] = [
  { id: 1, name: "Paneer Tikka", price: 120, pricingUnit: "per-plate", dietType: "veg", categoryId: 1, categoryName: "Starters" },
  { id: 2, name: "Chicken Tikka", price: 140, pricingUnit: "per-plate", dietType: "nonveg", categoryId: 1, categoryName: "Starters" },
  { id: 3, name: "Dal Makhani", price: 90, pricingUnit: "per-plate", dietType: "veg", categoryId: 2, categoryName: "Main Course" },
  { id: 4, name: "Butter Chicken", price: 160, pricingUnit: "per-plate", dietType: "nonveg", categoryId: 2, categoryName: "Main Course" },
  { id: 5, name: "Paneer Butter Masala", price: 110, pricingUnit: "per-plate", dietType: "veg", categoryId: 2, categoryName: "Main Course" },
  { id: 6, name: "Veg Biryani", price: 80, pricingUnit: "per-plate", dietType: "veg", categoryId: 3, categoryName: "Breads & Rice" },
  { id: 7, name: "Chicken Biryani", price: 130, pricingUnit: "per-plate", dietType: "nonveg", categoryId: 3, categoryName: "Breads & Rice" },
  { id: 8, name: "Butter Naan", price: 20, pricingUnit: "per-plate", dietType: "veg", categoryId: 3, categoryName: "Breads & Rice" },
  { id: 9, name: "Gulab Jamun", price: 40, pricingUnit: "per-plate", dietType: "veg", categoryId: 4, categoryName: "Desserts" },
  { id: 10, name: "Live Chaat Counter", price: 99, pricingUnit: "per-person", dietType: "veg", categoryId: 5, categoryName: "Live Counters" },
];

describe("buildMenuRecommendation", () => {
  it("keeps the whole-event total inside the budget", () => {
    const result = buildMenuRecommendation({ items: catalogue, guestCount: 25, budget: 10000 });
    expect(result.recommendedItems.length).toBeGreaterThan(0);
    expect(result.pricing.total).toBeLessThanOrEqual(10500);
    expect(result.withinBudget).toBe(true);
    expect(validateMenuAssistantResult(result)).toEqual([]);
  });

  it("never includes a non-veg dish when Vegetarian is selected", () => {
    const result = buildMenuRecommendation({ items: catalogue, guestCount: 25, budget: 10000, diet: "veg" });
    expect(result.recommendedItems.every((item) => ["veg", "jain", "vegetarian"].includes(item.dietType))).toBe(true);
    expect(result.recommendedItems.some((item) => item.name === "Chicken Tikka")).toBe(false);
  });

  it("includes at least one non-veg dish when Non-Vegetarian is selected", () => {
    const result = buildMenuRecommendation({ items: catalogue, guestCount: 25, budget: 10000, diet: "nonveg" });
    expect(result.recommendedItems.some((item) => item.dietType === "nonveg")).toBe(true);
    expect(result.pricing.total).toBeLessThanOrEqual(10500);
  });

  it("ignores service and equipment items that are not food", () => {
    const withServices = [
      ...catalogue,
      { id: 90, name: "Crockery & Cutlery", price: 39, pricingUnit: "fixed", dietType: "veg", categoryId: 9, categoryName: "Services" },
      { id: 91, name: "Event Decoration", price: 8999, pricingUnit: "fixed", dietType: "veg", categoryId: 9, categoryName: "Services" },
    ];
    const result = buildMenuRecommendation({ items: withServices, guestCount: 25, budget: 10000 });
    expect(result.recommendedItems.some((item) => /crockery|decoration/i.test(item.name))).toBe(false);
  });

  it("costs items for every guest instead of treating the budget per dish", () => {
    const result = buildMenuRecommendation({ items: catalogue, guestCount: 50, budget: 5000 });
    expect(result.pricing.total).toBeLessThanOrEqual(5250);
    expect(result.pricing.perPerson).toBeLessThanOrEqual(105);
  });

  it("returns a balanced menu when no budget is set", () => {
    const result = buildMenuRecommendation({ items: catalogue, guestCount: 25, budget: 0 });
    expect(result.budgetStatus).toBe("not-set");
    expect(result.recommendedItems.length).toBeGreaterThanOrEqual(5);
    expect(result.recommendedItems.length).toBeLessThanOrEqual(8);
  });

  it("returns a structured response for an empty catalogue instead of throwing", () => {
    const result = buildMenuRecommendation({ items: [], guestCount: 25, budget: 10000 });
    expect(result.recommendedItems).toEqual([]);
    expect(result.message).toMatch(/could not build/i);
    expect(validateMenuAssistantResult(result)).toEqual([]);
  });

  it("reports the closest menu when the budget is too low", () => {
    const result = buildMenuRecommendation({ items: catalogue, guestCount: 100, budget: 500 });
    expect(result.recommendedItems.length).toBe(1);
    expect(result.withinBudget).toBe(false);
    expect(result.warnings.join(" ")).toMatch(/minimum/i);
  });
});

describe("validateMenuAssistantResult", () => {
  it("rejects a non-veg dish in a veg menu", () => {
    const result = buildMenuRecommendation({ items: catalogue, guestCount: 25, budget: 10000, diet: "veg" });
    const tampered = { ...result, recommendedItems: [{ ...result.recommendedItems[0], dietType: "nonveg" }] };
    expect(validateMenuAssistantResult(tampered).join(" ")).toMatch(/Non-veg item/);
  });

  it("rejects a total over the budget buffer", () => {
    const result = buildMenuRecommendation({ items: catalogue, guestCount: 25, budget: 10000 });
    const tampered = { ...result, pricing: { ...result.pricing, total: 20000 } };
    expect(validateMenuAssistantResult(tampered).join(" ")).toMatch(/exceeds the customer budget/);
  });
});

describe("normalizeDietPreference", () => {
  it("maps UI and API spellings to one value", () => {
    expect(normalizeDietPreference("veg")).toBe("veg");
    expect(normalizeDietPreference("Vegetarian")).toBe("veg");
    expect(normalizeDietPreference("jain")).toBe("jain");
    expect(normalizeDietPreference("Jain Veg")).toBe("jain");
    expect(normalizeDietPreference("non-veg")).toBe("nonveg");
    expect(normalizeDietPreference("Non Veg")).toBe("nonveg");
    expect(normalizeDietPreference("both")).toBe("mixed");
    expect(normalizeDietPreference("any")).toBe("mixed");
    expect(normalizeDietPreference(undefined)).toBe("mixed");
  });
});
