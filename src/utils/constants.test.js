import { describe, it, expect, afterEach } from "vitest";
import {
  formatMoney,
  formatDate,
  getTotal,
  isIncome,
  nextMonth,
  previousMonth,
  lastSixMonths,
  currentMonth,
  setCurrency,
  setCustomCategories,
  getCategory,
  getCategoryNames,
} from "./constants.js";

afterEach(() => {
  setCurrency("INR");
  setCustomCategories([]);
});

describe("money", () => {
  it("formats rupees the Indian way", () => {
    expect(formatMoney(125000)).toBe("₹1,25,000");
  });

  it("puts the minus sign before the symbol", () => {
    expect(formatMoney(-500)).toBe("-₹500");
  });

  it("uses the chosen currency", () => {
    setCurrency("USD");
    expect(formatMoney(1500)).toBe("$1,500");
  });

  it("falls back to INR for an unknown currency", () => {
    setCurrency("XYZ");
    expect(formatMoney(10)).toBe("₹10");
  });

  it("adds up amounts", () => {
    expect(getTotal([{ amount: 10 }, { amount: 5.5 }])).toBe(15.5);
    expect(getTotal([])).toBe(0);
  });
});

describe("dates", () => {
  it("formats a date", () => {
    expect(formatDate("2026-11-28")).toBe("28 Nov 2026");
  });

  it("moves between months and years", () => {
    expect(nextMonth("2026-11")).toBe("2026-12");
    expect(nextMonth("2026-12")).toBe("2027-01");
    expect(previousMonth("2027-01")).toBe("2026-12");
  });

  it("lists the last 6 months ending with this month", () => {
    const months = lastSixMonths();
    expect(months).toHaveLength(6);
    expect(months[5]).toBe(currentMonth());
  });
});

describe("categories", () => {
  it("treats old data without a type as an expense", () => {
    expect(isIncome({})).toBe(false);
    expect(isIncome({ type: "income" })).toBe(true);
  });

  it("splits categories by type", () => {
    expect(getCategoryNames("income")).toContain("Salary");
    expect(getCategoryNames("expense")).not.toContain("Salary");
  });

  it("includes custom categories", () => {
    setCustomCategories([{ name: "Pets", icon: "heart", color: "#EAB308", type: "expense" }]);
    expect(getCategoryNames("expense")).toContain("Pets");
    expect(getCategory("Pets").icon).toBe("heart");
  });

  it("shows a deleted category as 'Other'", () => {
    expect(getCategory("Deleted Thing").icon).toBe(getCategory("Other").icon);
  });
});
