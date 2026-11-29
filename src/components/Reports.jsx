import { useState } from "react";
import Icon from "./Icon.jsx";
import { PRESETS, getRange, buildReport } from "../utils/reports.js";
import { getCategory, formatMoney, formatDate, today } from "../utils/constants.js";

// Reports page: pick a date range, see totals and breakdowns, save as PDF
function Reports({ transactions }) {
  const [preset, setPreset] = useState("thisMonth");
  const [custom, setCustom] = useState({ from: "", to: "" });

  const { from, to } = getRange(preset, today(), custom, transactions);
  const report = buildReport(transactions, from, to);

  // The browser's print window has "Save as PDF", so we don't need a PDF library.
  // The CSS hides buttons and the navbar when printing.
  function downloadPdf() {
    window.print();
  }

  return (
    <div className="reports">
      {/* ---- Controls (hidden when printing) ---- */}
      <div className="card no-print">
        <div className="list-header">
          <h2 className="with-icon">
            <Icon name="calendar" /> Date Range
          </h2>
          <button className="btn btn-primary" onClick={downloadPdf} disabled={report.count === 0}>
            <Icon name="printer" size={16} /> Download PDF
          </button>
        </div>

        <div className="preset-row" role="group" aria-label="Date range">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              className={preset === p.id ? "chip active" : "chip"}
              aria-pressed={preset === p.id}
              onClick={() => setPreset(p.id)}
            >
              {p.label}
            </button>
          ))}
        </div>

        {preset === "custom" && (
          <div className="row-2 custom-range">
            <div>
              <label htmlFor="from">From</label>
              <input
                id="from"
                type="date"
                max={today()}
                value={custom.from}
                onChange={(e) => setCustom({ ...custom, from: e.target.value })}
              />
            </div>
            <div>
              <label htmlFor="to">To</label>
              <input
                id="to"
                type="date"
                max={today()}
                value={custom.to}
                onChange={(e) => setCustom({ ...custom, to: e.target.value })}
              />
            </div>
          </div>
        )}
      </div>

      {/* ---- Title (shows at the top of the PDF) ---- */}
      <div className="report-title">
        <h1>Expense Report</h1>
        <p className="muted">
          {formatDate(from)} – {formatDate(to)} · {report.days} days · {report.count} transactions
        </p>
      </div>

      {report.count === 0 ? (
        <div className="card">
          <p className="empty">No transactions in this date range.</p>
        </div>
      ) : (
        <>
          {/* ---- Totals ---- */}
          <div className="stats">
            <div className="card stat">
              <p className="stat-label">Income</p>
              <p className="stat-value text-success">+{formatMoney(report.income)}</p>
            </div>
            <div className="card stat">
              <p className="stat-label">Spent</p>
              <p className="stat-value">{formatMoney(report.spent)}</p>
              <p className="hint muted">
                {report.tax > 0 ? `Incl. tax ${formatMoney(report.tax)}` : "No tax recorded"}
                {report.mileageKm > 0 && ` · ${report.mileageKm} km`}
              </p>
            </div>
            <div className="card stat">
              <p className="stat-label">Net</p>
              <p className={"stat-value " + (report.net < 0 ? "text-danger" : "text-success")}>
                {formatMoney(report.net)}
              </p>
              <p className="hint muted">
                {report.savingsRate === null ? "No income" : `Savings rate ${report.savingsRate}%`}
              </p>
            </div>
            <div className="card stat">
              <p className="stat-label">Average per day</p>
              <p className="stat-value">{formatMoney(Math.round(report.avgPerDay))}</p>
            </div>
          </div>

          <div className="grid-2 even">
            {/* ---- By category ---- */}
            <div className="card">
              <h2>Spending by Category</h2>
              {report.byCategory.length === 0 ? (
                <p className="empty">No expenses in this range.</p>
              ) : (
                <table className="report-table">
                  <thead>
                    <tr>
                      <th>Category</th>
                      <th className="right">Amount</th>
                      <th className="right">Share</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.byCategory.map((c) => (
                      <tr key={c.name}>
                        <td>
                          <span className="with-icon">
                            <Icon name={getCategory(c.name).icon} size={15} /> {c.name}
                          </span>
                          <div className="share-bar">
                            <span
                              style={{ width: c.percent + "%", background: getCategory(c.name).color }}
                            />
                          </div>
                        </td>
                        <td className="right money">{formatMoney(c.total)}</td>
                        <td className="right muted">{c.percent}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* ---- By tag / trip ---- */}
            <div className="card">
              <h2>Spending by Tag</h2>
              {report.byTag.length === 0 ? (
                <p className="empty">
                  No tagged expenses. Add tags like "Goa Trip" to see totals per trip or project.
                </p>
              ) : (
                <table className="report-table">
                  <thead>
                    <tr>
                      <th>Tag</th>
                      <th className="right">Items</th>
                      <th className="right">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.byTag.map((t) => (
                      <tr key={t.name}>
                        <td>
                          <span className="chip small-chip"># {t.name}</span>
                        </td>
                        <td className="right muted">{t.count}</td>
                        <td className="right money">{formatMoney(t.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* ---- Biggest expenses ---- */}
          {report.top.length > 0 && (
            <div className="card">
              <h2>Top 5 Expenses</h2>
              <table className="report-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Date</th>
                    <th className="right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {report.top.map((t) => (
                    <tr key={t.id}>
                      <td>{t.title}</td>
                      <td className="muted">{t.category}</td>
                      <td className="muted nowrap">{formatDate(t.date)}</td>
                      <td className="right money nowrap">{formatMoney(t.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Reports;
