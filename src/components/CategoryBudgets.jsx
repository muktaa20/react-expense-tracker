import Icon from "./Icon.jsx";
import { useState } from "react";
import { getCategory, getCategoryNames, formatMoney, getTotal } from "../utils/constants.js";

// Dashboard card: a budget for each category, e.g. Food ≤ ₹3,000
function CategoryBudgets({ budgets, expenses, onSave }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState({});

  const names = getCategoryNames("expense");
  const withBudget = names.filter((name) => budgets[name] > 0);

  function startEdit() {
    setDraft({ ...budgets });
    setIsEditing(true);
  }

  function save() {
    // Keep only positive numbers
    const clean = {};
    names.forEach((name) => {
      const value = Number(draft[name]);
      if (value > 0) clean[name] = value;
    });
    onSave(clean);
    setIsEditing(false);
  }

  return (
    <div className="card">
      <div className="list-header">
        <h2>Category Budgets · This Month</h2>
        <button className="link-btn" onClick={isEditing ? () => setIsEditing(false) : startEdit}>
          {isEditing ? "Cancel" : "Edit"}
        </button>
      </div>

      {isEditing ? (
        <>
          <p className="muted small">Leave empty for no limit.</p>
          <div className="budget-grid">
            {names.map((name) => (
              <div key={name}>
                <label htmlFor={"budget-" + name}>
                  {name}
                </label>
                <input
                  id={"budget-" + name}
                  type="number"
                  min="0"
                  placeholder="No limit"
                  value={draft[name] ?? ""}
                  onChange={(e) => setDraft({ ...draft, [name]: e.target.value })}
                />
              </div>
            ))}
          </div>
          <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={save}>
            Save Budgets
          </button>
        </>
      ) : withBudget.length === 0 ? (
        <p className="empty">
          No category budgets yet.{" "}
          <button className="link-btn" onClick={startEdit}>
            Set one
          </button>
        </p>
      ) : (
        withBudget.map((name) => {
          const spent = getTotal(expenses.filter((e) => e.category === name));
          const limit = budgets[name];
          const percent = Math.round((spent / limit) * 100);
          const status = percent >= 100 ? "danger" : percent >= 80 ? "warning" : "good";

          return (
            <div className="cat-budget" key={name}>
              <div className="stat-row">
                <span>
                  <span className="with-icon"><Icon name={getCategory(name).icon} size={15} /> {name}</span>
                </span>
                <span className={"small " + (status === "danger" ? "text-danger" : "muted")}>
                  <b>{formatMoney(spent)}</b> / {formatMoney(limit)}
                </span>
              </div>
              <div className="progress">
                <span
                  className={"progress-fill " + status}
                  style={{ width: Math.min(percent, 100) + "%" }}
                />
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

export default CategoryBudgets;
