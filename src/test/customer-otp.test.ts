import { describe, expect, it } from "vitest";
import { normalizeIndianPhone } from "../../server/customerOtp";

describe("normalizeIndianPhone", () => {
  it("accepts a 10-digit mobile number", () => {
    expect(normalizeIndianPhone("9876543210")).toBe("9876543210");
  });

  it("strips spaces, dashes and a +91 country code", () => {
    expect(normalizeIndianPhone("+91 98765-43210")).toBe("9876543210");
    expect(normalizeIndianPhone("919876543210")).toBe("9876543210");
  });

  it("drops a leading trunk zero", () => {
    expect(normalizeIndianPhone("09876543210")).toBe("9876543210");
  });

  it("rejects numbers that are not Indian mobiles", () => {
    expect(normalizeIndianPhone("")).toBeNull();
    expect(normalizeIndianPhone("12345")).toBeNull();
    expect(normalizeIndianPhone("+1 415 555 0100")).toBeNull();
  });
});
