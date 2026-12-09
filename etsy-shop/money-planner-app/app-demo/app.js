/*
 * app.js — QuietWinsMoney Money Planner: screens, saving, forms.
 *   core.js         money + date rules (tested in Node)
 *   payoff-math.js  debt snowball / avalanche (tested in Node)
 *   charts.js       SVG charts       icons.js  line icons
 *   example-data.js example + demo   config.js full or demo (written by build.js)
 * Data stays on this device (localStorage). No account, no tracking, no outside requests.
 */
(function () {
  'use strict';
  var C = window.Core, PM = window.PayoffMath, CH = window.Charts, EX = window.ExampleData;
  var icon = window.Icons.icon;
  var CONFIG = window.QWM_CONFIG || { demo: false, etsyUrl: '', version: 'dev' };
  var KEY = 'qwm-money-planner-v1';
  var APP_ID = 'qwm-money-planner';
  var DATA_VERSION = 1;

  var PALETTE = {
    rose: '#E58FA8', mint: '#5CC3A6', butter: '#EBC15C', sky: '#6FAAD6', lavender: '#A895DB', coral: '#F0947F',
    sand: '#D2B48C', plum: '#B48AAB', teal: '#4FAFAF', sage: '#8DBB98', clay: '#DB8A62', gray: '#B3A7AE'
  };
  var THEMES = [
    { id: 'rose', name: 'Rose', color: '#A3506B' }, { id: 'sage', name: 'Sage', color: '#3F7A5E' },
    { id: 'lavender', name: 'Lavender', color: '#6B55A6' }, { id: 'ocean', name: 'Ocean', color: '#2C6A8A' },
    { id: 'clay', name: 'Clay', color: '#A4532F' }
  ];
  var CURRENCIES = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'NZD', 'CHF', 'SEK', 'NOK', 'DKK', 'PLN', 'CZK', 'HUF', 'RON', 'JPY', 'CNY',
    'HKD', 'SGD', 'INR', 'PHP', 'MYR', 'IDR', 'THB', 'KRW', 'ZAR', 'NGN', 'KES', 'EGP', 'MAD', 'AED', 'SAR', 'QAR', 'KWD',
    'ILS', 'TRY', 'BRL', 'MXN', 'ARS', 'CLP', 'COP'];
  var FREQ_LABEL = { weekly: 'Every week', biweekly: 'Every 2 weeks', semimonthly: 'Twice a month', monthly: 'Every month', quarterly: 'Every 3 months', yearly: 'Every year', once: 'One time' };
  var CAT_ICONS = ['home', 'cart', 'bolt', 'car', 'phone', 'food', 'coffee', 'bag', 'film', 'heart', 'gift', 'plane', 'book', 'paw', 'baby', 'dumbbell', 'debt', 'piggy', 'sparkle', 'tag'];
  var GOAL_ICONS = ['heart', 'plane', 'sparkle', 'home', 'car', 'gift', 'book', 'baby', 'paw', 'target'];

  var ROUTES = [
    { id: 'home', label: 'Home', icon: 'home', group: 'Daily' },
    { id: 'spending', label: 'Spending', icon: 'receipt', group: 'Daily' },
    { id: 'bills', label: 'Bills', icon: 'bills', group: 'Daily' },
    { id: 'paycheck', label: 'Paycheck plan', icon: 'wallet', group: 'Plan' },
    { id: 'budget', label: 'Monthly budget', icon: 'budget', group: 'Plan' },
    { id: 'calendar', label: 'Calendar', icon: 'calendar', group: 'Plan' },
    { id: 'savings', label: 'Savings', icon: 'piggy', group: 'Grow' },
    { id: 'goals', label: 'Goals', icon: 'target', group: 'Grow' },
    { id: 'debt', label: 'Debt payoff', icon: 'debt', group: 'Grow' },
    { id: 'reports', label: 'Reports', icon: 'chart', group: 'Review' },
    { id: 'guide', label: 'How it works', icon: 'book', group: 'Review' },
    { id: 'settings', label: 'Settings', icon: 'settings', group: 'Review' }
  ];
  var BOTTOM = ['home', 'spending', 'budget', 'bills'];
  var SHORT = { budget: 'Budget', paycheck: 'Paycheck', debt: 'Debt' };
  var STATUS = { todo: 'Not started', doing: 'In progress', done: 'Done' };
  var DEMO_FREE = 15, DEMO_KEY = 'qwm-money-demo-left', DEMO_SEEN = 'qwm-money-demo-welcomed';

  var state = null;
  var ui = { route: 'home', spendRange: 'period', spendCat: 'all', spendSearch: '', month: null, calMonth: null, calDay: null, locked: false,
    budgetView: 'actual', reportView: 'month', openEnv: {} };
  var undoSnap = null, toastTimer = null;
  var main, dialog;

  // =========================================================================
  // Helpers
  // =========================================================================
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function today() { return C.today(); }
  var fmtCache = {};
  function fmt(v) {
    var cur = state.settings.currency || 'USD';
    if (!fmtCache[cur]) {
      try { fmtCache[cur] = new Intl.NumberFormat(undefined, { style: 'currency', currency: cur }); }
      catch (e) { fmtCache[cur] = new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }); }
    }
    return fmtCache[cur].format(Number(v) || 0);
  }
  function fmtShort(v) {
    try { return new Intl.NumberFormat(undefined, { style: 'currency', currency: state.settings.currency, notation: 'compact', maximumFractionDigits: 1 }).format(v); }
    catch (e) { return String(Math.round(v)); }
  }
  function curSymbol() {
    try {
      var p = new Intl.NumberFormat(undefined, { style: 'currency', currency: state.settings.currency }).formatToParts(0);
      var s = p.filter(function (x) { return x.type === 'currency'; })[0];
      return s ? s.value : '$';
    } catch (e) { return '$'; }
  }
  function dateLabel(s, opts) {
    var d = C.parse(s);
    return d ? d.toLocaleDateString(undefined, opts || { month: 'short', day: 'numeric' }) : '';
  }
  function monthLabel(m) { return dateLabel(m + '-01', { month: 'long', year: 'numeric' }); }
  function whenLabel(s) {
    var n = C.diffDays(today(), s);
    if (n === 0) return 'today';
    if (n === 1) return 'tomorrow';
    if (n === -1) return 'yesterday';
    if (n < 0) return Math.abs(n) + ' days ago';
    if (n < 7) return 'in ' + n + ' days';
    return dateLabel(s);
  }
  function parseMoney(v) {
    var s = String(v == null ? '' : v).replace(/[^\d.,-]/g, '');
    if (/,\d{1,2}$/.test(s) && s.indexOf('.') < 0) s = s.replace(',', '.'); // 12,50 -> 12.50
    s = s.replace(/,/g, '');
    if (s === '' || s === '-' || isNaN(Number(s))) return NaN;
    return C.round2(Number(s));
  }
  function moneyValue(v) { return v || v === 0 ? String(v) : ''; }
  function pct(a, b) { return b > 0 ? Math.max(0, Math.min(100, Math.round(a / b * 100))) : 0; }
  function cat(id) {
    for (var i = 0; i < state.categories.length; i++) if (state.categories[i].id === id) return state.categories[i];
    return { id: id, name: 'Other', icon: 'tag', color: 'gray', group: 'wants', limit: 0 };
  }
  function catIco(c, cls) { return '<span class="cat-ico ' + (cls || '') + '" data-bg="' + esc(c.color) + '">' + icon(c.icon) + '</span>'; }
  function find(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function routeLabel(id) { return find(ROUTES, id).label; }

  // =========================================================================
  // State: load, check, save, undo
  // =========================================================================
  function blank() {
    return {
      settings: { onboarded: false, currency: 'USD', theme: 'rose', dark: false, payFreq: 'biweekly', payAnchor: today(), semiDays: [1, 15], payAmount: 0, name: '',
        rollover: false, startBalance: 0, startMonth: C.monthKey(today()), accent: '' },
      categories: EX.defaultCategories(), expenses: [], income: [], bills: [], goals: [], debts: [],
      debtPlan: { method: 'snowball', extra: 0 }, debtLog: [], quietDays: [], pin: null, isExample: false,
      months: {}, milestones: [], dayNotes: [], archives: []
    };
  }
  function num(v, min) { var n = Number(v); return isFinite(n) ? Math.max(min == null ? -Infinity : min, C.round2(n)) : 0; }
  function str(v, max) { return String(v == null ? '' : v).slice(0, max || 80); }
  function arr(v) { return Array.isArray(v) ? v.filter(function (x) { return x && typeof x === 'object'; }) : []; }

  /** Turns anything (old data, a backup file) into a clean, safe state. */
  function normalize(raw) {
    var s = blank();
    if (!raw || typeof raw !== 'object') return s;
    var rs = raw.settings || {};
    s.settings = {
      onboarded: !!rs.onboarded,
      currency: CURRENCIES.indexOf(rs.currency) >= 0 ? rs.currency : 'USD',
      theme: find(THEMES, rs.theme) ? rs.theme : 'rose',
      dark: !!rs.dark,
      payFreq: ['weekly', 'biweekly', 'semimonthly', 'monthly'].indexOf(rs.payFreq) >= 0 ? rs.payFreq : 'biweekly',
      payAnchor: C.isDate(rs.payAnchor) ? rs.payAnchor : today(),
      semiDays: Array.isArray(rs.semiDays) && rs.semiDays.length === 2 ? rs.semiDays.map(function (d) { return Math.max(1, Math.min(31, Math.round(Number(d) || 1))); }) : [1, 15],
      payAmount: num(rs.payAmount, 0),
      name: str(rs.name, 40),
      rollover: !!rs.rollover,
      startBalance: num(rs.startBalance, 0),
      startMonth: /^\d{4}-\d{2}$/.test(rs.startMonth || '') ? rs.startMonth : '',
      accent: /^#[0-9a-f]{6}$/i.test(rs.accent || '') ? rs.accent.toLowerCase() : ''
    };
    if (Array.isArray(raw.categories) && raw.categories.length) {
      s.categories = arr(raw.categories).map(function (c) {
        return { id: str(c.id, 40) || C.id('c'), name: str(c.name, 40) || 'Category', icon: CAT_ICONS.indexOf(c.icon) >= 0 ? c.icon : 'tag',
          color: PALETTE[c.color] ? c.color : 'gray', group: ['needs', 'wants', 'savings'].indexOf(c.group) >= 0 ? c.group : 'wants', limit: num(c.limit, 0) };
      });
    }
    s.expenses = arr(raw.expenses).filter(function (x) { return C.isDate(x.date); }).map(function (x) {
      return { id: str(x.id, 40) || C.id('e'), date: x.date, amount: num(x.amount, 0), catId: str(x.catId, 40), note: str(x.note, 80) };
    });
    s.income = arr(raw.income).filter(function (x) { return C.isDate(x.date); }).map(function (x) {
      return { id: str(x.id, 40) || C.id('i'), date: x.date, amount: num(x.amount, 0), note: str(x.note, 80) };
    });
    s.bills = arr(raw.bills).filter(function (b) { return C.isDate(b.due); }).map(function (b) {
      return { id: str(b.id, 40) || C.id('b'), name: str(b.name, 40) || 'Bill', amount: num(b.amount, 0),
        freq: FREQ_LABEL[b.freq] && b.freq !== 'semimonthly' ? b.freq : 'monthly', due: b.due, catId: str(b.catId, 40),
        subscription: !!b.subscription, paid: (Array.isArray(b.paid) ? b.paid : []).filter(C.isDate).slice(-400) };
    });
    s.goals = arr(raw.goals).map(function (g) {
      return { id: str(g.id, 40) || C.id('g'), name: str(g.name, 40) || 'Goal', icon: GOAL_ICONS.indexOf(g.icon) >= 0 ? g.icon : 'target',
        color: PALETTE[g.color] ? g.color : 'mint', target: num(g.target, 0), saved: num(g.saved, 0), date: C.isDate(g.date) ? g.date : '',
        setAsideFor: C.isDate(g.setAsideFor) ? g.setAsideFor : '', setAsideAmount: num(g.setAsideAmount, 0) };
    });
    s.debts = arr(raw.debts).slice(0, 20).map(function (d) {
      var bal = num(d.balance, 0);
      return { id: str(d.id, 40) || C.id('d'), name: str(d.name, 40) || 'Debt', balance: bal, original: Math.max(bal, num(d.original, 0)),
        apr: Math.min(100, num(d.apr, 0)), minPayment: num(d.minPayment, 0) };
    });
    var dp = raw.debtPlan || {};
    s.debtPlan = { method: dp.method === 'avalanche' ? 'avalanche' : 'snowball', extra: num(dp.extra, 0) };
    s.debtLog = arr(raw.debtLog).filter(function (x) { return C.isDate(x.date); }).slice(-500).map(function (x) {
      return { date: x.date, debtId: str(x.debtId, 40), name: str(x.name, 40), amount: num(x.amount, 0) };
    });
    s.quietDays = (Array.isArray(raw.quietDays) ? raw.quietDays : []).filter(C.isDate).slice(-400);
    s.pin = raw.pin && typeof raw.pin.salt === 'string' && typeof raw.pin.hash === 'string' ? { salt: raw.pin.salt.slice(0, 40), hash: raw.pin.hash.slice(0, 40) } : null;
    s.isExample = !!raw.isExample;
    if (!s.settings.startMonth) {
      s.settings.startMonth = C.monthKey(s.expenses.reduce(function (a, x) { return x.date < a ? x.date : a; }, today()));
    }
    s.months = {};
    if (raw.months && typeof raw.months === 'object') {
      Object.keys(raw.months).filter(function (k) { return /^\d{4}-\d{2}$/.test(k); }).sort().slice(-120).forEach(function (k) {
        var e = raw.months[k] || {}, o = { income: null, budgets: {}, note: str(e.note, 2000) };
        if (e.income !== null && e.income !== '' && e.income != null && isFinite(Number(e.income)) && Number(e.income) >= 0) o.income = C.round2(Number(e.income));
        if (e.budgets && typeof e.budgets === 'object') {
          Object.keys(e.budgets).slice(0, 200).forEach(function (c) {
            var v = Number(e.budgets[c]);
            if (c !== '__proto__' && isFinite(v) && v >= 0) o.budgets[str(c, 40)] = C.round2(v);
          });
        }
        s.months[k] = o;
      });
    }
    s.milestones = arr(raw.milestones).slice(0, 100).map(function (m) {
      return { id: str(m.id, 40) || C.id('m'), title: str(m.title, 80) || 'Goal', status: STATUS[m.status] ? m.status : 'todo',
        date: C.isDate(m.date) ? m.date : '', note: str(m.note, 200) };
    });
    s.dayNotes = arr(raw.dayNotes).filter(function (n) { return C.isDate(n.date); }).slice(-500).map(function (n) {
      return { id: str(n.id, 40) || C.id('n'), date: n.date, text: str(n.text, 200) };
    });
    s.archives = arr(raw.archives).filter(function (a) { return typeof a.data === 'string' && a.data.length < 3e6; }).slice(-3).map(function (a) {
      return { id: str(a.id, 40) || C.id('a'), label: str(a.label, 40) || 'Archive', savedAt: C.isDate(a.savedAt) ? a.savedAt : today(), data: a.data };
    });
    return s;
  }

  function load() {
    if (CONFIG.demo) { var d = normalize(EX.build(today())); d.isExample = true; return d; }
    try { return normalize(JSON.parse(localStorage.getItem(KEY) || 'null')); }
    catch (e) { return blank(); }
  }
  function save() {
    if (CONFIG.demo) return true;
    try { localStorage.setItem(KEY, JSON.stringify(state)); return true; }
    catch (e) { toast('Could not save on this device. Download a backup from Settings.'); return false; }
  }
  // Demo: a set number of free changes, then a friendly nudge to the full app.
  function demoLeft() {
    var n = NaN;
    try { n = parseInt(localStorage.getItem(DEMO_KEY), 10); } catch (e) { /* ignore */ }
    return isFinite(n) ? Math.max(0, Math.min(DEMO_FREE, n)) : DEMO_FREE;
  }
  function setDemoLeft(n) {
    try { localStorage.setItem(DEMO_KEY, String(n)); } catch (e) { /* ignore */ }
    renderBanner();
  }

  /** Change data, save, redraw, and offer Undo. Settings changes pass noUndo. `win` adds a small celebration. */
  function change(fn, message, noUndo, win) {
    var counts = CONFIG.demo && !noUndo, left = counts ? demoLeft() : 0;
    if (counts && left <= 0) { setTimeout(function () { fullVersionSheet(true); }, 0); return false; }
    var snap = JSON.stringify(state);
    fn();
    save();
    render();
    toast(message, noUndo ? null : snap, win);
    if (counts) {
      setDemoLeft(left - 1);
      if (left - 1 === 0) setTimeout(function () { fullVersionSheet(true); }, 900);
    }
    return true;
  }
  function monthRef(m) {
    if (!state.months[m]) state.months[m] = { income: null, budgets: {}, note: '' };
    return state.months[m];
  }

  // =========================================================================
  // Rendering
  // =========================================================================
  function applyTheme() {
    var root = document.documentElement;
    root.setAttribute('data-theme', state.settings.theme);
    root.setAttribute('data-dark', state.settings.dark ? '1' : '0');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', state.settings.dark ? '#17110F' : '#FBF4F2');
    var vars = accentVars(state.settings.accent, state.settings.dark);
    ['--accent', '--accent-ink', '--accent-soft', '--accent-soft-ink', '--tile-1'].forEach(function (k) {
      if (vars) root.style.setProperty(k, vars[k]); else root.style.removeProperty(k);
    });
  }

  // ---- Your own colour: any colour in, readable colours out --------------------
  function hexRgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); }
  function rgbHex(c) { return '#' + c.map(function (v) { var x = Math.round(Math.max(0, Math.min(255, v))).toString(16); return x.length < 2 ? '0' + x : x; }).join(''); }
  function mix(a, b, t) { var x = hexRgb(a), y = hexRgb(b); return rgbHex(x.map(function (v, i) { return v + (y[i] - v) * t; })); }
  function lum(h) {
    return hexRgb(h).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); })
      .reduce(function (s, v, i) { return s + v * [0.2126, 0.7152, 0.0722][i]; }, 0);
  }
  function contrast(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  /** Move colour c toward `to` until it reaches 4.5:1 against `against`. */
  function readable(c, to, against) {
    for (var i = 0; i < 60 && contrast(c, against) < 4.5; i++) c = mix(c, to, 0.08);
    return c;
  }
  function accentVars(hex, dark) {
    if (!/^#[0-9a-f]{6}$/.test(hex || '')) return null;
    var surface = dark ? '#221A1E' : '#FFFFFF', bg = dark ? '#17110F' : '#FBF4F2';
    var accent = dark ? readable(readable(hex, '#ffffff', surface), '#ffffff', bg) : readable(readable(hex, '#000000', '#ffffff'), '#000000', bg);
    var ink = dark ? '#1E1418' : '#FFFFFF';
    var soft = mix(accent, surface, dark ? 0.72 : 0.84);
    var softInk = readable(accent, dark ? '#ffffff' : '#000000', soft);
    return { '--accent': accent, '--accent-ink': ink, '--accent-soft': soft, '--accent-soft-ink': softInk, '--tile-1': soft };
  }

  function applyDynamic(rootEl) {
    (rootEl || document).querySelectorAll('[data-bg]').forEach(function (el) { el.style.background = PALETTE[el.getAttribute('data-bg')] || ''; });
    (rootEl || document).querySelectorAll('[data-w]').forEach(function (el) {
      var w = Math.max(0, Math.min(100, Number(el.getAttribute('data-w')) || 0));
      requestAnimationFrame(function () { el.style.width = w + '%'; });
    });
    (rootEl || document).querySelectorAll('[data-bgc]').forEach(function (el) { el.style.background = el.getAttribute('data-bgc'); });
  }

  function renderNav() {
    var side = '', group = '';
    ROUTES.forEach(function (r) {
      if (r.group !== group) { group = r.group; side += '<div class="nav-group">' + esc(group) + '</div>'; }
      side += '<button type="button" class="nav-item" data-go="' + r.id + '"' + (ui.route === r.id ? ' aria-current="page"' : '') + '>' + icon(r.icon) + '<span>' + esc(r.label) + '</span></button>';
    });
    document.getElementById('side-nav').innerHTML = side;
    var bottom = BOTTOM.map(function (id) {
      var r = find(ROUTES, id);
      return '<button type="button" data-go="' + id + '"' + (ui.route === id ? ' aria-current="page"' : '') + '>' + icon(r.icon) + '<span>' + esc(SHORT[id] || r.label) + '</span></button>';
    }).join('');
    var inMore = BOTTOM.indexOf(ui.route) < 0;
    bottom += '<button type="button" data-action="more"' + (inMore ? ' aria-current="page"' : '') + '>' + icon('more') + '<span>More</span></button>';
    document.getElementById('bottom-nav').innerHTML = bottom;
  }

  // Month tabs, like the coloured tabs on a paper planner.
  // Laptop: a column on the right edge of every page. Phone: a strip on top of the month pages.
  var MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MONTH_ROUTES = ['budget', 'calendar', 'reports'];
  function activeMonth() { return (ui.route === 'calendar' ? ui.calMonth : ui.month) || C.monthKey(today()); }
  function monthTabs() {
    var m = activeMonth(), y = m.slice(0, 4), now = C.monthKey(today());
    return '<span class="mt-year">' + esc(y) + '</span>' + MONTH_SHORT.map(function (name, i) {
      var key = y + '-' + (i < 9 ? '0' : '') + (i + 1);
      return '<button type="button" class="mt mt-' + (i + 1) + '" data-action="month-tab" data-id="' + key + '"' +
        (key === m ? ' aria-current="true"' : '') + ' aria-label="' + esc(monthLabel(key) + (key === now ? ', this month' : '')) + '">' +
        name + (key === now ? '<span class="mt-dot" aria-hidden="true"></span>' : '') + '</button>';
    }).join('');
  }
  function renderMonthTabs() {
    var side = document.getElementById('month-tabs');
    side.hidden = false;
    side.innerHTML = monthTabs();
    var strip = main.querySelector('.month-strip'), on = strip && strip.querySelector('[aria-current]');
    if (on) strip.scrollLeft = on.offsetLeft - (strip.clientWidth - on.offsetWidth) / 2;
  }

  function render() {
    if (!state.settings.onboarded && !CONFIG.demo) { document.getElementById('month-tabs').hidden = true; renderWelcome(); return; }
    document.getElementById('welcome').hidden = true;
    var view = VIEWS[ui.route] || VIEWS.home;
    main.innerHTML = (MONTH_ROUTES.indexOf(ui.route) >= 0 ? '<nav class="month-strip" aria-label="Months">' + monthTabs() + '</nav>' : '') +
      view() + '<p class="disclaimer">For planning only. Not financial advice.</p>';
    renderNav();
    renderMonthTabs();
    applyDynamic(main);
    document.getElementById('fab').hidden = ['settings', 'home'].indexOf(ui.route) >= 0;
  }

  function go(route) {
    if (!find(ROUTES, route)) route = 'home';
    ui.route = route;
    if (location.hash !== '#' + route) history.replaceState(null, '', '#' + route);
    render();
    window.scrollTo(0, 0);
    var h = main.querySelector('h1');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }

  function head(eyebrow, titleHtml, actions) {
    return '<div class="page-head"><div>' + (eyebrow ? '<p class="eyebrow">' + esc(eyebrow) + '</p>' : '') +
      '<h1>' + titleHtml + '</h1></div>' + (actions ? '<div class="head-actions">' + actions + '</div>' : '') + '</div>';
  }
  function exampleNote() {
    if (!state.isExample || CONFIG.demo) return '';
    return '<div class="mini" role="status" style="margin-bottom:18px"><span><span class="badge">Example data</span> <span class="small muted">These numbers are an example.</span></span>' +
      '<button type="button" class="btn btn-soft btn-small" data-action="clear-example">Start with my own numbers</button></div>';
  }
  // Backup reminder: data lives only in this browser, so nudge a download now and then.
  var BK_AT = 'qwm-money-backup-at', BK_FIRST = 'qwm-money-first-use', BK_SNOOZE = 'qwm-money-backup-snooze';
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }
  function backupNudge() {
    if (CONFIG.demo || state.isExample) return '';
    var t = today(), first = lsGet(BK_FIRST);
    if (!C.isDate(first)) { lsSet(BK_FIRST, t); return ''; }
    var last = lsGet(BK_AT), snooze = lsGet(BK_SNOOZE) || '';
    var due = C.isDate(last) ? C.addDays(last, 30) : C.addDays(first, 14);
    if (due > t || snooze > t) return '';
    if (!state.expenses.length && !state.bills.length && !state.income.length) return '';
    return '<div class="mini backup-nudge" role="status" style="margin-bottom:18px"><span><span class="badge">Backup</span> <span class="small muted">' +
      (C.isDate(last) ? 'Your last backup was ' + esc(dateLabel(last, { month: 'short', day: 'numeric' })) + '.' : 'You have not saved a backup yet.') +
      ' It takes one tap and keeps your numbers safe.</span></span>' +
      '<span class="head-actions"><button type="button" class="btn btn-soft btn-small" data-action="backup">Download backup</button>' +
      '<button type="button" class="btn btn-ghost btn-small" data-action="backup-later">Later</button></span></div>';
  }
  function tile(n, label, iconName, value, sub) {
    return '<div class="tile tile-' + n + '"><div class="t-label">' + icon(iconName) + esc(label) + '</div><div class="t-value num">' + value + '</div>' +
      (sub ? '<div class="t-sub">' + sub + '</div>' : '') + '</div>';
  }
  function empty(iconName, text, actionHtml) {
    return '<div class="empty">' + icon(iconName) + '<p>' + esc(text) + '</p>' + (actionHtml ? '<p class="small">' + actionHtml + '</p>' : '') + '</div>';
  }
  function bar(p, cls) { return '<div class="bar ' + (cls || '') + '"><span data-w="' + p + '"></span></div>'; }

  // =========================================================================
  // Views
  // =========================================================================
  var VIEWS = {};

  // ---- Home ---------------------------------------------------------------
  VIEWS.home = function () {
    var t = today(), s = C.periodSummary(state, t);
    var nextBill = C.billsDue(state.bills, t, C.addDays(t, 60)).filter(function (x) { return !x.paid; })[0];
    var spentToday = C.sum(state.expenses.filter(function (x) { return x.date === t; }), function (x) { return x.amount; });
    var greet = new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 18 ? 'Good afternoon' : 'Good evening';

    var title = state.settings.name ? esc(greet) + ', <em>' + esc(state.settings.name) + '</em>' : greet.replace(/ (\w+)$/, ' <em>$1</em>');
    var html = head(dateLabel(s.start) + ' – ' + dateLabel(C.addDays(s.end, -1)) + ' · this pay period', title,
      '<button type="button" class="btn btn-ghost" data-action="add-income">' + icon('income') + 'Add income</button>' +
      '<button type="button" class="btn btn-main" data-action="add-expense">' + icon('plus') + 'Add expense</button>');
    html += exampleNote() + backupNudge();

    // Hero
    html += '<section class="hero" aria-labelledby="left-label"><div>' +
      '<p class="hero-label" id="left-label">Left until payday</p>' +
      '<p class="hero-num num' + (s.left < 0 ? ' neg' : '') + '">' + esc(fmt(s.left)) + '</p>' +
      '<p class="hero-sub"><b>' + s.daysLeft + (s.daysLeft === 1 ? ' day' : ' days') + '</b> until payday' +
      (s.left > 0 ? ' · about <b>' + esc(fmt(s.perDay)) + '</b> a day' : '') + '</p>' +
      '<div class="bar thin" style="margin-top:14px" aria-hidden="true"><span data-w="' + pct(s.dayOf, s.length) + '"></span></div>' +
      '<p class="tiny muted" style="margin-top:6px">Day ' + s.dayOf + ' of ' + s.length + '</p>' +
      '</div><div class="mini-list">' +
      '<div class="mini"><div><div class="m-label">Next bill</div><div class="m-val">' + (nextBill ? esc(nextBill.bill.name) + ' · ' + esc(whenLabel(nextBill.date)) : 'None coming up') + '</div></div><div class="m-val num">' + (nextBill ? esc(fmt(nextBill.bill.amount)) : '') + '</div></div>' +
      '<div class="mini"><div><div class="m-label">Next payday</div><div class="m-val">' + esc(dateLabel(s.end, { weekday: 'short', month: 'short', day: 'numeric' })) + '</div></div><div class="m-val num">' + esc(fmt(state.settings.payAmount)) + '</div></div>' +
      '<div class="mini"><div><div class="m-label">Spent today</div><div class="m-val">' + (spentToday > 0 ? '' : 'Nothing yet') + '</div></div><div class="m-val num">' + (spentToday > 0 ? esc(fmt(spentToday)) : '') + '</div></div>' +
      '</div></section>';

    // Tiles
    html += '<div class="grid cols-4" style="margin-top:18px">' +
      tile(2, 'Coming in', 'income', esc(fmt(s.income)), s.extraIncome > 0 ? 'Includes ' + esc(fmt(s.extraIncome)) + ' extra' : 'Your paycheck') +
      tile(1, 'Bills', 'bills', esc(fmt(s.bills)), s.billsList.filter(function (x) { return x.paid; }).length + ' of ' + s.billsList.length + ' paid') +
      tile(4, 'Saving', 'piggy', esc(fmt(s.saving)), state.goals.length + (state.goals.length === 1 ? ' goal' : ' goals')) +
      tile(3, 'Spent', 'receipt', esc(fmt(s.spent)), s.spentList.length + ' purchases') +
      '</div>';

    // Next step + where it goes
    html += '<div class="grid cols-main" style="margin-top:18px"><div class="stack">' + nextStepCard(s) + whereItGoes(s) + '</div><div class="stack">';
    // Coming up
    var upcoming = C.billsDue(state.bills, C.addDays(t, -7), C.addDays(t, 15)).filter(function (x) { return !x.paid || x.date >= t; }).slice(0, 6);
    html += '<section class="card"><div class="card-head"><h2>Coming up</h2><button type="button" class="link-btn" data-go="bills">All bills</button></div>' +
      (upcoming.length ? '<div class="rows">' + upcoming.map(billRow).join('') + '</div>' : empty('bills', 'No bills in the next two weeks.', '<button type="button" class="link-btn" data-action="add-bill">Add a bill</button>')) + '</section>';
    html += '</div></div>';

    // Latest + goals + debt
    var latest = state.expenses.slice().sort(byDateDesc).slice(0, 5);
    html += '<div class="grid cols-3" style="margin-top:18px">';
    html += '<section class="card"><div class="card-head"><h2>Latest spending</h2><button type="button" class="link-btn" data-go="spending">See all</button></div>' +
      (latest.length ? '<div class="rows">' + latest.map(expenseRow).join('') + '</div>' : empty('receipt', 'Nothing logged yet.')) + '</section>';
    html += '<section class="card"><div class="card-head"><h2>Savings</h2><button type="button" class="link-btn" data-go="savings">Goals</button></div>' +
      (state.goals.length ? '<div class="rows">' + state.goals.slice(0, 4).map(function (g) {
        var p = pct(g.saved, g.target);
        return '<div class="row clickable" data-go="savings"><span class="cat-ico" data-bg="' + esc(g.color) + '">' + icon(g.icon) + '</span><div class="r-main"><div class="r-title">' + esc(g.name) + '</div>' + bar(p, 'thin win') + '</div><div class="r-amt num small">' + p + '%</div></div>';
      }).join('') + '</div>' : empty('piggy', 'No savings goals yet.', '<button type="button" class="link-btn" data-action="add-goal">Add a goal</button>')) + '</section>';
    html += debtMiniCard();
    html += '</div>';
    html += '<div class="grid cols-2" style="margin-top:18px">' + goalsMiniCard() + noteCard(C.monthKey(t)) + '</div>';
    return html;
  };
  function statusPill(g) {
    return '<button type="button" class="pill pill-' + g.status + '" data-action="ms-cycle" data-id="' + esc(g.id) + '" aria-label="' + esc(g.title + ': ' + STATUS[g.status] + '. Tap to change') + '">' + esc(STATUS[g.status]) + '</button>';
  }
  function goalsMiniCard() {
    var list = state.milestones.filter(function (g) { return g.status !== 'done'; })
      .sort(function (a, b) { return (a.status === 'doing' ? 0 : 1) - (b.status === 'doing' ? 0 : 1) || (a.date || '9').localeCompare(b.date || '9'); }).slice(0, 4);
    return '<section class="card"><div class="card-head"><h2>Goals in motion</h2><button type="button" class="link-btn" data-go="goals">All goals</button></div>' +
      (list.length ? '<div class="rows">' + list.map(function (g) {
        return '<div class="row">' + statusPill(g) + '<div class="r-main"><div class="r-title">' + esc(g.title) + '</div>' + (g.date ? '<div class="r-sub">by ' + esc(dateLabel(g.date, { month: 'short', day: 'numeric', year: 'numeric' })) + '</div>' : '') + '</div></div>';
      }).join('') + '</div>' : empty('target', 'What are you working toward?', '<button type="button" class="link-btn" data-action="add-ms">Add a goal</button>')) + '</section>';
  }

  function nextStep(s) {
    var t = today();
    var due = C.billsDue(state.bills, C.addDays(t, -21), C.addDays(t, 4)).filter(function (x) { return !x.paid; });
    if (due.length) {
      var x = due[0];
      return { title: 'Pay ' + x.bill.name, sub: fmt(x.bill.amount) + ' · due ' + whenLabel(x.date), btn: 'Mark as paid', action: 'bill-toggle', data: x.bill.id + '|' + x.date };
    }
    var goal = state.goals.filter(function (g) { return g.setAsideFor !== s.start && C.perPayday(g, state.settings, s.start) > 0; })[0];
    if (goal && C.diffDays(s.start, t) <= 3) {
      return { title: 'Set aside ' + fmt(C.perPayday(goal, state.settings, s.start)) + ' for ' + goal.name, sub: 'Payday move, while the money is there.', btn: 'Done', action: 'goal-setaside', data: goal.id };
    }
    var logged = state.expenses.some(function (e) { return e.date === t; }) || state.quietDays.indexOf(t) >= 0;
    if (!logged) return { title: 'Log today’s spending', sub: 'Ten seconds keeps this page true.', btn: 'Add expense', action: 'add-expense', alt: { label: 'Nothing spent today', action: 'quiet-day' } };
    return null;
  }
  function nextStepCard(s) {
    var n = nextStep(s);
    if (!n) {
      return '<section class="next-step done" aria-labelledby="ns"><p class="ns-label" id="ns">Your one next step</p><p class="ns-action">You’re all caught up</p><p class="ns-sub">Nothing else needs you today.</p></section>';
    }
    return '<section class="next-step" aria-labelledby="ns"><p class="ns-label" id="ns">Your one next step</p><p class="ns-action">' + esc(n.title) + '</p><p class="ns-sub">' + esc(n.sub) + '</p>' +
      '<div class="head-actions"><button type="button" class="btn" data-action="' + n.action + '" data-id="' + esc(n.data || '') + '">' + icon('check') + esc(n.btn) + '</button>' +
      (n.alt ? '<button type="button" class="btn btn-soft" data-action="' + n.alt.action + '">' + esc(n.alt.label) + '</button>' : '') + '</div></section>';
  }
  function whereItGoes(s) {
    var parts = [
      { label: 'Bills', v: s.bills, c: PALETTE.rose }, { label: 'Saving', v: s.saving, c: PALETTE.lavender },
      { label: 'Spent', v: s.spent, c: PALETTE.butter }, { label: 'Left', v: Math.max(0, s.left), c: PALETTE.mint }
    ];
    var total = Math.max(s.income, parts.reduce(function (a, p) { return a + p.v; }, 0)) || 1;
    return '<section class="card"><div class="card-head"><h2>Where this paycheck goes</h2><span class="small muted num">' + esc(fmt(s.income)) + '</span></div>' +
      '<div class="stackbar" role="img" aria-label="' + esc(parts.map(function (p) { return p.label + ' ' + fmt(p.v); }).join(', ')) + '">' +
      parts.map(function (p) { return '<span data-w="' + (p.v / total * 100).toFixed(2) + '" data-bgc="' + p.c + '"></span>'; }).join('') + '</div>' +
      '<div class="legend">' + parts.map(function (p) { return '<span><i data-bgc="' + p.c + '"></i>' + esc(p.label) + ' <b class="num">' + esc(fmt(p.v)) + '</b></span>'; }).join('') + '</div></section>';
  }
  function debtMiniCard() {
    var open = state.debts.filter(function (d) { return d.balance > 0; });
    var body;
    if (!state.debts.length) body = empty('debt', 'No debts added.', '<button type="button" class="link-btn" data-go="debt">Open debt payoff</button>');
    else if (!open.length) body = '<p class="hero-num win" style="font-size:30px">Debt-free</p>';
    else {
      var r = PM.simulate(open, { method: state.debtPlan.method, extra: state.debtPlan.extra });
      var orig = C.sum(state.debts, function (d) { return d.original; }), now = C.sum(state.debts, function (d) { return d.balance; });
      body = '<p class="muted small">Debt-free</p><p class="hero-num" style="font-size:30px;margin:4px 0 8px">' + (r.payable ? esc(dateLabel(C.addMonths(C.monthStart(today()), r.months - 1), { month: 'short', year: 'numeric' })) : 'No date yet') + '</p>' +
        bar(pct(orig - now, orig), 'win') + '<p class="small muted" style="margin-top:6px">' + pct(orig - now, orig) + '% paid off · ' + esc(fmt(now)) + ' to go</p>';
    }
    return '<section class="card"><div class="card-head"><h2>Debt payoff</h2><button type="button" class="link-btn" data-go="debt">Plan</button></div>' + body + '</section>';
  }

  function byDateDesc(a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; }
  function expenseRow(x) {
    var c = cat(x.catId);
    return '<div class="row clickable" data-action="edit-expense" data-id="' + esc(x.id) + '" role="button" tabindex="0">' + catIco(c) +
      '<div class="r-main"><div class="r-title">' + esc(x.note || c.name) + '</div><div class="r-sub">' + esc(c.name) + ' · ' + esc(dateLabel(x.date)) + '</div></div>' +
      '<div class="r-amt num">' + esc(fmt(x.amount)) + '</div></div>';
  }
  function incomeRow(x) {
    return '<div class="row clickable" data-action="edit-income" data-id="' + esc(x.id) + '" role="button" tabindex="0"><span class="cat-ico" data-bg="mint">' + icon('income') + '</span>' +
      '<div class="r-main"><div class="r-title">' + esc(x.note || 'Income') + '</div><div class="r-sub">Income · ' + esc(dateLabel(x.date)) + '</div></div>' +
      '<div class="r-amt num plus">+' + esc(fmt(x.amount)) + '</div></div>';
  }
  function billRow(x) {
    var c = cat(x.bill.catId), late = !x.paid && x.date < today();
    return '<div class="row' + (x.paid ? ' is-paid' : '') + '">' +
      '<button type="button" class="check" aria-pressed="' + x.paid + '" data-action="bill-toggle" data-id="' + esc(x.bill.id + '|' + x.date) + '" aria-label="' + esc((x.paid ? 'Paid: ' : 'Mark paid: ') + x.bill.name + ', ' + dateLabel(x.date)) + '">' + icon('check') + '</button>' +
      catIco(c) + '<div class="r-main"><div class="r-title">' + esc(x.bill.name) + (late ? '<span class="badge warn">Late</span>' : '') + '</div><div class="r-sub">' + esc(x.paid ? 'Paid · ' + dateLabel(x.date) : (whenLabel(x.date) === dateLabel(x.date) ? 'Due ' + dateLabel(x.date) : 'Due ' + whenLabel(x.date) + ' · ' + dateLabel(x.date))) + '</div></div>' +
      '<div class="r-amt num">' + esc(fmt(x.bill.amount)) + '</div></div>';
  }

  // ---- Spending -----------------------------------------------------------
  function spendRange() {
    var t = today();
    if (ui.spendRange === 'month') return { start: C.monthStart(t), end: C.addMonths(C.monthStart(t), 1), label: 'This month' };
    if (ui.spendRange === 'last') { var m = C.addMonths(C.monthStart(t), -1); return { start: m, end: C.monthStart(t), label: monthLabel(C.monthKey(m)) }; }
    if (ui.spendRange === 'all') return { start: '0000-01-01', end: '9999-12-31', label: 'All time' };
    var p = C.payPeriod(state.settings, t);
    return { start: p.start, end: p.end, label: 'This pay period' };
  }
  VIEWS.spending = function () {
    var r = spendRange(), q = ui.spendSearch.trim().toLowerCase();
    var list = state.expenses.filter(function (x) {
      return C.inRange(x.date, r.start, r.end) && (ui.spendCat === 'all' || x.catId === ui.spendCat) &&
        (!q || (x.note + ' ' + cat(x.catId).name).toLowerCase().indexOf(q) >= 0);
    });
    var inc = ui.spendCat === 'all' ? state.income.filter(function (x) { return C.inRange(x.date, r.start, r.end) && (!q || x.note.toLowerCase().indexOf(q) >= 0); }) : [];
    var total = C.sum(list, function (x) { return x.amount; });
    var html = head('Expense tracker', 'Your <em>spending</em>',
      '<button type="button" class="btn btn-ghost" data-action="add-income">' + icon('income') + 'Add income</button>' +
      '<button type="button" class="btn btn-main" data-action="add-expense">' + icon('plus') + 'Add expense</button>');
    html += '<div class="toolbar"><div class="seg" role="group" aria-label="Time">' +
      [['period', 'Pay period'], ['month', 'This month'], ['last', 'Last month'], ['all', 'All']].map(function (o) {
        return '<button type="button" data-action="spend-range" data-id="' + o[0] + '" aria-pressed="' + (ui.spendRange === o[0]) + '">' + o[1] + '</button>';
      }).join('') + '</div>' +
      '<label class="sr-only" for="spend-cat">Category</label><select id="spend-cat" class="input" data-change="spend-cat" style="width:auto">' +
      '<option value="all">All categories</option>' + state.categories.map(function (c) { return '<option value="' + esc(c.id) + '"' + (ui.spendCat === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('') + '</select>' +
      '<label class="sr-only" for="spend-q">Search</label><input id="spend-q" class="input search" type="search" placeholder="Search notes" value="' + esc(ui.spendSearch) + '" data-input="spend-search"></div>';

    // Donut by category
    var byCat = {};
    list.forEach(function (x) { byCat[x.catId] = C.round2((byCat[x.catId] || 0) + x.amount); });
    var keys = Object.keys(byCat).sort(function (a, b) { return byCat[b] - byCat[a]; });
    var parts = keys.map(function (k) { return { value: byCat[k], color: PALETTE[cat(k).color], label: cat(k).name }; });
    html += '<div class="grid cols-main"><section class="card"><div class="card-head"><h2>' + esc(r.label) + '</h2><span class="small muted">' + list.length + ' purchases</span></div>';
    var rows = list.map(function (x) { return { date: x.date, html: expenseRow(x), amt: x.amount } })
      .concat(inc.map(function (x) { return { date: x.date, html: incomeRow(x), amt: 0 }; })).sort(byDateDesc);
    if (!rows.length) html += empty('receipt', 'Nothing here yet.', '<button type="button" class="link-btn" data-action="add-expense">Add an expense</button>');
    else {
      var day = '', dayTotals = {};
      rows.forEach(function (x) { dayTotals[x.date] = C.round2((dayTotals[x.date] || 0) + x.amt); });
      html += '<div class="rows">' + rows.slice(0, 300).map(function (x) {
        var h = '';
        if (x.date !== day) { day = x.date; h = '<div class="day-label"><span>' + esc(dateLabel(x.date, { weekday: 'long', month: 'short', day: 'numeric' })) + '</span><span class="num">' + (dayTotals[x.date] ? esc(fmt(dayTotals[x.date])) : '') + '</span></div>'; }
        return h + x.html;
      }).join('') + '</div>';
    }
    html += '</section><section class="card"><div class="card-head"><h2>By category</h2></div><div class="donut-wrap">' +
      CH.donut(parts, fmtShort(total), 'spent', 'Spending by category: ' + parts.map(function (p) { return p.label + ' ' + fmt(p.value); }).join(', ')) +
      '<div class="cat-legend">' + parts.slice(0, 8).map(function (p) { return '<div><i data-bgc="' + p.color + '"></i><span>' + esc(p.label) + '</span><span class="num">' + esc(fmt(p.value)) + '</span></div>'; }).join('') + '</div></div>' +
      '<p class="small muted" style="margin-top:14px">Total spent: <b class="num">' + esc(fmt(total)) + '</b></p></section></div>';
    return html;
  };

  // ---- Bills ----------------------------------------------------------------
  VIEWS.bills = function () {
    var t = today(), s = C.periodSummary(state, t);
    var subs = state.bills.filter(function (b) { return b.subscription; });
    var html = head('Bill tracker', 'Your <em>bills</em>', '<button type="button" class="btn btn-main" data-action="add-bill">' + icon('plus') + 'Add bill</button>');
    html += '<div class="grid cols-4">' +
      tile(1, 'Due this pay period', 'bills', esc(fmt(s.bills)), s.billsList.length + ' bills') +
      tile(2, 'Paid', 'check', esc(fmt(s.billsPaid)), s.billsList.filter(function (x) { return x.paid; }).length + ' done') +
      tile(3, 'Still to pay', 'alert', esc(fmt(C.round2(s.bills - s.billsPaid))), 'before ' + esc(dateLabel(s.end))) +
      tile(4, 'Subscriptions a year', 'repeat', esc(fmt(C.sum(subs, C.yearlyCost))), subs.length + ' subscriptions') + '</div>';
    var due = C.billsDue(state.bills, C.addDays(t, -21), C.addDays(t, 31)).filter(function (x) { return !x.paid || x.date >= C.addDays(t, -3); });
    html += '<div class="grid cols-2" style="margin-top:18px"><section class="card"><div class="card-head"><h2>Next 30 days</h2></div>' +
      (due.length ? '<div class="rows">' + due.map(billRow).join('') + '</div>' : empty('bills', 'No bills due soon.')) + '</section>';
    var all = state.bills.map(function (b) { return { b: b, next: C.billDates(b, t, C.addMonths(t, 25))[0] || '' }; })
      .sort(function (a, b) { return (a.next || '9') < (b.next || '9') ? -1 : 1; });
    html += '<section class="card"><div class="card-head"><h2>All bills</h2><span class="small muted">' + state.bills.length + '</span></div>' +
      (all.length ? '<div class="rows">' + all.map(function (x) {
        var c = cat(x.b.catId);
        return '<div class="row clickable" data-action="edit-bill" data-id="' + esc(x.b.id) + '" role="button" tabindex="0">' + catIco(c) +
          '<div class="r-main"><div class="r-title">' + esc(x.b.name) + (x.b.subscription ? '<span class="badge">Subscription</span>' : '') + '</div>' +
          '<div class="r-sub">' + esc(FREQ_LABEL[x.b.freq]) + (x.next ? ' · next ' + esc(dateLabel(x.next)) : ' · done') + ' · ' + esc(fmt(C.yearlyCost(x.b))) + ' a year</div></div>' +
          '<div class="r-amt num">' + esc(fmt(x.b.amount)) + '</div></div>';
      }).join('') + '</div>' : empty('bills', 'No bills yet.', '<button type="button" class="link-btn" data-action="add-bill">Add your first bill</button>')) + '</section></div>';
    return html;
  };

  // ---- Paycheck plan ------------------------------------------------------------
  VIEWS.paycheck = function () {
    var st = state.settings, t = today();
    var p = C.payPeriod(st, t);
    var days = [p.start].concat(C.nextPaydays(st, C.addDays(p.start, 1), 6));
    var html = head('Paycheck planner', 'Every <em>paycheck</em>, planned',
      '<button type="button" class="btn btn-ghost" data-action="edit-pay">' + icon('edit') + 'Pay settings</button>');
    html += '<div class="grid cols-3" style="margin-bottom:18px">' +
      tile(2, 'Paycheck', 'wallet', esc(fmt(st.payAmount)), esc(FREQ_LABEL[st.payFreq])) +
      tile(5, 'About a month', 'income', esc(fmt(C.monthlyPay(st))), 'Average monthly pay') +
      tile(4, 'Next payday', 'calendar', esc(dateLabel(p.end, { weekday: 'short', month: 'short', day: 'numeric' })), 'in ' + C.diffDays(today(), p.end) + (C.diffDays(today(), p.end) === 1 ? ' day' : ' days')) + '</div>';
    html += '<div class="grid cols-3">';
    // Each goal keeps this payday's amount on later paydays until it is reached or its date passes.
    var plan = state.goals.map(function (g) {
      return { g: g, amt: g.setAsideFor === p.start ? g.setAsideAmount : C.perPayday(g, st, p.start), left: C.round2(g.target - g.saved + (g.setAsideFor === p.start ? g.setAsideAmount : 0)) };
    });
    for (var i = 0; i < 6; i++) {
      var start = days[i], end = days[i + 1];
      var bills = C.billsDue(state.bills, start, end);
      var billTotal = C.sum(bills, function (x) { return x.bill.amount; });
      var saving = C.sum(plan, function (x) {
        if (x.left <= 0 || x.amt <= 0 || (x.g.date && start > x.g.date)) return 0;
        var a = Math.min(x.amt, x.left); x.left = C.round2(x.left - a); return a;
      });
      var free = C.round2(st.payAmount - billTotal - saving);
      html += '<section class="card"><div class="card-head"><div><p class="eyebrow" style="margin:0">' + (i === 0 ? 'Now' : 'Payday ' + (i + 1)) + '</p><h2>' + esc(dateLabel(start, { weekday: 'short', month: 'short', day: 'numeric' })) + '</h2></div><span class="chip num">' + esc(fmt(st.payAmount)) + '</span></div>' +
        '<div class="rows">' + (bills.length ? bills.map(function (x) {
          return '<div class="row"><div class="r-main"><div class="r-title small">' + esc(x.bill.name) + '</div><div class="r-sub">' + esc(dateLabel(x.date)) + '</div></div><div class="r-amt num small">' + esc(fmt(x.bill.amount)) + '</div></div>';
        }).join('') : '<p class="small muted" style="padding:8px 4px">No bills in this period.</p>') + '</div>' +
        '<dl class="kv" style="margin-top:12px"><dt>Bills</dt><dd class="num">' + esc(fmt(billTotal)) + '</dd><dt>Savings goals</dt><dd class="num">' + esc(fmt(saving)) + '</dd>' +
        '<dt><b>Free to spend</b></dt><dd class="num ' + (free < 0 ? 'danger' : 'win') + '">' + esc(fmt(free)) + '</dd></dl></section>';
    }
    return html + '</div>';
  };

  // ---- Monthly budget ---------------------------------------------------------------
  function monthNav(key) {
    return '<div class="month-nav"><button type="button" class="icon-btn" data-action="month-prev" aria-label="Previous month">' + icon('left') + '</button>' +
      '<strong>' + esc(monthLabel(key)) + '</strong><button type="button" class="icon-btn" data-action="month-next" aria-label="Next month">' + icon('right') + '</button></div>';
  }
  VIEWS.budget = function () {
    var m = ui.month || C.monthKey(today()), now = today();
    var p = C.monthPlan(state, m, now), t = p.totals;
    var mName = dateLabel(m + '-01', { month: 'long' });
    var html = head('Monthly budget', 'Give every dollar a <em>job</em>', monthNav(m) + '<button type="button" class="btn btn-main" data-action="add-category">' + icon('plus') + 'Envelope</button>');
    html += '<div class="toolbar"><div class="seg" role="group" aria-label="Show">' +
      [['actual', 'What happened'], ['plan', 'The plan']].map(function (o) {
        return '<button type="button" data-action="budget-view" data-id="' + o[0] + '" aria-pressed="' + (ui.budgetView === o[0]) + '">' + o[1] + '</button>';
      }).join('') + '</div></div>';
    if (ui.budgetView === 'plan') {
      html += '<div class="grid cols-3 line-tiles">' +
        tile(2, 'Expected in', 'income', esc(fmt(p.expectedIn)), p.incomeSet ? 'the amount you typed' : 'paychecks + extra') +
        tile(5, 'Budgeted', 'budget', esc(fmt(p.budgeted)), state.categories.filter(function (c) { return p.budgets[c.id] > 0; }).length + ' envelopes') +
        tile(p.leftToBudget < 0 ? 3 : 4, 'Left to budget', 'sparkle', esc(fmt(p.leftToBudget)), ltbText(p.leftToBudget)) + '</div>';
    } else {
      html += '<div class="grid cols-3 line-tiles">' +
        tile(2, 'Money in', 'income', esc(fmt(p.actualIn)), p.carry > 0 ? 'with ' + esc(fmt(p.carry)) + ' rolled over' : 'paychecks + extra') +
        tile(1, 'Spent', 'receipt', esc(fmt(p.spent)), 'spending + bills') +
        tile(p.left < 0 ? 3 : 4, 'Left', 'wallet', esc(fmt(p.left)), pct(p.spent, p.actualIn) + '% of money in used') + '</div>';
    }

    // Money in for the month
    html += '<div class="grid cols-main" style="margin-top:18px"><div class="stack"><section class="card"><div class="card-head"><h2>Money in for ' + esc(mName) + '</h2></div>' +
      '<div class="field-row"><div class="field" style="margin:0"><label for="m-income">Expected income</label><div class="input-money"><span class="cur">' + esc(curSymbol()) + '</span>' +
      '<input id="m-income" class="input" inputmode="decimal" autocomplete="off" data-change="month-income" placeholder="' + esc(String(t.income)) + '" value="' + esc(p.incomeSet ? String(state.months[m].income) : '') + '"></div></div>' +
      '<div class="ltb ' + (p.leftToBudget < 0 ? 'over' : p.leftToBudget === 0 ? 'done' : '') + '" role="status"><span class="ltb-num num">' + (p.leftToBudget === 0 ? icon('check') : esc(fmt(Math.abs(p.leftToBudget)))) + '</span>' +
      '<span class="small">' + (p.leftToBudget === 0 ? 'Every dollar has a job' : p.leftToBudget > 0 ? 'left to give a job' : 'more planned than coming in') + '</span></div></div>' +
      '<p class="tiny muted" style="margin-top:8px">Empty uses your paychecks this month (' + esc(fmt(t.income)) + ').' +
      (p.carry > 0 ? ' Includes <b class="win">' + esc(fmt(p.carry)) + '</b> rolled over.' : '') + (p.start > 0 ? ' Includes your starting balance of <b>' + esc(fmt(p.start)) + '</b>.' : '') + '</p>' +
      switchRow('rollover', 'Roll leftover money into next month', 'When a month ends with money unspent, it carries into the next one.', state.settings.rollover) + '</section>';

    // Envelopes
    var start = m + '-01', end = C.addMonths(start, 1);
    var bills = C.billsDue(state.bills, start, end);
    html += '<section class="card"><div class="card-head"><h2>Envelopes</h2><button type="button" class="link-btn" data-action="env-copy-prev">Copy last month’s amounts</button></div><div class="env-grid">';
    state.categories.forEach(function (c) {
      var spent = t.byCat[c.id] || 0, bud = p.budgets[c.id] || 0, over = bud > 0 && spent > bud, left = C.round2(bud - spent);
      var items = state.expenses.filter(function (x) { return x.catId === c.id && C.inRange(x.date, start, end); })
        .map(function (x) { return { date: x.date, title: x.note || c.name, amt: x.amount, action: 'edit-expense', id: x.id }; })
        .concat(bills.filter(function (x) { return x.bill.catId === c.id; }).map(function (x) { return { date: x.date, title: x.bill.name, amt: x.bill.amount, action: 'edit-bill', id: x.bill.id, bill: true }; }))
        .sort(byDateDesc);
      var open = !!ui.openEnv[c.id], shown = open ? items : items.slice(0, 3);
      html += '<div class="env' + (over ? ' is-over' : '') + '">' +
        '<div class="env-head">' + catIco(c) + '<div class="env-name"><b>' + esc(c.name) + '</b><span class="tiny muted">' + esc(fmt(spent)) + ' spent</span></div>' +
        '<button type="button" class="icon-btn" data-action="edit-category" data-id="' + esc(c.id) + '" aria-label="Edit ' + esc(c.name) + '">' + icon('edit') + '</button></div>' +
        '<div class="env-amt"><div class="input-money"><span class="cur">' + esc(curSymbol()) + '</span><input class="input" id="env-' + esc(c.id) + '" inputmode="decimal" autocomplete="off" data-change="env-budget" data-id="' + esc(c.id) + '" value="' + esc(bud ? String(bud) : '') + '" placeholder="0" aria-label="' + esc(c.name + ' budget for ' + mName) + '"></div>' +
        '<span class="env-left num ' + (over ? 'danger' : bud > 0 ? 'win' : 'muted') + '">' + (bud > 0 ? esc(fmt(Math.abs(left))) + (over ? ' over' : ' left') : 'No budget') + '</span></div>' +
        (bud > 0 ? bar(pct(spent, bud), 'thin' + (over ? ' over' : '')) : '') +
        (shown.length ? '<div class="env-items">' + shown.map(function (x) {
          return '<button type="button" class="env-item" data-action="' + x.action + '" data-id="' + esc(x.id) + '"><span>' + esc(x.title) + (x.bill ? ' <span class="badge">Bill</span>' : '') + '<span class="tiny muted"> · ' + esc(dateLabel(x.date)) + '</span></span><span class="num">' + esc(fmt(x.amt)) + '</span></button>';
        }).join('') + '</div>' : '<p class="tiny muted env-empty">Nothing here yet.</p>') +
        '<div class="env-foot"><button type="button" class="link-btn" data-action="env-add" data-id="' + esc(c.id) + '">' + icon('plus') + 'Add spend</button>' +
        (items.length > 3 ? '<button type="button" class="link-btn" data-action="env-toggle" data-id="' + esc(c.id) + '" aria-expanded="' + open + '">' + (open ? 'Show less' : 'Show all ' + items.length) + '</button>' : '') + '</div></div>';
    });
    html += '</div></section></div>';

    html += '<div class="stack">' + noteCard(m) + planVsRealCard(p) + splitCard(t) + '</div></div>';
    return html;
  };
  function ltbText(v) { return v === 0 ? 'every dollar has a job' : v > 0 ? 'left to give a job' : 'more planned than coming in'; }
  function switchRow(name, title, sub, on) {
    return '<label class="switch-row"><span><span class="r-title">' + esc(title) + '</span><span class="tiny muted">' + esc(sub) + '</span></span>' +
      '<input type="checkbox" class="switch" role="switch" data-change="' + name + '"' + (on ? ' checked' : '') + '></label>';
  }
  function noteCard(m) {
    var note = (state.months[m] || {}).note || '';
    return '<section class="card"><div class="card-head"><h2>Notes for ' + esc(dateLabel(m + '-01', { month: 'long' })) + '</h2><span class="tiny muted" data-note-status>' + (note ? 'Saved' : '') + '</span></div>' +
      '<label class="sr-only" for="note-' + m + '">Notes for ' + esc(monthLabel(m)) + '</label>' +
      '<textarea id="note-' + m + '" class="input note" rows="4" maxlength="2000" data-input="month-note" data-id="' + m + '" placeholder="Anything to remember this month: a birthday, a big bill, a small win…">' + esc(note) + '</textarea></section>';
  }
  function planVsRealCard(p) {
    var rows = state.categories.filter(function (c) { return p.budgets[c.id] > 0 || p.totals.byCat[c.id] > 0; }).slice(0, 14).map(function (c) {
      return { name: c.name, plan: p.budgets[c.id] || 0, real: p.totals.byCat[c.id] || 0, color: PALETTE[c.color] };
    });
    if (!rows.length) return '';
    var max = Math.max(1, Math.max.apply(null, rows.map(function (r) { return Math.max(r.plan, r.real); })));
    var w = function (v) { return v > 0 ? Math.max(2, Math.round(v / max * 100)) : 0; };
    return '<section class="card"><div class="card-head"><h2>Plan vs real</h2><div class="legend" style="margin:0"><span><i class="plan-key"></i>Planned</span><span><i data-bgc="' + PALETTE.rose + '"></i>Spent</span></div></div><ul class="pvr">' +
      rows.map(function (r) {
        var over = r.plan > 0 && r.real > r.plan;
        return '<li><div class="pvr-top"><span class="pvr-name">' + esc(r.name) + '</span><span class="num small' + (over ? ' danger-text' : ' muted') + '">' + esc(fmtShort(Math.round(r.real))) + ' of ' + (r.plan ? esc(fmtShort(Math.round(r.plan))) : 'no plan') + '</span></div>' +
          '<div class="pvr-track" aria-hidden="true"><span class="pvr-plan" data-w="' + w(r.plan) + '"></span><span class="pvr-real" data-w="' + w(r.real) + '" data-bgc="' + r.color + '"></span></div></li>';
      }).join('') + '</ul></section>';
  }
  function splitCard(t) {
    var rows = [['needs', 'Needs', 50, PALETTE.rose], ['wants', 'Wants', 30, PALETTE.butter], ['savings', 'Savings & debt', 20, PALETTE.mint]];
    return '<section class="card"><div class="card-head"><h2>50 / 30 / 20</h2></div><p class="small muted" style="margin-bottom:14px">How this month splits, next to the classic 50% needs, 30% wants, 20% savings.</p>' +
      rows.map(function (r) {
        var v = t.groups[r[0]] || 0, share = t.income > 0 ? Math.round(v / t.income * 100) : 0;
        return '<div style="margin-bottom:14px"><div class="row" style="border:0;padding:0 0 6px"><div class="r-main"><b>' + r[1] + '</b> <span class="small muted">goal ' + r[2] + '%</span></div><div class="num"><b>' + share + '%</b> <span class="small muted">' + esc(fmt(v)) + '</span></div></div>' +
          '<div class="bar"><span data-w="' + Math.min(100, share) + '" data-bgc="' + r[3] + '"></span></div></div>';
      }).join('') + '<p class="tiny muted">Set each category’s group (needs, wants, savings) by tapping it.</p></section>';
  }

  // ---- Calendar ---------------------------------------------------------------------
  VIEWS.calendar = function () {
    var m = ui.calMonth || C.monthKey(today()), t = today();
    var first = m + '-01', startDow = C.parse(first).getDay();
    var gridStart = C.addDays(first, -startDow);
    var gridEnd = C.addDays(gridStart, 42);
    var paydays = C.paydaysBetween(state.settings, gridStart, gridEnd);
    var bills = C.billsDue(state.bills, gridStart, gridEnd);
    var sel = ui.calDay && ui.calDay.slice(0, 7) === m ? ui.calDay : (C.monthKey(t) === m ? t : first);
    var html = head('Calendar', 'Paydays & <em>due dates</em>', '<div class="month-nav"><button type="button" class="icon-btn" data-action="cal-prev" aria-label="Previous month">' + icon('left') + '</button><strong>' + esc(monthLabel(m)) + '</strong><button type="button" class="icon-btn" data-action="cal-next" aria-label="Next month">' + icon('right') + '</button></div>');
    html += '<div class="grid cols-main"><section class="card"><div class="cal">';
    ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].forEach(function (d) { html += '<div class="dow">' + d + '</div>'; });
    for (var i = 0; i < 42; i++) {
      var d = C.addDays(gridStart, i);
      var dayBills = bills.filter(function (x) { return x.date === d; });
      var isPay = paydays.indexOf(d) >= 0;
      var hasNote = state.dayNotes.some(function (n) { return n.date === d; });
      var tags = (isPay ? '<span class="tag pay">Payday</span>' : '') + (hasNote ? '<span class="tag note">Note</span>' : '') + dayBills.slice(0, 2).map(function (x) { return '<span class="tag bill">' + esc(x.bill.name) + '</span>'; }).join('') +
        (dayBills.length > 2 ? '<span class="tag more">+' + (dayBills.length - 2) + '</span>' : '');
      var label = dateLabel(d, { weekday: 'long', month: 'long', day: 'numeric' }) + (isPay ? ', payday' : '') + (dayBills.length ? ', ' + dayBills.length + ' bills' : '') + (hasNote ? ', note' : '');
      html += '<button type="button" class="' + (d.slice(0, 7) !== m ? 'out ' : '') + (d === t ? 'today' : '') + '" data-action="cal-day" data-id="' + d + '" aria-pressed="' + (d === sel) + '" aria-label="' + esc(label) + '"><span class="d">' + (+d.slice(8)) + '</span><span class="tags">' + tags + '</span></button>';
    }
    html += '</div></section>';
    // Selected day
    var sb = C.billsDue(state.bills, sel, C.addDays(sel, 1));
    var se = state.expenses.filter(function (x) { return x.date === sel; });
    var si = state.income.filter(function (x) { return x.date === sel; });
    var isPayday = C.paydaysBetween(state.settings, sel, C.addDays(sel, 1)).length > 0;
    var sn = state.dayNotes.filter(function (n) { return n.date === sel; });
    html += '<section class="card"><div class="card-head"><h2>' + esc(dateLabel(sel, { weekday: 'long', month: 'long', day: 'numeric' })) + '</h2></div>' +
      '<div class="day-add" role="group" aria-label="Add to this day">' + [['expense', 'Expense', 'receipt'], ['income', 'Income', 'income'], ['bill', 'Bill', 'bills'], ['note', 'Note', 'edit']].map(function (o) {
        return '<button type="button" class="btn btn-soft btn-small" data-action="cal-add" data-id="' + o[0] + '|' + sel + '">' + icon('plus') + o[1] + '</button>';
      }).join('') + '</div>';
    if (!sb.length && !se.length && !si.length && !isPayday && !sn.length) html += empty('calendar', 'Nothing on this day yet.');
    else {
      html += '<div class="rows">' + (isPayday ? '<div class="row"><span class="cat-ico" data-bg="mint">' + icon('wallet') + '</span><div class="r-main"><div class="r-title">Payday</div></div><div class="r-amt num plus">+' + esc(fmt(state.settings.payAmount)) + '</div></div>' : '') +
        sn.map(function (n) {
          return '<div class="row clickable" data-action="edit-note" data-id="' + esc(n.id) + '" role="button" tabindex="0"><span class="cat-ico" data-bg="lavender">' + icon('edit') + '</span><div class="r-main"><div class="r-title">' + esc(n.text) + '</div><div class="r-sub">Note</div></div></div>';
        }).join('') + sb.map(billRow).join('') + si.map(incomeRow).join('') + se.map(expenseRow).join('') + '</div>';
    }
    html += '</section></div>';
    return html;
  };

  // ---- Savings ------------------------------------------------------------------------
  VIEWS.savings = function () {
    var st = state.settings, p = C.payPeriod(st, today());
    var saved = C.sum(state.goals, function (g) { return g.saved; }), target = C.sum(state.goals, function (g) { return g.target; });
    var html = head('Savings & sinking funds', 'Your <em>savings</em> goals', '<button type="button" class="btn btn-main" data-action="add-goal">' + icon('plus') + 'Add goal</button>');
    html += '<div class="grid cols-3">' +
      tile(2, 'Saved so far', 'piggy', esc(fmt(saved)), pct(saved, target) + '% of all goals') +
      tile(4, 'All goals', 'target', esc(fmt(target)), state.goals.length + ' goals') +
      tile(3, 'Each payday', 'wallet', esc(fmt(C.sum(state.goals, function (g) { return C.perPayday(g, st, p.start); }))), 'to stay on track') + '</div>';
    if (!state.goals.length) return html + '<section class="card" style="margin-top:18px">' + empty('piggy', 'No goals yet. A safety net, a trip, a gift fund?', '<button type="button" class="link-btn" data-action="add-goal">Add your first goal</button>') + '</section>';
    html += '<div class="grid cols-2" style="margin-top:18px">';
    state.goals.forEach(function (g) {
      var f = g.target > 0 ? g.saved / g.target : 0, done = g.saved >= g.target && g.target > 0;
      var per = C.perPayday(g, st, p.start);
      html += '<section class="card goal">' + CH.ring(f, PALETTE[g.color], Math.min(100, Math.round(f * 100)) + '%', g.name + ' ' + Math.round(f * 100) + '% saved') +
        '<div class="g-main"><h2>' + esc(g.name) + (done ? '<span class="badge win">Reached</span>' : '') + '</h2>' +
        '<p class="num" style="margin-top:4px"><b>' + esc(fmt(g.saved)) + '</b> <span class="muted">of ' + esc(fmt(g.target)) + '</span></p>' +
        '<p class="small muted">' + (g.date ? 'By ' + esc(dateLabel(g.date, { month: 'long', year: 'numeric' })) : 'No date') + (per > 0 ? ' · ' + esc(fmt(per)) + ' each payday' : '') + '</p>' +
        '<div class="g-actions"><button type="button" class="btn btn-soft btn-small" data-action="goal-money" data-id="' + esc(g.id) + '">' + icon('plus') + 'Add money</button>' +
        '<button type="button" class="btn btn-ghost btn-small" data-action="edit-goal" data-id="' + esc(g.id) + '">' + icon('edit') + 'Edit</button></div></div></section>';
    });
    return html + '</div>';
  };

  // ---- Goals (the bigger picture) ---------------------------------------------------
  VIEWS.goals = function () {
    var count = function (st) { return state.milestones.filter(function (g) { return g.status === st; }).length; };
    var html = head('The bigger picture', 'Your <em>goals</em>', '<button type="button" class="btn btn-main" data-action="add-ms">' + icon('plus') + 'Add goal</button>');
    html += '<div class="grid cols-3 mini-tiles">' + tile(4, 'Not started', 'target', String(count('todo')), 'waiting their turn') +
      tile(3, 'In progress', 'spark', String(count('doing')), 'moving now') + tile(2, 'Done', 'check', String(count('done')), 'quiet wins') + '</div>';
    if (!state.milestones.length) {
      return html + '<section class="card" style="margin-top:18px">' + empty('target', 'Pay off a card, build a safety net, plan a trip. Write it down here.', '<button type="button" class="link-btn" data-action="add-ms">Add your first goal</button>') + '</section>';
    }
    var order = { doing: 0, todo: 1, done: 2 };
    var list = state.milestones.slice().sort(function (a, b) { return order[a.status] - order[b.status] || (a.date || '9').localeCompare(b.date || '9'); });
    html += '<div class="grid cols-2" style="margin-top:18px">' + list.map(function (g) {
      var late = g.status !== 'done' && g.date && g.date < today();
      return '<section class="card ms' + (g.status === 'done' ? ' is-done' : '') + '"><div class="ms-top">' + statusPill(g) +
        '<button type="button" class="icon-btn" data-action="edit-ms" data-id="' + esc(g.id) + '" aria-label="Edit ' + esc(g.title) + '">' + icon('edit') + '</button></div>' +
        '<h2>' + esc(g.title) + '</h2>' +
        (g.date ? '<p class="small ' + (late ? 'danger' : 'muted') + '">' + (late ? 'Was due ' : 'By ') + esc(dateLabel(g.date, { month: 'long', day: 'numeric', year: 'numeric' })) + '</p>' : '') +
        (g.note ? '<p class="small" style="margin-top:6px">' + esc(g.note) + '</p>' : '') + '</section>';
    }).join('') + '</div>';
    html += '<p class="tiny muted" style="margin-top:14px">Tap a status to move it along: Not started → In progress → Done.</p>';
    return html;
  };

  // ---- Debt payoff ------------------------------------------------------------------
  VIEWS.debt = function () {
    var open = state.debts.filter(function (d) { return d.balance > 0; });
    var plan = state.debtPlan;
    var html = head('Debt payoff planner', 'Your <em>debt-free</em> date', '<button type="button" class="btn btn-main" data-action="add-debt">' + icon('plus') + 'Add debt</button>');
    if (!state.debts.length) return html + '<section class="card">' + empty('debt', 'Add your debts to see your debt-free date.', '<button type="button" class="link-btn" data-action="add-debt">Add a debt</button>') + '</section>';
    var all = PM.compareAll(open, plan.extra);
    var r = all[plan.method];
    var orig = C.sum(state.debts, function (d) { return d.original; }), now = C.sum(state.debts, function (d) { return d.balance; });
    var start = C.monthStart(today());
    var freeDate = function (res) { return res.payable ? dateLabel(C.addMonths(start, Math.max(0, res.months - 1)), { month: 'short', year: 'numeric' }) : 'No date'; };
    html += '<div class="grid cols-4">' +
      tile(1, 'Still owed', 'debt', esc(fmt(now)), open.length + ' debts') +
      tile(2, 'Paid off so far', 'check', esc(fmt(C.round2(orig - now))), pct(orig - now, orig) + '% done') +
      tile(4, 'Debt-free', 'calendar', esc(open.length ? freeDate(r) : 'Now'), r.payable && open.length ? r.months + ' months' : '') +
      tile(3, 'Interest ahead', 'alert', esc(r.payable ? fmt(r.totalInterest) : '—'), 'with this plan') + '</div>';
    html += '<div class="grid cols-main" style="margin-top:18px"><div class="stack"><section class="card"><div class="card-head"><h2>Your plan</h2>' +
      '<div class="seg" role="group" aria-label="Method"><button type="button" data-action="debt-method" data-id="snowball" aria-pressed="' + (plan.method === 'snowball') + '">Snowball</button>' +
      '<button type="button" data-action="debt-method" data-id="avalanche" aria-pressed="' + (plan.method === 'avalanche') + '">Avalanche</button></div></div>' +
      '<form data-form="debt-extra" class="field-row" style="align-items:end"><div class="field" style="margin:0"><label for="extra">Extra each month</label><div class="input-money"><span class="cur">' + esc(curSymbol()) + '</span><input id="extra" name="extra" class="input" inputmode="decimal" value="' + esc(moneyValue(plan.extra)) + '"></div></div>' +
      '<div class="field" style="margin:0"><button type="submit" class="btn btn-soft">Update plan</button></div></form>' +
      '<p class="small muted" style="margin-top:10px">Snowball: smallest balance first. Avalanche: highest interest first.</p>';
    if (open.length && r.balances && r.balances.length) {
      var labels = [], n = r.balances.length;
      [0, Math.floor((n - 1) / 2), n - 1].forEach(function (i) { labels.push({ i: i, text: dateLabel(C.addMonths(start, i), { month: 'short', year: 'numeric' }) }); });
      html += '<div style="margin-top:16px">' + CH.area([now].concat(r.balances.slice(0, 600)), PALETTE.rose, 'Total owed falls to zero by ' + freeDate(r), fmtShort, labels.map(function (l) { return { i: l.i + 1, text: l.text }; })) + '</div>';
    }
    html += '</section><section class="card"><div class="card-head"><h2>Compare</h2></div><div class="rows">' +
      [['snowball', 'Snowball'], ['avalanche', 'Avalanche'], ['minimums', 'Minimums only']].map(function (o) {
        var x = all[o[0]];
        return '<div class="row"><div class="r-main"><div class="r-title">' + o[1] + (o[0] === plan.method ? '<span class="badge">Your plan</span>' : '') + '</div><div class="r-sub">' + (x.payable ? x.months + ' months · ' + esc(freeDate(x)) : 'Never paid off') + '</div></div>' +
          '<div class="r-amt num small">' + (x.payable ? esc(fmt(x.totalInterest)) + '<div class="r-sub">interest</div>' : '—') + '</div></div>';
      }).join('') + '</div>' +
      (all.minimums.payable && r.payable ? '<p class="small win" style="margin-top:10px"><b>You save ' + esc(fmt(C.round2(all.minimums.totalInterest - r.totalInterest))) + '</b> in interest compared with minimums only.</p>' : '') + '</section></div>';
    // Debts in payoff order
    var orderIds = r.order.map(function (o) { return o.id; });
    var sorted = state.debts.slice().sort(function (a, b) {
      var ia = orderIds.indexOf(a.id), ib = orderIds.indexOf(b.id);
      return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib);
    });
    html += '<section class="card"><div class="card-head"><h2>Payoff order</h2></div><div class="rows">' + sorted.map(function (d, i) {
      var o = find(r.order.map(function (x) { return { id: x.id, month: x.month }; }), d.id);
      var p = pct(d.original - d.balance, d.original);
      return '<div class="row"><span class="cat-ico" data-bg="' + (d.balance <= 0 ? 'mint' : 'rose') + '">' + (d.balance <= 0 ? icon('check') : '<b>' + (i + 1) + '</b>') + '</span>' +
        '<div class="r-main"><div class="r-title">' + esc(d.name) + '</div><div class="r-sub wrap">' + (d.balance <= 0 ? 'Paid off' : esc(fmt(d.balance)) + ' · ' + d.apr + '% · min ' + esc(fmt(d.minPayment)) + (o && o.month ? ' · done ' + esc(dateLabel(C.addMonths(start, o.month - 1), { month: 'short', year: 'numeric' })) : '')) + '</div>' + bar(p, 'thin win') + '</div>' +
        '<div class="head-actions">' + (d.balance > 0 ? '<button type="button" class="btn btn-soft btn-small" data-action="debt-pay" data-id="' + esc(d.id) + '">Paid</button>' : '') +
        '<button type="button" class="icon-btn" data-action="edit-debt" data-id="' + esc(d.id) + '" aria-label="Edit ' + esc(d.name) + '">' + icon('edit') + '</button></div></div>';
    }).join('') + '</div></section></div>';
    return html;
  };

  // ---- Reports ---------------------------------------------------------------------
  function reportSeg() {
    return '<div class="toolbar"><div class="seg" role="group" aria-label="Report">' + [['month', 'Month'], ['year', 'Year in review']].map(function (o) {
      return '<button type="button" data-action="report-view" data-id="' + o[0] + '" aria-pressed="' + (ui.reportView === o[0]) + '">' + o[1] + '</button>';
    }).join('') + '</div></div>';
  }
  function yearView() {
    var y = (ui.month || C.monthKey(today())).slice(0, 4), ys = C.yearSummary(state, y, today());
    var html = head('Year in review', '<em>' + esc(y) + '</em> at a glance', '<div class="month-nav"><button type="button" class="icon-btn" data-action="year-prev" aria-label="Previous year">' + icon('left') + '</button><strong>' + esc(y) + '</strong><button type="button" class="icon-btn" data-action="year-next" aria-label="Next year">' + icon('right') + '</button></div>');
    html += reportSeg();
    html += '<div class="grid cols-4">' + tile(2, 'Money in', 'income', esc(fmt(ys.income)), 'so far this year') + tile(1, 'Spent', 'receipt', esc(fmt(ys.spent)), 'spending + bills') +
      tile(ys.left < 0 ? 3 : 4, 'Kept', 'piggy', esc(fmt(ys.left)), 'money in minus spent') + tile(5, 'Debt paid', 'debt', esc(fmt(ys.debtPaid)), 'with the Paid button') + '</div>';
    var groups = ys.months.map(function (x) { return { label: dateLabel(x.month + '-01', { month: 'narrow' }), a: x.income, b: x.spent }; });
    html += '<div class="grid cols-main" style="margin-top:18px"><div class="stack"><section class="card"><div class="card-head"><h2>Month by month</h2><div class="legend" style="margin:0"><span><i data-bgc="' + PALETTE.mint + '"></i>In</span><span><i data-bgc="' + PALETTE.rose + '"></i>Spent</span></div></div>' +
      CH.bars(groups, PALETTE.mint, PALETTE.rose, 'Money in and spent each month of ' + y, fmtShort) +
      '<div class="rows" style="margin-top:10px">' + ys.months.filter(function (x) { return !x.future && !x.before; }).reverse().map(function (x) {
        return '<button type="button" class="row clickable year-row" data-action="open-month" data-id="' + x.month + '"><div class="r-main"><div class="r-title">' + esc(dateLabel(x.month + '-01', { month: 'long' })) + '</div><div class="r-sub">In ' + esc(fmt(x.income)) + ' · spent ' + esc(fmt(x.spent)) + '</div></div><div class="r-amt num ' + (x.left < 0 ? 'danger' : 'win') + '">' + esc(fmt(x.left)) + '</div></button>';
      }).join('') + (function () {
        var pre = ys.months.filter(function (x) { return x.before; });
        if (!pre.length) return '';
        var span = dateLabel(pre[0].month + '-01', { month: 'long' }) + (pre.length > 1 ? ' – ' + dateLabel(pre[pre.length - 1].month + '-01', { month: 'long' }) : '');
        return '<div class="row year-row is-before"><div class="r-main"><div class="r-title muted">' + esc(span) + '</div><div class="r-sub">Before you started tracking</div></div></div>';
      })() + '</div></section></div>';
    var keys = Object.keys(ys.byCat).sort(function (a, b) { return ys.byCat[b] - ys.byCat[a]; });
    var parts = keys.map(function (k) { return { value: ys.byCat[k], color: PALETTE[cat(k).color], label: cat(k).name }; });
    var saved = C.sum(state.goals, function (g) { return g.saved; }), target = C.sum(state.goals, function (g) { return g.target; });
    html += '<div class="stack"><section class="card"><div class="card-head"><h2>Where it went</h2></div><div class="donut-wrap">' +
      CH.donut(parts, fmtShort(ys.spent), 'in ' + y, 'Spending in ' + y + ': ' + parts.map(function (p) { return p.label + ' ' + fmt(p.value); }).join(', ')) +
      '<div class="cat-legend">' + parts.slice(0, 7).map(function (p) { return '<div><i data-bgc="' + p.color + '"></i><span>' + esc(p.label) + '</span><span class="num">' + esc(fmt(p.value)) + '</span></div>'; }).join('') + '</div></div></section>' +
      '<section class="card"><div class="card-head"><h2>Your quiet wins</h2></div><div class="wins">' +
      [[ys.noSpendDays, 'no-spend days', 'spark'], [ys.billsPaid, 'bills paid', 'check'], [ys.goalsDone, 'goals done', 'target'], [pct(saved, target) + '%', 'of savings goals reached', 'piggy']].map(function (w) {
        return '<div class="win-tile"><span class="cat-ico" data-bg="mint">' + icon(w[2]) + '</span><b class="num">' + esc(String(w[0])) + '</b><span class="small muted">' + esc(w[1]) + '</span></div>';
      }).join('') + '</div></section></div></div>';
    return html;
  }
  VIEWS.reports = function () {
    if (ui.reportView === 'year') return yearView();
    var m = ui.month || C.monthKey(today());
    var t = C.monthTotals(state, m);
    var html = head('Reports', 'Where your <em>money</em> goes', monthNav(m)) + reportSeg();
    var ins = C.insights(state, C.monthKey(today()) === m ? today() : C.monthEnd(m + '-01'), fmt, function (id) { return cat(id).name; });
    html += '<div class="grid cols-main"><div class="stack"><section class="card"><div class="card-head"><h2>In plain words</h2></div>' +
      (ins.length ? '<div class="rows">' + ins.map(function (x) {
        return '<div class="row"><span class="cat-ico" data-bg="' + (x.tone === 'win' ? 'mint' : x.tone === 'watch' ? 'butter' : 'lavender') + '">' + icon(x.tone === 'win' ? 'spark' : x.tone === 'watch' ? 'alert' : 'chart') + '</span><div class="r-main"><div class="small" style="white-space:normal">' + esc(x.text) + '</div></div></div>';
      }).join('') + '</div>' : empty('chart', 'Log a few expenses to see insights.')) + '</section>';
    // 6 months
    var groups = [];
    for (var i = 5; i >= 0; i--) {
      var mk = C.monthKey(C.addMonths(m + '-01', -i)), tt = C.monthTotals(state, mk);
      groups.push({ label: dateLabel(mk + '-01', { month: 'short' }), a: tt.income, b: tt.spent });
    }
    html += '<section class="card"><div class="card-head"><h2>Last 6 months</h2><div class="legend" style="margin:0"><span><i data-bgc="' + PALETTE.mint + '"></i>Income</span><span><i data-bgc="' + PALETTE.rose + '"></i>Spent</span></div></div>' +
      CH.bars(groups, PALETTE.mint, PALETTE.rose, 'Income and spending, last 6 months', fmtShort) + '</section></div>';
    var keys = Object.keys(t.byCat).sort(function (a, b) { return t.byCat[b] - t.byCat[a]; });
    var parts = keys.map(function (k) { return { value: t.byCat[k], color: PALETTE[cat(k).color], label: cat(k).name }; });
    html += '<div class="stack"><section class="card"><div class="card-head"><h2>By category</h2></div><div class="donut-wrap">' +
      CH.donut(parts, fmtShort(t.spent), 'this month', 'By category: ' + parts.map(function (p) { return p.label + ' ' + fmt(p.value); }).join(', ')) +
      '<div class="cat-legend">' + parts.slice(0, 7).map(function (p) { return '<div><i data-bgc="' + p.color + '"></i><span>' + esc(p.label) + '</span><span class="num">' + esc(fmt(p.value)) + '</span></div>'; }).join('') + '</div></div></section>' +
      splitCard(t) + '</div></div>';
    return html;
  };

  // ---- How it works ----------------------------------------------------------------
  // In-app help. Short on purpose. Review these lines and rewrite them in your own words before you sell.
  var GUIDE = [
    { route: 'home', title: 'Home', text: 'Shows what is left until payday and one next step. Start your day here.' },
    { route: 'spending', title: 'Spending', text: 'Every purchase in one list. Filter by time or category, or search a note.' },
    { route: 'bills', title: 'Bills', text: 'Tick a bill when it is paid. Repeating bills come back by themselves.' },
    { route: 'paycheck', title: 'Paycheck plan', text: 'Your next six paychecks, with the bills and savings each one covers.' },
    { route: 'budget', title: 'Monthly budget', text: 'One envelope per category. Type an amount for the month and watch what is left.' },
    { route: 'calendar', title: 'Calendar', text: 'Paydays, due dates and notes. Tap a day to add something to it.' },
    { route: 'savings', title: 'Savings', text: 'Funds for the things you are saving for, with what to set aside each payday.' },
    { route: 'goals', title: 'Goals', text: 'The bigger picture. Tap the status to move a goal along.' },
    { route: 'debt', title: 'Debt payoff', text: 'Your debt-free date, and how snowball and avalanche compare.' },
    { route: 'reports', title: 'Reports', text: 'The month in plain words, and your year in review.' },
    { route: 'settings', title: 'Settings', text: 'Colours, dark mode, PIN, backup, and a fresh start for a new year.' }
  ];
  VIEWS.guide = function () {
    var html = head('Help', 'How it <em>works</em>');
    html += '<section class="card start-here"><h2>Start in three steps</h2><ol class="steps">' +
      '<li><b>Set your pay.</b> <button type="button" class="link-btn" data-action="edit-pay">Pay settings</button></li>' +
      '<li><b>Add your bills.</b> <button type="button" class="link-btn" data-action="add-bill">Add a bill</button></li>' +
      '<li><b>Log what you spend.</b> <button type="button" class="link-btn" data-action="add-expense">Add an expense</button></li></ol></section>';
    html += '<div class="grid cols-3" style="margin-top:18px">' + GUIDE.map(function (g) {
      var r = find(ROUTES, g.route);
      return '<button type="button" class="card guide-card" data-go="' + g.route + '"><span class="cat-ico" data-bg="lavender">' + icon(r.icon) + '</span><span class="g-title">' + esc(g.title) + '</span><span class="small muted">' + esc(g.text) + '</span></button>';
    }).join('') + '</div>';
    html += '<p class="tiny muted" style="margin-top:14px">Your numbers stay on this device. Download a backup from Settings now and then.</p>';
    return html;
  };

  // ---- Settings ----------------------------------------------------------------------
  VIEWS.settings = function () {
    var st = state.settings;
    var html = head('Preferences', 'Your <em>settings</em>');
    html += '<div class="grid cols-2"><div class="stack">';
    html += '<section class="card settings-section"><div class="card-head"><h2>Pay</h2><button type="button" class="btn btn-ghost btn-small" data-action="edit-pay">' + icon('edit') + 'Change</button></div>' +
      '<dl class="kv"><dt>Paycheck</dt><dd class="num">' + esc(fmt(st.payAmount)) + '</dd><dt>How often</dt><dd>' + esc(FREQ_LABEL[st.payFreq]) + '</dd>' +
      '<dt>Next payday</dt><dd>' + esc(dateLabel(C.payPeriod(st, today()).end, { weekday: 'short', month: 'long', day: 'numeric' })) + '</dd>' +
      '<dt>Name</dt><dd>' + esc(st.name || '—') + '</dd></dl></section>';
    html += '<section class="card settings-section"><div class="card-head"><h2>Money in</h2><button type="button" class="btn btn-ghost btn-small" data-action="edit-start">' + icon('edit') + 'Change</button></div>' +
      '<dl class="kv"><dt>Starting balance</dt><dd class="num">' + esc(fmt(st.startBalance)) + '</dd><dt>Counts in</dt><dd>' + esc(monthLabel(st.startMonth)) + '</dd></dl>' +
      '<p class="tiny muted" style="margin-top:8px">Money you already had when you started. It is added once, to that month.</p>' +
      switchRow('rollover', 'Roll leftover money into next month', 'Unspent money carries into the next month’s income.', st.rollover) + '</section>';
    html += '<section class="card settings-section"><div class="card-head"><h2>Look</h2></div><p class="label small muted" style="margin-bottom:8px">Colour theme</p><div class="swatches">' +
      THEMES.map(function (t) { return '<button type="button" class="swatch" data-action="theme" data-id="' + t.id + '" data-bgc="' + t.color + '" aria-pressed="' + (st.theme === t.id && !st.accent) + '" aria-label="' + t.name + ' theme"></button>'; }).join('') + '</div>' +
      '<div class="row" style="margin-top:12px"><div class="r-main"><div class="r-title">Your own colour</div><div class="r-sub">Pick any colour. Text stays easy to read.</div></div>' +
      (st.accent ? '<button type="button" class="btn btn-ghost btn-small" data-action="accent-reset">Reset</button>' : '') +
      '<label class="color-pick"><span class="sr-only">Pick your own colour</span><input type="color" data-change="accent" value="' + esc(st.accent || (find(THEMES, st.theme) || THEMES[0]).color.toLowerCase()) + '"></label></div>' +
      '<div class="row" style="margin-top:12px"><div class="r-main"><div class="r-title">Dark mode</div></div><button type="button" class="btn btn-ghost btn-small" data-action="dark">' + icon(st.dark ? 'sun' : 'moon') + (st.dark ? 'Light' : 'Dark') + '</button></div>' +
      '<div class="field" style="margin-top:8px"><label for="currency">Currency</label><select id="currency" class="input" data-change="currency">' +
      CURRENCIES.map(function (c) { return '<option value="' + c + '"' + (st.currency === c ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></div></section>';
    html += '</div><div class="stack">';
    html += '<section class="card settings-section"><div class="card-head"><h2>Privacy</h2></div><div class="rows">' +
      '<div class="row"><span class="cat-ico" data-bg="lavender">' + icon('lock') + '</span><div class="r-main"><div class="r-title">PIN lock</div><div class="r-sub">' + (state.pin ? 'On' : 'Off') + ' · a privacy screen on this device</div></div>' +
      (state.pin ? '<button type="button" class="btn btn-ghost btn-small" data-action="pin-off"' + (CONFIG.demo ? ' disabled' : '') + '>Turn off</button>' : '<button type="button" class="btn btn-soft btn-small" data-action="pin-on"' + (CONFIG.demo ? ' disabled' : '') + '>Set PIN</button>') + '</div>' +
      '<div class="row"><span class="cat-ico" data-bg="mint">' + icon('check') + '</span><div class="r-main"><div class="r-title">Stays on this device</div><div class="r-sub">No account. No tracking. Works offline.</div></div></div></div></section>';
    html += '<section class="card settings-section"><div class="card-head"><h2>Your data</h2></div>' + (CONFIG.demo ? '<p class="small muted" style="margin-bottom:10px">Demo: backup and restore are in the full version.</p>' : '') +
      '<div class="head-actions"><button type="button" class="btn btn-soft" data-action="backup"' + (CONFIG.demo ? ' disabled' : '') + '>' + icon('download') + 'Download backup</button>' +
      '<button type="button" class="btn btn-ghost" data-action="restore"' + (CONFIG.demo ? ' disabled' : '') + '>' + icon('upload') + 'Restore backup</button>' +
      '<button type="button" class="btn btn-ghost" data-action="export-csv">' + icon('download') + 'Spreadsheet (CSV)</button></div>' +
      '<div class="head-actions" style="margin-top:12px"><button type="button" class="btn btn-ghost" data-action="load-example">Load example data</button>' +
      '<button type="button" class="btn btn-danger" data-action="clear-all">' + icon('trash') + 'Clear all data</button></div>' +
      (CONFIG.demo ? '' : '<p class="tiny muted" style="margin-top:12px">' + (C.isDate(lsGet(BK_AT)) ? 'Last backup: ' + esc(dateLabel(lsGet(BK_AT), { month: 'short', day: 'numeric', year: 'numeric' })) + '.' : 'No backup yet.') +
        ' Your numbers live only in this browser. A backup file lets you move them to a new phone or get them back.' +
        (CONFIG.offline ? ' This is the computer copy: open it from the same place, in the same browser, each time.' : '') + '</p>') +
      '<input type="file" id="restore-file" accept="application/json,.json" hidden></section>';
    var year = String(new Date().getFullYear());
    html += '<section class="card settings-section"><div class="card-head"><h2>New year, fresh start</h2></div>' +
      '<p class="small muted" style="margin-bottom:12px">Save a copy of everything, then start the year clean. Categories, bills, savings, goals and debts stay. Spending, income, notes and month budgets start over.</p>' +
      '<div class="field-row" style="align-items:end"><div class="field" style="margin:0"><label for="arch-label">Name this archive</label><input id="arch-label" class="input" maxlength="40" value="' + esc(year) + '"></div>' +
      '<div class="field" style="margin:0"><button type="button" class="btn btn-soft" data-action="archive"' + (CONFIG.demo ? ' disabled' : '') + '>Archive & start fresh</button></div></div>' +
      (state.archives.length ? '<div class="rows" style="margin-top:12px">' + state.archives.slice().reverse().map(function (a) {
        return '<div class="row"><span class="cat-ico" data-bg="sand">' + icon('book') + '</span><div class="r-main"><div class="r-title">' + esc(a.label) + '</div><div class="r-sub">Saved ' + esc(dateLabel(a.savedAt, { month: 'short', day: 'numeric', year: 'numeric' })) + '</div></div>' +
          '<button type="button" class="btn btn-ghost btn-small" data-action="archive-dl" data-id="' + esc(a.id) + '">' + icon('download') + 'Download</button>' +
          '<button type="button" class="icon-btn" data-action="archive-del" data-id="' + esc(a.id) + '" aria-label="Delete archive ' + esc(a.label) + '">' + icon('trash') + '</button></div>';
      }).join('') + '</div>' : '<p class="tiny muted" style="margin-top:12px">No archived years yet.</p>') + '</section>';
    html += '<p class="small muted">Version ' + esc(CONFIG.version) + (CONFIG.demo ? ' · Demo' : '') + '<br>Fonts: Fraunces and Inter (SIL Open Font License).</p>';
    html += '</div></div>';
    return html;
  };

  // =========================================================================
  // Welcome (first open) and PIN lock
  // =========================================================================
  function renderWelcome() {
    var w = document.getElementById('welcome');
    w.hidden = false;
    w.innerHTML = '<div class="welcome"><div class="brand" style="justify-content:center"><img src="icons/logo-mark-only.svg" alt="" width="34" height="34"><span class="wordmark">QuietWins<em>Money</em></span></div>' +
      '<form class="card" data-form="welcome" novalidate><p class="eyebrow">Welcome</p><h1>Let’s set up your <em>money</em></h1><p class="muted" style="margin-bottom:20px">Three quick questions about your pay.</p>' +
      '<fieldset class="field" style="border:0;padding:0;margin:0 0 14px"><legend class="label small muted" style="font-weight:600;margin-bottom:6px">How often are you paid?</legend><div class="choice-grid">' +
      [['weekly', 'Every week'], ['biweekly', 'Every 2 weeks'], ['semimonthly', 'Twice a month'], ['monthly', 'Every month']].map(function (o, i) {
        return '<label><input type="radio" name="freq" value="' + o[0] + '"' + (i === 1 ? ' checked' : '') + '>' + o[1] + '</label>';
      }).join('') + '</div></fieldset>' +
      '<div class="field-row"><div class="field"><label for="w-amount">One paycheck</label><input id="w-amount" name="amount" class="input" inputmode="decimal" placeholder="2,000" required></div>' +
      '<div class="field"><label for="w-next">Next payday</label><input id="w-next" name="next" type="date" class="input" value="' + C.addDays(today(), 3) + '" required></div></div>' +
      '<div class="field-row"><div class="field"><label for="w-cur">Currency</label><select id="w-cur" name="currency" class="input">' + CURRENCIES.map(function (c) { return '<option' + (c === 'USD' ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="w-name">Your name (optional)</label><input id="w-name" name="name" class="input" maxlength="40" autocomplete="given-name"></div></div>' +
      '<p class="err" id="w-err" role="alert"></p><button type="submit" class="btn btn-main btn-block">Start</button>' +
      '<button type="button" class="btn btn-ghost btn-block" style="margin-top:10px" data-action="load-example">Explore with example data</button></form>' +
      '<p class="disclaimer">Your data stays on this device. No account. No tracking.</p></div>';
  }

  function pinHash(salt, pin) {
    // FNV-1a, repeated. A privacy screen for this device, not encryption.
    var h = 0x811c9dc5, s = salt + ':' + pin;
    for (var r = 0; r < 2000; r++) {
      for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
      s = h.toString(16) + pin;
    }
    return h.toString(16);
  }
  var pinEntry = '';
  function renderLock(msg) {
    var l = document.getElementById('lock');
    l.hidden = false;
    l.innerHTML = '<div class="welcome" style="text-align:center"><div class="card"><span class="cat-ico" data-bg="lavender" style="margin:0 auto">' + icon('lock') + '</span><h1 style="margin-top:12px">Enter your <em>PIN</em></h1>' +
      '<div class="pin-dots" aria-hidden="true">' + [0, 1, 2, 3].map(function (i) { return '<i class="' + (i < pinEntry.length ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
      '<p class="err" role="alert">' + esc(msg || '') + '</p><div class="keypad">' +
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map(function (k) {
        return k === '' ? '<span></span>' : '<button type="button" data-action="pin-key" data-id="' + k + '" aria-label="' + (k === '⌫' ? 'Delete' : k) + '">' + k + '</button>';
      }).join('') + '</div><button type="button" class="link-btn" style="margin-top:16px" data-action="pin-forgot">Forgot PIN?</button></div></div>';
    applyDynamic(l);
  }
  function pinKey(k) {
    if (k === '⌫') pinEntry = pinEntry.slice(0, -1); else if (pinEntry.length < 4) pinEntry += k;
    if (pinEntry.length === 4) {
      if (pinHash(state.pin.salt, pinEntry) === state.pin.hash) {
        pinEntry = ''; ui.locked = false; document.getElementById('lock').hidden = true; render(); return;
      }
      pinEntry = ''; renderLock('That PIN didn’t match. Try again.'); return;
    }
    renderLock();
  }

  // =========================================================================
  // Sheets (dialogs) and forms
  // =========================================================================
  function openSheet(title, body) {
    dialog.innerHTML = '<div class="sheet-inner"><div class="sheet-head"><h2>' + title + '</h2><button type="button" class="icon-btn" data-action="close" aria-label="Close">' + icon('x') + '</button></div>' + body + '</div>';
    applyDynamic(dialog);
    if (!dialog.open) dialog.showModal();
    var f = dialog.querySelector('[autofocus], input:not([type=hidden]):not([type=radio]), select');
    if (f) f.focus();
  }
  function closeSheet() { if (dialog.open) dialog.close(); }
  function moneyField(name, label, value, big, idp) {
    var id = (idp || 'f') + '-' + name;
    return '<div class="field' + (big ? ' big-amount' : '') + '"><label for="' + id + '">' + label + '</label><div class="input-money"><span class="cur">' + esc(curSymbol()) + '</span>' +
      '<input id="' + id + '" name="' + name + '" class="input" inputmode="decimal" autocomplete="off" value="' + esc(moneyValue(value)) + '"></div></div>';
  }
  function textField(name, label, value, attrs) {
    return '<div class="field"><label for="f-' + name + '">' + label + '</label><input id="f-' + name + '" name="' + name + '" class="input" value="' + esc(value || '') + '" ' + (attrs || '') + '></div>';
  }
  function dateField(name, label, value) {
    return '<div class="field"><label for="f-' + name + '">' + label + '</label><input id="f-' + name + '" name="' + name + '" type="date" class="input" value="' + esc(value || '') + '"></div>';
  }
  function selectField(name, label, options, value) {
    return '<div class="field"><label for="f-' + name + '">' + label + '</label><select id="f-' + name + '" name="' + name + '" class="input">' +
      options.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === value ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></div>';
  }
  function actions(deleteAction, id, saveLabel) {
    return '<p class="err" id="form-err" role="alert"></p><div class="sheet-actions">' +
      (deleteAction ? '<button type="button" class="btn btn-danger" data-action="' + deleteAction + '" data-id="' + esc(id) + '">' + icon('trash') + 'Delete</button><span class="spacer"></span>' : '') +
      '<button type="button" class="btn btn-ghost" data-action="close">Cancel</button><button type="submit" class="btn btn-main">' + (saveLabel || 'Save') + '</button></div>';
  }
  function formError(msg) { var e = dialog.querySelector('#form-err'); if (e) e.textContent = msg; }
  function catPicker(name, value) {
    return '<fieldset class="field" style="border:0;padding:0;margin:0 0 14px"><legend class="label small muted" style="font-weight:600;margin-bottom:6px">Category</legend><div class="cat-pick">' +
      state.categories.map(function (c) {
        return '<label><input type="radio" name="' + name + '" value="' + esc(c.id) + '"' + (c.id === value ? ' checked' : '') + '>' + catIco(c) + '<span>' + esc(c.name) + '</span></label>';
      }).join('') + '</div></fieldset>';
  }
  function iconPicker(name, list, value, color) {
    return '<fieldset class="field" style="border:0;padding:0;margin:0 0 14px"><legend class="label small muted" style="font-weight:600;margin-bottom:6px">Icon</legend><div class="cat-pick">' +
      list.map(function (n) { return '<label><input type="radio" name="' + name + '" value="' + n + '"' + (n === value ? ' checked' : '') + '><span class="cat-ico" data-bg="' + color + '">' + icon(n) + '</span><span class="sr-only">' + n + '</span></label>'; }).join('') + '</div></fieldset>';
  }
  function colorPicker(name, value) {
    return '<fieldset class="field" style="border:0;padding:0;margin:0 0 14px"><legend class="label small muted" style="font-weight:600;margin-bottom:6px">Colour</legend><div class="cat-pick">' +
      Object.keys(PALETTE).map(function (k) { return '<label><input type="radio" name="' + name + '" value="' + k + '"' + (k === value ? ' checked' : '') + '><span class="cat-ico" data-bg="' + k + '"></span><span>' + k + '</span></label>'; }).join('') + '</div></fieldset>';
  }

  var FORMS = {};
  function sheetExpense(x) {
    x = x || { date: today(), catId: (state.categories[1] || state.categories[0] || {}).id };
    openSheet(x.id ? 'Edit expense' : 'Add an <em>expense</em>', '<form data-form="expense" data-id="' + esc(x.id || '') + '" novalidate>' +
      moneyField('amount', 'Amount', x.amount, true) + catPicker('catId', x.catId) +
      '<div class="field-row">' + textField('note', 'Note', x.note, 'maxlength="80" placeholder="Optional"') + dateField('date', 'Date', x.date) + '</div>' +
      (x.id ? '' : '<p class="small"><button type="button" class="link-btn" data-action="add-income" style="padding:0">Money coming in? Add income instead</button></p>') +
      actions(x.id ? 'delete-expense' : '', x.id) + '</form>');
  }
  FORMS.expense = function (f, id) {
    var amount = parseMoney(f.amount), catId = f.catId, date = f.date;
    if (!(amount > 0)) return formError('Type an amount, like 12.50.');
    if (!catId) return formError('Pick a category.');
    if (!C.isDate(date)) return formError('Pick a date.');
    change(function () {
      var x = id ? find(state.expenses, id) : null;
      if (x) Object.assign(x, { amount: amount, catId: catId, date: date, note: str(f.note, 80) });
      else state.expenses.push({ id: C.id('e'), amount: amount, catId: catId, date: date, note: str(f.note, 80) });
    }, id ? 'Expense updated.' : 'Added ' + fmt(amount) + ' to ' + cat(catId).name + '.');
    closeSheet();
  };
  function sheetIncome(x) {
    x = x || { date: today() };
    openSheet(x.id ? 'Edit income' : 'Add <em>income</em>', '<form data-form="income" data-id="' + esc(x.id || '') + '" novalidate>' +
      moneyField('amount', 'Amount', x.amount, true) + '<div class="field-row">' + textField('note', 'From', x.note, 'maxlength="80" placeholder="Side job, refund, gift…"') + dateField('date', 'Date', x.date) + '</div>' +
      '<p class="small muted" style="margin-bottom:8px">Your regular paycheck is already counted. Add only extra money here.</p>' +
      actions(x.id ? 'delete-income' : '', x.id) + '</form>');
  }
  FORMS.income = function (f, id) {
    var amount = parseMoney(f.amount);
    if (!(amount > 0)) return formError('Type an amount, like 50.');
    if (!C.isDate(f.date)) return formError('Pick a date.');
    change(function () {
      var x = id ? find(state.income, id) : null;
      if (x) Object.assign(x, { amount: amount, date: f.date, note: str(f.note, 80) });
      else state.income.push({ id: C.id('i'), amount: amount, date: f.date, note: str(f.note, 80) });
    }, id ? 'Income updated.' : 'Added ' + fmt(amount) + ' income.');
    closeSheet();
  };
  function sheetBill(b) {
    b = b || { freq: 'monthly', due: today(), catId: (find(state.categories, 'c-home') || state.categories[0] || {}).id };
    var next = b.id ? (C.billDates(b, today(), C.addMonths(today(), 25))[0] || b.due) : b.due;
    openSheet(b.id ? 'Edit bill' : 'Add a <em>bill</em>', '<form data-form="bill" data-id="' + esc(b.id || '') + '" novalidate>' +
      textField('name', 'Name', b.name, 'maxlength="40" placeholder="Rent, phone, streaming…"') +
      '<div class="field-row">' + moneyField('amount', 'Amount', b.amount) + dateField('due', 'Next due date', next) + '</div>' +
      '<div class="field-row">' + selectField('freq', 'Repeats', ['weekly', 'biweekly', 'monthly', 'quarterly', 'yearly', 'once'].map(function (k) { return [k, FREQ_LABEL[k]]; }), b.freq) +
      selectField('catId', 'Category', state.categories.map(function (c) { return [c.id, c.name]; }), b.catId) + '</div>' +
      '<label class="check-line"><input type="checkbox" name="subscription"' + (b.subscription ? ' checked' : '') + '> It’s a subscription</label>' +
      actions(b.id ? 'delete-bill' : '', b.id) + '</form>');
  }
  FORMS.bill = function (f, id) {
    var amount = parseMoney(f.amount);
    if (!str(f.name).trim()) return formError('Give the bill a name.');
    if (!(amount >= 0) || isNaN(amount)) return formError('Type an amount, like 45.');
    if (!C.isDate(f.due)) return formError('Pick the next due date.');
    change(function () {
      var b = id ? find(state.bills, id) : null;
      var data = { name: str(f.name, 40).trim(), amount: amount, due: f.due, freq: f.freq, catId: f.catId, subscription: !!f.subscription };
      if (b) {
        // Keep "paid" marks only for dates that still exist on the new schedule.
        Object.assign(b, data);
        b.paid = (b.paid || []).filter(function (d) { return d >= f.due ? C.billDates(b, d, C.addDays(d, 1)).length : true; });
      } else state.bills.push(Object.assign({ id: C.id('b'), paid: [] }, data));
    }, id ? 'Bill updated.' : 'Bill added.');
    closeSheet();
  };
  function sheetGoal(g) {
    g = g || { icon: 'target', color: 'mint' };
    openSheet(g.id ? 'Edit goal' : 'Add a <em>savings goal</em>', '<form data-form="goal" data-id="' + esc(g.id || '') + '" novalidate>' +
      textField('name', 'Name', g.name, 'maxlength="40" placeholder="Safety net, trip, new laptop…"') +
      '<div class="field-row">' + moneyField('target', 'Goal amount', g.target) + moneyField('saved', 'Saved so far', g.saved || 0) + '</div>' +
      dateField('date', 'Target date (optional)', g.date) + iconPicker('icon', GOAL_ICONS, g.icon, g.color) + colorPicker('color', g.color) +
      actions(g.id ? 'delete-goal' : '', g.id) + '</form>');
  }
  FORMS.goal = function (f, id) {
    var target = parseMoney(f.target), saved = parseMoney(f.saved || '0');
    if (!str(f.name).trim()) return formError('Give the goal a name.');
    if (!(target > 0)) return formError('Type the goal amount, like 1000.');
    if (!(saved >= 0)) return formError('Saved so far must be 0 or more.');
    change(function () {
      var g = id ? find(state.goals, id) : null;
      var data = { name: str(f.name, 40).trim(), target: target, saved: saved, date: C.isDate(f.date) ? f.date : '', icon: f.icon || 'target', color: f.color || 'mint' };
      if (g) Object.assign(g, data); else state.goals.push(Object.assign({ id: C.id('g'), setAsideFor: '', setAsideAmount: 0 }, data));
    }, id ? 'Goal updated.' : 'Goal added.');
    closeSheet();
  };
  function sheetGoalMoney(g) {
    openSheet('Add money to <em>' + esc(g.name) + '</em>', '<form data-form="goal-money" data-id="' + esc(g.id) + '" novalidate>' +
      moneyField('amount', 'Amount', '', true) +
      '<div class="seg" role="radiogroup" aria-label="Direction" style="margin-bottom:14px"><label class="check-line" style="margin:0 12px 0 6px"><input type="radio" name="dir" value="in" checked> Add</label><label class="check-line" style="margin:0 6px"><input type="radio" name="dir" value="out"> Take out</label></div>' +
      actions('', '', 'Save') + '</form>');
  }
  FORMS['goal-money'] = function (f, id) {
    var g = find(state.goals, id), amount = parseMoney(f.amount);
    if (!g) return closeSheet();
    if (!(amount > 0)) return formError('Type an amount, like 25.');
    var signed = f.dir === 'out' ? -Math.min(amount, g.saved) : amount;
    var reached = signed > 0 && g.saved < g.target && g.saved + signed >= g.target;
    change(function () { g.saved = C.round2(Math.max(0, g.saved + signed)); }, reached ? g.name + ' reached. Big win!' : (signed >= 0 ? 'Added ' + fmt(signed) + ' to ' + g.name + '.' : 'Took ' + fmt(-signed) + ' out.'), false, reached);
    closeSheet();
  };
  function sheetDebt(d) {
    d = d || {};
    openSheet(d.id ? 'Edit debt' : 'Add a <em>debt</em>', '<form data-form="debt" data-id="' + esc(d.id || '') + '" novalidate>' +
      textField('name', 'Name', d.name, 'maxlength="40" placeholder="Card, car loan…"') +
      '<div class="field-row">' + moneyField('balance', 'Balance now', d.balance) + moneyField('minPayment', 'Minimum payment', d.minPayment) + '</div>' +
      '<div class="field-row"><div class="field"><label for="f-apr">Interest rate (APR %)</label><input id="f-apr" name="apr" class="input" inputmode="decimal" value="' + esc(d.apr != null ? d.apr : '') + '" placeholder="24.99"></div>' +
      moneyField('original', 'Starting balance (optional)', d.original) + '</div>' +
      actions(d.id ? 'delete-debt' : '', d.id) + '</form>');
  }
  FORMS.debt = function (f, id) {
    var bal = parseMoney(f.balance), min = parseMoney(f.minPayment), apr = parseMoney(f.apr || '0'), orig = parseMoney(f.original || '0');
    if (!str(f.name).trim()) return formError('Give the debt a name.');
    if (!(bal >= 0)) return formError('Type the balance, like 1200.');
    if (!(min >= 0)) return formError('Type the minimum payment, like 35.');
    if (!(apr >= 0 && apr <= 100)) return formError('Type the rate as a number from 0 to 100, like 24.99.');
    if (!id && state.debts.length >= 20) return formError('The planner holds up to 20 debts.');
    change(function () {
      var d = id ? find(state.debts, id) : null;
      var data = { name: str(f.name, 40).trim(), balance: bal, minPayment: min, apr: apr, original: Math.max(bal, orig || 0, d ? d.original : 0) };
      if (d) Object.assign(d, data); else state.debts.push(Object.assign({ id: C.id('d') }, data));
    }, id ? 'Debt updated.' : 'Debt added.');
    closeSheet();
  };
  function sheetDebtPay(d) {
    openSheet('Payment to <em>' + esc(d.name) + '</em>', '<form data-form="debt-pay" data-id="' + esc(d.id) + '" novalidate>' + moneyField('amount', 'Amount paid', d.minPayment, true) +
      '<p class="small muted" style="margin-bottom:8px">Lowers the balance now. Your statement balance (with interest) is the one to trust: update it once a month.</p>' + actions('', '', 'Save payment') + '</form>');
  }
  FORMS['debt-pay'] = function (f, id) {
    var d = find(state.debts, id), amount = parseMoney(f.amount);
    if (!d) return closeSheet();
    if (!(amount > 0)) return formError('Type an amount, like 35.');
    var paidOff = amount >= d.balance;
    change(function () {
      d.balance = C.round2(Math.max(0, d.balance - amount));
      state.debtLog.push({ date: today(), debtId: d.id, name: d.name, amount: amount });
    }, paidOff ? d.name + ' is paid off. Big win!' : 'Payment saved. One step closer.', false, true);
    closeSheet();
  };
  function sheetCategory(c) {
    c = c || { icon: 'tag', color: 'rose', group: 'wants', limit: 0 };
    openSheet(c.id ? esc(c.name) : 'New <em>category</em>', '<form data-form="category" data-id="' + esc(c.id || '') + '" novalidate>' +
      textField('name', 'Name', c.name, 'maxlength="40"') +
      '<div class="field-row">' + moneyField('limit', 'Usual monthly budget (0 = none)', c.limit || 0) +
      selectField('group', 'Group', [['needs', 'Needs'], ['wants', 'Wants'], ['savings', 'Savings & debt']], c.group) + '</div>' +
      iconPicker('icon', CAT_ICONS, c.icon, c.color) + colorPicker('color', c.color) +
      actions(c.id ? 'delete-category' : '', c.id) + '</form>');
  }
  FORMS.category = function (f, id) {
    var limit = parseMoney(f.limit || '0');
    if (!str(f.name).trim()) return formError('Give the category a name.');
    if (!(limit >= 0)) return formError('The limit must be 0 or more.');
    change(function () {
      var c = id ? find(state.categories, id) : null;
      var data = { name: str(f.name, 40).trim(), limit: limit, group: f.group, icon: f.icon || 'tag', color: f.color || 'gray' };
      if (c) Object.assign(c, data); else state.categories.push(Object.assign({ id: C.id('c') }, data));
    }, id ? 'Envelope updated.' : 'Envelope added.');
    closeSheet();
  };
  function sheetPay() {
    var st = state.settings;
    openSheet('Your <em>pay</em>', '<form data-form="pay" novalidate>' +
      moneyField('amount', 'One paycheck (after tax)', st.payAmount) +
      selectField('freq', 'How often', [['weekly', 'Every week'], ['biweekly', 'Every 2 weeks'], ['semimonthly', 'Twice a month'], ['monthly', 'Every month']], st.payFreq) +
      dateField('next', 'Next payday', C.payPeriod(st, today()).end) +
      '<div class="field-row"><div class="field"><label for="f-d1">Twice a month: first day</label><input id="f-d1" name="d1" class="input" inputmode="numeric" value="' + st.semiDays[0] + '"></div>' +
      '<div class="field"><label for="f-d2">Second day (31 = last day)</label><input id="f-d2" name="d2" class="input" inputmode="numeric" value="' + st.semiDays[1] + '"></div></div>' +
      textField('name', 'Your name (optional)', st.name, 'maxlength="40"') + actions('', '') + '</form>');
  }
  FORMS.pay = function (f) {
    var amount = parseMoney(f.amount), d1 = Math.round(Number(f.d1)), d2 = Math.round(Number(f.d2));
    if (!(amount >= 0)) return formError('Type your paycheck, like 2000.');
    if (!C.isDate(f.next)) return formError('Pick your next payday.');
    if (f.freq === 'semimonthly' && !(d1 >= 1 && d1 <= 31 && d2 >= 1 && d2 <= 31 && d1 !== d2)) return formError('Pick two different days from 1 to 31.');
    change(function () {
      var st = state.settings;
      st.payAmount = amount; st.payFreq = f.freq; st.payAnchor = f.next; st.name = str(f.name, 40).trim();
      if (f.freq === 'semimonthly') st.semiDays = [Math.min(d1, d2), Math.max(d1, d2)];
    }, 'Pay settings saved.');
    closeSheet();
  };
  FORMS['debt-extra'] = function (f) {
    var extra = parseMoney(f.extra || '0');
    if (!(extra >= 0)) { toast('Type an amount of 0 or more.'); return; }
    change(function () { state.debtPlan.extra = extra; }, 'Plan updated.');
  };
  FORMS.welcome = function (f) {
    var amount = parseMoney(f.amount);
    var err = document.getElementById('w-err');
    if (!(amount > 0)) { err.textContent = 'Type your paycheck, like 2000.'; return; }
    if (!C.isDate(f.next)) { err.textContent = 'Pick your next payday.'; return; }
    var st = state.settings;
    st.payAmount = amount; st.payFreq = f.freq || 'biweekly'; st.payAnchor = f.next;
    st.currency = CURRENCIES.indexOf(f.currency) >= 0 ? f.currency : 'USD'; st.name = str(f.name, 40).trim(); st.onboarded = true;
    st.startMonth = C.monthKey(today());
    fmtCache = {};
    save(); applyTheme(); go('home');
    toast('All set. Add your bills next.');
  };
  function sheetPin() {
    openSheet('Set a <em>PIN</em>', '<form data-form="pin" novalidate><p class="small muted" style="margin-bottom:14px">A 4-digit privacy screen when the app opens. If you forget it, you can restore a backup or clear the app.</p>' +
      '<div class="field-row"><div class="field"><label for="f-p1">PIN</label><input id="f-p1" name="p1" class="input" type="password" inputmode="numeric" maxlength="4" autocomplete="new-password"></div>' +
      '<div class="field"><label for="f-p2">Type it again</label><input id="f-p2" name="p2" class="input" type="password" inputmode="numeric" maxlength="4" autocomplete="new-password"></div></div>' +
      actions('', '', 'Turn on') + '</form>');
  }
  FORMS.pin = function (f) {
    if (!/^\d{4}$/.test(f.p1 || '')) return formError('Use 4 digits.');
    if (f.p1 !== f.p2) return formError('The two PINs don’t match.');
    var salt = Math.random().toString(36).slice(2, 12);
    change(function () { state.pin = { salt: salt, hash: pinHash(salt, f.p1) }; }, 'PIN lock is on.', true);
    closeSheet();
  };

  function sheetMilestone(g) {
    g = g || { status: 'todo' };
    openSheet(g.id ? 'Edit goal' : 'Add a <em>goal</em>', '<form data-form="milestone" data-id="' + esc(g.id || '') + '" novalidate>' +
      textField('title', 'Goal', g.title, 'maxlength="80" placeholder="Pay off the store card, build a safety net…"') +
      '<div class="field-row">' + selectField('status', 'Status', [['todo', STATUS.todo], ['doing', STATUS.doing], ['done', STATUS.done]], g.status) + dateField('date', 'By (optional)', g.date) + '</div>' +
      '<div class="field"><label for="f-note">Note (optional)</label><textarea id="f-note" name="note" class="input" rows="3" maxlength="200">' + esc(g.note || '') + '</textarea></div>' +
      actions(g.id ? 'delete-ms' : '', g.id) + '</form>');
  }
  FORMS.milestone = function (f, id) {
    if (!str(f.title).trim()) return formError('Write the goal in a few words.');
    var data = { title: str(f.title, 80).trim(), status: STATUS[f.status] ? f.status : 'todo', date: C.isDate(f.date) ? f.date : '', note: str(f.note, 200).trim() };
    var g = id ? find(state.milestones, id) : null;
    var nowDone = data.status === 'done' && (!g || g.status !== 'done');
    change(function () {
      if (g) Object.assign(g, data); else state.milestones.push(Object.assign({ id: C.id('m') }, data));
    }, nowDone ? 'Done! That’s a quiet win.' : id ? 'Goal updated.' : 'Goal added.', false, nowDone);
    closeSheet();
  };
  function sheetNote(n) {
    n = n || { date: today() };
    openSheet(n.id ? 'Edit note' : 'Add a <em>note</em>', '<form data-form="note" data-id="' + esc(n.id || '') + '" novalidate>' +
      '<div class="field"><label for="f-text">Note</label><textarea id="f-text" name="text" class="input" rows="3" maxlength="200" placeholder="Car service, call the bank, birthday…">' + esc(n.text || '') + '</textarea></div>' +
      dateField('date', 'Day', n.date) + actions(n.id ? 'delete-note' : '', n.id) + '</form>');
  }
  FORMS.note = function (f, id) {
    if (!str(f.text).trim()) return formError('Write a few words.');
    if (!C.isDate(f.date)) return formError('Pick a day.');
    change(function () {
      var n = id ? find(state.dayNotes, id) : null;
      var data = { text: str(f.text, 200).trim(), date: f.date };
      if (n) Object.assign(n, data); else state.dayNotes.push(Object.assign({ id: C.id('n') }, data));
    }, id ? 'Note updated.' : 'Note added.');
    ui.calDay = f.date;
    closeSheet();
  };
  function sheetStart() {
    var st = state.settings, opts = [];
    for (var i = -12; i <= 1; i++) { var mk = C.monthKey(C.addMonths(C.monthStart(today()), i)); opts.push([mk, monthLabel(mk)]); }
    if (!opts.some(function (o) { return o[0] === st.startMonth; })) opts.unshift([st.startMonth, monthLabel(st.startMonth)]);
    openSheet('Starting <em>balance</em>', '<form data-form="start" novalidate>' +
      '<p class="small muted" style="margin-bottom:14px">The money you already had when you started this planner. It is added once, to the month you pick.</p>' +
      '<div class="field-row">' + moneyField('amount', 'Starting balance', st.startBalance) + selectField('month', 'Counts in', opts, st.startMonth) + '</div>' + actions('', '') + '</form>');
  }
  FORMS.start = function (f) {
    var amount = parseMoney(f.amount || '0');
    if (!(amount >= 0)) return formError('Type 0 or more, like 500.');
    if (!/^\d{4}-\d{2}$/.test(f.month || '')) return formError('Pick a month.');
    change(function () { state.settings.startBalance = amount; state.settings.startMonth = f.month; }, 'Starting balance saved.', true);
    closeSheet();
  };

  // ---- Demo: banner, welcome, and the full version --------------------------------
  function etsyLink(cls, label) {
    return CONFIG.etsyUrl ? '<a class="' + cls + '" href="' + esc(CONFIG.etsyUrl) + '" target="_blank" rel="noopener">' + label + '</a>' : '';
  }
  function renderBanner() {
    if (!CONFIG.demo) return;
    var b = document.getElementById('demo-banner'), left = demoLeft();
    b.hidden = false;
    b.innerHTML = '<span class="db-text"><span class="db-dot" aria-hidden="true"></span>Live demo · <b>' + left + ' of ' + DEMO_FREE + '</b> free changes left</span>' +
      (etsyLink('db-cta', 'Get the full app on Etsy') || '<button type="button" class="db-cta" data-action="full-version">See the full app</button>');
  }
  function fullVersionSheet(out) {
    var perks = ['Keeps your numbers, on your phone or laptop', 'Works offline, even on your phone', 'Backup, restore and a PIN lock', 'One payment. No subscription. No bank login.'];
    openSheet(out ? 'You’ve tried it <em>for real</em>' : 'Make it <em>yours</em>',
      '<div class="full-version"><p style="margin-bottom:14px">' + (out ? 'That was your last free change in the demo. The full app keeps going, and keeps what you type.' : 'The full app is this same planner, with your own numbers, saved on your device.') + '</p>' +
      '<ul class="perks">' + perks.map(function (x) { return '<li>' + icon('check') + '<span>' + esc(x) + '</span></li>'; }).join('') + '</ul>' +
      '<div class="sheet-actions" style="margin-top:18px">' + '<button type="button" class="btn btn-ghost" data-action="close">Keep looking around</button>' +
      (etsyLink('btn btn-main', 'Get it on Etsy') || '<span class="small muted">Find QuietWinsMoney on Etsy.</span>') + '</div></div>');
  }
  function demoWelcome() {
    try { if (localStorage.getItem(DEMO_SEEN)) return; localStorage.setItem(DEMO_SEEN, '1'); } catch (e) { return; }
    openSheet('Welcome to the <em>demo</em>', '<p style="margin-bottom:14px">This is the real planner with example numbers. Try anything. You have ' + DEMO_FREE + ' free changes.</p>' +
      '<ol class="steps"><li>Tick a bill on Home to mark it paid.</li><li>Open <b>Monthly budget</b> and change an envelope.</li><li>Add an expense with the <b>+</b> button.</li></ol>' +
      '<div class="sheet-actions" style="margin-top:18px"><button type="button" class="btn btn-main btn-block" data-action="close">Start exploring</button></div>');
  }

  function confirmSheet(title, text, btnLabel, action, id) {
    openSheet(title, '<p style="margin-bottom:18px">' + esc(text) + '</p><div class="sheet-actions"><button type="button" class="btn btn-ghost" data-action="close">Cancel</button>' +
      '<button type="button" class="btn btn-main" data-action="' + action + '" data-id="' + esc(id || '') + '">' + esc(btnLabel) + '</button></div>');
  }

  // =========================================================================
  // Backup, restore, CSV
  // =========================================================================
  function download(name, text, type) {
    var blob = new Blob([text], { type: type });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }
  function backup() {
    if (CONFIG.demo) return;
    try {
      download('quietwins-money-backup-' + today() + '.json', JSON.stringify({ app: APP_ID, version: DATA_VERSION, exportedAt: new Date().toISOString(), data: state }, null, 2), 'application/json');
      lsSet(BK_AT, today());
      toast('Backup downloaded. Keep the file somewhere safe.');
      if (ui.route === 'home' || ui.route === 'settings') render();
    } catch (e) { toast('Could not make the backup file.'); }
  }
  function restoreFile(file) {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { toast('That file is too big to be a backup.'); return; }
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var p = JSON.parse(String(reader.result));
        if (!p || p.app !== APP_ID || !p.data) throw new Error('not a backup');
        var snap = JSON.stringify(state);
        state = normalize(p.data);
        save(); applyTheme(); fmtCache = {}; render();
        toast('Backup restored.', snap);
      } catch (e) { toast('That file is not a QuietWinsMoney backup. Nothing changed.'); }
    };
    reader.onerror = function () { toast('Could not read that file. Nothing changed.'); };
    reader.readAsText(file);
  }
  function csvCell(v) {
    var s = String(v == null ? '' : v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // keep spreadsheets from running it as a formula
    return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  function exportCsv() {
    var rows = [['Date', 'Type', 'Category', 'Note', 'Amount']];
    state.expenses.slice().sort(byDateDesc).forEach(function (x) { rows.push([x.date, 'Expense', cat(x.catId).name, x.note, (-x.amount).toFixed(2)]); });
    state.income.slice().sort(byDateDesc).forEach(function (x) { rows.push([x.date, 'Income', '', x.note, x.amount.toFixed(2)]); });
    download('quietwins-money-' + today() + '.csv', rows.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n'), 'text/csv');
    toast('Spreadsheet file downloaded.');
  }

  // =========================================================================
  // Toast
  // =========================================================================
  function toast(msg, snap, win) {
    var t = document.getElementById('toast');
    undoSnap = snap || null;
    t.className = 'toast' + (win ? ' win-toast' : '');
    t.innerHTML = (win ? '<span class="burst" aria-hidden="true">' + icon('sparkle') + '</span>' : '') + '<span>' + esc(msg) + '</span>' + (snap ? '<button type="button" data-action="undo">Undo</button>' : '');
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; undoSnap = null; }, snap ? 6000 : 3500);
  }

  // =========================================================================
  // Events
  // =========================================================================
  var ACTIONS = {
    close: closeSheet,
    more: function () {
      openSheet('More', '<div class="rows">' + ROUTES.filter(function (r) { return BOTTOM.indexOf(r.id) < 0; }).map(function (r) {
        return '<button type="button" class="nav-item" data-go="' + r.id + '"' + (ui.route === r.id ? ' aria-current="page"' : '') + '>' + icon(r.icon) + '<span>' + esc(r.label) + '</span></button>';
      }).join('') + '</div>');
    },
    undo: function () {
      if (!undoSnap) return;
      state = normalize(JSON.parse(undoSnap)); undoSnap = null;
      save(); applyTheme(); fmtCache = {}; render();
      document.getElementById('toast').hidden = true;
    },
    'add-expense': function () { sheetExpense(); },
    'edit-expense': function (id) { var x = find(state.expenses, id); if (x) sheetExpense(x); },
    'delete-expense': function (id) { change(function () { state.expenses = state.expenses.filter(function (x) { return x.id !== id; }); }, 'Expense deleted.'); closeSheet(); },
    'add-income': function () { sheetIncome(); },
    'edit-income': function (id) { var x = find(state.income, id); if (x) sheetIncome(x); },
    'delete-income': function (id) { change(function () { state.income = state.income.filter(function (x) { return x.id !== id; }); }, 'Income deleted.'); closeSheet(); },
    'add-bill': function () { sheetBill(); },
    'edit-bill': function (id) { var b = find(state.bills, id); if (b) sheetBill(b); },
    'delete-bill': function (id) { change(function () { state.bills = state.bills.filter(function (x) { return x.id !== id; }); }, 'Bill deleted.'); closeSheet(); },
    'bill-toggle': function (data) {
      var parts = String(data).split('|'), b = find(state.bills, parts[0]), d = parts[1];
      if (!b || !C.isDate(d)) return;
      var was = b.paid.indexOf(d) >= 0;
      change(function () { b.paid = was ? b.paid.filter(function (x) { return x !== d; }) : b.paid.concat([d]); }, was ? b.name + ' marked unpaid.' : b.name + ' paid. Nice.', false, !was);
    },
    'add-goal': function () { sheetGoal(); },
    'edit-goal': function (id) { var g = find(state.goals, id); if (g) sheetGoal(g); },
    'delete-goal': function (id) { change(function () { state.goals = state.goals.filter(function (x) { return x.id !== id; }); }, 'Goal deleted.'); closeSheet(); },
    'goal-money': function (id) { var g = find(state.goals, id); if (g) sheetGoalMoney(g); },
    'goal-setaside': function (id) {
      var g = find(state.goals, id); if (!g) return;
      var p = C.payPeriod(state.settings, today()), amt = C.perPayday(g, state.settings, p.start);
      change(function () { g.saved = C.round2(g.saved + amt); g.setAsideFor = p.start; g.setAsideAmount = amt; }, 'Set aside ' + fmt(amt) + ' for ' + g.name + '.');
    },
    'quiet-day': function () { change(function () { state.quietDays.push(today()); }, 'A no-spend day. Nice.', false, true); },
    'add-debt': function () { sheetDebt(); },
    'edit-debt': function (id) { var d = find(state.debts, id); if (d) sheetDebt(d); },
    'delete-debt': function (id) { change(function () { state.debts = state.debts.filter(function (x) { return x.id !== id; }); }, 'Debt deleted.'); closeSheet(); },
    'debt-pay': function (id) { var d = find(state.debts, id); if (d) sheetDebtPay(d); },
    'debt-method': function (m) { change(function () { state.debtPlan.method = m === 'avalanche' ? 'avalanche' : 'snowball'; }, (m === 'avalanche' ? 'Avalanche' : 'Snowball') + ' plan.', true); },
    'add-category': function () { sheetCategory(); },
    'edit-category': function (id) { var c = find(state.categories, id); if (c) sheetCategory(c); },
    'delete-category': function (id) {
      var used = state.expenses.some(function (x) { return x.catId === id; }) || state.bills.some(function (b) { return b.catId === id; });
      change(function () {
        state.categories = state.categories.filter(function (c) { return c.id !== id; });
        if (used) {
          var other = find(state.categories, 'c-other') || state.categories[0];
          state.expenses.forEach(function (x) { if (x.catId === id) x.catId = other ? other.id : ''; });
          state.bills.forEach(function (b) { if (b.catId === id) b.catId = other ? other.id : ''; });
        }
      }, used ? 'Category deleted. Its items moved to ' + (find(state.categories, 'c-other') ? 'Other' : 'another category') + '.' : 'Category deleted.');
      closeSheet();
    },
    'edit-pay': sheetPay,
    'edit-start': sheetStart,
    'budget-view': function (v) { ui.budgetView = v === 'plan' ? 'plan' : 'actual'; render(); },
    'report-view': function (v) { ui.reportView = v === 'year' ? 'year' : 'month'; render(); },
    'year-prev': function () { ui.month = C.monthKey(C.addMonths((ui.month || C.monthKey(today())) + '-01', -12)); render(); },
    'year-next': function () { ui.month = C.monthKey(C.addMonths((ui.month || C.monthKey(today())) + '-01', 12)); render(); },
    'open-month': function (m) { if (/^\d{4}-\d{2}$/.test(m)) { ui.month = m; ui.reportView = 'month'; render(); window.scrollTo(0, 0); } },
    'env-add': function (catId) {
      var m = ui.month || C.monthKey(today());
      sheetExpense({ catId: catId, date: C.monthKey(today()) === m ? today() : m + '-01' });
    },
    'env-toggle': function (catId) { ui.openEnv[catId] = !ui.openEnv[catId]; render(); },
    'env-copy-prev': function () {
      var m = ui.month || C.monthKey(today()), prev = C.monthKey(C.addMonths(m + '-01', -1));
      change(function () {
        var e = monthRef(m);
        state.categories.forEach(function (c) { e.budgets[c.id] = C.envelopeBudget(state, prev, c.id); });
      }, 'Copied ' + dateLabel(prev + '-01', { month: 'long' }) + '’s amounts.');
    },
    'add-ms': function () { sheetMilestone(); },
    'edit-ms': function (id) { var g = find(state.milestones, id); if (g) sheetMilestone(g); },
    'delete-ms': function (id) { change(function () { state.milestones = state.milestones.filter(function (x) { return x.id !== id; }); }, 'Goal deleted.'); closeSheet(); },
    'ms-cycle': function (id) {
      var g = find(state.milestones, id); if (!g) return;
      var next = { todo: 'doing', doing: 'done', done: 'todo' }[g.status];
      change(function () { g.status = next; }, next === 'done' ? 'Done! That’s a quiet win.' : g.title + ': ' + STATUS[next] + '.', false, next === 'done');
    },
    'cal-add': function (data) {
      var parts = String(data).split('|'), d = C.isDate(parts[1]) ? parts[1] : today();
      if (parts[0] === 'expense') sheetExpense({ date: d, catId: (state.categories[1] || state.categories[0] || {}).id });
      else if (parts[0] === 'income') sheetIncome({ date: d });
      else if (parts[0] === 'bill') sheetBill({ freq: 'monthly', due: d, catId: (find(state.categories, 'c-home') || state.categories[0] || {}).id });
      else sheetNote({ date: d });
    },
    'edit-note': function (id) { var n = find(state.dayNotes, id); if (n) sheetNote(n); },
    'delete-note': function (id) { change(function () { state.dayNotes = state.dayNotes.filter(function (x) { return x.id !== id; }); }, 'Note deleted.'); closeSheet(); },
    'full-version': function () { fullVersionSheet(false); },
    archive: function () {
      var el = document.getElementById('arch-label');
      ui.archiveLabel = str(el ? el.value : '', 40).trim() || String(new Date().getFullYear());
      confirmSheet('Archive “' + ui.archiveLabel + '” and start fresh?', 'A full copy is saved in Settings first. Then spending, income, notes and month budgets start over. Categories, bills, savings, goals and debts stay.', 'Archive & start fresh', 'archive-yes');
    },
    'archive-yes': function () {
      var label = ui.archiveLabel || String(new Date().getFullYear());
      var ok = change(function () {
        var copy = JSON.parse(JSON.stringify(state)); copy.archives = [];
        state.archives.push({ id: C.id('a'), label: label, savedAt: today(), data: JSON.stringify(copy) });
        if (state.archives.length > 3) state.archives.shift();
        state.expenses = []; state.income = []; state.quietDays = []; state.months = {}; state.dayNotes = []; state.debtLog = [];
        state.milestones = state.milestones.filter(function (g) { return g.status !== 'done'; });
        state.settings.startMonth = C.monthKey(today()); state.settings.startBalance = 0; state.isExample = false;
      }, 'Archived ' + label + '. Fresh start!', false, true);
      closeSheet();
      if (ok) go('home');
    },
    'archive-dl': function (id) {
      var a = find(state.archives, id); if (!a) return;
      try {
        download('quietwins-money-' + a.label.replace(/[^\w-]+/g, '-') + '.json', JSON.stringify({ app: APP_ID, version: DATA_VERSION, exportedAt: new Date().toISOString(), data: JSON.parse(a.data) }, null, 2), 'application/json');
        toast('Archive downloaded. Restore it any time from Settings.');
      } catch (e) { toast('Could not read that archive.'); }
    },
    'archive-del': function (id) { change(function () { state.archives = state.archives.filter(function (x) { return x.id !== id; }); }, 'Archive deleted.'); },
    'spend-range': function (r) { ui.spendRange = r; render(); },
    'month-prev': function () { ui.month = C.monthKey(C.addMonths((ui.month || C.monthKey(today())) + '-01', -1)); render(); },
    'month-next': function () { ui.month = C.monthKey(C.addMonths((ui.month || C.monthKey(today())) + '-01', 1)); render(); },
    'cal-prev': function () { ui.calMonth = C.monthKey(C.addMonths((ui.calMonth || C.monthKey(today())) + '-01', -1)); render(); },
    'cal-next': function () { ui.calMonth = C.monthKey(C.addMonths((ui.calMonth || C.monthKey(today())) + '-01', 1)); render(); },
    'cal-day': function (d) { ui.calDay = d; render(); },
    'month-tab': function (key) {
      if (!/^\d{4}-\d{2}$/.test(key)) return;
      ui.month = key; ui.calMonth = key; ui.calDay = null;
      if (MONTH_ROUTES.indexOf(ui.route) < 0) go('budget'); else render();
    },
    theme: function (id) { change(function () { state.settings.theme = id; state.settings.accent = ''; applyTheme(); }, 'Theme changed.', true); },
    'accent-reset': function () { change(function () { state.settings.accent = ''; applyTheme(); }, 'Back to the theme colour.', true); },
    dark: function () { change(function () { state.settings.dark = !state.settings.dark; applyTheme(); }, state.settings.dark ? 'Light mode.' : 'Dark mode.', true); },
    'pin-on': sheetPin,
    'pin-off': function () { change(function () { state.pin = null; }, 'PIN lock is off.', true); },
    'pin-key': pinKey,
    'pin-forgot': function () {
      openSheet('Forgot your <em>PIN</em>?', '<p style="margin-bottom:18px">The PIN can’t be recovered. You can restore a backup file, or clear everything and start fresh.</p><div class="sheet-actions">' +
        '<button type="button" class="btn btn-ghost" data-action="close">Back</button><button type="button" class="btn btn-danger" data-action="clear-all">Clear all data</button></div>');
    },
    backup: backup,
    'backup-later': function () { lsSet(BK_SNOOZE, C.addDays(today(), 7)); render(); },
    restore: function () { var f = document.getElementById('restore-file'); if (f) { f.value = ''; f.click(); } },
    'export-csv': exportCsv,
    'load-example': function () {
      var hasOwn = state.settings.onboarded && !state.isExample && (state.expenses.length || state.bills.length || state.goals.length || state.debts.length);
      if (hasOwn) return confirmSheet('Load example data?', 'This replaces your numbers on this device. Download a backup first if you want to keep them.', 'Replace with example', 'load-example-yes');
      ACTIONS['load-example-yes']();
    },
    'load-example-yes': function () {
      var snap = JSON.stringify(state);
      var keepPin = state.pin;
      state = normalize(EX.build(today())); state.isExample = true; state.pin = keepPin;
      save(); applyTheme(); fmtCache = {}; closeSheet(); go('home');
      toast('Example data loaded.', snap);
    },
    'clear-example': function () { confirmSheet('Start with your own numbers?', 'This removes the example and asks three questions about your pay.', 'Start fresh', 'clear-all-yes'); },
    'clear-all': function () { confirmSheet('Clear all data?', 'Everything in the app on this device will be deleted. This can’t be undone.', 'Clear everything', 'clear-all-yes'); },
    'clear-all-yes': function () {
      try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
      state = CONFIG.demo ? load() : blank();
      ui.locked = false; document.getElementById('lock').hidden = true;
      closeSheet(); applyTheme(); fmtCache = {}; go('home');
      if (CONFIG.demo) toast('Demo reset.');
    }
  };

  function formData(form) {
    var out = {};
    new FormData(form).forEach(function (v, k) { out[k] = typeof v === 'string' ? v : ''; });
    form.querySelectorAll('input[type=checkbox]').forEach(function (c) { out[c.name] = c.checked; });
    return out;
  }

  function onClick(e) {
    var el = e.target.closest('[data-go], [data-action]');
    if (!el || el.disabled) return;
    if (el.hasAttribute('data-go')) { closeSheet(); go(el.getAttribute('data-go')); return; }
    var a = ACTIONS[el.getAttribute('data-action')];
    if (a) { e.preventDefault(); a(el.getAttribute('data-id')); }
  }

  function init() {
    main = document.getElementById('main');
    dialog = document.getElementById('sheet');
    state = load();
    applyTheme();
    var h = location.hash.replace('#', '');
    if (find(ROUTES, h)) ui.route = h;

    if (CONFIG.demo) { document.body.classList.add('has-banner'); renderBanner(); }

    document.addEventListener('click', onClick);
    document.addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.row[role="button"]')) { e.preventDefault(); e.target.click(); }
      if (e.key === 'Enter' && e.target.matches('input[data-change]')) { e.preventDefault(); e.target.blur(); }
      if (!document.getElementById('lock').hidden && /^[0-9]$/.test(e.key)) pinKey(e.key);
      if (!document.getElementById('lock').hidden && e.key === 'Backspace') pinKey('⌫');
    });
    document.addEventListener('submit', function (e) {
      var form = e.target.closest('[data-form]');
      if (!form) return;
      e.preventDefault();
      var fn = FORMS[form.getAttribute('data-form')];
      if (fn) fn(formData(form), form.getAttribute('data-id') || '');
    });
    document.addEventListener('change', function (e) {
      var k = e.target.getAttribute('data-change');
      if (k === 'spend-cat') { ui.spendCat = e.target.value; render(); }
      if (k === 'currency') { var v = e.target.value; change(function () { state.settings.currency = v; fmtCache = {}; }, 'Currency: ' + v + '.', true); }
      if (k === 'rollover') { var on = e.target.checked; change(function () { state.settings.rollover = on; }, on ? 'Leftover money now rolls into next month.' : 'Rollover is off.', true); }
      if (k === 'accent') { var col = String(e.target.value).toLowerCase(); if (/^#[0-9a-f]{6}$/.test(col)) change(function () { state.settings.accent = col; applyTheme(); }, 'Your colour is on.', true); }
      if (k === 'env-budget' || k === 'month-income') {
        var m = ui.month || C.monthKey(today()), raw = String(e.target.value).trim(), val = raw === '' ? null : parseMoney(raw);
        if (val !== null && !(val >= 0)) { toast('Type an amount, like 250.'); render(); return; }
        if (k === 'month-income') {
          change(function () { monthRef(m).income = val; }, val === null ? 'Using your paychecks for ' + dateLabel(m + '-01', { month: 'long' }) + '.' : 'Expected income: ' + fmt(val) + '.');
        } else {
          var cid = e.target.getAttribute('data-id'), c = find(state.categories, cid);
          if (!c) return;
          change(function () { var b = monthRef(m).budgets; if (val === null) delete b[cid]; else b[cid] = val; }, c.name + ': ' + (val === null ? 'usual budget' : fmt(val)) + ' for ' + dateLabel(m + '-01', { month: 'long' }) + '.');
        }
      }
      if (e.target.id === 'restore-file') restoreFile(e.target.files && e.target.files[0]);
    });
    var searchTimer, noteTimer;
    document.addEventListener('input', function (e) {
      if (e.target.getAttribute('data-input') === 'month-note') {
        var nm = e.target.getAttribute('data-id'), txt = str(e.target.value, 2000), status = e.target.closest('.card').querySelector('[data-note-status]');
        if (status) status.textContent = '…';
        clearTimeout(noteTimer);
        noteTimer = setTimeout(function () {
          if (!/^\d{4}-\d{2}$/.test(nm || '')) return;
          monthRef(nm).note = txt; save();
          if (status) status.textContent = CONFIG.demo ? 'Not saved in the demo' : 'Saved';
        }, 500);
      }
      if (e.target.getAttribute('data-input') === 'spend-search') {
        ui.spendSearch = e.target.value;
        clearTimeout(searchTimer);
        searchTimer = setTimeout(function () {
          var pos = e.target.selectionStart; render();
          var q = document.getElementById('spend-q'); if (q) { q.focus(); try { q.setSelectionRange(pos, pos); } catch (x) { /* ignore */ } }
        }, 250);
      }
    });
    dialog.addEventListener('click', function (e) { if (e.target === dialog) closeSheet(); });
    window.addEventListener('hashchange', function () { var r = location.hash.replace('#', ''); if (find(ROUTES, r) && r !== ui.route) go(r); });
    window.addEventListener('storage', function (e) { if (e.key === KEY) { state = load(); applyTheme(); render(); } });
    // Redraw after midnight or when coming back to the app, so "today" stays true.
    document.addEventListener('visibilitychange', function () { if (!document.hidden && !dialog.open && document.getElementById('lock').hidden) render(); });

    if (state.pin && !CONFIG.demo) { ui.locked = true; renderLock(); }
    else render();
    if (CONFIG.demo) demoWelcome();

    // Ask the browser to keep this app's data even when the device is low on space.
    if (!CONFIG.demo && navigator.storage && navigator.storage.persist) {
      try { navigator.storage.persist().catch(function () { /* optional */ }); } catch (e) { /* optional */ }
    }
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      navigator.serviceWorker.register('sw.js').catch(function () { /* offline support is optional */ });
    }
  }

  window.QWM = { state: function () { return state; } }; // for tests
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
