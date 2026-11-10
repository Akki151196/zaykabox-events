export interface PricedItem {
  id?: string | number;
  name: string;
  price: number;
  pricingUnit?: string;
  quantity?: number;
}

export interface PricingOptions {
  guestCount: number;
  serviceCharge?: number;
  deliveryFee?: number;
  taxRate?: number;
  discount?: number;
  advanceRate?: number;
}

export interface PricingResult {
  lines: (PricedItem & { lineTotal: number })[];
  subtotal: number;
  serviceCharge: number;
  deliveryFee: number;
  tax: number;
  discount: number;
  total: number;
  advanceAmount: number;
  perPerson: number;
}

const STAFF_CHARGE_PER_GUEST = 25;

export function lineTotal(item: PricedItem, guestCount: number): number {
  const qty = item.quantity && item.quantity > 0 ? item.quantity : 1;
  switch (item.pricingUnit) {
    case "per-person":
    case "per-plate":
      return Math.round((item.price || 0) * guestCount);
    case "per-serving":
    case "per-kg":
    case "per-counter":
    case "fixed":
      return Math.round((item.price || 0) * qty);
    default:
      return Math.round((item.price || 0) * guestCount);
  }
}

export function calculateMenuPricing(items: PricedItem[], options: PricingOptions): PricingResult {
  const guestCount = Math.max(1, options.guestCount || 1);
  const lines = items.map(item => ({ ...item, lineTotal: lineTotal(item, guestCount) }));
  const foodSubtotal = lines.reduce((sum, item) => sum + item.lineTotal, 0);
  const serviceCharge = options.serviceCharge ?? guestCount * STAFF_CHARGE_PER_GUEST;
  const deliveryFee = options.deliveryFee ?? 0;
  const taxRate = options.taxRate ?? 0.05;
  const discount = Math.max(0, Math.min(options.discount ?? 0, foodSubtotal));
  const taxable = Math.max(0, foodSubtotal - discount + serviceCharge + deliveryFee);
  const tax = Math.round(taxable * taxRate);
  const total = taxable + tax;
  const advanceRate = options.advanceRate ?? 0.3;
  return {
    lines,
    subtotal: foodSubtotal,
    serviceCharge,
    deliveryFee,
    tax,
    discount,
    total,
    advanceAmount: Math.ceil(total * advanceRate),
    perPerson: Math.ceil(total / guestCount),
  };
}

export interface TastingCreditRules {
  tastingFee: number;
  minBookingValue: number;
  creditValidityDays: number;
}

export const DEFAULT_TASTING_RULES: TastingCreditRules = {
  tastingFee: 499,
  minBookingValue: 15000,
  creditValidityDays: 15,
};

export interface TastingCreditDecision {
  eligible: boolean;
  amount: number;
  expiresAt: string | null;
  reason: string;
}

export function evaluateTastingCredit(
  rules: TastingCreditRules,
  bookingTotal: number,
  bookingConfirmed: boolean,
  advancePaid: boolean
): TastingCreditDecision {
  if (!bookingConfirmed || !advancePaid) {
    return { eligible: false, amount: 0, expiresAt: null, reason: "Credit activates only after the event booking and advance payment are verified." };
  }
  if (bookingTotal < rules.minBookingValue) {
    return { eligible: false, amount: 0, expiresAt: null, reason: `Minimum booking value of ₹${rules.minBookingValue} not met.` };
  }
  const expires = new Date(Date.now() + rules.creditValidityDays * 24 * 60 * 60 * 1000);
  return {
    eligible: true,
    amount: rules.tastingFee,
    expiresAt: expires.toISOString().slice(0, 10),
    reason: "Tasting fee is eligible as credit against the final invoice.",
  };
}

export function applyCoupon(discountType: string, discountValue: number, subtotal: number, maxDiscount = 0): number {
  let discount = discountType === "percent"
    ? Math.round(subtotal * (discountValue / 100))
    : Math.round(discountValue);
  if (maxDiscount > 0) discount = Math.min(discount, maxDiscount);
  return Math.max(0, Math.min(discount, subtotal));
}
