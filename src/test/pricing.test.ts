import { describe, it, expect } from "vitest";
import {
  lineTotal,
  calculateMenuPricing,
  evaluateTastingCredit,
  applyCoupon,
  DEFAULT_TASTING_RULES,
} from "@shared/pricing";

describe("lineTotal", () => {
  it("multiplies per-person prices by guest count", () => {
    expect(lineTotal({ name: "Paneer", price: 250, pricingUnit: "per-person" }, 20)).toBe(5000);
    expect(lineTotal({ name: "Thali", price: 180, pricingUnit: "per-plate" }, 10)).toBe(1800);
  });

  it("multiplies quantity for per-serving and per-kg items", () => {
    expect(lineTotal({ name: "Biryani", price: 400, pricingUnit: "per-kg", quantity: 3 }, 50)).toBe(1200);
    expect(lineTotal({ name: "Kulfi", price: 60, pricingUnit: "per-serving", quantity: 4 }, 50)).toBe(240);
  });

  it("treats fixed and per-counter items as a flat charge", () => {
    expect(lineTotal({ name: "Live counter", price: 8000, pricingUnit: "per-counter", quantity: 2 }, 100)).toBe(16000);
    expect(lineTotal({ name: "Setup", price: 1500, pricingUnit: "fixed" }, 100)).toBe(1500);
  });

  it("defaults to per-person when the unit is unknown", () => {
    expect(lineTotal({ name: "Mystery", price: 100, pricingUnit: "weird" }, 5)).toBe(500);
  });
});

describe("calculateMenuPricing", () => {
  it("computes subtotal, service, tax, discount and advance on the server rules", () => {
    const result = calculateMenuPricing(
      [
        { name: "Paneer Tikka", price: 100, pricingUnit: "per-person", quantity: 1 },
        { name: "Biryani", price: 200, pricingUnit: "per-kg", quantity: 2 },
      ],
      { guestCount: 10, discount: 100 }
    );
    expect(result.subtotal).toBe(1000 + 400);
    expect(result.serviceCharge).toBe(250);
    expect(result.discount).toBe(100);
    expect(result.tax).toBe(Math.round((1400 - 100 + 250) * 0.05));
    expect(result.total).toBe(1550 + result.tax);
    expect(result.advanceAmount).toBe(Math.ceil(result.total * 0.3));
    expect(result.perPerson).toBe(Math.ceil(result.total / 10));
  });

  it("never lets a discount exceed the food subtotal", () => {
    const result = calculateMenuPricing(
      [{ name: "Snack", price: 100, pricingUnit: "per-person" }],
      { guestCount: 5, discount: 99999 }
    );
    expect(result.discount).toBe(500);
    expect(result.subtotal).toBe(500);
    expect(result.total).toBeGreaterThanOrEqual(0);
  });

  it("honours explicit service and delivery charges", () => {
    const result = calculateMenuPricing(
      [{ name: "Meal", price: 100, pricingUnit: "per-person" }],
      { guestCount: 10, serviceCharge: 0, deliveryFee: 200, taxRate: 0 }
    );
    expect(result.serviceCharge).toBe(0);
    expect(result.deliveryFee).toBe(200);
    expect(result.total).toBe(1200);
  });

  it("treats a zero guest count as one person", () => {
    const result = calculateMenuPricing(
      [{ name: "Meal", price: 100, pricingUnit: "per-person" }],
      { guestCount: 0 }
    );
    expect(result.subtotal).toBe(100);
    expect(result.perPerson).toBe(result.total);
  });
});

describe("evaluateTastingCredit", () => {
  const rules = DEFAULT_TASTING_RULES;

  it("rejects credit before the booking and advance are verified", () => {
    expect(evaluateTastingCredit(rules, 50000, false, false).eligible).toBe(false);
    expect(evaluateTastingCredit(rules, 50000, true, false).eligible).toBe(false);
    expect(evaluateTastingCredit(rules, 50000, false, true).eligible).toBe(false);
  });

  it("rejects credit below the minimum booking value", () => {
    const decision = evaluateTastingCredit(rules, rules.minBookingValue - 1, true, true);
    expect(decision.eligible).toBe(false);
    expect(decision.amount).toBe(0);
    expect(decision.reason).toContain("Minimum booking value");
  });

  it("grants the tasting fee as credit for a verified qualifying booking", () => {
    const decision = evaluateTastingCredit(rules, rules.minBookingValue, true, true);
    expect(decision.eligible).toBe(true);
    expect(decision.amount).toBe(rules.tastingFee);
    expect(decision.expiresAt).not.toBeNull();
    const expiry = new Date(decision.expiresAt as string).getTime();
    expect(expiry).toBeGreaterThan(Date.now());
  });
});

describe("applyCoupon", () => {
  it("applies percentage discounts", () => {
    expect(applyCoupon("percent", 10, 2000)).toBe(200);
  });

  it("caps percentage discounts at maxDiscount", () => {
    expect(applyCoupon("percent", 50, 10000, 1500)).toBe(1500);
  });

  it("applies flat discounts but never above the subtotal", () => {
    expect(applyCoupon("fixed", 500, 2000)).toBe(500);
    expect(applyCoupon("fixed", 5000, 2000)).toBe(2000);
  });
});
