import { nextMonth } from "./constants.js";

// How many days a month has. "2026-02" -> 28
function daysInMonth(month) {
  const [year, m] = month.split("-").map(Number);
  return new Date(year, m, 0).getDate();
}

// The date a rule falls on in a given month.
// Day 31 in a 30-day month becomes the 30th.
export function dueDate(month, day) {
  const realDay = Math.min(day, daysInMonth(month));
  return month + "-" + String(realDay).padStart(2, "0");
}

/*
  A recurring "rule" looks like:
  { id, title, amount, category, type, note, day: 5,
    startMonth: "2026-09", lastAdded: "2026-10" or null, active: true }

  This function finds every month a rule should have been added
  (from the month after lastAdded up to today) and creates those transactions.
  It does NOT change anything itself. It returns the new data, which makes it easy to test.
*/
export function generateDue(rules, todayDate) {
  const thisMonth = todayDate.slice(0, 7);
  const newTransactions = [];

  const updatedRules = rules.map((rule) => {
    if (!rule.active) return rule;

    let month = rule.lastAdded ? nextMonth(rule.lastAdded) : rule.startMonth;
    let lastAdded = rule.lastAdded;

    // Walk month by month until we reach a date that is still in the future
    while (month <= thisMonth) {
      const date = dueDate(month, rule.day);
      if (date > todayDate) break; // not due yet this month

      newTransactions.push({
        id: `${rule.id}-${month}`, // same rule + month = same id, so never added twice
        recurringId: rule.id,
        type: rule.type,
        title: rule.title,
        amount: rule.amount,
        category: rule.category,
        note: rule.note || "",
        date,
      });

      lastAdded = month;
      month = nextMonth(month);
    }

    return lastAdded === rule.lastAdded ? rule : { ...rule, lastAdded };
  });

  return { newTransactions, updatedRules };
}
