import Icon from "./Icon.jsx";
import { useRef, useState } from "react";
import { downloadBackup, readBackup } from "../utils/backup.js";
import { CURRENCIES, getCategoryNames } from "../utils/constants.js";

// Icons the user can pick for a custom category
const ICON_CHOICES = [
  "tag", "heart", "gift", "bag", "utensils", "navigation", "file",
  "laptop", "briefcase", "home", "globe", "trending", "grid",
];

// Settings page: currency, custom categories, backup, restore, delete all
function Settings({
  transactions,
  budget,
  backupExtras,
  currency,
  onChangeCurrency,
  customCategories,
  onAddCategory,
  onDeleteCategory,
  onRestore,
  onClearAll,
  askConfirm,
  showToast,
  app, // { canInstall, installed, install } from useInstall()
}) {
  const fileInput = useRef(null); // lets our button open the hidden file picker
  const [newCat, setNewCat] = useState({ name: "", icon: "tag", type: "expense" });

  function addCategory(e) {
    e.preventDefault();
    const name = newCat.name.trim();
    if (name === "") return showToast("Please enter a category name.", "error");
    const exists = getCategoryNames().some((n) => n.toLowerCase() === name.toLowerCase());
    if (exists) return showToast("That category already exists.", "error");

    onAddCategory({ ...newCat, name });
    setNewCat({ name: "", icon: "tag", type: newCat.type });
  }

  async function handleFile(e) {
    const file = e.target.files[0];
    e.target.value = ""; // allow picking the same file again later
    if (!file) return;

    try {
      const data = await readBackup(file);
      askConfirm({
        title: "Restore backup?",
        message: `This will replace your current data with ${data.transactions.length} transactions from the file.`,
        confirmText: "Restore",
        onConfirm: () => onRestore(data),
      });
    } catch (err) {
      showToast(err.message, "error");
    }
  }

  return (
    <div className="settings">
      <div className="card">
        <h2 className="with-icon">
          <Icon name="phone" /> Install App
        </h2>
        {app.installed ? (
          <p className="muted">
            <Icon name="check" size={14} /> Installed. It opens like a normal app and works
            offline.
          </p>
        ) : (
          <>
            <p className="muted">
              Add this app to your home screen or desktop. It opens in its own window and works
              without internet.
            </p>
            {app.canInstall ? (
              <button
                className="btn btn-primary"
                onClick={async () => {
                  if (await app.install()) showToast("App installed");
                }}
              >
                <Icon name="download" size={16} /> Install App
              </button>
            ) : (
              <p className="small muted">
                <b>iPhone:</b> tap Share, then "Add to Home Screen". <b>Other browsers:</b> use
                the install icon in the address bar or the browser menu.
              </p>
            )}
          </>
        )}
      </div>

      <div className="card">
        <h2 className="with-icon">
          <Icon name="globe" /> Currency
        </h2>
        <p className="muted">Changes how amounts are shown. It doesn't convert values.</p>
        <select
          aria-label="Currency"
          value={currency}
          onChange={(e) => onChangeCurrency(e.target.value)}
          style={{ maxWidth: 220 }}
        >
          {Object.keys(CURRENCIES).map((code) => (
            <option key={code} value={code}>
              {CURRENCIES[code].symbol} {code}
            </option>
          ))}
        </select>
      </div>

      <div className="card">
        <h2 className="with-icon">
          <Icon name="tag" /> Custom Categories
        </h2>
        <p className="muted">Add your own categories. They appear in every dropdown.</p>

        {/* Pick an icon */}
        <div className="icon-picker" role="group" aria-label="Choose an icon">
          {ICON_CHOICES.map((name) => (
            <button
              key={name}
              type="button"
              className={newCat.icon === name ? "icon-choice active" : "icon-choice"}
              aria-label={name}
              aria-pressed={newCat.icon === name}
              onClick={() => setNewCat({ ...newCat, icon: name })}
            >
              <Icon name={name} size={16} />
            </button>
          ))}
        </div>

        <form className="cat-form" onSubmit={addCategory}>
          <input
            aria-label="Category name"
            placeholder="e.g. Pets"
            maxLength={20}
            value={newCat.name}
            onChange={(e) => setNewCat({ ...newCat, name: e.target.value })}
          />
          <select
            aria-label="Category type"
            value={newCat.type}
            onChange={(e) => setNewCat({ ...newCat, type: e.target.value })}
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
          <button type="submit" className="btn btn-primary with-icon">
            <Icon name="plus" size={16} /> Add
          </button>
        </form>

        {customCategories.length > 0 && (
          <div className="chips">
            {customCategories.map((c) => (
              <span key={c.name} className="tag" style={{ "--tag": c.color }}>
                <Icon name={c.icon} size={13} /> {c.name} · {c.type}
                <button
                  className="chip-x"
                  aria-label={`Delete category ${c.name}`}
                  onClick={() =>
                    askConfirm({
                      title: `Delete "${c.name}"?`,
                      message: "Transactions in this category will show as 'Other'.",
                      onConfirm: () => onDeleteCategory(c.name),
                    })
                  }
                >
                  <Icon name="x" size={13} />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <h2 className="with-icon">
          <Icon name="download" /> Backup
        </h2>
        <p className="muted">
          Download all your data ({transactions.length} transactions) as a file. Keep it safe
          so you can restore it later or move it to another device. (Receipt photos stay on
          this device and are not included.)
        </p>
        <button
          className="btn btn-primary"
          onClick={() => {
            downloadBackup(transactions, budget, backupExtras);
            showToast("Backup downloaded");
          }}
        >
          <Icon name="download" size={16} /> Download Backup
        </button>
      </div>

      <div className="card">
        <h2 className="with-icon">
          <Icon name="upload" /> Restore
        </h2>
        <p className="muted">Load a backup file. This replaces your current data.</p>
        <input
          ref={fileInput}
          type="file"
          accept=".json,application/json"
          onChange={handleFile}
          hidden
        />
        <button className="btn btn-outline" onClick={() => fileInput.current.click()}>
          <Icon name="upload" size={16} /> Choose Backup File
        </button>
      </div>

      <div className="card danger-zone">
        <h2 className="with-icon">
          <Icon name="alert" /> Danger Zone
        </h2>
        <p className="muted">
          Delete all transactions, recurring rules, custom categories and budgets. This cannot be
          undone.
        </p>
        <button
          className="btn btn-danger"
          disabled={
            transactions.length === 0 &&
            backupExtras.recurring.length === 0 &&
            customCategories.length === 0 &&
            Object.keys(backupExtras.categoryBudgets).length === 0
          }
          onClick={() =>
            askConfirm({
              title: "Delete all data?",
              message: "All transactions will be permanently deleted. Download a backup first if you might need them.",
              confirmText: "Delete Everything",
              onConfirm: onClearAll,
            })
          }
        >
          Delete All Data
        </button>
      </div>
    </div>
  );
}

export default Settings;
