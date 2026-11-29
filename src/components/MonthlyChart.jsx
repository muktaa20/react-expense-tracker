import {
  formatMoney,
  formatMonth,
  getTotal,
  isIncome,
  lastSixMonths,
} from "../utils/constants.js";

// Income vs spending for the last 6 months, drawn with plain divs
function MonthlyChart({ transactions }) {
  // 1. For each month, add up its income and its spending
  const data = lastSixMonths().map((month) => {
    const inMonth = transactions.filter((t) => t.date.startsWith(month));
    return {
      month,
      income: getTotal(inMonth.filter(isIncome)),
      spent: getTotal(inMonth.filter((t) => !isIncome(t))),
    };
  });

  // 2. The tallest bar sets the scale (avoid dividing by 0)
  const max = Math.max(1, ...data.map((d) => Math.max(d.income, d.spent)));

  return (
    <div className="card">
      <div className="list-header">
        <h2>Last 6 Months</h2>
        <div className="legend">
          <span><i className="dot income" /> Income</span>
          <span><i className="dot spent" /> Spent</span>
        </div>
      </div>

      <div className="month-chart">
        {data.map((d) => (
          <div className="month-col" key={d.month}>
            <div className="month-bars">
              <div
                className="month-bar income"
                style={{ height: (d.income / max) * 100 + "%" }}
                title={"Income: " + formatMoney(d.income)}
              />
              <div
                className="month-bar spent"
                style={{ height: (d.spent / max) * 100 + "%" }}
                title={"Spent: " + formatMoney(d.spent)}
              />
            </div>
            <span className="month-label">{formatMonth(d.month)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default MonthlyChart;
