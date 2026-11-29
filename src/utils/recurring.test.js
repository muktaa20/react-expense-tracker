import { describe, it, expect } from "vitest";
import { generateDue, dueDate } from "./recurring.js";

// A sample rule: rent on the 5th of every month
const rent = {
  id: "r1",
  title: "Rent",
  amount: 10000,
  category: "Bills",
  type: "expense",
  day: 5,
  startMonth: "2026-09",
  lastAdded: null,
  active: true,
};

describe("dueDate", () => {
  it("uses the chosen day", () => {
    expect(dueDate("2026-11", 5)).toBe("2026-11-05");
  });

  it("uses the last day when the month is shorter", () => {
    expect(dueDate("2026-02", 31)).toBe("2026-02-28");
    expect(dueDate("2028-02", 31)).toBe("2028-02-29"); // leap year
    expect(dueDate("2026-04", 31)).toBe("2026-04-30");
  });
});

describe("generateDue", () => {
  it("adds every missed month up to today", () => {
    const { newTransactions, updatedRules } = generateDue([rent], "2026-11-28");
    expect(newTransactions.map((t) => t.date)).toEqual([
      "2026-09-05",
      "2026-10-05",
      "2026-11-05",
    ]);
    expect(updatedRules[0].lastAdded).toBe("2026-11");
  });

  it("does not add this month before the day arrives", () => {
    const { newTransactions } = generateDue([rent], "2026-09-04");
    expect(newTransactions).toHaveLength(0);
  });

  it("does not add anything twice", () => {
    const first = generateDue([rent], "2026-11-28");
    const second = generateDue(first.updatedRules, "2026-11-28");
    expect(second.newTransactions).toHaveLength(0);
  });

  it("gives each month a fixed id", () => {
    const { newTransactions } = generateDue([rent], "2026-09-30");
    expect(newTransactions[0].id).toBe("r1-2026-09");
    expect(newTransactions[0].recurringId).toBe("r1");
  });

  it("skips paused rules", () => {
    const paused = { ...rent, active: false };
    expect(generateDue([paused], "2026-11-28").newTransactions).toHaveLength(0);
  });

  it("works across the new year", () => {
    const rule = { ...rent, startMonth: "2026-12" };
    const { newTransactions } = generateDue([rule], "2027-01-10");
    expect(newTransactions.map((t) => t.date)).toEqual(["2026-12-05", "2027-01-05"]);
  });
});
