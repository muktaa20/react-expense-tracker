# 💰 Personal Expense Tracker

A clean, responsive web app to track income and expenses, set a monthly budget, and see where your money goes.

**🔗 Live demo:** https://muktaa20.github.io/react-expense-tracker/

[![Test & Deploy](https://github.com/muktaa20/react-expense-tracker/actions/workflows/deploy.yml/badge.svg)](https://github.com/muktaa20/react-expense-tracker/actions/workflows/deploy.yml)

> Open the link on your phone and choose **Settings → Install App** (or **Share → Add to Home Screen** on iPhone) to use it like a normal app, even offline.

<!-- Add a screenshot: save it as screenshots/dashboard.png, then remove these comment marks
![Dashboard screenshot](screenshots/dashboard.png)
-->

## ✨ Features

- **Income & expenses:** add, edit and delete transactions
- **Balance:** all-time balance plus this month's income and spending
- **Monthly budget:** a progress bar that turns green, amber or red as you spend
- **Category chart:** see this month's spending by category
- **6-month trend:** income vs spending, month by month
- **Receipt photos:** attach a photo (camera on phones), compressed and stored in IndexedDB
- **Tags & trips:** label expenses like "Goa Trip", filter by tag, and see totals per tag
- **Reports:** any date range (this month, last month, last 3 months, this year, custom) with category, tag and top-expense breakdowns, plus **PDF download**
- **Installable & offline (PWA):** install to the home screen or desktop; works with no internet
- **Foreign currency:** enter $50 at 83.2 and the amount in your currency is calculated
- **Mileage:** enter km × rate per km (rate is remembered)
- **Tax / GST:** record tax included in an expense; Reports show total tax paid
- **Recurring transactions:** rent, salary and subscriptions are added automatically every month (with pause/resume)
- **Per-category budgets:** e.g. Food ≤ ₹3,000, with progress bars
- **Custom categories:** add your own with an icon
- **Currency choice:** ₹, $, € or £
- **Tested:** 54 automated tests with Vitest (`npm test`)
- **Savings rate:** how much of this month's income you kept
- **Filters:** by type, category and month, search (title and note), and "Clear filters"
- **Sortable table:** click any column header, with "Load more" for long lists
- **Notes:** optional details on each transaction
- **Smart form checks:** no empty titles, zero or huge amounts, or future dates
- **Export to CSV:** download your filtered transactions
- **Backup & restore:** download all data as JSON and load it back, with a "Delete all data" option
- **Toast messages & confirm dialog:** clear feedback for every action
- **Accessible:** labelled inputs, keyboard focus outlines, Escape closes dialogs
- **Light / dark mode:** your choice is remembered
- **Saved data:** everything is stored in the browser (localStorage)
- **Responsive:** works on mobile, tablet and desktop

## 🛠 Built With

- **React 18** (function components, `useState`, `useEffect`)
- **JavaScript (ES6+)**
- **Plain CSS** with CSS variables for theming
- **Vite** for development and builds
- No UI or chart libraries; the charts are built with plain HTML and CSS

## 📁 Project Structure

```
src/
├── App.jsx                 # all app data (state) and functions
├── main.jsx                # entry point
├── index.css               # all styles + light/dark color palettes
├── components/
│   ├── Navbar.jsx          # page tabs + theme toggle
│   ├── Summary.jsx         # balance, income, spent, budget cards
│   ├── ExpenseForm.jsx     # add / edit form with Expense/Income switch
│   ├── ExpenseList.jsx     # table + totals + CSV export
│   ├── ExpenseItem.jsx     # a single table row
│   ├── Filter.jsx          # type, category, month, search
│   ├── CategoryChart.jsx   # spending by category
│   ├── MonthlyChart.jsx    # 6-month income vs spending
│   ├── CategoryBudgets.jsx # per-category budget bars
│   ├── Recurring.jsx       # recurring rules page
│   ├── Reports.jsx         # date-range reports + PDF
│   ├── ReceiptViewer.jsx   # full-size receipt popup
│   ├── Icon.jsx / Logo.jsx # SVG icons and logo
│   ├── Settings.jsx        # currency, custom categories, backup, restore, delete all
│   ├── Toast.jsx           # pop-up success/error messages
│   └── ConfirmDialog.jsx   # "Are you sure?" popup
└── utils/
    ├── constants.js        # categories, colors, formatting helpers
    ├── storage.js          # localStorage save/load (safe against broken data)
    ├── exportCsv.js        # CSV download
    ├── backup.js           # JSON backup download + restore checks
    ├── receipts.js         # receipt photos in IndexedDB
    ├── extras.js           # foreign currency, mileage, tax helpers
    ├── tags.js             # tag parsing
    ├── reports.js          # report calculations
    ├── useInstall.js       # install button + offline status
    ├── recurring.js        # works out which recurring transactions are due
    └── *.test.js           # automated tests
```

## 🧠 How It Works

- `App.jsx` holds all the data. It passes data **down** to components as props.
- Components send actions **up** by calling functions passed as props (`onAdd`, `onDelete`, ...).
- A `useEffect` saves the data to localStorage whenever it changes.
- Totals and charts are **calculated** from the transactions on every render, not stored.

## 🚀 Run Locally

```bash
git clone <your-repo-url>
cd exp_tracker
npm install
npm run dev
```

Then open http://localhost:5173

## 📌 Future Improvements

- User login and cloud sync (Firebase / Supabase)
