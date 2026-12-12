// App state in memory, written through to storage. Screens read `S.state` and call these helpers.
import { STORES, keyOf, newId } from './db.js';
import { migrate, SCHEMA_VERSION } from './migrations.js';

export const SINGLETONS = ['meta', 'settings', 'pay', 'debtPlan', 'jar'];

export const DEFAULT_SETTINGS = {
  currency: 'USD', locale: 'en-US', weekStart: 0, theme: 'sage', mode: 'auto',
  easyRead: false, textSize: 'm', reduceMotion: false, lowStim: false, simpleMode: true, focusMode: false,
  homeCards: [], rewardGoal: { coins: 20, label: 'A cozy treat' }, name: ''
};

export const S = { state: null, db: null, undo: null };

export function emptyState() {
  const st = { meta: {}, settings: { ...DEFAULT_SETTINGS }, pay: null, debtPlan: { method: 'snowball', extraPerPaycheck: 0 }, jar: { coins: 0, filledCount: 0, log: [] } };
  for (const s of STORES) if (s !== 'kv' && s !== 'checkins') st[s] = [];
  st.checkins = {};
  return st;
}

export async function loadState(db) {
  S.db = db;
  const st = emptyState();
  for (const store of STORES) {
    const rows = await db.all(store);
    if (store === 'kv') for (const r of rows) st[r.key] = r.key === 'settings' ? { ...DEFAULT_SETTINGS, ...r.value } : r.value;
    else if (store === 'checkins') for (const r of rows) st.checkins[r.date] = r.answer;
    else st[store] = rows;
  }
  const migrated = migrate(st);
  S.state = migrated.state;
  if (migrated.changed) await saveAll();
  return S.state;
}

/** Dump the whole state into storage rows (used by migrations, backup restore and sample data). */
export function toRows(st) {
  const rows = { kv: SINGLETONS.filter((k) => st[k] != null).map((k) => ({ key: k, value: st[k] })) };
  for (const s of STORES) {
    if (s === 'kv') continue;
    rows[s] = s === 'checkins' ? Object.entries(st.checkins || {}).map(([date, answer]) => ({ date, answer })) : (st[s] || []);
  }
  return rows;
}

export async function saveAll() { await S.db.replaceAll(toRows(S.state)); }

export async function replaceState(st) {
  S.state = migrate(st).state;
  S.state.meta = { ...S.state.meta, schemaVersion: SCHEMA_VERSION };
  await saveAll();
}

export async function setKV(key, value) {
  S.state[key] = value;
  await S.db.put('kv', { key, value });
}
export const setSettings = (patch) => setKV('settings', { ...S.state.settings, ...patch });

/** Insert or update a record in a list store. Returns the record. */
export async function put(store, rec) {
  const k = keyOf(store);
  if (store === 'checkins') {
    S.state.checkins[rec.date] = rec.answer;
  } else {
    if (rec[k] == null) rec = { ...rec, [k]: newId() };
    const list = S.state[store];
    const i = list.findIndex((x) => x[k] === rec[k]);
    if (i >= 0) list[i] = rec; else list.push(rec);
  }
  await S.db.put(store, rec);
  return rec;
}

/** Remove a record. Keeps it for one Undo. */
export async function remove(store, key) {
  const k = keyOf(store);
  let old;
  if (store === 'checkins') { old = { date: key, answer: S.state.checkins[key] }; delete S.state.checkins[key]; }
  else {
    const list = S.state[store];
    const i = list.findIndex((x) => x[k] === key);
    if (i < 0) return null;
    old = list.splice(i, 1)[0];
  }
  await S.db.del(store, key);
  S.undo = { store, rec: old };
  return old;
}

export async function undoRemove() {
  if (!S.undo) return;
  const { store, rec } = S.undo;
  S.undo = null;
  await put(store, rec);
}

export const byId = (store, id) => (S.state[store] || []).find((x) => x.id === id);
