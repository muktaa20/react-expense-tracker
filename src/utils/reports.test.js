import { describe, it, expect } from "vitest";
import { getRange, buildReport, daysBetween } from "./reports.js";

const TODAY = "2026-11-28";

const data = [
  { id: 1, type: "income", title: "Salary", amount: 50000, category: "Salary", date: "2026-11-01" },
  { id: 2, type: "expense", title: "Rent", amount: 15000, category: "Bills", date: "2026-11-02" },
  { id: 3, type: "expense", title: "Hotel", amount: 6000, category: "Travel", date: "2026-11-10", tags: ["Goa Trip"] },
  { id: 4, type: "expense", title: "Dinner", amount: 1500, category: "Food", date: "2026-11-11", tags: ["Goa Trip", "Friends"] },
  { id: 5, type: "expense", title: "Old one", amount: 999, category: "Food", date: "2026-10-15" },
];

describe("getRange", () => {
  it("this month runs from the 1st to today", () => {
    expect(getRange("thisMonth", TODAY)).toEqual({ from: "2026-11-01", to: TODAY });
  });

  it("last month covers the whole month", () => {
    expect(getRange("lastMonth", TODAY)).toEqual({ from: "2026-10-01", to: "2026-10-31" });
    expect(getRange("lastMonth", "2026-03-05")).toEqual({ from: "2026-02-01", to: "2026-02-28" });
  });

  it("last month works in January", () => {
    expect(getRange("lastMonth", "2027-01-10")).toEqual({ from: "2026-12-01", to: "2026-12-31" });
  });

  it("last 3 months includes this month", () => {
    expect(getRange("last3", TODAY).from).toBe("2026-09-01");
  });

  it("this year starts on 1 January", () => {
    expect(getRange("thisYear", TODAY).from).toBe("2026-01-01");
  });

  it("all time starts at the oldest transaction", () => {
    expect(getRange("all", TODAY, {}, data).from).toBe("2026-10-15");
  });

  it("custom swaps dates picked the wrong way round", () => {
    expect(getRange("custom", TODAY, { from: "2026-11-20", to: "2026-11-01" })).toEqual({
      from: "2026-11-01",
      to: "2026-11-20",
    });
  });
});

describe("buildReport", () => {
  const report = buildReport(data, "2026-11-01", "2026-11-30");

  it("only counts transactions inside the range", () => {
    expect(report.count).toBe(4);
  });

  it("adds up income, spending and net", () => {
    expect(report.income).toBe(50000);
    expect(report.spent).toBe(22500);
    expect(report.net).toBe(27500);
    expect(report.savingsRate).toBe(55);
  });

  it("works out the average spend per day", () => {
    expect(report.days).toBe(30);
    expect(report.avgPerDay).toBe(750);
  });

  it("groups spending by category, biggest first, with percentages", () => {
    expect(report.byCategory.map((c) => c.name)).toEqual(["Bills", "Travel", "Food"]);
    expect(report.byCategory[0].percent).toBe(67);
  });

  it("groups spending by tag", () => {
    const goa = report.byTag.find((t) => t.name === "Goa Trip");
    expect(goa.total).toBe(7500);
    expect(goa.count).toBe(2);
  });

  it("lists the biggest expenses (not income)", () => {
    expect(report.top[0].title).toBe("Rent");
    expect(report.top.every((t) => t.type !== "income")).toBe(true);
  });

  it("adds up tax and mileage", () => {
    const items = [
      { id: 1, title: "Cab", amount: 1080, category: "Travel", date: "2026-11-05", tax: 54, mileage: { km: 120, rate: 9 } },
      { id: 2, title: "Lunch", amount: 500, category: "Food", date: "2026-11-06", tax: 25 },
      { id: 3, type: "income", title: "Pay", amount: 900, category: "Salary", date: "2026-11-06", tax: 99 },
    ];
    const r = buildReport(items, "2026-11-01", "2026-11-30");
    expect(r.tax).toBe(79); // income tax is not counted
    expect(r.mileageKm).toBe(120);
  });

  it("has no savings rate without income", () => {
    expect(buildReport(data, "2026-10-01", "2026-10-31").savingsRate).toBeNull();
  });
});

describe("daysBetween", () => {
  it("counts both ends", () => {
    expect(daysBetween("2026-11-01", "2026-11-01")).toBe(1);
    expect(daysBetween("2026-02-01", "2026-02-28")).toBe(28);
  });
});
