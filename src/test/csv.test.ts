import { describe, expect, it } from "vitest";
import { normalizeHeader, parseCsv } from "@/lib/csv";

describe("parseCsv", () => {
  it("parses a simple header and rows", () => {
    expect(parseCsv("name,category,price\nPaneer Tikka,Starters,250\nDal Makhani,Main Course,220")).toEqual([
      ["name", "category", "price"],
      ["Paneer Tikka", "Starters", "250"],
      ["Dal Makhani", "Main Course", "220"],
    ]);
  });

  it("handles quoted commas, newlines and escaped quotes", () => {
    const csv = 'name,description\n"Dal, Makhani","Rich ""creamy""\nslow cooked"';
    expect(parseCsv(csv)).toEqual([
      ["name", "description"],
      ["Dal, Makhani", 'Rich "creamy"\nslow cooked'],
    ]);
  });

  it("strips a BOM and handles CRLF endings", () => {
    expect(parseCsv("\uFEFFname,price\r\nKebab,300\r\n")).toEqual([
      ["name", "price"],
      ["Kebab", "300"],
    ]);
  });

  it("ignores blank lines", () => {
    expect(parseCsv("name\n\nA\n\n")).toEqual([["name"], ["A"]]);
  });
});

describe("normalizeHeader", () => {
  it("matches column labels regardless of case, spaces or punctuation", () => {
    expect(normalizeHeader("Price Per Person (₹)")).toBe("priceperperson");
    expect(normalizeHeader("is_veg")).toBe("isveg");
    expect(normalizeHeader("Category")).toBe(normalizeHeader("category"));
  });
});
