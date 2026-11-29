import { useState, useEffect, useRef } from "react";
import Navbar from "./components/Navbar.jsx";
import Summary from "./components/Summary.jsx";
import ExpenseForm from "./components/ExpenseForm.jsx";
import ExpenseList from "./components/ExpenseList.jsx";
import Filter from "./components/Filter.jsx";
import CategoryChart from "./components/CategoryChart.jsx";
import MonthlyChart from "./components/MonthlyChart.jsx";
import CategoryBudgets from "./components/CategoryBudgets.jsx";
import Recurring from "./components/Recurring.jsx";
import Settings from "./components/Settings.jsx";
import Toast from "./components/Toast.jsx";
import ConfirmDialog from "./components/ConfirmDialog.jsx";
import Reports from "./components/Reports.jsx";
import ReceiptViewer from "./components/ReceiptViewer.jsx";
import Icon from "./components/Icon.jsx";
import { loadData, saveData } from "./utils/storage.js";
import { generateDue } from "./utils/recurring.js";
import { saveReceipt, deleteReceipt, clearReceipts } from "./utils/receipts.js";
import { getAllTags } from "./utils/tags.js";
import { useInstall } from "./utils/useInstall.js";
import {
  currentMonth,
  previousMonth,
  today,
  isIncome,
  setCurrency,
  setCustomCategories,
  CUSTOM_COLORS,
} from "./utils/constants.js";

const DEFAULT_FILTER = { type: "All", category: "All", tag: "All", month: "", search: "" };

function App() {
  // ---------- STATE (all the app's data lives here) ----------
  // A "transaction" is either an expense or an income.
  // (Saved under the old "expenses" key so existing data still loads.)
  const [transactions, setTransactions] = useState(() => loadData("expenses", []));
  const [budget, setBudget] = useState(() => loadData("budget", 5000));
  const [categoryBudgets, setCategoryBudgets] = useState(() => loadData("categoryBudgets", {}));
  const [recurring, setRecurring] = useState(() => loadData("recurring", []));
  const [customCategories, setCustomList] = useState(() => loadData("customCategories", []));
  const [currency, setCurrencyCode] = useState(() => loadData("currency", "INR"));
  const [theme, setTheme] = useState(() => loadData("theme", "light"));

  const [page, setPage] = useState("dashboard");
  const [editing, setEditing] = useState(null); // transaction being edited
  const [filter, setFilter] = useState({ ...DEFAULT_FILTER, month: currentMonth() });
  const [toast, setToast] = useState(null); // { message, type }
  const [dialog, setDialog] = useState(null); // { title, message, onConfirm }
  const [viewing, setViewing] = useState(null); // transaction whose receipt is open
  const toastTimer = useRef(null);
  const app = useInstall(); // install button + offline status

  // Tell the helper functions about the user's currency and categories
  // before any child component draws itself.
  setCurrency(currency);
  setCustomCategories(customCategories);

  // ---------- SAVE to localStorage whenever data changes ----------
  useEffect(() => saveData("expenses", transactions), [transactions]);
  useEffect(() => saveData("budget", budget), [budget]);
  useEffect(() => saveData("categoryBudgets", categoryBudgets), [categoryBudgets]);
  useEffect(() => saveData("recurring", recurring), [recurring]);
  useEffect(() => saveData("customCategories", customCategories), [customCategories]);
  useEffect(() => saveData("currency", currency), [currency]);

  // Theme: save it AND put "dark" class on <body> so the CSS switches colors
  useEffect(() => {
    saveData("theme", theme);
    document.body.className = theme;
  }, [theme]);

  // ---------- RECURRING: add any transactions that are due ----------
  useEffect(() => {
    const { newTransactions, updatedRules } = generateDue(recurring, today());
    if (newTransactions.length === 0) return;

    // Skip any that already exist (each has a fixed id like "r123-2026-11")
    setTransactions((list) => {
      const existing = new Set(list.map((t) => String(t.id)));
      const fresh = newTransactions.filter((t) => !existing.has(t.id));
      return fresh.length > 0 ? [...fresh, ...list] : list;
    });
    setRecurring(updatedRules);
    showToast(`${newTransactions.length} recurring transaction(s) added`);
  }, [recurring]);

  // ---------- HELPERS ----------
  function showToast(message, type = "success") {
    setToast({ message, type });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2500);
  }

  function changePage(newPage) {
    setEditing(null); // leaving a page cancels any edit in progress
    setPage(newPage);
  }

  // ---------- TRANSACTIONS ----------
  // "receipt" is an optional photo (Blob). Photos are saved separately in IndexedDB.
  async function addTransaction(item, receipt) {
    const newItem = { ...item, id: Date.now(), hasReceipt: false };
    if (receipt) {
      try {
        await saveReceipt(newItem.id, receipt);
        newItem.hasReceipt = true;
      } catch {
        showToast("Couldn't save the receipt photo", "error");
      }
    }
    setTransactions((list) => [newItem, ...list]);
    showToast(isIncome(item) ? "Income added" : "Expense added");
  }

  // receiptChange = { receipt: new photo or null, removeReceipt: true/false }
  async function updateTransaction(updated, receiptChange = {}) {
    let hasReceipt = !!updated.hasReceipt;
    try {
      if (receiptChange.receipt) {
        await saveReceipt(updated.id, receiptChange.receipt);
        hasReceipt = true;
      } else if (receiptChange.removeReceipt) {
        await deleteReceipt(updated.id);
        hasReceipt = false;
      }
    } catch {
      showToast("Couldn't update the receipt photo", "error");
    }
    const item = { ...updated, hasReceipt };
    setTransactions((list) => list.map((t) => (t.id === item.id ? item : t)));
    setEditing(null);
    showToast("Changes saved");
  }

  function deleteTransaction(item) {
    setDialog({
      title: "Delete transaction?",
      message: `"${item.title}" will be permanently deleted.`,
      onConfirm: () => {
        // use the "updater" form so we always work on the latest list
        setTransactions((list) => list.filter((t) => t.id !== item.id));
        if (item.hasReceipt) deleteReceipt(item.id).catch(() => {});
        if (editing && editing.id === item.id) setEditing(null);
        showToast("Transaction deleted", "info");
      },
    });
  }

  function startEdit(item) {
    setEditing(item);
    setPage("expenses");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ---------- BUDGETS ----------
  function changeBudget(amount) {
    setBudget(amount);
    showToast("Budget updated");
  }

  function changeCategoryBudgets(budgets) {
    setCategoryBudgets(budgets);
    showToast("Category budgets saved");
  }

  // ---------- RECURRING RULES ----------
  function addRule(rule) {
    const newRule = {
      ...rule,
      id: "r" + Date.now(),
      startMonth: currentMonth(),
      lastAdded: null,
      active: true,
    };
    setRecurring([...recurring, newRule]);
    showToast("Recurring rule added");
  }

  function toggleRule(id) {
    setRecurring(
      recurring.map((r) => {
        if (r.id !== id) return r;
        if (r.active) return { ...r, active: false };

        // Resuming: skip the months it was paused (start again from this month)
        const before = previousMonth(currentMonth());
        const lastAdded = r.lastAdded && r.lastAdded > before ? r.lastAdded : before;
        return { ...r, active: true, lastAdded };
      })
    );
  }

  function deleteRule(rule) {
    setDialog({
      title: "Delete recurring rule?",
      message: `"${rule.title}" will stop repeating. Transactions it already added are kept.`,
      onConfirm: () => {
        setRecurring((list) => list.filter((r) => r.id !== rule.id));
        showToast("Rule deleted", "info");
      },
    });
  }

  // ---------- SETTINGS ----------
  function changeCurrency(code) {
    setCurrencyCode(code);
    showToast("Currency changed");
  }

  function addCategory(cat) {
    const color = CUSTOM_COLORS[customCategories.length % CUSTOM_COLORS.length];
    setCustomList([...customCategories, { ...cat, color }]);
    showToast(`Category "${cat.name}" added`);
  }

  function deleteCategory(name) {
    setCustomList(customCategories.filter((c) => c.name !== name));
    const { [name]: removed, ...rest } = categoryBudgets; // drop its budget too
    setCategoryBudgets(rest);
    showToast("Category deleted", "info");
  }

  function restoreBackup(data) {
    setTransactions(data.transactions);
    setBudget(data.budget);
    setRecurring(data.recurring);
    setCustomList(data.customCategories);
    setCategoryBudgets(data.categoryBudgets);
    setCurrencyCode(data.currency);
    setEditing(null);
    showToast(`Restored ${data.transactions.length} transactions`);
  }

  function clearAll() {
    setTransactions([]);
    setBudget(5000);
    setRecurring([]);
    setCustomList([]);
    setCategoryBudgets({});
    setEditing(null);
    clearReceipts().catch(() => {});
    showToast("All data deleted", "info");
  }

  function toggleTheme() {
    setTheme(theme === "light" ? "dark" : "light");
  }

  // ---------- DERIVED DATA (calculated, not stored) ----------
  const thisMonth = transactions.filter((t) => t.date.startsWith(currentMonth()));
  const thisMonthExpenses = thisMonth.filter((t) => !isIncome(t));

  const search = filter.search.trim().toLowerCase();
  const filtered = transactions
    .filter((t) => filter.type === "All" || (filter.type === "income") === isIncome(t))
    .filter((t) => filter.category === "All" || t.category === filter.category)
    .filter((t) => filter.tag === "All" || (t.tags || []).includes(filter.tag))
    .filter((t) => filter.month === "" || t.date.startsWith(filter.month))
    .filter(
      (t) =>
        t.title.toLowerCase().includes(search) ||
        (t.note || "").toLowerCase().includes(search)
    );

  const recent = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  const allTags = getAllTags(transactions);

  // ---------- SCREEN ----------
  return (
    <>
      <Navbar page={page} onChangePage={changePage} theme={theme} onToggleTheme={toggleTheme} />

      {app.offline && (
        <div className="offline-banner" role="status">
          <Icon name="wifiOff" size={15} /> You're offline. Everything still works and is saved
          on this device.
        </div>
      )}

      <main className="container">
        {page === "dashboard" && (
          <>
            <Summary
              transactions={transactions}
              thisMonth={thisMonth}
              budget={budget}
              onChangeBudget={changeBudget}
            />
            <div className="grid-2">
              <ExpenseForm onAdd={addTransaction} allTags={allTags} />
              <CategoryChart expenses={thisMonthExpenses} />
            </div>
            <div className="grid-2 even">
              <MonthlyChart transactions={transactions} />
              <CategoryBudgets
                budgets={categoryBudgets}
                expenses={thisMonthExpenses}
                onSave={changeCategoryBudgets}
              />
            </div>
            <ExpenseList
              title="Recent Transactions"
              items={recent}
              onEdit={startEdit}
              onDelete={deleteTransaction}
              onViewReceipt={setViewing}
            />
          </>
        )}

        {page === "expenses" && (
          <>
            <ExpenseForm
              onAdd={addTransaction}
              onUpdate={updateTransaction}
              editing={editing}
              onCancel={() => setEditing(null)}
              allTags={allTags}
            />
            <ExpenseList
              title="All Transactions"
              items={filtered}
              onEdit={startEdit}
              onDelete={deleteTransaction}
              onViewReceipt={setViewing}
              showTools
              resetKey={JSON.stringify(filter)}
            >
              <Filter
                filter={filter}
                onChange={setFilter}
                onClear={() => setFilter(DEFAULT_FILTER)}
                allTags={allTags}
              />
            </ExpenseList>
          </>
        )}

        {page === "reports" && <Reports transactions={transactions} />}

        {page === "recurring" && (
          <Recurring
            rules={recurring}
            onAdd={addRule}
            onToggle={toggleRule}
            onDelete={deleteRule}
          />
        )}

        {page === "settings" && (
          <Settings
            transactions={transactions}
            budget={budget}
            backupExtras={{ recurring, customCategories, categoryBudgets, currency }}
            currency={currency}
            onChangeCurrency={changeCurrency}
            customCategories={customCategories}
            onAddCategory={addCategory}
            onDeleteCategory={deleteCategory}
            onRestore={restoreBackup}
            onClearAll={clearAll}
            askConfirm={setDialog}
            showToast={showToast}
            app={app}
          />
        )}
      </main>

      <Toast toast={toast} />
      <ReceiptViewer item={viewing} onClose={() => setViewing(null)} />
      <ConfirmDialog dialog={dialog} onClose={() => setDialog(null)} />
    </>
  );
}

export default App;
