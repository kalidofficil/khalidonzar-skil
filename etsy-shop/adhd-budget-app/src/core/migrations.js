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

/** Backup file → state. Accepts this app's backups and best-effort v1 files. */
export function fromBackup(json) {
  if (!json || typeof json !== 'object') throw new Error('not-a-backup');
  if (json.app === 'quietwins-money' && json.state) return json.state;
  // v1 backups: { bills: [...], expenses: [...], income: ..., goals: [...] } in dollars.
  const c = (n) => Math.round(Number(n || 0) * 100);
  if (Array.isArray(json.bills) || Array.isArray(json.expenses)) {
    const st = { meta: { schemaVersion: SCHEMA_VERSION, importedFromV1: true } };
    st.bills = (json.bills || []).map((b, i) => ({ id: 'v1b' + i, name: String(b.name || 'Bill'), emoji: '🧾', amount: c(b.amount), repeat: 'monthly', dueDay: Number(b.dueDay || b.day || 1), anchorDate: b.anchorDate || null, active: true }));
    st.tx = (json.expenses || []).map((e, i) => ({ id: 'v1t' + i, date: String(e.date || '').slice(0, 10), amount: c(e.amount), catId: 'other', note: String(e.name || e.note || '') }))
      .filter((t) => /^\d{4}-\d{2}-\d{2}$/.test(t.date));
    st.pots = (json.goals || json.savings || []).map((g, i) => ({ id: 'v1p' + i, name: String(g.name || 'Savings'), emoji: '🌱', target: c(g.target), saved: c(g.saved), history: [] }));
    return st;
  }
  throw new Error('not-a-backup');
}

export function toBackup(state) {
  return { app: 'quietwins-money', version: SCHEMA_VERSION, exportedAt: new Date().toISOString(), state };
}
