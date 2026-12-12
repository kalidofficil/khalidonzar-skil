import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fromBackup, toBackup, migrate, SCHEMA_VERSION } from '../src/core/migrations.js';
import { safeToSpend } from '../src/engine/safeToSpend.js';

// The shape Money Planner v1 saved, in dollars.
const v1 = {
  settings: { onboarded: true, currency: 'EUR', theme: 'rose', dark: true, payFreq: 'semimonthly', payAnchor: '2027-01-01', semiDays: [1, 15], payAmount: 1500.5, name: 'Jo', rollover: true },
  categories: [{ id: 'c1', name: 'Food', icon: 'cart', color: 'mint', group: 'needs', limit: 300 }],
  expenses: [{ id: 'e1', date: '2027-01-05', amount: 12.34, catId: 'c1', note: 'Bread' }, { id: 'e2', date: 'bad', amount: 1 }],
  income: [{ id: 'i1', date: '2027-01-01', amount: 1500.5, note: '' }],
  bills: [{ id: 'b1', name: 'Rent', amount: 800, freq: 'monthly', due: '2027-01-20', subscription: false, paid: ['2026-12-20'] },
    { id: 'b2', name: 'Music', amount: 9.99, freq: 'monthly', due: '2027-01-09', subscription: true, paid: [] }],
  goals: [{ id: 'g1', name: 'Trip', icon: 'plane', target: 1000, saved: 250.25, date: '2027-08-01' }],
  debts: [{ id: 'd1', name: 'Card', balance: 1200, original: 2000, apr: 19.99, minPayment: 40 }],
  debtPlan: { method: 'avalanche', extra: 25 }
};

test('v1 backup file imports into cents and the new shapes', () => {
  const st = fromBackup({ app: 'qwm-money-planner', version: 3, data: v1 });
  assert.equal(st.meta.onboarded, true);
  assert.deepEqual(st.pay, { rhythm: 'semimonthly', anchorDate: '2027-01-01', usualAmount: 150050, weekendRule: 'before', semiDays: [1, 15] });
  assert.equal(st.settings.currency, 'EUR');
  assert.equal(st.settings.mode, 'dark');
  assert.equal(st.settings.theme, 'peach');
  assert.equal(st.tx.length, 1);
  assert.deepEqual([st.tx[0].amount, st.tx[0].catId], [1234, 'c1']);
  assert.equal(st.categories[0].emoji, '🛒');
  assert.equal(st.categories[0].budget, 30000);
  assert.ok(st.categories.some((c) => c.id === 'other'));
  assert.equal(st.bills[0].dueDay, 20);
  assert.equal(st.bills[1].isSubscription, true);
  assert.deepEqual(st.billPays.map((p) => p.dueDate), ['2026-12-20']);
  assert.equal(st.pots[0].saved, 25025);
  assert.equal(st.debts[0].apr, 1999);
  assert.deepEqual(st.debtPlan, { method: 'avalanche', extraPerPaycheck: 2500 });
});

test('raw v1 saved data imports too, and the number works', () => {
  const st = fromBackup(v1);
  const full = { categories: [], tx: [], income: [], bills: [], billPays: [], pots: [], debts: [], periods: [], catMoves: [], ...st };
  const r = safeToSpend(full, '2027-01-06');
  // Paid 1500.50 on Jan 1. Out of it: 12.34 spent, the music bill on Jan 9 (rent is Jan 20),
  // 25.00 extra for the debt, and the trip goal's share (749.75 left by Aug 1 over 14 paychecks = 53.56).
  assert.equal(r.extraDebt, 2500);
  assert.equal(r.savings, 5356);
  assert.equal(r.safe, 150050 - 1234 - 999 - 2500 - 5356);
});

test('this app\'s own backups round-trip', () => {
  const state = { meta: { schemaVersion: SCHEMA_VERSION }, pots: [{ id: 'p', saved: 5 }] };
  assert.deepEqual(fromBackup(JSON.parse(JSON.stringify(toBackup(state)))), state);
  assert.throws(() => fromBackup({ hello: 1 }));
});

test('migrate stamps the schema version', () => {
  const { state } = migrate({ meta: {} });
  assert.equal(state.meta.schemaVersion, SCHEMA_VERSION);
});
