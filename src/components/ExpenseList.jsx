import Icon from "./Icon.jsx";
import { useState, useEffect } from "react";
import ExpenseItem from "./ExpenseItem.jsx";
import { formatMoney, getTotal, isIncome } from "../utils/constants.js";
import { exportToCsv } from "../utils/exportCsv.js";

const PAGE_SIZE = 10;

// Columns you can click to sort by
const COLUMNS = [
  { key: "title", label: "Title" },
  { key: "category", label: "Category" },
  { key: "date", label: "Date" },
  { key: "amount", label: "Amount", right: true },
];

// Compares two items by the chosen column
function compare(a, b, key) {
  if (key === "amount") return a.amount - b.amount;
  return String(a[key]).localeCompare(String(b[key]));
}

// A card with a table of transactions.
// "children" lets us put extra things (like the Filter) above the table.
// "showTools" turns on sorting, totals, export and "Load more".
function ExpenseList({
  title,
  items,
  onEdit,
  onDelete,
  onViewReceipt,
  showTools,
  resetKey, // changes when the filters change
  children,
}) {
  const [sort, setSort] = useState({ key: "date", direction: "desc" });
  const [visible, setVisible] = useState(PAGE_SIZE);

  // When the filters change, go back to showing the first 10.
  // (Adding or deleting a row doesn't reset it, so you keep your place.)
  useEffect(() => setVisible(PAGE_SIZE), [resetKey]);

  // Clicking the same column flips the direction; a new column starts descending
  function changeSort(key) {
    if (!showTools) return;
    const direction = sort.key === key && sort.direction === "desc" ? "asc" : "desc";
    setSort({ key, direction });
  }

  const sorted = showTools
    ? [...items].sort((a, b) => {
        const result = compare(a, b, sort.key);
        return sort.direction === "asc" ? result : -result;
      })
    : items;

  const shown = showTools ? sorted.slice(0, visible) : sorted;

  const income = getTotal(items.filter(isIncome));
  const spent = getTotal(items.filter((t) => !isIncome(t)));

  return (
    <div className="card">
      <div className="list-header">
        <h2>{title}</h2>
        {showTools && (
          <button
            className="btn btn-outline"
            onClick={() => exportToCsv(sorted)}
            disabled={items.length === 0}
          >
            <Icon name="download" size={15} /> Export CSV
          </button>
        )}
      </div>

      {children}

      {items.length === 0 ? (
        <p className="empty">No transactions found. Try adding one or clearing the filters.</p>
      ) : (
        <>
          {showTools && (
            <p className="list-total">
              {items.length} transactions · Income{" "}
              <b className="text-success">{formatMoney(income)}</b> · Spent{" "}
              <b>{formatMoney(spent)}</b>
            </p>
          )}

          {/* Phones hide the column headers, so they get this dropdown to sort instead */}
          {showTools && (
            <select
              className="mobile-sort"
              aria-label="Sort by"
              value={sort.key + "-" + sort.direction}
              onChange={(e) => {
                const [key, direction] = e.target.value.split("-");
                setSort({ key, direction });
              }}
            >
              <option value="date-desc">Newest first</option>
              <option value="date-asc">Oldest first</option>
              <option value="amount-desc">Highest amount</option>
              <option value="amount-asc">Lowest amount</option>
              <option value="title-asc">Title A–Z</option>
              <option value="category-asc">Category A–Z</option>
            </select>
          )}

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {COLUMNS.map((col) => (
                    <th key={col.key} className={col.right ? "right" : ""}>
                      {showTools ? (
                        <button className="sort-btn" onClick={() => changeSort(col.key)}>
                          {col.label}
                          {sort.key === col.key && (sort.direction === "asc" ? " ▲" : " ▼")}
                        </button>
                      ) : (
                        col.label
                      )}
                    </th>
                  ))}
                  <th>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {shown.map((item) => (
                  <ExpenseItem
                    key={item.id}
                    expense={item}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onViewReceipt={onViewReceipt}
                  />
                ))}
              </tbody>
            </table>
          </div>

          {showTools && sorted.length > visible && (
            <button
              className="btn btn-outline load-more"
              onClick={() => setVisible(visible + PAGE_SIZE)}
            >
              Load more ({sorted.length - visible} left)
            </button>
          )}
        </>
      )}
    </div>
  );
}

export default ExpenseList;
