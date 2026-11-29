import Icon from "./Icon.jsx";

const TOAST_ICONS = { success: "check", error: "alert", info: "info" };

// Small message that pops up at the bottom, e.g. "Expense added"
function Toast({ toast }) {
  if (!toast) return null;

  return (
    <div className={"toast " + toast.type} role="status">
      <Icon name={TOAST_ICONS[toast.type] || "info"} size={18} className="toast-icon" />
      {toast.message}
    </div>
  );
}

export default Toast;
