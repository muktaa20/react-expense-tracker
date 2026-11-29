import { describe, it, expect } from "vitest";
import { convertForeign, mileageAmount, round2, formatForeign, validateExtras } from "./extras.js";

describe("calculations", () => {
  it("converts a foreign amount with the exchange rate", () => {
    expect(convertForeign(50, 83.2)).toBe(4160);
    expect(convertForeign("12.5", "90.37")).toBe(1129.63);
  });

  it("works out mileage", () => {
    expect(mileageAmount(120, 9)).toBe(1080);
    expect(mileageAmount(12.5, 8.5)).toBe(106.25);
  });

  it("rounds to 2 decimals", () => {
    expect(round2(1.005)).toBe(1.01);
    expect(round2(10)).toBe(10);
  });

  it("formats foreign money with its own symbol", () => {
    expect(formatForeign(50, "USD")).toBe("$50.00");
    expect(formatForeign(5, "XX")).toBe("XX 5"); // invalid code falls back
  });
});

describe("validateExtras", () => {
  const ok = { mode: "normal", tax: "" };

  it("accepts a normal amount with no tax", () => {
    expect(validateExtras(ok, 100)).toBe("");
  });

  it("needs amount and rate for foreign currency", () => {
    expect(validateExtras({ ...ok, mode: "foreign", fAmount: "", fRate: "80" }, 0)).toMatch(/other currency/);
    expect(validateExtras({ ...ok, mode: "foreign", fAmount: "5", fRate: "0" }, 0)).toMatch(/exchange rate/);
    expect(validateExtras({ ...ok, mode: "foreign", fAmount: "5", fRate: "80" }, 400)).toBe("");
  });

  it("needs km and rate for mileage", () => {
    expect(validateExtras({ ...ok, mode: "mileage", km: "0", kmRate: "9" }, 0)).toMatch(/distance/);
    expect(validateExtras({ ...ok, mode: "mileage", km: "10", kmRate: "" }, 0)).toMatch(/rate per km/);
  });

  it("checks tax is between 0 and the total", () => {
    expect(validateExtras({ ...ok, tax: "-1" }, 100)).toMatch(/negative/);
    expect(validateExtras({ ...ok, tax: "150" }, 100)).toMatch(/more than/);
    expect(validateExtras({ ...ok, tax: "18" }, 100)).toBe("");
  });
});
