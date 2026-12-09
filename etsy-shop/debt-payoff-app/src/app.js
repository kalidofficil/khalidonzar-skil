/*
 * app.js — QuietWinsMoney ADHD Debt Payoff Planner (page code)
 *
 * What lives where:
 *   payoff-math.js  the math (tested with Node)
 *   example-data.js the "Load example data" debts
 *   text.js         longer text and [KHALID WRITES THIS] placeholders
 *   config.js       full app or demo (written by build.js)
 *
 * Privacy: data is only kept in this browser's localStorage.
 * No accounts, no servers, no analytics, no outside requests.
 */
(function () {
  'use strict';

  var CONFIG = window.QWM_CONFIG || { demo: false, etsyUrl: '', version: 'dev' };
  var TEXT = window.QWM_TEXT || {};
  var M = window.PayoffMath;
  var EXAMPLE = window.ExampleData;

  var STORAGE_KEY = 'qwm-debt-payoff-planner';
  var APP_ID = 'qwm-debt-payoff-planner';
  var DATA_VERSION = 1;
  var MAX_DEBTS = 10;
  var DEMO_EXTRA_DEBTS = 2;     // demo: visitors can add this many of their own debts

  var money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
  var monthName = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' });

  // ------------------------------------------------------------------------
  // Small helpers
  // ------------------------------------------------------------------------
  function $(sel, root) { return (root || document).querySelector(sel); }

  /** Make user text safe to put inside HTML. */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function fmt(n) { return money.format(Number(n) || 0); }
  function monthsLabel(n) { return n === 1 ? '1 month' : n + ' months'; }

  /** Calendar label for "n months from now" (month 1 = this month). */
  function monthFromNow(n) {
    var d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() + n - 1);
    return monthName.format(d);
  }

  function monthKey(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  }

  /** Read a money / percent box. Accepts "$1,234.50" or "1234.5". Returns NaN if empty or not a number. */
  function parseNumber(v) {
    var s = String(v == null ? '' : v).replace(/[$,%\s]/g, '');
    if (s === '') return NaN;
    var n = Number(s);
    return isFinite(n) ? n : NaN;
  }

  /** Subtract in cents to avoid float errors. */
  function minus(a, b) { return M.toDollars(M.toCents(a) - M.toCents(b)); }

  function uid() { return 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  function placeholderOr(text) {
    // Placeholders are shown in a dashed box so they are easy to spot.
    var t = String(text || '');
    var cls = t.indexOf('[KHALID WRITES THIS') === 0 ? 'help placeholder' : 'help';
    return '<p class="' + cls + '">' + esc(t) + '</p>';
  }

  // ------------------------------------------------------------------------
  // Data
  // ------------------------------------------------------------------------
  function emptyState() {
    return {
      app: APP_ID,
      version: DATA_VERSION,
      isExample: false,
      settings: { method: 'snowball', extra: 0 },
      debts: [],
      month: null,     // this month's steps: { key, steps: [{ debtId, name, amount, done, doneAt }] }
      history: []      // payments marked Done: [{ at, debtId, name, amount }]
    };
  }

  function exampleState() {
    var s = emptyState();
    s.isExample = true;
    s.settings = { method: EXAMPLE.method || 'snowball', extra: EXAMPLE.extra || 0 };
    s.debts = EXAMPLE.debts.map(function (d) {
      return {
        id: uid(), name: d.name, balance: d.balance, apr: d.apr, minPayment: d.minPayment,
        startBalance: d.balance, paidOffAt: null, fromExample: true
      };
    });
    return s;
  }

  /**
   * Check and clean data from storage or a backup file.
   * Returns a clean state, or null if the data is not usable.
   */
  function cleanState(raw) {
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.debts)) return null;
    var s = emptyState();
    s.isExample = !!raw.isExample;
    var set = raw.settings || {};
    s.settings.method = set.method === 'avalanche' ? 'avalanche' : 'snowball';
    var extra = parseNumber(set.extra);
    s.settings.extra = isFinite(extra) && extra >= 0 ? Math.min(extra, 1000000) : 0;

    var seen = {};
    s.debts = raw.debts.slice(0, MAX_DEBTS).map(function (d) {
      if (!d || typeof d !== 'object') return null;
      var bal = parseNumber(d.balance), apr = parseNumber(d.apr), min = parseNumber(d.minPayment);
      if (!isFinite(bal) || bal < 0 || !isFinite(apr) || apr < 0 || apr > 100 || !isFinite(min) || min < 0) return null;
      var id = typeof d.id === 'string' && d.id && !seen[d.id] ? d.id : uid();
      seen[id] = true;
      var start = parseNumber(d.startBalance);
      return {
        id: id,
        name: String(d.name || 'Debt').slice(0, 40),
        balance: M.toDollars(M.toCents(bal)),
        apr: Math.round(apr * 1000) / 1000,
        minPayment: M.toDollars(M.toCents(min)),
        startBalance: isFinite(start) && start >= bal ? M.toDollars(M.toCents(start)) : M.toDollars(M.toCents(bal)),
        paidOffAt: typeof d.paidOffAt === 'string' ? d.paidOffAt : null,
        fromExample: !!d.fromExample
      };
    }).filter(Boolean);

    if (Array.isArray(raw.history)) {
      s.history = raw.history.filter(function (h) {
        return h && typeof h === 'object' && isFinite(parseNumber(h.amount));
      }).slice(-2000).map(function (h) {
        return { at: String(h.at || ''), debtId: String(h.debtId || ''), name: String(h.name || '').slice(0, 40), amount: M.toDollars(M.toCents(parseNumber(h.amount))) };
      });
    }

    if (raw.month && typeof raw.month === 'object' && typeof raw.month.key === 'string' && Array.isArray(raw.month.steps)) {
      s.month = {
        key: raw.month.key,
        steps: raw.month.steps.filter(function (st) { return st && typeof st === 'object'; }).map(function (st) {
          return { debtId: String(st.debtId || ''), name: String(st.name || '').slice(0, 40), amount: M.toDollars(M.toCents(parseNumber(st.amount) || 0)), done: !!st.done, doneAt: st.doneAt ? String(st.doneAt) : null };
        })
      };
    }
    return s;
  }

  // Storage. The demo never writes to the phone: it keeps data in memory only.
  var storage = {
    load: function () {
      if (CONFIG.demo) return null;
      try {
        var txt = window.localStorage.getItem(STORAGE_KEY);
        return txt ? cleanState(JSON.parse(txt)) : null;
      } catch (e) {
        return null;
      }
    },
    save: function (s) {
      if (CONFIG.demo) return true;
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
        return true;
      } catch (e) {
        toast('This phone did not let the app save. Try a backup now.');
        return false;
      }
    },
    clear: function () {
      if (CONFIG.demo) return;
      try { window.localStorage.removeItem(STORAGE_KEY); } catch (e) { /* nothing to do */ }
    }
  };

  var state = storage.load() || (CONFIG.demo ? exampleState() : emptyState());
  var undoSnapshot = null;

  function save() { return storage.save(state); }

  // ------------------------------------------------------------------------
  // Plan helpers
  // ------------------------------------------------------------------------
  function openDebts() { return state.debts.filter(function (d) { return d.balance > 0; }); }

  function currentPlan() {
    return M.simulate(openDebts(), { method: state.settings.method, extra: state.settings.extra });
  }

  /**
   * This month's steps. One step per debt that gets money this month.
   * Small payments come first, so the first win is quick.
   * Done steps are kept when the plan is rebuilt (after edits).
   */
  function ensureMonthSteps(forceRebuild) {
    var key = monthKey();
    if (state.month && state.month.key === key && !forceRebuild) return;

    var keep = state.month && state.month.key === key
      ? state.month.steps.filter(function (s) { return s.done; })
      : [];
    var doneIds = {};
    keep.forEach(function (s) { doneIds[s.debtId] = true; });

    var plan = currentPlan();
    var fresh = plan.firstMonth
      .filter(function (p) { return !doneIds[p.id] && p.payment > 0; })
      .map(function (p) { return { debtId: p.id, name: p.name, amount: p.payment, done: false, doneAt: null }; })
      .sort(function (a, b) { return a.amount - b.amount; });

    state.month = { key: key, steps: keep.concat(fresh) };
  }

  function nextStep() {
    if (!state.month) return null;
    for (var i = 0; i < state.month.steps.length; i++) {
      if (!state.month.steps[i].done) return state.month.steps[i];
    }
    return null;
  }

  function progressFraction() {
    var start = state.debts.reduce(function (s, d) { return s + M.toCents(d.startBalance); }, 0);
    var now = state.debts.reduce(function (s, d) { return s + M.toCents(d.balance); }, 0);
    if (start <= 0) return 0;
    return Math.max(0, Math.min(1, (start - now) / start));
  }

  // ------------------------------------------------------------------------
  // Messages and confirm step
  // ------------------------------------------------------------------------
  var toastTimer = null;
  function toast(message, undo) {
    var el = $('#toast');
    el.innerHTML = '<span>' + esc(message) + '</span>' + (undo ? '<button type="button" data-action="undo">Undo</button>' : '');
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; undoSnapshot = null; }, undo ? 7000 : 4500);
  }

  var confirmCallback = null;
  var confirmReturnFocus = null;
  function confirmStep(title, body, yesLabel, onYes) {
    confirmCallback = onYes;
    confirmReturnFocus = document.activeElement;
    $('#confirm-title').textContent = title;
    $('#confirm-body').textContent = body || '';
    $('#confirm-body').hidden = !body;
    $('[data-action="confirm-yes"]').textContent = yesLabel || 'Yes';
    $('#confirm').hidden = false;
    $('[data-action="confirm-no"]').focus();
  }
  function closeConfirm(run) {
    var cb = confirmCallback;
    confirmCallback = null;
    $('#confirm').hidden = true;
    if (confirmReturnFocus && confirmReturnFocus.focus) confirmReturnFocus.focus();
    if (run && cb) cb();
  }

  // ------------------------------------------------------------------------
  // Pages
  // ------------------------------------------------------------------------
  var view = 'today';
  var editingId = null;      // Debts page: id being edited, 'new' for a new debt, null for the list
  var formErrors = {};
  var formValues = null;

  function exampleChip() {
    return state.isExample ? '<span class="chip">Example data</span>' : '';
  }

  function title(html, eyebrow, noChip) {
    return (eyebrow ? '<p class="eyebrow">' + esc(eyebrow) + '</p>' : '') +
      '<div class="title-row"><h1 tabindex="-1">' + html + '</h1>' + (noChip ? '' : exampleChip()) + '</div>';
  }

  var disclaimer = '<p class="disclaimer">For planning only. Not financial advice.</p>';

  // ---- Today ---------------------------------------------------------------
  function renderToday() {
    ensureMonthSteps(false);
    var html = title('Hi <em>there</em>', 'Today');

    if (state.debts.length === 0) {
      html += '<div class="panel">' + placeholderOr(TEXT.todayEmpty) +
        '<div class="btn-row"><button type="button" class="btn btn-main" data-action="add-debt">Add a debt</button>' +
        '<button type="button" class="btn btn-secondary" data-action="load-example">Load example data</button></div></div>';
      return html + disclaimer;
    }

    if (openDebts().length === 0) {
      html += '<div class="progress-panel"><p class="label">All debts</p><p class="big">Paid off</p>' +
        '<div class="bar" role="progressbar" aria-label="Paid so far" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100"><span data-width="100"></span></div></div>' +
        '<button type="button" class="btn btn-secondary btn-block" data-tab-go="wins">See your wins</button>';
      return html + disclaimer;
    }

    var plan = currentPlan();
    var step = nextStep();
    var steps = state.month.steps;
    var doneCount = steps.filter(function (s) { return s.done; }).length;

    if (step) {
      html += '<section class="next-step" aria-labelledby="next-label">' +
        '<p class="label" id="next-label">Your one next step</p>' +
        '<p class="action">Pay ' + esc(fmt(step.amount)) + ' to ' + esc(step.name) + '</p>' +
        '<button type="button" class="btn btn-done" data-action="done">Done ✓</button>' +
        '<p class="count">Step ' + (doneCount + 1) + ' of ' + steps.length + ' this month</p>' +
        '</section>';
    } else {
      html += '<div class="panel"><h2 class="h-inline">All done for this month</h2>' +
        placeholderOr(TEXT.todayAllDone) + '</div>';
    }

    var pct = Math.round(progressFraction() * 100);
    if (plan.payable) {
      html += '<section class="progress-panel" aria-label="Progress">' +
        '<p class="label">Debt-free in</p>' +
        '<p class="big">' + esc(monthsLabel(plan.months)) + '</p>' +
        '<div class="bar" role="progressbar" aria-label="Paid so far" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><span data-width="' + pct + '"></span></div>' +
        '<p class="sub">' + pct + '% paid so far</p></section>';
    } else {
      html += '<section class="panel" aria-label="Progress"><p class="label"><b>No finish date yet</b></p>' +
        placeholderOr(TEXT.todayNotPayable) + '</section>';
    }
    return html;
  }

  function markDone() {
    var step = nextStep();
    if (!step) return;
    undoSnapshot = JSON.stringify(state);
    var now = new Date().toISOString();
    step.done = true;
    step.doneAt = now;
    var debt = state.debts.filter(function (d) { return d.id === step.debtId; })[0];
    var paidOff = false;
    if (debt) {
      debt.balance = Math.max(0, minus(debt.balance, step.amount));
      if (debt.balance === 0 && !debt.paidOffAt) { debt.paidOffAt = now; paidOff = true; }
    }
    state.history.push({ at: now, debtId: step.debtId, name: step.name, amount: step.amount });
    save();
    render();
    toast(paidOff ? (step.name + ' is paid off. Big win!') : 'Done. One step closer.', true);
  }

  // ---- Debts ---------------------------------------------------------------
  function ownDebtCount() { return state.debts.filter(function (d) { return !d.fromExample; }).length; }

  function canAddDebt() {
    if (state.debts.length >= MAX_DEBTS) return false;
    if (CONFIG.demo && ownDebtCount() >= DEMO_EXTRA_DEBTS) return false;
    return true;
  }

  function renderDebts() {
    if (editingId) return renderDebtForm();
    var html = title('Your <em>debts</em>');
    html += placeholderOr(TEXT.debtsHelp);

    if (state.debts.length) {
      html += '<ul class="debt-list">' + state.debts.map(function (d) {
        return '<li class="card debt-item"><div><h3>' + esc(d.name) + '</h3>' +
          '<p class="debt-facts"><b>' + esc(fmt(d.balance)) + '</b> · ' + esc(String(d.apr)) + '% APR · ' + esc(fmt(d.minPayment)) + ' min</p>' +
          (d.balance === 0 ? '<span class="tag-paid">Paid off ✓</span>' : '') +
          '</div><button type="button" class="btn btn-secondary" data-action="edit-debt" data-id="' + esc(d.id) + '" aria-label="Edit ' + esc(d.name) + '">Edit</button></li>';
      }).join('') + '</ul>';
    }

    if (canAddDebt()) {
      html += '<button type="button" class="btn btn-main btn-block" data-action="add-debt">Add a debt</button>';
    } else if (CONFIG.demo && state.debts.length < MAX_DEBTS) {
      html += '<p class="panel">Demo: you can add ' + DEMO_EXTRA_DEBTS + ' debts. The full version holds up to ' + MAX_DEBTS + '.</p>';
    } else {
      html += '<p class="panel">You have ' + MAX_DEBTS + ' debts, the most this app holds.</p>';
    }
    html += '<p class="muted small">' + state.debts.length + ' of ' + MAX_DEBTS + ' debts</p>';
    html += placeholderOr(TEXT.debtsUpdateHelp);
    return html + disclaimer;
  }

  function field(id, label, value, unitBefore, unitAfter, mode, hint) {
    var err = formErrors[id];
    return '<div class="field"><label for="f-' + id + '">' + esc(label) + '</label>' +
      '<div class="input-wrap">' + (unitBefore ? '<span class="unit before" aria-hidden="true">' + unitBefore + '</span>' : '') +
      '<input id="f-' + id + '" name="' + id + '" ' + (mode ? 'inputmode="' + mode + '"' : 'type="text"') +
      ' autocomplete="off" value="' + esc(value) + '"' + (unitAfter ? ' class="has-after"' : '') +
      (err ? ' aria-invalid="true" aria-describedby="e-' + id + '"' : '') + (hint ? ' placeholder="' + esc(hint) + '"' : '') + '>' +
      (unitAfter ? '<span class="unit after" aria-hidden="true">' + unitAfter + '</span>' : '') + '</div>' +
      (err ? '<p class="field-error" id="e-' + id + '">' + esc(err) + '</p>' : '') + '</div>';
  }

  function renderDebtForm() {
    var isNew = editingId === 'new';
    var d = isNew ? { name: '', balance: '', apr: '', minPayment: '' } : state.debts.filter(function (x) { return x.id === editingId; })[0];
    if (!d) { editingId = null; return renderDebts(); }
    var v = formValues || { name: d.name, balance: d.balance, apr: d.apr, minPayment: d.minPayment };
    var html = title(isNew ? 'Add a <em>debt</em>' : 'Edit <em>debt</em>');
    html += '<form class="card" id="debt-form" novalidate>' +
      field('name', 'Name', v.name, '', '', '', 'Card A') +
      field('balance', 'Balance', v.balance, '$', '', 'decimal', '0.00') +
      field('apr', 'Interest rate (APR)', v.apr, '', '%', 'decimal', '0') +
      field('minPayment', 'Minimum payment', v.minPayment, '$', '', 'decimal', '0.00') +
      '<div class="btn-row"><button type="submit" class="btn btn-main">Save</button>' +
      '<button type="button" class="btn btn-secondary" data-action="cancel-edit">Cancel</button></div>' +
      (isNew ? '' : '<div class="btn-row"><button type="button" class="btn btn-secondary btn-block" data-action="delete-debt">Delete this debt</button></div>') +
      '</form>';
    return html;
  }

  function readDebtForm(form) {
    var v = {
      name: form.elements.name.value.trim(),
      balance: form.elements.balance.value,
      apr: form.elements.apr.value,
      minPayment: form.elements.minPayment.value
    };
    var errors = {};
    var bal = parseNumber(v.balance), apr = parseNumber(v.apr), min = parseNumber(v.minPayment);
    if (!v.name) errors.name = 'Add a short name, like "Card A".';
    else if (v.name.length > 40) errors.name = 'Keep the name under 40 letters.';
    if (!isFinite(bal) || bal < 0) errors.balance = 'Type the balance as a number, like 1250.';
    else if (bal > 10000000) errors.balance = 'That balance is bigger than this app can hold.';
    if (!isFinite(apr) || apr < 0) errors.apr = 'Type the APR as a number, like 22.99. Use 0 if there is no interest.';
    else if (apr > 100) errors.apr = 'APR should be 100 or less.';
    if (!isFinite(min) || min <= 0) errors.minPayment = 'Type the minimum payment as a number above 0.';
    return { values: v, errors: errors, debt: { name: v.name, balance: bal, apr: apr, minPayment: min } };
  }

  function saveDebtForm(form) {
    var r = readDebtForm(form);
    formErrors = r.errors;
    formValues = r.values;
    if (Object.keys(r.errors).length) {
      render();
      var first = $('[aria-invalid="true"]');
      if (first) first.focus();
      return;
    }
    var d = r.debt;
    var bal = M.toDollars(M.toCents(d.balance));
    if (editingId === 'new') {
      if (!canAddDebt()) { toast('No room for another debt.'); return; }
      state.debts.push({ id: uid(), name: d.name, balance: bal, apr: d.apr, minPayment: M.toDollars(M.toCents(d.minPayment)), startBalance: bal, paidOffAt: bal === 0 ? new Date().toISOString() : null, fromExample: false });
      toast(d.name + ' added.');
    } else {
      var t = state.debts.filter(function (x) { return x.id === editingId; })[0];
      if (t) {
        t.name = d.name;
        t.balance = bal;
        t.apr = d.apr;
        t.minPayment = M.toDollars(M.toCents(d.minPayment));
        if (bal > t.startBalance) t.startBalance = bal;
        if (bal > 0) t.paidOffAt = null;
        else if (!t.paidOffAt) t.paidOffAt = new Date().toISOString();
      }
      toast('Saved.');
    }
    editingId = null; formErrors = {}; formValues = null;
    ensureMonthSteps(true);
    save();
    render();
  }

  function deleteDebt() {
    var d = state.debts.filter(function (x) { return x.id === editingId; })[0];
    if (!d) return;
    confirmStep('Delete ' + d.name + '?', 'This removes it from your plan.', 'Delete', function () {
      state.debts = state.debts.filter(function (x) { return x.id !== d.id; });
      if (state.month) state.month.steps = state.month.steps.filter(function (s) { return s.debtId !== d.id || s.done; });
      editingId = null; formErrors = {}; formValues = null;
      ensureMonthSteps(true);
      save();
      render();
      toast(d.name + ' deleted.');
    });
  }

  // ---- Plan ----------------------------------------------------------------
  function renderPlan() {
    var html = title('Your payoff <em>plan</em>');
    var open = openDebts();
    var method = state.settings.method;

    html += '<fieldset class="choice-group"><legend>Method</legend>' +
      '<label class="choice"><input type="radio" name="method" value="snowball"' + (method === 'snowball' ? ' checked' : '') + '>Smallest balance first</label>' +
      '<label class="choice"><input type="radio" name="method" value="avalanche"' + (method === 'avalanche' ? ' checked' : '') + '>Highest interest first</label>' +
      '</fieldset>' + placeholderOr(TEXT.planMethodsHelp);

    html += field('extra', 'Extra per month', state.settings.extra ? String(state.settings.extra) : '', '$', '', 'decimal', '0.00');
    html += placeholderOr(TEXT.planExtraHelp);

    if (!open.length) {
      html += '<p class="panel">Add a debt to see your plan.</p>';
      return html + disclaimer;
    }

    var all = M.compareAll(open, state.settings.extra);
    var other = method === 'snowball' ? 'avalanche' : 'snowball';
    var names = { snowball: 'Smallest balance first', avalanche: 'Highest interest first', minimums: 'Minimums only' };
    function cellMonths(r) { return r.payable ? esc(monthsLabel(r.months)) : 'No finish date'; }
    function row(key, picked) {
      var r = all[key];
      return '<tr' + (picked ? ' class="picked"' : '') + '><td>' + esc(names[key]) + (picked ? '<span class="pick-tag">Your pick</span>' : '') + '</td>' +
        '<td class="num" data-k="' + key + '-months">' + cellMonths(r) + '</td>' +
        '<td class="num" data-k="' + key + '-interest">' + (r.payable ? esc(fmt(r.totalInterest)) : '—') + '</td></tr>';
    }
    html += '<h2>Debt-free in</h2><div class="card"><table class="results">' +
      '<caption class="muted small">' + (state.isExample ? 'Example data · ' : '') + esc(fmt(state.settings.extra)) + ' extra each month</caption>' +
      '<thead><tr><th scope="col">Method</th><th scope="col" class="num">Time</th><th scope="col" class="num">Interest</th></tr></thead><tbody>' +
      row(method, true) + row(other, false) + row('minimums', false) + '</tbody></table></div>';

    var chosen = all[method];
    html += '<h2>Payoff order</h2><ol class="order-list card">' + chosen.order.map(function (o) {
      return '<li><span><b>' + esc(o.name) + '</b><span class="when">' +
        (o.month ? 'Paid off in month ' + o.month + ' · ' + esc(monthFromNow(o.month)) : 'No finish date with these numbers') +
        '</span></span></li>';
    }).join('') + '</ol>';
    return html + disclaimer;
  }

  // ---- Wins ----------------------------------------------------------------
  function renderWins() {
    var html = title('Your <em>wins</em>');
    var paidOff = state.debts.filter(function (d) { return d.balance === 0 && d.paidOffAt; });
    var totalPaid = state.history.reduce(function (s, h) { return s + M.toCents(h.amount); }, 0);
    var count = state.history.length;

    var kind = count === 0 ? 'Your first win is one tap away.'
      : paidOff.length ? 'Look at that. Real progress.'
      : 'Every payment counts.';
    html += '<p class="kind">' + esc(kind) + '</p>';

    html += '<div class="stats">' +
      '<div class="stat"><span class="n">' + paidOff.length + '</span><span class="l">' + (paidOff.length === 1 ? 'debt paid off' : 'debts paid off') + '</span></div>' +
      '<div class="stat"><span class="n">' + count + '</span><span class="l">' + (count === 1 ? 'payment done' : 'payments done') + '</span></div>' +
      '<div class="stat wide"><span class="n">' + esc(fmt(M.toDollars(totalPaid))) + '</span><span class="l">paid so far</span></div>' +
      '</div>';
    html += placeholderOr(TEXT.winsMessage);

    if (paidOff.length) {
      html += '<h2>Paid off</h2><ul class="win-list card">' + paidOff.map(function (d) {
        return '<li><span>' + esc(d.name) + '</span><span class="amt">Paid off ✓</span></li>';
      }).join('') + '</ul>';
    }
    if (count) {
      html += '<h2>Recent payments</h2><ul class="win-list card">' + state.history.slice(-10).reverse().map(function (h) {
        var dt = new Date(h.at);
        var when = isNaN(dt) ? '' : ' · ' + dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        return '<li><span>' + esc(h.name) + '<span class="muted small">' + esc(when) + '</span></span><span class="amt">' + esc(fmt(h.amount)) + '</span></li>';
      }).join('') + '</ul>';
    }
    return html + disclaimer;
  }

  // ---- Settings (opened from the top bar) --------------------------------
  function renderSettings() {
    var demoNote = CONFIG.demo ? '<p class="panel">Demo: backup and restore are in the full version.</p>' : '';
    var html = '<p class="eyebrow"><button type="button" class="btn btn-secondary" data-action="close-settings">← Back</button></p>' +
      title('Your <em>settings</em>', '', true);
    html += '<h2>Backup</h2>' + placeholderOr(TEXT.backupHelp) + demoNote +
      '<div class="btn-row">' +
      '<button type="button" class="btn btn-secondary" data-action="backup"' + (CONFIG.demo ? ' disabled' : '') + '>Download backup</button>' +
      '<button type="button" class="btn btn-secondary" data-action="restore"' + (CONFIG.demo ? ' disabled' : '') + '>Restore from backup</button>' +
      '</div>';
    html += '<h2>Data</h2><div class="btn-row">' +
      '<button type="button" class="btn btn-secondary" data-action="load-example">Load example data</button>' +
      '<button type="button" class="btn btn-secondary" data-action="clear-all">Clear all data</button></div>';
    html += '<h2>Add to Home Screen</h2>' + placeholderOr(TEXT.installHelp);
    html += '<p class="fine-print">Your data stays on this device. No account. No tracking.<br>' +
      'Fonts: Fraunces and Inter (SIL Open Font License).<br>Version ' + esc(CONFIG.version) + (CONFIG.demo ? ' · Demo' : '') + '</p>';
    return html + disclaimer;
  }

  // ------------------------------------------------------------------------
  // Backup and restore
  // ------------------------------------------------------------------------
  function backup() {
    if (CONFIG.demo) return;
    try {
      var payload = { app: APP_ID, version: DATA_VERSION, exportedAt: new Date().toISOString(), data: state };
      var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'quietwins-debt-backup-' + new Date().toISOString().slice(0, 10) + '.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      toast('Backup downloaded.');
    } catch (e) {
      toast('Backup did not work on this device.');
    }
  }

  function restoreFromFile(file) {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast('Restore failed: that file is too big to be a backup.'); return; }
    var reader = new FileReader();
    reader.onerror = function () { toast('Restore failed: the file could not be read.'); };
    reader.onload = function () {
      var parsed;
      try { parsed = JSON.parse(String(reader.result)); } catch (e) { toast('Restore failed: that is not a backup file from this app.'); return; }
      var data = parsed && parsed.app === APP_ID ? cleanState(parsed.data) : null;
      if (!data) { toast('Restore failed: that is not a backup file from this app.'); return; }
      confirmStep('Restore this backup?', 'It replaces what is in the app now.', 'Restore', function () {
        state = data;
        ensureMonthSteps(false);
        if (save()) toast('Backup restored. ' + data.debts.length + (data.debts.length === 1 ? ' debt' : ' debts') + ' loaded.');
        render();
      });
    };
    reader.readAsText(file);
  }

  // ------------------------------------------------------------------------
  // Drawing and navigation
  // ------------------------------------------------------------------------
  var renderers = { today: renderToday, debts: renderDebts, plan: renderPlan, wins: renderWins, settings: renderSettings };

  function render() {
    var main = $('#main');
    main.innerHTML = renderers[view]();
    // Progress bar widths are set here (inline styles are blocked by the security policy).
    Array.prototype.forEach.call(main.querySelectorAll('[data-width]'), function (el) {
      el.style.width = el.getAttribute('data-width') + '%';
    });
    Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (t) {
      if (t.getAttribute('data-tab') === view) t.setAttribute('aria-current', 'page');
      else t.removeAttribute('aria-current');
    });
  }

  function go(next, focusTitle) {
    $('#toast').hidden = true;
    view = next;
    if (next !== 'debts') { editingId = null; formErrors = {}; formValues = null; }
    render();
    window.scrollTo(0, 0);
    if (focusTitle !== false) {
      var h = $('#main h1');
      if (h) h.focus({ preventScroll: true });
    }
  }

  document.addEventListener('click', function (e) {
    var tab = e.target.closest('[data-tab]');
    if (tab) { go(tab.getAttribute('data-tab')); return; }
    var tabGo = e.target.closest('[data-tab-go]');
    if (tabGo) { go(tabGo.getAttribute('data-tab-go')); return; }

    var btn = e.target.closest('[data-action]');
    if (!btn || btn.disabled) return;
    switch (btn.getAttribute('data-action')) {
      case 'done': markDone(); break;
      case 'undo':
        if (undoSnapshot) {
          state = cleanState(JSON.parse(undoSnapshot));
          undoSnapshot = null;
          save();
          render();
          toast('Undone.');
        }
        break;
      case 'add-debt':
        if (!canAddDebt()) { toast('No room for another debt.'); break; }
        editingId = 'new'; formErrors = {}; formValues = null; go('debts');
        var nameBox = $('#f-name'); if (nameBox) nameBox.focus();
        break;
      case 'edit-debt':
        editingId = btn.getAttribute('data-id'); formErrors = {}; formValues = null; go('debts');
        break;
      case 'cancel-edit':
        editingId = null; formErrors = {}; formValues = null; go('debts');
        break;
      case 'delete-debt': deleteDebt(); break;
      case 'open-settings': go('settings'); break;
      case 'close-settings': go('today'); break;
      case 'backup': backup(); break;
      case 'restore': $('#restore-file').value = ''; $('#restore-file').click(); break;
      case 'load-example':
        var loadIt = function () {
          state = exampleState();
          ensureMonthSteps(true);
          save();
          go('today');
          toast('Example data loaded.');
        };
        if (state.debts.length && !CONFIG.demo) confirmStep('Load example data?', 'It replaces what is in the app now.', 'Load example', loadIt);
        else loadIt();
        break;
      case 'clear-all':
        confirmStep('Clear all data?', CONFIG.demo ? 'The demo goes back to the example data.' : 'This removes every debt and win from this phone.', 'Clear all', function () {
          if (CONFIG.demo) { state = exampleState(); }
          else { storage.clear(); state = emptyState(); }
          ensureMonthSteps(true);
          save();
          go('today');
          toast(CONFIG.demo ? 'Demo reset.' : 'All data cleared.');
        });
        break;
      case 'confirm-yes': closeConfirm(true); break;
      case 'confirm-no': closeConfirm(false); break;
    }
  });

  document.addEventListener('submit', function (e) {
    if (e.target.id === 'debt-form') { e.preventDefault(); saveDebtForm(e.target); }
  });

  // Plan page: method and extra amount update the plan right away.
  document.addEventListener('change', function (e) {
    if (e.target.name === 'method') {
      state.settings.method = e.target.value === 'avalanche' ? 'avalanche' : 'snowball';
      ensureMonthSteps(true);
      save();
      render();
      var r = $('input[name="method"]:checked'); if (r) r.focus();
    }
    if (e.target.name === 'extra') {
      var n = parseNumber(e.target.value);
      state.settings.extra = isFinite(n) && n >= 0 ? Math.min(M.toDollars(M.toCents(n)), 1000000) : 0;
      ensureMonthSteps(true);
      save();
      render();
    }
  });
  // Pressing Enter in the extra box applies it.
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.name === 'extra') { e.preventDefault(); e.target.blur(); }
    if (e.key === 'Escape' && !$('#confirm').hidden) closeConfirm(false);
  });

  $('#restore-file').addEventListener('change', function (e) { restoreFromFile(e.target.files && e.target.files[0]); });

  // Demo banner
  if (CONFIG.demo) {
    var banner = $('#demo-banner');
    banner.innerHTML = CONFIG.etsyUrl
      ? '<a href="' + esc(CONFIG.etsyUrl) + '" target="_blank" rel="noopener">Demo: get the full version on Etsy</a>'
      : 'Demo: get the full version on Etsy';
    banner.hidden = false;
  }

  // Offline support: the service worker keeps a copy of the app on the phone.
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () { /* the app still works online */ });
    });
  }

  // Start
  render();
})();
