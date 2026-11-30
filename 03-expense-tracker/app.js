(() => {
  'use strict';

  /* ---------- 1. Categories, Palette & Demo Seed ---------- */
  const EXPENSE_CATEGORIES = [
    'Housing',
    'Food & Dining',
    'Transport',
    'Utilities',
    'Shopping',
    'Health',
    'Entertainment'
  ];

  const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Investments', 'Refund'];

  const CATEGORY_COLORS = {
    Housing: '#0f766e',
    'Food & Dining': '#ea580c',
    Transport: '#2563eb',
    Utilities: '#7c3aed',
    Shopping: '#db2777',
    Health: '#16a34a',
    Entertainment: '#ca8a04'
  };

  function isoDaysAgo(days) {
    const d = new Date();
    d.setDate(d.getDate() - days);
    return d.toISOString().slice(0, 10);
  }

  function isoMonthsAgo(months, day = 15) {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - months);
    d.setDate(day);
    return d.toISOString().slice(0, 10);
  }

  function createSeedData() {
    return [
      { id: 't1', type: 'income', title: 'Monthly Payroll', amount: 4800, category: 'Salary', date: isoMonthsAgo(0, 1), note: 'Primary employer' },
      { id: 't2', type: 'expense', title: 'Greenway Apartments', amount: 1450, category: 'Housing', date: isoMonthsAgo(0, 2), note: 'Monthly rent' },
      { id: 't3', type: 'expense', title: 'Trader Joe’s Market', amount: 138.45, category: 'Food & Dining', date: isoDaysAgo(2), note: 'Weekly groceries' },
      { id: 't4', type: 'expense', title: 'City Fiber & Power', amount: 112.80, category: 'Utilities', date: isoDaysAgo(4), note: 'Internet + electric' },
      { id: 't5', type: 'expense', title: 'Metro Pass & Rides', amount: 64.00, category: 'Transport', date: isoDaysAgo(6), note: 'Transit top-up' },
      { id: 't6', type: 'income', title: 'Design System Audit', amount: 750, category: 'Freelance', date: isoDaysAgo(8), note: 'Client invoice #104' },
      { id: 't7', type: 'expense', title: 'Pharmacy & Dental', amount: 88.20, category: 'Health', date: isoDaysAgo(9), note: 'Routine checkup' },
      { id: 't8', type: 'expense', title: 'Running Shoes', amount: 129.99, category: 'Shopping', date: isoDaysAgo(11), note: 'Sports gear' },
      { id: 't9', type: 'expense', title: 'Cinema & Dinner', amount: 56.50, category: 'Entertainment', date: isoDaysAgo(13), note: 'Weekend night out' },
      { id: 't10', type: 'income', title: 'Monthly Payroll', amount: 4800, category: 'Salary', date: isoMonthsAgo(1, 1), note: 'Primary employer' },
      { id: 't11', type: 'expense', title: 'Greenway Apartments', amount: 1450, category: 'Housing', date: isoMonthsAgo(1, 2), note: 'Monthly rent' },
      { id: 't12', type: 'expense', title: 'Grocery & Coffee', amount: 310.00, category: 'Food & Dining', date: isoMonthsAgo(1, 12), note: 'Monthly food' },
      { id: 't13', type: 'income', title: 'Monthly Payroll', amount: 4650, category: 'Salary', date: isoMonthsAgo(2, 1), note: 'Primary employer' },
      { id: 't14', type: 'expense', title: 'Greenway Apartments', amount: 1450, category: 'Housing', date: isoMonthsAgo(2, 2), note: 'Monthly rent' },
      { id: 't15', type: 'expense', title: 'Flight Ticket', amount: 380.00, category: 'Transport', date: isoMonthsAgo(2, 18), note: 'Conference travel' }
    ];
  }

  /* ---------- 2. Storage & State ---------- */
  const THEME_KEY = 'expense-color-scheme';
  const TX_KEY = 'ledgerflow-transactions-v1';
  const BUDGET_KEY = 'ledgerflow-budget-v1';

  let transactions = loadTransactions();
  let monthlyBudget = loadBudget();
  let activeSort = { colIndex: 2, direction: 'descending' };
  let confirmCallback = null;

  function loadTransactions() {
    try {
      const raw = localStorage.getItem(TX_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      /* Ignore storage error */
    }
    const seed = createSeedData();
    saveTransactions(seed);
    return seed;
  }

  function saveTransactions(list) {
    try {
      localStorage.setItem(TX_KEY, JSON.stringify(list));
    } catch {
      /* Ignore */
    }
  }

  function loadBudget() {
    try {
      const val = Number(localStorage.getItem(BUDGET_KEY));
      return Number.isFinite(val) && val >= 100 ? val : 2600;
    } catch {
      return 2600;
    }
  }

  function saveBudget(val) {
    try {
      localStorage.setItem(BUDGET_KEY, String(val));
    } catch {
      /* Ignore */
    }
  }

  /* ---------- 3. Theme Toggle ---------- */
  const metaTheme = document.querySelector('meta[name="color-scheme"]');
  const darkMatcher = window.matchMedia('(prefers-color-scheme: dark)');

  function applyStoredScheme(value) {
    metaTheme.content = value ?? 'light dark';
  }

  document.getElementById('theme-toggle')?.addEventListener('click', () => {
    const rendered =
      metaTheme.content === 'light' || metaTheme.content === 'dark'
        ? metaTheme.content
        : darkMatcher.matches
          ? 'dark'
          : 'light';
    const target = rendered === 'dark' ? 'light' : 'dark';
    const system = darkMatcher.matches ? 'dark' : 'light';
    try {
      if (target === system) {
        localStorage.removeItem(THEME_KEY);
        applyStoredScheme(null);
      } else {
        localStorage.setItem(THEME_KEY, target);
        applyStoredScheme(target);
      }
    } catch {
      applyStoredScheme(target === system ? null : target);
    }
  });

  window.addEventListener('storage', (e) => {
    if (e.key === THEME_KEY) applyStoredScheme(e.newValue);
  });

  /* ---------- 4. Formatters & Helpers ---------- */
  const currencyFmt = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  });

  const dateFmt = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  const monthFmt = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    year: 'numeric'
  });

  const collator = new Intl.Collator(undefined, {
    numeric: true,
    sensitivity: 'base'
  });

  function formatDateDisplay(isoDate) {
    const [y, m, d] = isoDate.split('-').map(Number);
    return dateFmt.format(new Date(y, m - 1, d));
  }

  function formatMonthLabel(ym) {
    const [y, m] = ym.split('-').map(Number);
    return monthFmt.format(new Date(y, m - 1, 1));
  }

  /* ---------- 5. Toast Notifications ---------- */
  const toastRegion = document.getElementById('toast-region');
  const editDialog = document.getElementById('edit-dialog');
  const budgetDialog = document.getElementById('budget-dialog');
  const confirmDialog = document.getElementById('confirm-dialog');

  function isAnyModalOpen() {
    return Boolean(editDialog?.open || budgetDialog?.open || confirmDialog?.open);
  }

  function showToast(message) {
    if (!toastRegion || isAnyModalOpen()) return;

    const toast = document.createElement('div');
    toast.className = 'toast-item';
    toast.setAttribute('popover', 'manual');

    const text = document.createElement('span');
    text.textContent = message;

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'toast-close';
    closeBtn.textContent = 'Close';
    closeBtn.addEventListener('click', () => {
      toast.hidePopover?.();
      toast.remove();
    });

    toast.append(text, closeBtn);
    toastRegion.append(toast);
    toast.showPopover?.();

    let timer = setTimeout(() => {
      if (!toast.matches(':focus-within')) {
        toast.hidePopover?.();
        toast.remove();
      }
    }, 4500);

    toast.addEventListener('focusout', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (!toast.matches(':focus-within')) {
          toast.hidePopover?.();
          toast.remove();
        }
      }, 2500);
    });
  }

  /* ---------- 6. Dialog Fallbacks & Invokers ---------- */
  if (!('commandForElement' in HTMLButtonElement.prototype)) {
    document.querySelectorAll('button[command="show-modal"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById(btn.getAttribute('commandfor'))?.showModal();
      });
    });
  }

  [editDialog, budgetDialog].forEach((dlg) => {
    if (!dlg) return;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e) => {
        const r = dlg.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      dlg.addEventListener('pointerdown', (e) => { pressedOutside = isOutside(e); });
      dlg.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e)) dlg.close('cancel');
      });
    }
    dlg.addEventListener('close', () => { dlg.returnValue = ''; });
  });

  confirmDialog?.addEventListener('close', () => {
    const val = confirmDialog.returnValue;
    confirmDialog.returnValue = '';
    if (val === 'confirm' && typeof confirmCallback === 'function') {
      confirmCallback();
    }
    confirmCallback = null;
  });

  function openConfirm({ title, message, okLabel, onConfirm }) {
    document.getElementById('confirm-dialog-title').textContent = title;
    document.getElementById('confirm-dialog-message').textContent = message;
    document.getElementById('confirm-ok-btn').textContent = okLabel;
    confirmCallback = onConfirm;
    confirmDialog.showModal();
  }

  /* ---------- 7. Form Validation & ARIA Sync ---------- */
  const announcer = document.createElement('div');
  announcer.setAttribute('aria-live', 'polite');
  announcer.classList.add('visually-hidden');
  document.body.append(announcer);
  let announceTimer;
  let announcedField;

  const linkError = (el, shown) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute('aria-describedby') || '')
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
  };

  const spokenText = (node) => {
    const copy = node.cloneNode(true);
    copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
    copy.querySelectorAll('[role="img"][aria-label]').forEach((n) => n.replaceWith(`${n.getAttribute('aria-label')}: `));
    return copy.textContent.replace(/\s+/g, ' ').trim();
  };

  const announceError = (el) => {
    const error = document.getElementById(el.dataset.error);
    if (!error) return;
    const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : '';
    clearTimeout(announceTimer);
    announcer.textContent = '';
    announcedField = el;
    announceTimer = setTimeout(() => {
      announcer.textContent = label + spokenText(error);
    }, 500);
  };

  const supportsUserInvalid = CSS.supports('selector(:user-invalid)');
  const dirtyState = new WeakMap();
  const flagged = new WeakSet();
  const announced = new WeakSet();

  const isFieldInvalid = (el) => {
    if (supportsUserInvalid) return el.matches(':user-invalid');
    const state = dirtyState.get(el);
    return Boolean(state?.hasBlurred && !el.validity.valid);
  };

  const syncAria = (el, announce = false) => {
    if (!el.matches?.('input, select, textarea')) return;
    const invalid = isFieldInvalid(el);
    if (!supportsUserInvalid && dirtyState.get(el)?.hasBlurred) {
      el.classList.toggle('user-invalid-fallback', invalid);
      el.classList.toggle('user-valid-fallback', !invalid);
    }

    if (invalid) {
      if (announce && !announced.has(el)) {
        announceError(el);
        announced.add(el);
      }
      el.setAttribute('aria-invalid', 'true');
      linkError(el, true);
      flagged.add(el);
    } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
      el.setAttribute('aria-invalid', 'false');
      linkError(el, false);
      flagged.delete(el);
      announced.delete(el);
      if (announcedField === el) {
        clearTimeout(announceTimer);
        announcer.textContent = '';
      }
    }
  };

  function wireFormValidation(form) {
    const fields = [...form.querySelectorAll('input[data-error], select[data-error]')];
    fields.forEach((el) => syncAria(el));

    form.addEventListener('blur', (e) => {
      if (!supportsUserInvalid) {
        const st = dirtyState.get(e.target) || { hasBlurred: false };
        st.hasBlurred = true;
        dirtyState.set(e.target, st);
      }
      syncAria(e.target, true);
    }, true);

    form.addEventListener('input', (e) => {
      if (e.target.hasAttribute('aria-invalid')) syncAria(e.target);
    });

    form.addEventListener('change', (e) => {
      if (!supportsUserInvalid) {
        const st = dirtyState.get(e.target) || { hasBlurred: false };
        st.hasBlurred = true;
        dirtyState.set(e.target, st);
      }
      syncAria(e.target, true);
    }, true);

    form.addEventListener('invalid', (e) => {
      if (!supportsUserInvalid) dirtyState.set(e.target, { hasBlurred: true });
      announced.add(e.target);
      syncAria(e.target);
    }, true);

    form.addEventListener('reset', () => {
      setTimeout(() => {
        fields.forEach((el) => {
          dirtyState.delete(el);
          el.classList.remove('user-invalid-fallback', 'user-valid-fallback');
          syncAria(el);
        });
      });
    });
  }

  /* ---------- 8. Category Select Population ---------- */
  const txForm = document.getElementById('tx-form');
  const txCategorySelect = document.getElementById('tx-category');
  const txDateInput = document.getElementById('tx-date');
  const editCategorySelect = document.getElementById('edit-category');
  const categoryFilterSelect = document.getElementById('category-filter');
  const monthFilterSelect = document.getElementById('month-filter');
  const typeFilterSelect = document.getElementById('type-filter');
  const searchInput = document.getElementById('search-input');

  function populateCategoryOptions(selectEl, type, includePlaceholder = true) {
    const items = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    const prev = selectEl.value;
    selectEl.replaceChildren();
    if (includePlaceholder) {
      const placeholder = document.createElement('option');
      placeholder.value = '';
      placeholder.textContent = 'Select category…';
      selectEl.append(placeholder);
    }
    items.forEach((cat) => {
      const opt = document.createElement('option');
      opt.value = cat;
      opt.textContent = cat;
      selectEl.append(opt);
    });
    if (items.includes(prev)) selectEl.value = prev;
  }

  function populateCategoryFilter() {
    const prev = categoryFilterSelect.value;
    const allCats = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];
    categoryFilterSelect.replaceChildren();
    const allOpt = document.createElement('option');
    allOpt.value = 'all';
    allOpt.textContent = 'All Categories';
    categoryFilterSelect.append(allOpt);
    allCats.forEach((cat) => {
      const opt = document.createElement('option');
      opt.value = cat;
      opt.textContent = cat;
      categoryFilterSelect.append(opt);
    });
    categoryFilterSelect.value = allCats.includes(prev) ? prev : 'all';
  }

  function populateMonthFilter() {
    const prev = monthFilterSelect.value;
    const months = [...new Set(transactions.map((t) => t.date.slice(0, 7)))].sort().reverse();
    monthFilterSelect.replaceChildren();
    const allOpt = document.createElement('option');
    allOpt.value = 'all';
    allOpt.textContent = 'All Months';
    monthFilterSelect.append(allOpt);

    months.forEach((ym) => {
      const opt = document.createElement('option');
      opt.value = ym;
      opt.textContent = formatMonthLabel(ym);
      monthFilterSelect.append(opt);
    });

    monthFilterSelect.value = months.includes(prev) ? prev : 'all';
  }

  /* ---------- 9. Filtering & KPI Calculation ---------- */
  function getPeriodTransactions() {
    const month = monthFilterSelect.value;
    return month === 'all'
      ? transactions
      : transactions.filter((t) => t.date.startsWith(month));
  }

  function getFilteredTransactions() {
    const periodRows = getPeriodTransactions();
    const typeVal = typeFilterSelect.value;
    const catVal = categoryFilterSelect.value;
    const query = searchInput.value.trim().toLowerCase();

    return periodRows.filter((t) => {
      if (typeVal !== 'all' && t.type !== typeVal) return false;
      if (catVal !== 'all' && t.category !== catVal) return false;
      if (query) {
        const hay = `${t.title} ${t.note || ''} ${t.category}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }

  function renderKPIs() {
    const periodRows = getPeriodTransactions();
    let income = 0;
    let incomeCount = 0;
    let expenses = 0;
    let expenseCount = 0;

    for (const tx of periodRows) {
      if (tx.type === 'income') {
        income += tx.amount;
        incomeCount += 1;
      } else {
        expenses += tx.amount;
        expenseCount += 1;
      }
    }

    const balance = income - expenses;
    document.getElementById('kpi-balance').textContent = currencyFmt.format(balance);
    document.getElementById('kpi-income').textContent = currencyFmt.format(income);
    document.getElementById('kpi-expenses').textContent = currencyFmt.format(expenses);
    document.getElementById('kpi-income-count').textContent = `${incomeCount} deposit${incomeCount === 1 ? '' : 's'}`;
    document.getElementById('kpi-expense-count').textContent = `${expenseCount} expense${expenseCount === 1 ? '' : 's'}`;

    // Budget is always tracked against the active month (or latest month when viewing All)
    const activeMonth =
      monthFilterSelect.value !== 'all'
        ? monthFilterSelect.value
        : new Date().toISOString().slice(0, 7);
    const monthExpenses = transactions
      .filter((t) => t.type === 'expense' && t.date.startsWith(activeMonth))
      .reduce((sum, t) => sum + t.amount, 0);

    const pct = Math.min(100, Math.round((monthExpenses / monthlyBudget) * 100));
    const progressEl = document.getElementById('budget-progress');
    progressEl.value = pct;
    progressEl.classList.toggle('is-over', monthExpenses > monthlyBudget);

    document.getElementById('kpi-budget-text').textContent =
      `${currencyFmt.format(monthExpenses)} / ${currencyFmt.format(monthlyBudget)}`;

    const diff = monthlyBudget - monthExpenses;
    document.getElementById('kpi-budget-note').textContent =
      diff >= 0
        ? `${currencyFmt.format(diff)} remaining (${formatMonthLabel(activeMonth)})`
        : `${currencyFmt.format(Math.abs(diff))} over budget (${formatMonthLabel(activeMonth)})`;
  }

  /* ---------- 10. Charts (SVG Donut & Monthly Cashflow) ---------- */
  const SVG_NS = 'http://www.w3.org/2000/svg';

  function renderCategoryChart() {
    const donutSvg = document.getElementById('category-donut');
    const legendList = document.getElementById('category-legend');
    const clearBtn = document.getElementById('clear-cat-filter-btn');

    const periodExpenses = getPeriodTransactions().filter((t) => t.type === 'expense');
    const totals = new Map();
    for (const tx of periodExpenses) {
      totals.set(tx.category, (totals.get(tx.category) || 0) + tx.amount);
    }

    const entries = [...totals.entries()].sort((a, b) => b[1] - a[1]);
    const grandTotal = entries.reduce((sum, [, val]) => sum + val, 0);

    const activeCat = categoryFilterSelect.value;
    clearBtn.hidden = !EXPENSE_CATEGORIES.includes(activeCat);

    // Clear previous SVG children while keeping <title>
    const titleEl = donutSvg.querySelector('title');
    donutSvg.replaceChildren(titleEl);
    legendList.replaceChildren();

    const cx = 90;
    const cy = 90;
    const r = 64;
    const circumference = 2 * Math.PI * r;

    if (grandTotal <= 0) {
      const bgCircle = document.createElementNS(SVG_NS, 'circle');
      bgCircle.setAttribute('cx', String(cx));
      bgCircle.setAttribute('cy', String(cy));
      bgCircle.setAttribute('r', String(r));
      bgCircle.setAttribute('fill', 'none');
      bgCircle.setAttribute('stroke', 'var(--border)');
      bgCircle.setAttribute('stroke-width', '22');
      donutSvg.append(bgCircle);

      const emptyLi = document.createElement('li');
      emptyLi.className = 'muted small';
      emptyLi.textContent = 'No expenses recorded in this period.';
      legendList.append(emptyLi);
      return;
    }

    let offset = 0;
    for (const [category, amount] of entries) {
      const frac = amount / grandTotal;
      const segLen = frac * circumference;
      const color = CATEGORY_COLORS[category] || '#64748b';

      const seg = document.createElementNS(SVG_NS, 'circle');
      seg.setAttribute('cx', String(cx));
      seg.setAttribute('cy', String(cy));
      seg.setAttribute('r', String(r));
      seg.setAttribute('fill', 'none');
      seg.setAttribute('stroke', color);
      seg.setAttribute('stroke-width', '22');
      seg.setAttribute('stroke-dasharray', `${segLen} ${circumference - segLen}`);
      seg.setAttribute('stroke-dashoffset', String(-offset));
      seg.setAttribute('transform', `rotate(-90 ${cx} ${cy})`);
      seg.classList.add('donut-segment');

      const tooltip = document.createElementNS(SVG_NS, 'title');
      tooltip.textContent = `${category}: ${currencyFmt.format(amount)} (${Math.round(frac * 100)}%)`;
      seg.append(tooltip);

      seg.addEventListener('click', () => toggleCategoryFilter(category));
      donutSvg.append(seg);
      offset += segLen;

      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'legend-btn';
      if (activeCat === category) btn.classList.add('is-active');
      btn.addEventListener('click', () => toggleCategoryFilter(category));

      const left = document.createElement('span');
      left.className = 'legend-left';
      const swatch = document.createElement('span');
      swatch.className = 'legend-swatch';
      swatch.style.backgroundColor = color;
      const nameSpan = document.createElement('span');
      nameSpan.textContent = category;
      left.append(swatch, nameSpan);

      const valSpan = document.createElement('span');
      valSpan.className = 'legend-val';
      valSpan.textContent = currencyFmt.format(amount);

      btn.append(left, valSpan);
      li.append(btn);
      legendList.append(li);
    }

    const centerText = document.createElementNS(SVG_NS, 'text');
    centerText.setAttribute('x', String(cx));
    centerText.setAttribute('y', String(cy - 4));
    centerText.setAttribute('text-anchor', 'middle');
    centerText.setAttribute('fill', 'var(--text)');
    centerText.setAttribute('font-size', '14');
    centerText.setAttribute('font-weight', '800');
    centerText.textContent = currencyFmt.format(grandTotal);

    const centerSub = document.createElementNS(SVG_NS, 'text');
    centerSub.setAttribute('x', String(cx));
    centerSub.setAttribute('y', String(cy + 14));
    centerSub.setAttribute('text-anchor', 'middle');
    centerSub.setAttribute('fill', 'var(--muted)');
    centerSub.setAttribute('font-size', '10');
    centerSub.textContent = 'Total Spent';

    donutSvg.append(centerText, centerSub);
  }

  function toggleCategoryFilter(category) {
    categoryFilterSelect.value = categoryFilterSelect.value === category ? 'all' : category;
    renderTableAndCharts();
  }

  document.getElementById('clear-cat-filter-btn')?.addEventListener('click', () => {
    categoryFilterSelect.value = 'all';
    renderTableAndCharts();
  });

  function renderCashflowChart() {
    const svg = document.getElementById('cashflow-chart');
    const titleEl = svg.querySelector('title');
    svg.replaceChildren(titleEl);

    const byMonth = new Map();
    for (const tx of transactions) {
      const ym = tx.date.slice(0, 7);
      const entry = byMonth.get(ym) || { income: 0, expense: 0 };
      if (tx.type === 'income') entry.income += tx.amount;
      else entry.expense += tx.amount;
      byMonth.set(ym, entry);
    }

    const months = [...byMonth.keys()].sort().slice(-5);
    if (months.length === 0) return;

    const maxVal = Math.max(
      100,
      ...months.map((m) => Math.max(byMonth.get(m).income, byMonth.get(m).expense))
    );

    const chartTop = 16;
    const chartBottom = 156;
    const chartHeight = chartBottom - chartTop;
    const slotWidth = 380 / months.length;
    const startX = 28;

    // Baseline
    const axis = document.createElementNS(SVG_NS, 'line');
    axis.setAttribute('x1', String(startX));
    axis.setAttribute('x2', '408');
    axis.setAttribute('y1', String(chartBottom));
    axis.setAttribute('y2', String(chartBottom));
    axis.setAttribute('stroke', 'var(--border)');
    svg.append(axis);

    months.forEach((ym, idx) => {
      const data = byMonth.get(ym);
      const groupX = startX + idx * slotWidth + slotWidth * 0.2;
      const barW = Math.min(22, slotWidth * 0.28);

      const incH = (data.income / maxVal) * chartHeight;
      const expH = (data.expense / maxVal) * chartHeight;

      const incBar = document.createElementNS(SVG_NS, 'rect');
      incBar.setAttribute('x', String(groupX));
      incBar.setAttribute('y', String(chartBottom - incH));
      incBar.setAttribute('width', String(barW));
      incBar.setAttribute('height', String(Math.max(2, incH)));
      incBar.setAttribute('rx', '3');
      incBar.setAttribute('fill', 'var(--income)');
      const incTitle = document.createElementNS(SVG_NS, 'title');
      incTitle.textContent = `${formatMonthLabel(ym)} Income: ${currencyFmt.format(data.income)}`;
      incBar.append(incTitle);

      const expBar = document.createElementNS(SVG_NS, 'rect');
      expBar.setAttribute('x', String(groupX + barW + 4));
      expBar.setAttribute('y', String(chartBottom - expH));
      expBar.setAttribute('width', String(barW));
      expBar.setAttribute('height', String(Math.max(2, expH)));
      expBar.setAttribute('rx', '3');
      expBar.setAttribute('fill', 'var(--accent)');
      const expTitle = document.createElementNS(SVG_NS, 'title');
      expTitle.textContent = `${formatMonthLabel(ym)} Expenses: ${currencyFmt.format(data.expense)}`;
      expBar.append(expTitle);

      const label = document.createElementNS(SVG_NS, 'text');
      label.setAttribute('x', String(groupX + barW + 2));
      label.setAttribute('y', '175');
      label.setAttribute('text-anchor', 'middle');
      label.setAttribute('fill', 'var(--muted)');
      label.setAttribute('font-size', '11');
      label.textContent = formatMonthLabel(ym).split(' ')[0];

      svg.append(incBar, expBar, label);
    });
  }

  /* ---------- 11. Sortable & Responsive Table ---------- */
  const table = document.getElementById('tx-table');
  const tbody = document.getElementById('tx-tbody');
  const tableStatus = document.getElementById('table-status');
  const emptyState = document.getElementById('empty-state');
  const ledgerCountText = document.getElementById('ledger-count-text');

  function createRowElement(tx) {
    const tr = document.createElement('tr');
    tr.dataset.txId = tx.id;

    // 1. Description (row header)
    const thDesc = document.createElement('th');
    thDesc.scope = 'row';
    thDesc.textContent = tx.title;
    if (tx.note) {
      const sub = document.createElement('span');
      sub.className = 'tx-note-sub';
      sub.textContent = tx.note;
      thDesc.append(sub);
    }

    // 2. Category
    const tdCat = document.createElement('td');
    const badge = document.createElement('span');
    badge.className = 'cat-badge';
    badge.textContent = tx.category;
    tdCat.dataset.value = tx.category;
    tdCat.append(badge);

    // 3. Date
    const tdDate = document.createElement('td');
    const timestamp = Date.parse(tx.date) || 0;
    tdDate.dataset.value = String(timestamp);
    const timeEl = document.createElement('time');
    timeEl.dateTime = tx.date;
    timeEl.textContent = formatDateDisplay(tx.date);
    tdDate.append(timeEl);

    // 4. Amount
    const tdAmt = document.createElement('td');
    tdAmt.className = `col-num ${tx.type === 'income' ? 'amount-income' : 'amount-expense'}`;
    const signed = tx.type === 'income' ? tx.amount : -tx.amount;
    tdAmt.dataset.value = String(signed);
    tdAmt.textContent = `${tx.type === 'income' ? '+' : '-'}${currencyFmt.format(tx.amount)}`;

    // 5. Actions
    const tdActions = document.createElement('td');
    const actionsWrap = document.createElement('div');
    actionsWrap.className = 'row-actions';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'row-btn edit';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => openEditModal(tx.id));

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'row-btn delete';
    delBtn.textContent = 'Delete';
    delBtn.addEventListener('click', () => {
      openConfirm({
        title: 'Delete transaction?',
        message: `Remove "${tx.title}" (${currencyFmt.format(tx.amount)}) from your ledger?`,
        okLabel: 'Delete',
        onConfirm: () => {
          transactions = transactions.filter((item) => item.id !== tx.id);
          saveTransactions(transactions);
          populateMonthFilter();
          renderAll();
          showToast(`Deleted "${tx.title}".`);
        }
      });
    });

    actionsWrap.append(editBtn, delBtn);
    tdActions.append(actionsWrap);

    tr.append(thDesc, tdCat, tdDate, tdAmt, tdActions);
    return tr;
  }

  function sortRows(rows, colIndex, type, direction) {
    const factor = direction === 'ascending' ? 1 : -1;
    const getVal = (row) => row.cells[colIndex].dataset.value ?? row.cells[colIndex].textContent.trim();
    return rows.sort((a, b) =>
      factor * (type === 'number' ? Number(getVal(a)) - Number(getVal(b)) : collator.compare(getVal(a), getVal(b)))
    );
  }

  function reorderDomRows(orderedRows) {
    const move = () => {
      for (const row of orderedRows) {
        if ('moveBefore' in tbody) tbody.moveBefore(row, null);
        else tbody.append(row);
      }
    };
    if ('startViewTransition' in table) {
      table.startViewTransition(move);
    } else {
      move();
    }
  }

  function applySortFromState(announce = false) {
    const headers = [...table.tHead.rows[0].cells];
    headers.forEach((h) => h.removeAttribute('aria-sort'));
    const activeHeader = headers[activeSort.colIndex];
    if (!activeHeader) return;
    activeHeader.setAttribute('aria-sort', activeSort.direction);

    const rows = sortRows(
      [...tbody.rows],
      activeSort.colIndex,
      activeHeader.dataset.type || 'text',
      activeSort.direction
    );
    reorderDomRows(rows);

    if (announce && tableStatus) {
      const label = activeHeader.querySelector('button')?.textContent.trim() || 'column';
      tableStatus.textContent = `Sorted by ${label}, ${activeSort.direction}, ${rows.length} rows`;
    }
  }

  table.addEventListener('command', (event) => {
    if (event.command === '--sort') {
      handleSortButton(event.source);
    }
  });

  if (!('commandForElement' in HTMLButtonElement.prototype)) {
    for (const btn of table.tHead.querySelectorAll('button[command="--sort"]')) {
      btn.addEventListener('click', () => handleSortButton(btn));
    }
  }

  function handleSortButton(button) {
    const th = button.closest('th');
    if (!th) return;
    const nextDir =
      th.getAttribute('aria-sort') === 'ascending' ? 'descending' : 'ascending';
    activeSort = { colIndex: th.cellIndex, direction: nextDir };
    applySortFromState(true);
  }

  function renderTable() {
    const filtered = getFilteredTransactions();
    ledgerCountText.textContent = `${filtered.length} entr${filtered.length === 1 ? 'y' : 'ies'}`;
    emptyState.hidden = filtered.length > 0;
    tbody.replaceChildren(...filtered.map(createRowElement));
    applySortFromState(false);
  }

  function renderTableAndCharts() {
    renderKPIs();
    renderCategoryChart();
    renderCashflowChart();
    renderTable();
  }

  function renderAll() {
    populateCategoryFilter();
    renderTableAndCharts();
  }

  /* ---------- 12. Add & Edit Transactions ---------- */
  txDateInput.value = new Date().toISOString().slice(0, 10);
  populateCategoryOptions(txCategorySelect, 'expense', true);
  wireFormValidation(txForm);

  txForm.querySelectorAll('input[name="type"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      populateCategoryOptions(txCategorySelect, radio.value, true);
    });
  });

  txForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!txForm.checkValidity()) {
      const firstInvalid = [...txForm.elements].find((el) => el.willValidate && !el.validity.valid);
      firstInvalid?.focus();
      return;
    }

    const fd = new FormData(txForm);
    const newTx = {
      id: `t-${Date.now()}`,
      type: String(fd.get('type') || 'expense'),
      title: String(fd.get('title')).trim(),
      amount: Number(Number(fd.get('amount')).toFixed(2)),
      date: String(fd.get('date')),
      category: String(fd.get('category')),
      note: String(fd.get('note') || '').trim()
    };

    transactions.unshift(newTx);
    saveTransactions(transactions);
    populateMonthFilter();
    renderAll();

    txForm.reset();
    txDateInput.value = new Date().toISOString().slice(0, 10);
    populateCategoryOptions(txCategorySelect, 'expense', true);
    showToast(`Added ${newTx.type}: ${newTx.title} (${currencyFmt.format(newTx.amount)}).`);
  });

  const editForm = document.getElementById('edit-form');
  const editTypeSelect = document.getElementById('edit-type');

  editTypeSelect.addEventListener('change', () => {
    populateCategoryOptions(editCategorySelect, editTypeSelect.value, false);
  });

  function openEditModal(txId) {
    const tx = transactions.find((item) => item.id === txId);
    if (!tx) return;

    document.getElementById('edit-id').value = tx.id;
    editTypeSelect.value = tx.type;
    populateCategoryOptions(editCategorySelect, tx.type, false);
    document.getElementById('edit-title').value = tx.title;
    document.getElementById('edit-amount').value = String(tx.amount);
    document.getElementById('edit-date').value = tx.date;
    editCategorySelect.value = tx.category;
    document.getElementById('edit-note').value = tx.note || '';

    editDialog.showModal();
  }

  document.getElementById('edit-cancel-btn')?.addEventListener('click', () => {
    editDialog.close('cancel');
  });

  editForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!editForm.checkValidity()) {
      editForm.reportValidity();
      return;
    }

    const id = document.getElementById('edit-id').value;
    const idx = transactions.findIndex((item) => item.id === id);
    if (idx === -1) return;

    transactions[idx] = {
      ...transactions[idx],
      type: editTypeSelect.value,
      title: document.getElementById('edit-title').value.trim(),
      amount: Number(Number(document.getElementById('edit-amount').value).toFixed(2)),
      date: document.getElementById('edit-date').value,
      category: editCategorySelect.value,
      note: document.getElementById('edit-note').value.trim()
    };

    saveTransactions(transactions);
    populateMonthFilter();
    editDialog.close('save');
    renderAll();
    showToast(`Updated "${transactions[idx].title}".`);
  });

  /* ---------- 13. Budget Goal Modal ---------- */
  const budgetForm = document.getElementById('budget-form');
  const budgetInput = document.getElementById('budget-input');

  document.getElementById('edit-budget-btn')?.addEventListener('click', () => {
    budgetInput.value = String(monthlyBudget);
  });

  document.getElementById('budget-cancel-btn')?.addEventListener('click', () => {
    budgetDialog.close('cancel');
  });

  budgetForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = Number(budgetInput.value);
    if (!Number.isFinite(val) || val < 100) return;
    monthlyBudget = val;
    saveBudget(monthlyBudget);
    budgetDialog.close('save');
    renderKPIs();
    showToast(`Monthly budget set to ${currencyFmt.format(monthlyBudget)}.`);
  });

  /* ---------- 14. Filters, CSV Export & Demo Reset ---------- */
  monthFilterSelect.addEventListener('change', renderTableAndCharts);
  typeFilterSelect.addEventListener('change', renderTable);
  categoryFilterSelect.addEventListener('change', renderTableAndCharts);
  searchInput.addEventListener('input', renderTable);

  document.getElementById('export-csv-btn')?.addEventListener('click', () => {
    const rows = getFilteredTransactions();
    const header = ['Date', 'Type', 'Description', 'Category', 'Amount', 'Note'];
    const escapeCsv = (val) => `"${String(val ?? '').replaceAll('"', '""')}"`;
    const lines = [
      header.join(','),
      ...rows.map((r) =>
        [r.date, r.type, r.title, r.category, r.amount.toFixed(2), r.note || ''].map(escapeCsv).join(',')
      )
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ledgerflow-transactions-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${rows.length} transaction${rows.length === 1 ? '' : 's'} to CSV.`);
  });

  document.getElementById('reset-demo-btn')?.addEventListener('click', () => {
    openConfirm({
      title: 'Reset demo data?',
      message: 'This replaces your current transactions and budget with the sample dataset.',
      okLabel: 'Reset Data',
      onConfirm: () => {
        transactions = createSeedData();
        monthlyBudget = 2600;
        saveTransactions(transactions);
        saveBudget(monthlyBudget);
        monthFilterSelect.value = 'all';
        typeFilterSelect.value = 'all';
        categoryFilterSelect.value = 'all';
        searchInput.value = '';
        populateMonthFilter();
        renderAll();
        showToast('Demo dataset restored.');
      }
    });
  });

  /* ---------- 15. Initial Render ---------- */
  populateMonthFilter();
  renderAll();
})();
