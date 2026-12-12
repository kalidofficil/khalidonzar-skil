// Data migrations. Each step takes the whole state at version n-1 and returns version n.
// Also imports a v1 (Money Planner) backup into today's shape.
export const SCHEMA_VERSION = 1;

export const MIGRATIONS = {
  // 2: (st) => st,   // the next schema change goes here, with a test in tests/migrations.test.js
};

export function migrate(st) {
  let v = (st.meta && st.meta.schemaVersion) || 0;
  let changed = false;
  if (v === 0) { st.meta = { ...(st.meta || {}), schemaVersion: SCHEMA_VERSION }; v = SCHEMA_VERSION; changed = Object.keys(st.meta).length > 1; }
  while (v < SCHEMA_VERSION) {
    v += 1;
    st = MIGRATIONS[v](st);
    st.meta.schemaVersion = v;
    changed = true;
  }
  return { state: st, changed };
}

/** Backup file → state. Accepts this app's backups and Money Planner v1 backups or saved data. */
export function fromBackup(json) {
  if (!json || typeof json !== 'object') throw new Error('not-a-backup');
  if (json.app === 'quietwins-money' && json.state) return json.state;
  if (json.app === 'qwm-money-planner' && json.data) return fromV1(json.data);
  if (json.settings && (Array.isArray(json.bills) || Array.isArray(json.expenses))) return fromV1(json);
  throw new Error('not-a-backup');
}

// v1 (Money Planner) kept dollars as numbers, bills with a next due date and a paid list,
// monthly category limits, goals, debts with APR in percent and pay settings.
const V1_ICON = { home: '🏠', cart: '🛒', bolt: '💡', car: '🚗', phone: '📱', food: '🍜', coffee: '☕', bag: '🛍️', film: '🎬', heart: '💛',
  gift: '🎁', plane: '✈️', book: '📚', paw: '🐾', baby: '🍼', dumbbell: '🏋️', debt: '💳', piggy: '🐷', sparkle: '✨', tag: '🏷️', target: '🎯' };
const ISO = /^\d{4}-\d{2}-\d{2}$/;

export function fromV1(v1) {
  const c = (n) => Math.max(0, Math.round(Number(n || 0) * 100)) || 0;
  const isDate = (d) => typeof d === 'string' && ISO.test(d);
  const s = v1.settings || {};
  const list = (a) => (Array.isArray(a) ? a : []);
  const st = { meta: { schemaVersion: SCHEMA_VERSION, importedFromV1: true } };
  st.settings = { currency: s.currency || 'USD', name: String(s.name || '').slice(0, 40), mode: s.dark ? 'dark' : 'light' };
  if (s.theme === 'lavender' || s.theme === 'sage') st.settings.theme = s.theme;
  else if (s.theme === 'rose' || s.theme === 'clay') st.settings.theme = 'peach';
  const rhythm = ['weekly', 'biweekly', 'semimonthly', 'monthly'].includes(s.payFreq) ? s.payFreq : 'biweekly';
  const anchor = isDate(s.payAnchor) ? s.payAnchor : null;
  if (anchor) {
    st.pay = { rhythm, anchorDate: anchor, usualAmount: c(s.payAmount), weekendRule: 'before' };
    if (rhythm === 'semimonthly') st.pay.semiDays = list(s.semiDays).length === 2 ? s.semiDays.map(Number) : [1, 15];
    if (rhythm === 'monthly' && anchor) st.pay.monthlyDay = Number(anchor.slice(8, 10));
  }

  st.categories = list(v1.categories).map((x, i) => ({ id: String(x.id || 'c' + i), name: String(x.name || 'Category').slice(0, 40),
    emoji: V1_ICON[x.icon] || '🏷️', budget: c(x.limit), per: 'month', rollover: !!s.rollover, order: i }));
  const catIds = new Set(st.categories.map((x) => x.id));
  if (!catIds.has('other')) st.categories.push({ id: 'other', name: 'Other', emoji: '✨', budget: 0, per: 'month', rollover: false, order: st.categories.length });

  st.tx = list(v1.expenses).filter((e) => isDate(e.date)).map((e, i) => ({ id: String(e.id || 'v1t' + i), date: e.date, amount: c(e.amount),
    catId: catIds.has(e.catId) ? e.catId : 'other', note: String(e.note || e.name || '').slice(0, 80), source: 'v1' }));
  st.income = list(v1.income).filter((e) => isDate(e.date)).map((e, i) => ({ id: String(e.id || 'v1i' + i), date: e.date, amount: c(e.amount),
    kind: 'paycheck', note: String(e.note || '').slice(0, 80) }));

  const REPEAT = { weekly: 'weekly', biweekly: 'biweekly', monthly: 'monthly', quarterly: 'quarterly', yearly: 'yearly', once: 'once' };
  st.bills = []; st.billPays = [];
  list(v1.bills).forEach((b, i) => {
    const id = String(b.id || 'v1b' + i);
    const due = isDate(b.due) ? b.due : null;
    st.bills.push({ id, name: String(b.name || 'Bill').slice(0, 40), emoji: b.subscription ? '🔁' : '🧾', amount: c(b.amount), repeat: REPEAT[b.freq] || 'monthly',
      dueDay: due ? Number(due.slice(8, 10)) : 1, anchorDate: due, isSubscription: !!b.subscription, subVerdict: null, active: true });
    list(b.paid).filter(isDate).slice(-60).forEach((d, k) => st.billPays.push({ id: `${id}-p${k}`, billId: id, dueDate: d, paidAt: 1 }));
  });

  st.pots = list(v1.goals).map((g, i) => ({ id: String(g.id || 'v1p' + i), name: String(g.name || 'Savings').slice(0, 40), emoji: V1_ICON[g.icon] || '🌱',
    target: c(g.target), saved: c(g.saved), targetDate: isDate(g.date) ? g.date : undefined, history: [] }));
  st.debts = list(v1.debts).map((d, i) => ({ id: String(d.id || 'v1d' + i), name: String(d.name || 'Debt').slice(0, 40), emoji: '💳',
    balance: c(d.balance), apr: Math.round(Math.min(100, Number(d.apr) || 0) * 100), minPayment: c(d.minPayment), payments: [] }));
  st.meta.onboarded = !!st.pay;
  const dp = v1.debtPlan || {};
  st.debtPlan = { method: dp.method === 'avalanche' ? 'avalanche' : 'snowball', extraPerPaycheck: c(dp.extra) };
  return st;
}

export function toBackup(state) {
  return { app: 'quietwins-money', version: SCHEMA_VERSION, exportedAt: new Date().toISOString(), state };
}
