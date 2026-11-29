import { describe, it, expect } from "vitest";
import { readBackup } from "./backup.js";

// Pretend to be a file the user picked
function fakeFile(text) {
  return { text: async () => text };
}

const item = { title: "Pizza", amount: 300, category: "Food", date: "2026-11-28" };

describe("readBackup", () => {
  it("loads a valid backup", async () => {
    const file = fakeFile(JSON.stringify({ transactions: [item], budget: 3000, currency: "USD" }));
    const data = await readBackup(file);
    expect(data.transactions).toHaveLength(1);
    expect(data.budget).toBe(3000);
    expect(data.currency).toBe("USD");
  });

  it("fills in defaults for an old (version 1) backup", async () => {
    const data = await readBackup(fakeFile(JSON.stringify({ transactions: [item] })));
    expect(data.budget).toBe(5000);
    expect(data.recurring).toEqual([]);
    expect(data.customCategories).toEqual([]);
    expect(data.categoryBudgets).toEqual({});
  });

  it("rejects a file that is not JSON", async () => {
    await expect(readBackup(fakeFile("hello"))).rejects.toThrow("not a valid backup");
  });

  it("rejects JSON that is not a backup", async () => {
    await expect(readBackup(fakeFile('{"x":1}'))).rejects.toThrow("not an Expense Tracker backup");
    await expect(readBackup(fakeFile("null"))).rejects.toThrow("not an Expense Tracker backup");
  });

  it("skips broken recurring rules, categories and budgets instead of crashing", async () => {
    const goodRule = {
      id: "r1", title: "Rent", amount: 100, category: "Bills", type: "expense",
      day: 1, startMonth: "2026-01", lastAdded: null, active: true,
    };
    const file = fakeFile(
      JSON.stringify({
        transactions: [item],
        recurring: [goodRule, { title: "Broken" }, { ...goodRule, day: 40 }],
        customCategories: [{ name: "Pets", type: "expense" }, { name: "" }, { type: "x" }],
        categoryBudgets: { Food: 3000, Bad: "lots", Neg: -5 },
      })
    );
    const data = await readBackup(file);
    expect(data.recurring).toHaveLength(1);
    expect(data.customCategories).toEqual([
      { name: "Pets", type: "expense", icon: "tag", color: "#94A3B8" },
    ]);
    expect(data.categoryBudgets).toEqual({ Food: 3000 });
  });

  it("rejects a negative amount", async () => {
    const file = fakeFile(JSON.stringify({ transactions: [{ ...item, amount: -5 }] }));
    await expect(readBackup(file)).rejects.toThrow();
  });

  it("rejects a broken transaction", async () => {
    const file = fakeFile(JSON.stringify({ transactions: [{ title: "No amount" }] }));
    await expect(readBackup(file)).rejects.toThrow();
  });
});
