import { useState, useEffect, useRef } from "react";
import Icon from "./Icon.jsx";
import { getCategoryNames, currencySymbol, today } from "../utils/constants.js";
import { parseTags } from "../utils/tags.js";
import { compressImage, getReceipt } from "../utils/receipts.js";
import { loadData, saveData } from "../utils/storage.js";
import {
  FOREIGN_CURRENCIES,
  convertForeign,
  mileageAmount,
  round2,
  validateExtras,
} from "../utils/extras.js";

// How the amount is entered
const AMOUNT_MODES = [
  { id: "normal", label: "Normal" },
  { id: "foreign", label: "Foreign currency" },
  { id: "mileage", label: "Mileage", expenseOnly: true },
];

const MAX_AMOUNT = 10000000; // ₹1 crore

// A function (not a constant) so "today" is always the real today
function emptyForm() {
  return {
    type: "expense",
    title: "",
    amount: "",
    category: "Food",
    date: today(),
    note: "",
    tagsText: "", // tags typed as "Goa Trip, Work"
    tax: "", // tax / GST included in the amount

    // Extra ways to enter the amount
    mode: "normal", // "normal" | "foreign" | "mileage"
    fCurrency: "USD", // foreign currency
    fAmount: "", // amount paid in that currency
    fRate: "", // 1 unit of that currency = this much in your currency
    km: "",
    kmRate: loadData("mileageRate", ""), // remembered from last time
  };
}

// Turns a saved transaction back into form fields (for editing)
function formFromItem(item) {
  const form = { ...emptyForm(), ...item, tagsText: (item.tags || []).join(", ") };
  form.tax = item.tax ? String(item.tax) : "";
  if (item.original) {
    form.mode = "foreign";
    form.fCurrency = item.original.currency;
    form.fAmount = String(item.original.amount);
    form.fRate = String(item.original.rate);
  } else if (item.mileage) {
    form.mode = "mileage";
    form.km = String(item.mileage.km);
    form.kmRate = String(item.mileage.rate);
  }
  return form;
}

// The final amount, depending on how it was entered
function getFinalAmount(form) {
  if (form.mode === "foreign") return convertForeign(form.fAmount || 0, form.fRate || 0);
  if (form.mode === "mileage") return mileageAmount(form.km || 0, form.kmRate || 0);
  return round2(form.amount || 0);
}

// Checks the form and returns an error message, or "" if everything is OK
function validate(form) {
  const amount = Number(form.amount);
  if (form.title.trim() === "") return "Please enter a title.";
  if (!amount || amount <= 0) return "Amount must be more than 0.";
  if (amount > MAX_AMOUNT) return "Amount looks too large. Please check it.";
  if (!form.date) return "Please choose a date.";
  if (form.date > today()) return "Date can't be in the future.";
  return "";
}

// Form to add a new transaction, or edit an existing one
function ExpenseForm({ onAdd, onUpdate, editing, onCancel, allTags = [] }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  // Receipt photo
  const [receipt, setReceipt] = useState(null); // new photo (Blob) picked in this form
  const [preview, setPreview] = useState(null); // URL to show the thumbnail
  const [removeReceipt, setRemoveReceipt] = useState(false); // user removed the old photo
  const fileInput = useRef(null);

  // When "Edit" is clicked, fill the form with that transaction
  useEffect(() => {
    if (editing) {
      setForm(formFromItem(editing));
    } else {
      setForm(emptyForm());
    }
    setError("");
    setReceipt(null);
    setRemoveReceipt(false);
    setPreview(null);

    // Show the existing receipt thumbnail
    let url;
    if (editing && editing.hasReceipt) {
      getReceipt(editing.id).then((blob) => {
        if (blob) {
          url = URL.createObjectURL(blob);
          setPreview(url);
        }
      });
    }
    return () => url && URL.revokeObjectURL(url);
  }, [editing]);

  // One function updates any field, using the input's "name"
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  // Switching type also picks the first category of that type
  function changeType(type) {
    // Mileage only makes sense for expenses
    const mode = type === "income" && form.mode === "mileage" ? "normal" : form.mode;
    setForm({ ...form, type, mode, category: getCategoryNames(type)[0] });
  }

  // Mileage is usually travel, so pick that category automatically
  function changeMode(mode) {
    const category = mode === "mileage" ? "Travel" : form.category;
    setForm({ ...form, mode, category });
  }

  // Clicking a suggested tag adds it to the tags box
  function addTag(tag) {
    const tags = parseTags(form.tagsText);
    if (!tags.includes(tag)) setForm({ ...form, tagsText: [...tags, tag].join(", ") });
  }

  async function handlePhoto(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      const small = await compressImage(file);
      setReceipt(small);
      setRemoveReceipt(false);
      if (preview) URL.revokeObjectURL(preview); // free the old preview's memory
      setPreview(URL.createObjectURL(small));
    } catch (err) {
      setError(err.message);
    }
  }

  function clearPhoto() {
    if (preview) URL.revokeObjectURL(preview);
    setReceipt(null);
    setPreview(null);
    setRemoveReceipt(true);
  }

  function handleSubmit(e) {
    e.preventDefault(); // stop the page from reloading

    const amount = getFinalAmount(form);
    const expenseTax = form.type === "income" ? "" : form.tax; // income has no tax field
    const message =
      validateExtras({ ...form, tax: expenseTax }, amount) || validate({ ...form, amount });
    if (message) return setError(message);

    // Keep only the real transaction fields (drop the form-only helper fields)
    const { tagsText, mode, fCurrency, fAmount, fRate, km, kmRate, tax, ...rest } = form;
    const item = {
      ...rest,
      title: form.title.trim(),
      note: form.note.trim(),
      tags: parseTags(tagsText),
      amount,
      tax: expenseTax === "" ? 0 : round2(expenseTax),
      original:
        mode === "foreign"
          ? { currency: fCurrency, amount: round2(fAmount), rate: Number(fRate) }
          : null,
      mileage: mode === "mileage" ? { km: Number(km), rate: Number(kmRate) } : null,
    };

    if (mode === "mileage") saveData("mileageRate", kmRate); // remember for next time

    if (editing) onUpdate(item, { receipt, removeReceipt });
    else onAdd(item, receipt);

    setForm(emptyForm());
    setReceipt(null);
    setPreview(null);
    setRemoveReceipt(false);
    setError("");
  }

  const categories = getCategoryNames(form.type);
  const isIncome = form.type === "income";
  const currentTags = parseTags(form.tagsText);
  const suggestions = allTags.filter((t) => !currentTags.includes(t)).slice(0, 6);
  const modes = AMOUNT_MODES.filter((m) => !(m.expenseOnly && isIncome));
  const calculated = form.mode !== "normal"; // amount is worked out, not typed

  return (
    <form className="card" onSubmit={handleSubmit} noValidate>
      <h2>{editing ? "Edit Transaction" : "Add Transaction"}</h2>

      {/* Expense / Income switch */}
      <div className="type-switch" role="group" aria-label="Transaction type">
        <button
          type="button"
          className={!isIncome ? "active expense" : ""}
          aria-pressed={!isIncome}
          onClick={() => changeType("expense")}
        >
          Expense
        </button>
        <button
          type="button"
          className={isIncome ? "active income" : ""}
          aria-pressed={isIncome}
          onClick={() => changeType("income")}
        >
          Income
        </button>
      </div>

      <label htmlFor="title">Title</label>
      <input
        id="title"
        name="title"
        maxLength={60}
        placeholder={isIncome ? "e.g. November salary" : "e.g. Pizza with friends"}
        value={form.title}
        onChange={handleChange}
      />

      {/* How to enter the amount */}
      <label>Amount entered as</label>
      <div className="mode-row" role="group" aria-label="Amount entered as">
        {modes.map((m) => (
          <button
            type="button"
            key={m.id}
            className={form.mode === m.id ? "chip active" : "chip"}
            aria-pressed={form.mode === m.id}
            onClick={() => changeMode(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>

      {form.mode === "foreign" && (
        <div className="extra-box">
          <div className="row-3">
            <div>
              <label htmlFor="fCurrency">Currency</label>
              <select id="fCurrency" name="fCurrency" value={form.fCurrency} onChange={handleChange}>
                {FOREIGN_CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="fAmount">Paid ({form.fCurrency})</label>
              <input
                id="fAmount"
                name="fAmount"
                type="number"
                min="0"
                step="0.01"
                placeholder="0"
                value={form.fAmount}
                onChange={handleChange}
              />
            </div>
            <div>
              <label htmlFor="fRate">
                1 {form.fCurrency} = {currencySymbol()}
              </label>
              <input
                id="fRate"
                name="fRate"
                type="number"
                min="0"
                step="0.0001"
                placeholder="e.g. 83.2"
                value={form.fRate}
                onChange={handleChange}
              />
            </div>
          </div>
          <p className="small muted">Use the rate from your bank or card statement.</p>
        </div>
      )}

      {form.mode === "mileage" && (
        <div className="extra-box">
          <div className="row-2">
            <div>
              <label htmlFor="km">Distance (km)</label>
              <input
                id="km"
                name="km"
                type="number"
                min="0"
                step="0.1"
                placeholder="0"
                value={form.km}
                onChange={handleChange}
              />
            </div>
            <div>
              <label htmlFor="kmRate">Rate per km ({currencySymbol()})</label>
              <input
                id="kmRate"
                name="kmRate"
                type="number"
                min="0"
                step="0.01"
                placeholder="e.g. 9"
                value={form.kmRate}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>
      )}

      <div className="row-2">
        <div>
          <label htmlFor="amount">
            {calculated ? "Total" : "Amount"} ({currencySymbol()})
          </label>
          <input
            id="amount"
            name="amount"
            type="number"
            min="0"
            step="0.01"
            placeholder="0"
            value={calculated ? getFinalAmount(form) || "" : form.amount}
            onChange={handleChange}
            readOnly={calculated}
            className={calculated ? "calculated" : ""}
            title={calculated ? "Calculated automatically" : undefined}
          />
        </div>
        <div>
          <label htmlFor="date">Date</label>
          <input
            id="date"
            name="date"
            type="date"
            max={today()}
            value={form.date}
            onChange={handleChange}
          />
        </div>
      </div>

      <label htmlFor="category">Category</label>
      <select id="category" name="category" value={form.category} onChange={handleChange}>
        {categories.map((name) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
      </select>

      {/* Tax (expenses only) */}
      {!isIncome && (
        <>
          <label htmlFor="tax">
            Tax / GST included <span className="optional">(optional)</span>
          </label>
          <input
            id="tax"
            name="tax"
            type="number"
            min="0"
            step="0.01"
            placeholder={`e.g. ${currencySymbol()}54`}
            value={form.tax}
            onChange={handleChange}
          />
        </>
      )}

      {/* Tags */}
      <label htmlFor="tags">
        Tags <span className="optional">(optional, separate with commas)</span>
      </label>
      <input
        id="tags"
        name="tagsText"
        placeholder="e.g. Goa Trip, Work"
        value={form.tagsText}
        onChange={handleChange}
      />
      {suggestions.length > 0 && (
        <div className="tag-suggestions">
          {suggestions.map((tag) => (
            <button type="button" key={tag} className="chip" onClick={() => addTag(tag)}>
              <Icon name="plus" size={11} /> {tag}
            </button>
          ))}
        </div>
      )}

      <label htmlFor="note">
        Note <span className="optional">(optional)</span>
      </label>
      <input
        id="note"
        name="note"
        maxLength={100}
        placeholder="Any extra details"
        value={form.note}
        onChange={handleChange}
      />

      {/* Receipt photo */}
      <label>
        Receipt <span className="optional">(optional)</span>
      </label>
      <input
        ref={fileInput}
        type="file"
        accept="image/*"
        capture="environment" /* opens the back camera on phones */
        onChange={handlePhoto}
        hidden
      />
      {preview ? (
        <div className="receipt-preview">
          <img src={preview} alt="Receipt preview" />
          <div>
            <p className="small muted">Receipt attached</p>
            <div className="receipt-actions">
              <button type="button" className="small-btn" onClick={() => fileInput.current.click()}>
                <Icon name="camera" size={13} /> Change
              </button>
              <button type="button" className="small-btn delete" onClick={clearPhoto}>
                <Icon name="trash" size={13} /> Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          className="btn btn-outline btn-dashed"
          onClick={() => fileInput.current.click()}
        >
          <Icon name="camera" size={16} /> Add receipt photo
        </button>
      )}

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <div className="form-actions">
        <button type="submit" className="btn btn-primary btn-full">
          {!editing && <Icon name="plus" size={16} />}
          {editing ? "Save Changes" : isIncome ? "Add Income" : "Add Expense"}
        </button>
        {editing && (
          <button type="button" className="btn btn-outline" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default ExpenseForm;
