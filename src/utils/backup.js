// Backup = download all data as a .json file. Restore = read it back.

// extras = { recurring, customCategories, categoryBudgets, currency }
export function downloadBackup(transactions, budget, extras = {}) {
  const data = { app: "expense-tracker", version: 2, transactions, budget, ...extras };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "expense-tracker-backup.json";
  link.click();
  URL.revokeObjectURL(link.href);
}

// Checks that one item looks like a real transaction
function isValidItem(item) {
  return (
    item &&
    typeof item.title === "string" &&
    typeof item.amount === "number" &&
    item.amount >= 0 &&
    typeof item.category === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(item.date)
  );
}

// A recurring rule needs these to work. A broken one is skipped
// (otherwise the monthly check could crash the app).
function isValidRule(rule) {
  return (
    rule &&
    typeof rule.title === "string" &&
    typeof rule.amount === "number" &&
    rule.amount > 0 &&
    typeof rule.category === "string" &&
    Number.isInteger(rule.day) &&
    rule.day >= 1 &&
    rule.day <= 31 &&
    /^\d{4}-\d{2}$/.test(rule.startMonth) &&
    (rule.lastAdded === null || /^\d{4}-\d{2}$/.test(rule.lastAdded))
  );
}

function isValidCategory(cat) {
  return cat && typeof cat.name === "string" && cat.name.trim() !== "" && ["expense", "income"].includes(cat.type);
}

// Keeps only positive number budgets
function cleanBudgets(budgets) {
  const clean = {};
  if (budgets && typeof budgets === "object") {
    Object.keys(budgets).forEach((name) => {
      if (typeof budgets[name] === "number" && budgets[name] > 0) clean[name] = budgets[name];
    });
  }
  return clean;
}

// Reads the chosen file. Returns the data, or throws an error message.
// Older (version 1) backups only have transactions + budget, so the rest gets defaults.
export async function readBackup(file) {
  const text = await file.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("This file is not a valid backup.");
  }

  if (!data || !Array.isArray(data.transactions) || !data.transactions.every(isValidItem)) {
    throw new Error("This file is not an Expense Tracker backup.");
  }

  return {
    transactions: data.transactions.map((item, i) => ({ ...item, id: item.id ?? Date.now() + i })),
    budget: typeof data.budget === "number" && data.budget >= 0 ? data.budget : 5000,
    recurring: Array.isArray(data.recurring)
      ? data.recurring.filter(isValidRule).map((r) => ({ ...r, active: r.active !== false }))
      : [],
    customCategories: Array.isArray(data.customCategories)
      ? data.customCategories
          .filter(isValidCategory)
          .map((c) => ({ ...c, icon: c.icon || "tag", color: c.color || "#94A3B8" }))
      : [],
    categoryBudgets: cleanBudgets(data.categoryBudgets),
    currency: typeof data.currency === "string" ? data.currency : "INR",
  };
}
