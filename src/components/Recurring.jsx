import Icon from "./Icon.jsx";
import { useState } from "react";
import {
  getCategory,
  getCategoryNames,
  currencySymbol,
  formatMoney,
  isIncome,
} from "../utils/constants.js";

function emptyRule() {
  return { type: "expense", title: "", amount: "", category: "Bills", day: 1, note: "" };
}

// "1" -> "1st", "22" -> "22nd"
function ordinal(n) {
  if (n >= 11 && n <= 13) return n + "th";
  return n + (["th", "st", "nd", "rd"][n % 10] || "th");
}

// Recurring page: rules like "Rent ₹10,000 on the 1st of every month"
function Recurring({ rules, onAdd, onToggle, onDelete }) {
  const [form, setForm] = useState(emptyRule);
  const [error, setError] = useState("");

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function changeType(type) {
    setForm({ ...form, type, category: getCategoryNames(type)[0] });
  }

  function handleSubmit(e) {
    e.preventDefault();
    const amount = Number(form.amount);
    const day = Number(form.day);

    if (form.title.trim() === "") return setError("Please enter a title.");
    if (!amount || amount <= 0) return setError("Amount must be more than 0.");
    if (!Number.isInteger(day) || day < 1 || day > 31) return setError("Day must be 1 to 31.");

    onAdd({ ...form, title: form.title.trim(), note: form.note.trim(), amount, day });
    setForm(emptyRule());
    setError("");
  }

  const income = form.type === "income";

  return (
    <div className="grid-2">
      <form className="card" onSubmit={handleSubmit} noValidate>
        <h2>New Recurring Rule</h2>
        <p className="muted small">
          Added automatically every month on the chosen day. For a day like 31, shorter months
          use their last day.
        </p>

        <div className="type-switch" role="group" aria-label="Rule type" style={{ marginTop: 12 }}>
          <button
            type="button"
            className={!income ? "active expense" : ""}
            aria-pressed={!income}
            onClick={() => changeType("expense")}
          >
            Expense
          </button>
          <button
            type="button"
            className={income ? "active income" : ""}
            aria-pressed={income}
            onClick={() => changeType("income")}
          >
            Income
          </button>
        </div>

        <label htmlFor="r-title">Title</label>
        <input
          id="r-title"
          name="title"
          maxLength={60}
          placeholder={income ? "e.g. Salary" : "e.g. House rent"}
          value={form.title}
          onChange={handleChange}
        />

        <div className="row-2">
          <div>
            <label htmlFor="r-amount">Amount ({currencySymbol()})</label>
            <input
              id="r-amount"
              name="amount"
              type="number"
              min="0"
              placeholder="0"
              value={form.amount}
              onChange={handleChange}
            />
          </div>
          <div>
            <label htmlFor="r-day">Day of month</label>
            <input
              id="r-day"
              name="day"
              type="number"
              min="1"
              max="31"
              value={form.day}
              onChange={handleChange}
            />
          </div>
        </div>

        <label htmlFor="r-category">Category</label>
        <select id="r-category" name="category" value={form.category} onChange={handleChange}>
          {getCategoryNames(form.type).map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>

        <label htmlFor="r-note">
          Note <span className="optional">(optional)</span>
        </label>
        <input id="r-note" name="note" maxLength={100} value={form.note} onChange={handleChange} />

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="btn btn-primary btn-block">
          <Icon name="plus" size={16} /> Add Rule
        </button>
      </form>

      <div className="card">
        <h2>Your Rules</h2>
        {rules.length === 0 ? (
          <p className="empty">No recurring rules yet. Try adding your rent or salary.</p>
        ) : (
          <ul className="rule-list">
            {rules.map((rule) => (
              <li key={rule.id} className={"rule " + (rule.active ? "" : "paused")}>
                <div>
                  <p className="rule-title">
                    <span className="with-icon"><Icon name={getCategory(rule.category).icon} size={16} /> {rule.title}</span>
                  </p>
                  <p className="muted small">
                    Every month on the {ordinal(rule.day)}
                    {rule.active ? "" : " · Paused"}
                  </p>
                </div>
                <div className="rule-right">
                  <span className={"money " + (isIncome(rule) ? "text-success" : "")}>
                    {isIncome(rule) ? "+" : "-"}
                    {formatMoney(rule.amount)}
                  </span>
                  <button className="small-btn" onClick={() => onToggle(rule.id)}>
                    <Icon name={rule.active ? "pause" : "play"} size={12} />
                    {rule.active ? " Pause" : " Resume"}
                  </button>
                  <button className="small-btn delete" onClick={() => onDelete(rule)}>
                    <Icon name="trash" size={12} /> Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default Recurring;
