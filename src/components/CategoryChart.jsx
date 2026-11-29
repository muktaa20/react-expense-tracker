import Icon from "./Icon.jsx";
import { getCategory, getCategoryNames, formatMoney } from "../utils/constants.js";

// Simple bar chart made with plain divs (no chart library needed)
function CategoryChart({ expenses }) {
  // 1. Add up the spending for each category
  const totals = getCategoryNames("expense").map((name) => ({
    name,
    total: expenses
      .filter((e) => e.category === name)
      .reduce((sum, e) => sum + e.amount, 0),
  }))
    .filter((c) => c.total > 0) // hide empty categories
    .sort((a, b) => b.total - a.total); // biggest first

  // 2. The biggest category gets a full-width bar
  const max = totals.length > 0 ? totals[0].total : 0;

  return (
    <div className="card">
      <h2>Spending by Category · This Month</h2>

      {totals.length === 0 ? (
        <p className="empty">No spending this month yet.</p>
      ) : (
        totals.map((c) => (
          <div className="chart-row" key={c.name}>
            <span>
              <span className="with-icon"><Icon name={getCategory(c.name).icon} size={15} /> {c.name}</span>
            </span>
            <div className="chart-track">
              <div
                className="chart-fill"
                style={{
                  width: (c.total / max) * 100 + "%",
                  background: getCategory(c.name).color,
                }}
              />
            </div>
            <span className="money right">{formatMoney(c.total)}</span>
          </div>
        ))
      )}
    </div>
  );
}

export default CategoryChart;
