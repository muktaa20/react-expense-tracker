import Icon from "./Icon.jsx";
import Logo from "./Logo.jsx";

const PAGES = [
  { id: "dashboard", label: "Dashboard", icon: "home" },
  { id: "expenses", label: "Transactions", icon: "list" },
  { id: "reports", label: "Reports", icon: "chart" },
  { id: "recurring", label: "Recurring", icon: "repeat" },
  { id: "settings", label: "Settings", icon: "settings" },
];

// Top bar with the logo, the page tabs and the theme toggle.
// On phones, the CSS moves the tabs to a bar fixed at the bottom of the screen.
function Navbar({ page, onChangePage, theme, onToggleTheme }) {
  const nextTheme = theme === "light" ? "dark" : "light";

  return (
    <nav className="navbar">
      {/* Logo only (no name). Clicking it goes to the Dashboard. */}
      <button
        className="logo"
        onClick={() => onChangePage("dashboard")}
        aria-label="Expense Tracker – go to Dashboard"
      >
        <Logo size={34} />
      </button>

      <div className="tabs">
        {PAGES.map((p) => (
          <button
            key={p.id}
            className={page === p.id ? "tab active" : "tab"}
            aria-current={page === p.id ? "page" : undefined}
            onClick={() => onChangePage(p.id)}
          >
            <span className="tab-icon" aria-hidden="true">
              <Icon name={p.icon} size={20} />
            </span>
            <span className="tab-label">{p.label}</span>
          </button>
        ))}
      </div>

      <button
        className="theme-btn"
        onClick={onToggleTheme}
        aria-label={`Switch to ${nextTheme} mode`}
        title={`Switch to ${nextTheme} mode`}
      >
        <Icon name={theme === "light" ? "moon" : "sun"} size={18} />
      </button>
    </nav>
  );
}

export default Navbar;
