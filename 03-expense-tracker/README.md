# 03 — Expense Tracker Dashboard (Medium)

- **Live Demo**: https://shikharsinghrana0-hash.github.io/expense-tracker/
- **Repository**: https://github.com/shikharsinghrana0-hash/expense-tracker

A responsive personal expense tracker and cashflow analytics dashboard built with semantic HTML5, modern CSS, and vanilla JavaScript—persisted locally via `localStorage`.

## Features
- **Live KPIs & Monthly Budget Goal**: Tracks Net Balance, Income, Expenses, and budget utilization with an editable monthly spending limit modal.
- **Interactive SVG Charts**:
  - *Spending by Category* donut chart & clickable legend that filters the ledger.
  - *Monthly Cashflow* grouped bar chart comparing income vs. expenses across months.
- **Responsive & Sortable Transactions Table**:
  - Uses CSS `@container (width < 580px)` to transform into mobile-friendly cards with sticky headers.
  - Supports multi-column sorting (`Description`, `Category`, `Date`, `Amount`) via invoker commands (`commandfor` / `command="--sort"` with click fallback), `Intl.Collator`, `aria-sort` on `<th>`, and identity-preserving DOM row reordering (`moveBefore` / `append` + `startViewTransition`).
- **Accessible CRUD & Confirmation Modals**: Post-interaction form validation (`:user-invalid`, `aria-invalid`, polite live-region announcer), native `<dialog>` edit/budget modals, and destructive confirmation dialogs with `autofocus` on `Cancel`.
- **CSV Export & Toast Notifications**: One-click CSV export and `popover="manual"` status toasts.

## Run Locally
Open `index.html` directly in a browser, or run any static server:
```sh
python3 -m http.server 8003
```
