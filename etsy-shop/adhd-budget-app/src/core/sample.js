// Polished sample data, built around "today" so the Demo always looks lived-in.
// Used by "Explore with sample data", the Demo edition and screenshot mode.
import { addDays, addMonths, parts, iso } from '../engine/dates.js';
import { DEFAULT_SETTINGS } from './store.js';
import { SCHEMA_VERSION } from './migrations.js';

export function sampleState(day, settings = {}) {
  const d = (n) => addDays(day, n);
  const { y, m } = parts(day);
  const anchor = d(-9);                         // paid 9 days ago, every 2 weeks → payday in 5 days
  const st = {
    meta: { schemaVersion: SCHEMA_VERSION, installedAt: d(-75), lastOpenAt: d(-1), lastBackupAt: d(-6), sampleData: true, onboarded: true },
    settings: { ...DEFAULT_SETTINGS, simpleMode: false, name: 'Sam', ...settings },
    pay: { rhythm: 'biweekly', anchorDate: anchor, usualAmount: 214000, weekendRule: 'before' },
    debtPlan: { method: 'snowball', extraPerPaycheck: 5000 },
    jar: { coins: 14, filledCount: 2, log: [] }
  };

  st.bills = [
    { id: 'rent', name: 'Rent', emoji: '🏠', amount: 125000, repeat: 'monthly', dueDay: parts(d(-7)).d, anchorDate: d(-7), active: true },
    { id: 'phone', name: 'Phone', emoji: '📱', amount: 4500, repeat: 'monthly', dueDay: parts(d(2)).d, anchorDate: d(2), active: true },
    { id: 'power', name: 'Electric', emoji: '💡', amount: 8400, variable: true, repeat: 'monthly', dueDay: parts(d(3)).d, anchorDate: d(3), active: true },
    { id: 'car', name: 'Car insurance', emoji: '🚗', amount: 11800, repeat: 'monthly', dueDay: parts(d(-4)).d, anchorDate: d(-4), active: true },
    { id: 'net', name: 'Internet', emoji: '🛜', amount: 6000, repeat: 'monthly', dueDay: parts(d(9)).d, anchorDate: d(9), active: true },
    { id: 'stream', name: 'Streaming', emoji: '🎬', amount: 1549, repeat: 'monthly', dueDay: parts(d(1)).d, anchorDate: d(1), isSubscription: true, subVerdict: 'keep', active: true },
    { id: 'music', name: 'Music', emoji: '🎧', amount: 1099, repeat: 'monthly', dueDay: parts(d(-6)).d, anchorDate: d(-6), isSubscription: true, subVerdict: 'keep', active: true },
    { id: 'gym', name: 'Gym', emoji: '🏋️', amount: 2900, repeat: 'monthly', dueDay: parts(d(12)).d, anchorDate: d(12), isSubscription: true, subVerdict: null, active: true },
    { id: 'cloud', name: 'Cloud storage', emoji: '☁️', amount: 299, repeat: 'monthly', dueDay: parts(d(16)).d, anchorDate: d(16), isSubscription: true, subVerdict: null, active: true },
    { id: 'app', name: 'Meditation app', emoji: '🧘', amount: 6999, repeat: 'yearly', anchorDate: d(40), isSubscription: true, subVerdict: 'cancel', active: true }
  ];
  st.billPays = [
    { id: 'p1', billId: 'car', dueDate: d(-4), paidAt: 1 },
    { id: 'p2', billId: 'music', dueDate: d(-6), paidAt: 1 },
    { id: 'p3', billId: 'rent', dueDate: d(-7), paidAt: 1 }
  ];

  st.categories = [
    { id: 'groceries', name: 'Groceries', emoji: '🛒', budget: 18000, per: 'period', rollover: false, order: 0, createdAt: d(-75) },
    { id: 'eating-out', name: 'Eating out', emoji: '🍜', budget: 6000, per: 'period', rollover: false, order: 1, createdAt: d(-75) },
    { id: 'coffee', name: 'Coffee', emoji: '☕', budget: 2500, per: 'period', rollover: false, order: 2, createdAt: d(-75) },
    { id: 'transport', name: 'Transport', emoji: '⛽', budget: 7000, per: 'period', rollover: false, order: 3, createdAt: d(-75) },
    { id: 'fun', name: 'Fun', emoji: '🎈', budget: 5000, per: 'period', rollover: true, order: 4, createdAt: d(-75) },
    { id: 'shopping', name: 'Shopping', emoji: '🛍️', budget: 4000, per: 'period', rollover: false, order: 5, createdAt: d(-75) },
    { id: 'pets', name: 'Pet', emoji: '🐶', budget: 3000, per: 'month', rollover: false, order: 6, createdAt: d(-75) },
    { id: 'other', name: 'Other', emoji: '✨', budget: 0, per: 'period', rollover: false, order: 7, createdAt: d(-75) }
  ];

  // Spending: this period (last 9 days) and the 3 periods before, so insights have history.
  const spends = [
    [0, 640, 'coffee', 'Oat latte'], [-1, 4218, 'groceries', 'Weekly shop'], [-1, 1250, 'eating-out', 'Ramen'],
    [-2, 3500, 'transport', 'Gas'], [-3, 899, 'fun', 'Movie rental'], [-4, 525, 'coffee', ''], [-4, 2340, 'shopping', 'Birthday card + gift wrap'],
    [-5, 3190, 'groceries', ''], [-6, 1875, 'eating-out', 'Tacos with Jo'], [-7, 1400, 'pets', 'Dog treats'], [-8, 2650, 'groceries', ''],
    [-9, 580, 'coffee', '']
  ];
  const past = [[2, 4400, 'groceries'], [3, 1650, 'eating-out'], [4, 3300, 'transport'], [5, 1200, 'fun'], [6, 3900, 'groceries'], [7, 610, 'coffee'],
    [8, 2800, 'shopping'], [9, 2100, 'eating-out'], [10, 3600, 'groceries'], [11, 1900, 'pets'], [12, 450, 'coffee'], [13, 2500, 'fun']];
  st.tx = spends.map(([n, amount, catId, note], i) => ({ id: 't' + i, date: d(n), amount, catId, note, source: 'manual' }));
  for (let k = 1; k <= 3; k++) {
    for (const [n, amount, catId] of past) st.tx.push({ id: `h${k}-${n}`, date: d(-9 - 14 * k + n), amount: amount + k * 115 + 2400, catId, note: '', source: 'manual' });
  }
  st.tx.push({ id: 'split1', date: d(-3), amount: 5200, splits: [{ catId: 'groceries', amount: 3700 }, { catId: 'pets', amount: 1500 }], note: 'Target run', source: 'manual' });

  st.income = [
    { id: 'i0', date: anchor, amount: 214000, kind: 'paycheck' },
    { id: 'i1', date: d(-23), amount: 214000, kind: 'paycheck' },
    { id: 'i2', date: d(-37), amount: 214000, kind: 'paycheck' },
    { id: 'i3', date: d(-51), amount: 209500, kind: 'paycheck' },
    { id: 'i4', date: d(-2), amount: 8500, kind: 'side', note: 'Sold a lamp' }
  ];
  st.periods = [{ start: anchor, rolloverIn: 4200 }];

  st.pots = [
    { id: 'emergency', name: 'Calm fund', emoji: '🛟', target: 100000, saved: 64000, fixedPerPaycheck: 4000, history: [{ date: anchor, amount: 4000 }], createdAt: d(-75) },
    { id: 'xmas', name: `Holidays ${y + (m === 12 ? 1 : 0)}`, emoji: '🎄', target: 60000, saved: 12000, targetDate: iso(y + (m === 12 ? 1 : 0), 12, 1), history: [{ date: anchor, amount: 2000 }], createdAt: d(-75) },
    { id: 'trip', name: 'Beach trip', emoji: '🌴', target: 90000, saved: 31000, targetDate: addMonths(day, 7), history: [{ date: anchor, amount: 4500 }], createdAt: d(-60) }
  ];

  st.debts = [
    { id: 'cc', name: 'Credit card', emoji: '💳', balance: 234000, apr: 2499, minPayment: 7000, payments: [{ date: d(-4), amount: 12000 }] },
    { id: 'store', name: 'Store card', emoji: '🛍️', balance: 46000, apr: 2699, minPayment: 3500, payments: [{ date: d(-4), amount: 6000 }] },
    { id: 'carloan', name: 'Car loan', emoji: '🚙', balance: 680000, apr: 690, minPayment: 24500, payments: [{ date: d(-8), amount: 24500 }] }
  ];

  const now = Date.now();
  st.wishlist = [
    { id: 'w1', name: 'Wireless headphones', emoji: '🎧', amount: 4999, parkedAt: now - 60 * 3600e3, decision: 'let-go', decidedAt: now - 10 * 3600e3 },
    { id: 'w2', name: 'Scented candle set', emoji: '🕯️', amount: 3200, parkedAt: now - 9 * 86400e3, decision: 'let-go', decidedAt: now - 7 * 86400e3 },
    { id: 'w3', name: 'Desk plant', emoji: '🪴', amount: 1800, parkedAt: now - 12 * 86400e3, decision: 'bought', decidedAt: now - 10 * 86400e3 },
    { id: 'w4', name: 'Sneakers', emoji: '👟', amount: 8900, parkedAt: now - 20 * 3600e3, decision: null },
    { id: 'w5', name: 'Board game', emoji: '🎲', amount: 3499, parkedAt: now - 50 * 3600e3, decision: null }
  ];

  st.adhdTax = [
    { id: 'a1', date: d(-3), amount: 3500, kind: 'late-fee', note: 'Phone bill paid late' },
    { id: 'a2', date: d(-6), amount: 1299, kind: 'forgotten-sub', note: 'Free trial ran out' },
    { id: 'a3', date: d(-1), amount: 1800, kind: 'impulse', note: 'Late-night snacks' }
  ].filter((a) => parts(a.date).m === m);

  st.checkins = {};
  const answers = ['nope', 'logged', 'nope', 'nope', 'logged', 'nope', 'logged', 'nope', 'nope', 'logged', 'nope', 'nope'];
  answers.forEach((a, i) => { st.checkins[d(-1 - i)] = a; });
  st.catMoves = [];
  st.moneyDates = [{ id: 'md1', date: d(-6), stepsDone: ['bills', 'log', 'leftovers', 'win'], win: 'Cancelled the meditation app' }];
  st.csvMaps = [];
  return st;
}
