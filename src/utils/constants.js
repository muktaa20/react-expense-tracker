// ============ CATEGORIES ============

// Built-in categories with their icon and color
const BUILT_IN = {
  // Expense categories
  Food: { icon: "utensils", color: "#F97316", type: "expense" },
  Travel: { icon: "navigation", color: "#0EA5E9", type: "expense" },
  Bills: { icon: "file", color: "#8B5CF6", type: "expense" },
  Shopping: { icon: "bag", color: "#EC4899", type: "expense" },
  Health: { icon: "heart", color: "#14B8A6", type: "expense" },
  Other: { icon: "grid", color: "#94A3B8", type: "expense" },

  // Income categories
  Salary: { icon: "briefcase", color: "#16A34A", type: "income" },
  Freelance: { icon: "laptop", color: "#22C55E", type: "income" },
  Gift: { icon: "gift", color: "#84CC16", type: "income" },
  "Other Income": { icon: "trending", color: "#10B981", type: "income" },
};

export const BUILT_IN_NAMES = Object.keys(BUILT_IN);

// Colors given to custom categories, in order
export const CUSTOM_COLORS = ["#EAB308", "#6366F1", "#F43F5E", "#06B6D4", "#A855F7", "#65A30D"];

// The user's own categories. App.jsx calls setCustomCategories() whenever they change.
let custom = {};

export function setCustomCategories(list) {
  custom = {};
  list.forEach((c) => {
    custom[c.name] = c;
  });
}

function allCategories() {
  return { ...BUILT_IN, ...custom };
}

// Info for one category (falls back to "Other" if it was deleted)
export function getCategory(name) {
  return allCategories()[name] || BUILT_IN.Other;
}

export function getCategoryNames(type) {
  const all = allCategories();
  const names = Object.keys(all);
  return type ? names.filter((n) => all[n].type === type) : names;
}

// ============ CURRENCY ============

export const CURRENCIES = {
  INR: { symbol: "₹", locale: "en-IN" },
  USD: { symbol: "$", locale: "en-US" },
  EUR: { symbol: "€", locale: "de-DE" },
  GBP: { symbol: "£", locale: "en-GB" },
};

let currency = "INR"; // App.jsx calls setCurrency() when the user changes it

export function setCurrency(code) {
  currency = CURRENCIES[code] ? code : "INR";
}

export function currencySymbol() {
  return CURRENCIES[currency].symbol;
}

// ₹1,250 style formatting (negative numbers become -₹1,250)
export function formatMoney(amount) {
  const { symbol, locale } = CURRENCIES[currency];
  const text = Math.abs(amount).toLocaleString(locale, { maximumFractionDigits: 2 });
  return (amount < 0 ? "-" : "") + symbol + text;
}

// ============ TRANSACTIONS ============

// Old saved data has no "type", so treat it as an expense
export function isIncome(item) {
  return item.type === "income";
}

// Adds up the "amount" of every item in a list
export function getTotal(list) {
  return list.reduce((sum, item) => sum + item.amount, 0);
}

// ============ DATES ============

// "2026-11-28" -> "28 Nov 2026"
export function formatDate(dateString) {
  return new Date(dateString + "T00:00").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// "2026-11" -> "Nov 26"
export function formatMonth(monthString) {
  return new Date(monthString + "-01T00:00").toLocaleDateString("en-GB", {
    month: "short",
    year: "2-digit",
  });
}

// Today's date as "2026-11-28" (in local time, not UTC)
export function today() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

// Current month as "2026-11"
export function currentMonth() {
  return today().slice(0, 7);
}

// "2026-11" -> "2026-12", "2026-12" -> "2027-01"
export function nextMonth(month) {
  let [year, m] = month.split("-").map(Number);
  m += 1;
  if (m > 12) {
    m = 1;
    year += 1;
  }
  return year + "-" + String(m).padStart(2, "0");
}

// "2026-11" -> "2026-10", "2027-01" -> "2026-12"
export function previousMonth(month) {
  let [year, m] = month.split("-").map(Number);
  m -= 1;
  if (m < 1) {
    m = 12;
    year -= 1;
  }
  return year + "-" + String(m).padStart(2, "0");
}

// The last 6 months as ["2026-06", ..., "2026-11"]
export function lastSixMonths() {
  const months = [];
  const d = new Date();
  d.setDate(1);
  for (let i = 0; i < 6; i++) {
    const m = String(d.getMonth() + 1).padStart(2, "0");
    months.unshift(d.getFullYear() + "-" + m);
    d.setMonth(d.getMonth() - 1);
  }
  return months;
}
