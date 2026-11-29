import { isIncome, getTotal, previousMonth } from "./constants.js";

export const PRESETS = [
  { id: "thisMonth", label: "This month" },
  { id: "lastMonth", label: "Last month" },
  { id: "last3", label: "Last 3 months" },
  { id: "thisYear", label: "This year" },
  { id: "all", label: "All time" },
  { id: "custom", label: "Custom" },
];

// Last day of a month: "2026-02" -> "2026-02-28"
function monthEnd(month) {
  const [y, m] = month.split("-").map(Number);
  return month + "-" + String(new Date(y, m, 0).getDate()).padStart(2, "0");
}

// Turns a preset into a { from, to } date range (both "YYYY-MM-DD", inclusive)
export function getRange(preset, todayDate, custom = {}, transactions = []) {
  const month = todayDate.slice(0, 7);

  switch (preset) {
    case "thisMonth":
      return { from: month + "-01", to: todayDate };
    case "lastMonth": {
      const last = previousMonth(month);
      return { from: last + "-01", to: monthEnd(last) };
    }
    case "last3":
      return { from: previousMonth(previousMonth(month)) + "-01", to: todayDate };
    case "thisYear":
      return { from: todayDate.slice(0, 4) + "-01-01", to: todayDate };
    case "all": {
      const first = transactions.reduce((min, t) => (t.date < min ? t.date : min), todayDate);
      return { from: first, to: todayDate };
    }
    default: {
      // custom: swap if the user picked them the wrong way round
      const from = custom.from || todayDate;
      const to = custom.to || todayDate;
      return from <= to ? { from, to } : { from: to, to: from };
    }
  }
}

// Number of days in a range, counting both ends
export function daysBetween(from, to) {
  const ms = new Date(to + "T00:00") - new Date(from + "T00:00");
  return Math.round(ms / 86400000) + 1;
}

// Groups items by a key and returns [{ name, total, count, percent }], biggest first
function groupTotals(items, getKeys) {
  const map = {};
  items.forEach((item) => {
    getKeys(item).forEach((key) => {
      if (!map[key]) map[key] = { name: key, total: 0, count: 0 };
      map[key].total += item.amount;
      map[key].count += 1;
    });
  });
  const all = getTotal(items);
  return Object.values(map)
    .map((g) => ({ ...g, percent: all > 0 ? Math.round((g.total / all) * 100) : 0 }))
    .sort((a, b) => b.total - a.total);
}

// Everything the Reports page shows, for one date range
export function buildReport(transactions, from, to) {
  const inRange = transactions.filter((t) => t.date >= from && t.date <= to);
  const expenses = inRange.filter((t) => !isIncome(t));
  const incomeItems = inRange.filter(isIncome);

  const income = getTotal(incomeItems);
  const spent = getTotal(expenses);
  const days = daysBetween(from, to);

  return {
    from,
    to,
    days,
    count: inRange.length,
    income,
    spent,
    net: income - spent,
    tax: expenses.reduce((sum, t) => sum + (t.tax || 0), 0),
    mileageKm: expenses.reduce((sum, t) => sum + (t.mileage ? t.mileage.km : 0), 0),
    avgPerDay: days > 0 ? spent / days : 0,
    savingsRate: income > 0 ? Math.round(((income - spent) / income) * 100) : null,
    byCategory: groupTotals(expenses, (t) => [t.category]),
    byTag: groupTotals(
      expenses.filter((t) => t.tags && t.tags.length > 0),
      (t) => t.tags
    ),
    top: [...expenses].sort((a, b) => b.amount - a.amount).slice(0, 5),
  };
}
