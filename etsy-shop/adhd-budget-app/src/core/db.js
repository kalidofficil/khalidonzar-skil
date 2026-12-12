// Storage: IndexedDB, with a localStorage fallback (private-mode Safari, file://) and an
// in-memory adapter for the Demo. All three have the same small async API.
export const DB_NAME = 'qwm-money';
export const DB_VERSION = 1;
export const STORES = ['kv', 'income', 'bills', 'billPays', 'categories', 'tx', 'catMoves', 'pots', 'debts',
  'wishlist', 'adhdTax', 'checkins', 'moneyDates', 'periods', 'csvMaps'];
export const KEY = { kv: 'key', checkins: 'date', periods: 'start', csvMaps: 'bankKey' };
export const keyOf = (store) => KEY[store] || 'id';

function req(r) { return new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); }

async function idbAdapter() {
  const open = indexedDB.open(DB_NAME, DB_VERSION);
  open.onupgradeneeded = () => {
    const db = open.result;
    for (const s of STORES) if (!db.objectStoreNames.contains(s)) db.createObjectStore(s, { keyPath: keyOf(s) });
  };
  const db = await req(open);
  const run = (store, mode, fn) => new Promise((ok, no) => {
    const t = db.transaction(store, mode);
    const out = fn(t.objectStore(store));
    t.oncomplete = () => ok(out && out.result !== undefined ? out.result : undefined);
    t.onerror = () => no(t.error);
    t.onabort = () => no(t.error);
  });
  return {
    kind: 'indexeddb',
    all: (store) => run(store, 'readonly', (s) => s.getAll()),
    put: (store, value) => run(store, 'readwrite', (s) => s.put(value)),
    del: (store, key) => run(store, 'readwrite', (s) => s.delete(key)),
    clear: () => Promise.all(STORES.map((st) => run(st, 'readwrite', (s) => s.clear()))),
    async replaceAll(data) {
      await new Promise((ok, no) => {
        const t = db.transaction(STORES, 'readwrite');
        for (const st of STORES) {
          const s = t.objectStore(st);
          s.clear();
          for (const v of data[st] || []) s.put(v);
        }
        t.oncomplete = ok; t.onerror = () => no(t.error); t.onabort = () => no(t.error);
      });
    }
  };
}

function mapAdapter(kind, load, save) {
  const maps = {};
  for (const s of STORES) maps[s] = load(s);
  return {
    kind,
    all: async (store) => Object.values(maps[store]),
    put: async (store, value) => { maps[store][value[keyOf(store)]] = value; save(store, maps[store]); },
    del: async (store, key) => { delete maps[store][key]; save(store, maps[store]); },
    clear: async () => { for (const s of STORES) { maps[s] = {}; save(s, maps[s]); } },
    async replaceAll(data) {
      for (const s of STORES) {
        maps[s] = Object.fromEntries((data[s] || []).map((v) => [v[keyOf(s)], v]));
        save(s, maps[s]);
      }
    }
  };
}

function localAdapter() {
  const k = (s) => `${DB_NAME}:${s}`;
  return mapAdapter('localstorage',
    (s) => { try { return JSON.parse(localStorage.getItem(k(s))) || {}; } catch { return {}; } },
    (s, m) => localStorage.setItem(k(s), JSON.stringify(m)));
}

export const memoryAdapter = () => mapAdapter('memory', () => ({}), () => {});

/** Opens the best storage this browser allows. `kind` forces one ('memory' for the Demo). */
export async function openStorage(kind) {
  if (kind === 'memory') return memoryAdapter();
  if (kind !== 'localstorage' && typeof indexedDB !== 'undefined') {
    try { return await idbAdapter(); } catch { /* falls back below */ }
  }
  try { localStorage.setItem(`${DB_NAME}:probe`, '1'); localStorage.removeItem(`${DB_NAME}:probe`); return localAdapter(); }
  catch { return memoryAdapter(); }
}

export const newId = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
