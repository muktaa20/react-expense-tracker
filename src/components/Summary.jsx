import Icon from "./Icon.jsx";
import { useState } from "react";
import { formatMoney, getTotal, isIncome } from "../utils/constants.js";

// The four cards at the top: balance, income, spent, budget left
function Summary({ transactions, thisMonth, budget, onChangeBudget }) {
  const [isEditing, setIsEditing] = useState(false);
  const [newBudget, setNewBudget] = useState(budget);

  // All-time balance = all income - all expenses
  const totalIncome = getTotal(transactions.filter(isIncome));
  const totalSpent = getTotal(transactions.filter((t) => !isIncome(t)));
  const balance = totalIncome - totalSpent;

  // This month
  const monthIncome = getTotal(thisMonth.filter(isIncome));
  const monthSpent = getTotal(thisMonth.filter((t) => !isIncome(t)));

  // Savings rate = how much of this month's income you kept
  const savingsRate =
    monthIncome > 0 ? Math.round(((monthIncome - monthSpent) / monthIncome) * 100) : null;

  // Budget (only counts this month's spending)
  const left = budget - monthSpent;
  let percent = 0;
  if (budget > 0) percent = Math.round((monthSpent / budget) * 100);
  else if (monthSpent > 0) percent = 100; // no budget but spending = over budget

  let status = "good";
  if (percent >= 100) status = "danger";
  else if (percent >= 80) status = "warning";

  // Always start editing from the real current budget
  function toggleEdit() {
    setNewBudget(budget);
    setIsEditing(!isEditing);
  }

  function saveBudget() {
    const value = Math.max(0, Number(newBudget) || 0);
    onChangeBudget(value);
    setIsEditing(false);
  }

  return (
    <div className="stats">
      <div className="card stat">
        <p className="stat-label">Balance (All time)</p>
        <p className={"stat-value " + (balance < 0 ? "text-danger" : "")}>
          {formatMoney(balance)}
        </p>
      </div>

      <div className="card stat">
        <p className="stat-label">Income · This Month</p>
        <p className="stat-value text-success">+{formatMoney(monthIncome)}</p>
        <p className="hint muted">
          {savingsRate === null
            ? "Add income to see your savings rate"
            : `Savings rate: ${savingsRate}%`}
        </p>
      </div>

      <div className="card stat">
        <p className="stat-label">Spent · This Month</p>
        <p className="stat-value">{formatMoney(monthSpent)}</p>
        <p className="hint muted">{thisMonth.filter((t) => !isIncome(t)).length} expenses</p>
      </div>

      <div className="card stat">
        <div className="stat-row">
          <p className="stat-label">Budget Left · {formatMoney(budget)}</p>
          <button className="link-btn" onClick={toggleEdit}>
            {isEditing ? "Cancel" : "Edit"}
          </button>
        </div>

        {isEditing ? (
          <div className="budget-edit">
            <input
              type="number"
              min="0"
              aria-label="Monthly budget"
              value={newBudget}
              onChange={(e) => setNewBudget(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && saveBudget()}
              autoFocus
            />
            <button className="btn btn-primary" onClick={saveBudget}>
              Save
            </button>
          </div>
        ) : (
          <p className={"stat-value " + (left < 0 ? "text-danger" : "")}>
            {formatMoney(left)}
          </p>
        )}

        <div className="progress">
          <span
            className={"progress-fill " + status}
            style={{ width: Math.min(percent, 100) + "%" }}
          />
        </div>
        <p className={"hint with-icon " + status}>
          {budget > 0 && status !== "good" && <Icon name="alert" size={13} />}
          {budget === 0
            ? "Set a monthly budget to track spending"
            : `${status === "danger" ? "Over budget · " : status === "warning" ? "Almost there · " : ""}${percent}% of budget used`}
        </p>
      </div>
    </div>
  );
}

export default Summary;
