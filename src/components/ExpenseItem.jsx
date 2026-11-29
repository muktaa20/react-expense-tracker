import Icon from "./Icon.jsx";
import { getCategory, formatMoney, formatDate, isIncome } from "../utils/constants.js";
import { formatForeign } from "../utils/extras.js";

// One row in the transactions table (expense or income)
function ExpenseItem({ expense, onEdit, onDelete, onViewReceipt }) {
  const cat = getCategory(expense.category);
  const income = isIncome(expense);

  return (
    // The "cell-..." class names let the CSS turn each row into a card on phones
    <tr>
      <td className="cell-title">
        {expense.title}
        {expense.recurringId && (
          <span className="badge" title="Added automatically by a recurring rule">
            <Icon name="repeat" size={11} /> Recurring
          </span>
        )}
        {expense.note && <div className="note">{expense.note}</div>}
        {/* Extra details: foreign currency, mileage, tax */}
        {(expense.original || expense.mileage || expense.tax > 0) && (
          <div className="note detail">
            {expense.original && (
              <span>
                <Icon name="globe" size={11} />{" "}
                {formatForeign(expense.original.amount, expense.original.currency)} ×{" "}
                {expense.original.rate}
              </span>
            )}
            {expense.mileage && (
              <span>
                <Icon name="navigation" size={11} /> {expense.mileage.km} km ×{" "}
                {formatMoney(expense.mileage.rate)}
              </span>
            )}
            {expense.tax > 0 && <span>incl. tax {formatMoney(expense.tax)}</span>}
          </div>
        )}
        {expense.tags && expense.tags.length > 0 && (
          <div className="item-tags">
            {expense.tags.map((tag) => (
              <span key={tag} className="chip small-chip">
                # {tag}
              </span>
            ))}
          </div>
        )}
      </td>
      <td className="cell-category">
        {/* The CSS mixes this color into a soft tag that works in light and dark mode */}
        <span className="tag" style={{ "--tag": cat.color }}>
          <Icon name={cat.icon} size={13} /> {expense.category}
        </span>
      </td>
      <td className="cell-date muted nowrap">{formatDate(expense.date)}</td>
      <td className={"cell-amount right money nowrap " + (income ? "text-success" : "")}>
        {income ? "+" : "-"}
        {formatMoney(expense.amount)}
      </td>
      <td className="cell-actions right actions">
        {expense.hasReceipt && (
          <button
            className="small-btn"
            onClick={() => onViewReceipt(expense)}
            aria-label={`View receipt for ${expense.title}`}
            title="View receipt"
          >
            <Icon name="paperclip" size={13} />
          </button>
        )}
        <button
          className="small-btn"
          onClick={() => onEdit(expense)}
          aria-label={`Edit ${expense.title}`}
        >
          <Icon name="edit" size={13} /> Edit
        </button>
        <button
          className="small-btn delete"
          onClick={() => onDelete(expense)}
          aria-label={`Delete ${expense.title}`}
        >
          <Icon name="trash" size={13} /> Delete
        </button>
      </td>
    </tr>
  );
}

export default ExpenseItem;
