// Debt payoff: snowball or avalanche, debt-free date, interest saved, a "what if I pay more?" slider and a balance chart.
import { S, put, remove, byId, setKV } from '../core/store.js';
import { refresh, today } from '../core/bus.js';
import { payoffPlan, compareToMinimums, METHODS } from '../engine/debt.js';
import { PAYCHECKS_PER_YEAR } from '../engine/payPeriods.js';
import { startOfMonth, addMonths } from '../engine/dates.js';
import { sum } from '../engine/money.js';
import { icon, esc, money, topbar, subnav, empty, ART, moneyField, field, emojiPicker, monthYear, bar, isFull, unlock, plural } from '../ui/kit.js';
import { openSheet, closeSheet, toast } from '../ui/overlay.js';
import { readMoney, giveCoin } from './shared.js';
import { GOALS_NAV } from './goals.js';

export const title = 'Debt payoff';
export const tab = 'goals';

const perYear = () => PAYCHECKS_PER_YEAR[(S.state.pay && S.state.pay.rhythm) || 'monthly'] || 12;
const monthlyFromPaycheck = (c) => Math.round(c * perYear() / 12);

function chart(plan, minimums) {
  const W = 320, H = 120, P = 6;
  const pts = (months) => [plan.months[0] ? plan.months[0].totalBalance + 0 : 0, ...months.map((m) => m.totalBalance)];
  const a = pts(plan.months), b = pts(minimums.months.slice(0, 600));
  const start = sum(S.state.debts, (d) => d.balance);
  a[0] = b[0] = start;
  const n = Math.max(a.length, Math.min(b.length, a.length * 2.2));
  const x = (i) => P + (i / Math.max(1, n - 1)) * (W - 2 * P);
  const y = (v) => P + (1 - v / Math.max(1, start)) * (H - 2 * P);
  const line = (arr) => arr.slice(0, Math.ceil(n)).map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  return `<svg class="debt-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Your debt going down over ${plan.months.length} months">
    <defs><linearGradient id="dg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--primary)" stop-opacity=".35"/><stop offset="1" stop-color="var(--primary)" stop-opacity="0"/></linearGradient></defs>
    <polyline points="${line(b)}" fill="none" stroke="var(--text-muted)" stroke-width="2" stroke-dasharray="4 5" opacity=".6"/>
    <polygon points="${P},${H - P} ${line(a)} ${x(a.length - 1).toFixed(1)},${H - P}" fill="url(#dg)"/>
    <polyline points="${line(a)}" fill="none" stroke="var(--primary)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="${x(a.length - 1).toFixed(1)}" cy="${(H - P).toFixed(1)}" r="5" fill="var(--primary)"/></svg>`;
}

export function render({ st, day }) {
  const head = `${topbar('Goals', { sub: 'Debt payoff', end: isFull() ? `<button class="icon-btn" data-act="debt-new" aria-label="Add a debt">${icon('plus')}</button>` : '' })}<div>${subnav(GOALS_NAV, 'goals/debt')}</div>`;
  if (!isFull()) return head + unlock('Debt payoff is in the Full app', 'See your debt-free date, pick snowball or avalanche, and watch the interest you save.');
  const debts = st.debts.filter((d) => d.balance > 0);
  const paidOff = st.debts.filter((d) => d.balance <= 0);
  if (!debts.length && !paidOff.length) return `${head}<section class="card">${empty({ art: ART.coins, title: 'No debts added', text: 'Add a credit card or loan with its balance, interest rate and minimum payment. We\'ll show your debt-free date.', action: 'Add a debt', act: 'debt-new' })}</section>`;
  const plan = st.debtPlan || { method: 'snowball', extraPerPaycheck: 0 };
  const extraM = monthlyFromPaycheck(plan.extraPerPaycheck || 0);
  const start = startOfMonth(addMonths(day, 1, 1));
  const cmp = compareToMinimums(debts, plan.method, extraM, start);
  const p = cmp.plan;
  const total = sum(debts, (d) => d.balance);
  const paidSoFar = sum(st.debts, (d) => sum(d.payments || [], (x) => x.amount));
  const orderIdx = Object.fromEntries(p.order.map((id, i) => [id, i + 1]));
  const celebrate = paidOff.length ? `<section class="card celebrate"><div class="confetti" aria-hidden="true">${'<i></i>'.repeat(14)}</div><div style="font-size:2.4rem">🎉</div><h3>You paid off ${esc(paidOff.map((d) => d.name).join(', '))}!</h3><p class="small muted">That minimum now rolls into the next debt.</p></section>` : '';
  if (!debts.length) return `${head}${celebrate}<section class="feature-card"><div class="big-num">Debt-free</div><p class="small">Every debt here is paid off. Take a moment.</p></section>`;
  return `${head}
  <section class="feature-card debt-hero">
    <div class="small"><b>${p.stuck ? 'Payments don\'t cover the interest yet' : 'Debt-free in'}</b></div>
    <div class="big-num">${p.stuck ? 'Let\'s adjust' : monthYear(p.debtFreeDate)}</div>
    <div class="small">${p.stuck ? 'Raise a minimum payment or add a little extra below.' : `${plural(p.monthsToFree, 'month')} · ${money(p.totalInterest, { whole: true })} interest in total`}</div>
    ${p.stuck ? '' : chart(p, cmp.minimums)}
    ${cmp.interestSaved ? `<div class="cluster"><span class="chip" style="background:var(--surface)">${icon('sparkle')} Saves ${money(cmp.interestSaved, { whole: true })} interest</span>${cmp.monthsSaved ? `<span class="chip" style="background:var(--surface)">${plural(cmp.monthsSaved, 'month')} sooner</span>` : ''}</div>` : ''}
    <div class="xs" style="margin-top:var(--s2);opacity:.85">Dashed line: minimum payments only.</div>
  </section>
  <section class="card stack-sm">
    <div class="seg" role="group" aria-label="Method"><button data-act="debt-method" data-v="snowball" aria-pressed="${plan.method === 'snowball'}">❄️ Snowball</button><button data-act="debt-method" data-v="avalanche" aria-pressed="${plan.method === 'avalanche'}">⛰️ Avalanche</button></div>
    <p class="small muted">${METHODS[plan.method]}</p>
    <label class="field"><span class="spread"><span class="label">Extra each paycheck</span><b class="num" id="extra-out">${money(plan.extraPerPaycheck || 0, { whole: true })}</b></span>
      <input class="range" type="range" min="0" max="50000" step="1000" value="${plan.extraPerPaycheck || 0}" data-change="debt-extra" data-input="debt-extra-live" aria-label="Extra each paycheck">
      <span class="hint">About ${money(extraM, { whole: true })} a month. Comes out of your safe-to-spend number.</span></label>
  </section>
  <div class="stats"><div class="stat"><span>Left to pay</span><b>${money(total, { whole: true })}</b></div><div class="stat"><span>Paid so far</span><b class="good">${money(paidSoFar, { whole: true })}</b></div></div>
  <div class="section-h"><h2>Your debts, in payoff order</h2></div>
  ${[...debts].sort((a, b) => orderIdx[a.id] - orderIdx[b.id]).map((d) => {
    const paid = sum(d.payments || [], (x) => x.amount);
    const m = p.payoffMonth[d.id];
    return `<section class="card debt"><div class="spread"><span class="debt__n">${orderIdx[d.id]}</span><div class="row__icon">${esc(d.emoji || '💳')}</div>
      <div class="grow"><b>${esc(d.name)}</b><div class="small muted">${(d.apr / 100).toFixed(2)}% APR · min ${money(d.minPayment, { whole: true })}/mo</div></div>
      <button class="icon-btn" data-act="debt-edit" data-id="${d.id}" aria-label="Edit ${esc(d.name)}">${icon('edit')}</button></div>
      <div class="spread" style="margin:var(--s3) 0 var(--s1)"><b class="num" style="font-size:var(--fs-xl)">${money(d.balance)}</b><span class="small ${orderIdx[d.id] === 1 ? 'good' : 'muted'}">${m && !p.stuck ? `Paid off ${monthYear(addMonths(start, m - 1))}` : ''}</span></div>
      ${bar(paid / Math.max(1, paid + d.balance), 'good')}
      <button class="btn btn--soft btn--sm" style="margin-top:var(--s3)" data-act="debt-pay" data-id="${d.id}">${icon('check')} Log a payment</button></section>`;
  }).join('')}
  ${celebrate}`;
}

function debtForm(d) {
  const isNew = !d.id;
  return `<h2>${isNew ? 'Add a debt' : `Edit ${esc(d.name)}`}</h2>
  <form class="stack-sm" data-form="debt-save"><input type="hidden" name="id" value="${esc(d.id || '')}">
    ${field('Name', `<input class="input" name="name" value="${esc(d.name || '')}" required maxlength="30" placeholder="Like Visa card" ${isNew ? 'autofocus' : ''}>`)}
    ${emojiPicker('emoji', d.emoji || '💳')}
    ${moneyField('balance', 'Balance now', d.balance)}
    <div class="grid2">${field('Interest (APR %)', `<input class="input" name="apr" inputmode="decimal" value="${d.apr != null ? (d.apr / 100).toFixed(2) : ''}" placeholder="24.99">`)}${moneyField('min', 'Minimum a month', d.minPayment)}</div>
    <div class="form-actions">${isNew ? '' : `<button type="button" class="btn btn--danger-soft" data-act="debt-del" data-id="${d.id}" aria-label="Delete">${icon('trash')}</button>`}<button class="btn btn--primary">${icon('check')} Save</button></div>
  </form>`;
}

export const actions = {
  'debt-new': () => openSheet(debtForm({}), { label: 'Add a debt' }),
  'debt-edit': (el) => openSheet(debtForm(byId('debts', el.dataset.id)), { label: 'Edit debt' }),
  'debt-del': async (el) => { const old = await remove('debts', el.dataset.id); closeSheet(); refresh(); toast('Debt removed', { undo: async () => { await put('debts', old); refresh(); } }); },
  'debt-method': async (el) => { await setKV('debtPlan', { ...S.state.debtPlan, method: el.dataset.v }); refresh(); },
  'debt-pay': (el) => {
    const d = byId('debts', el.dataset.id);
    openSheet(`<h2>${esc(d.emoji)} Payment on ${esc(d.name)}</h2><form class="stack-sm" data-form="debt-pay"><input type="hidden" name="id" value="${d.id}">${moneyField('amount', 'Amount paid', d.minPayment, '', 'autofocus')}<button class="btn btn--primary btn--block">${icon('check')} Save payment</button></form>`, { label: 'Log a payment' });
  }
};

export const forms = {
  'debt-save': async (f) => {
    const balance = readMoney(f.balance), min = readMoney(f.min);
    const apr = Math.round(parseFloat(String(f.apr).replace(',', '.')) * 100) || 0;
    if (!f.name.trim() || balance == null) { toast('Add a name and the balance'); return; }
    const old = f.id ? byId('debts', f.id) : { payments: [] };
    await put('debts', { ...old, name: f.name.trim(), emoji: f.emoji || '💳', balance: Math.max(0, balance), apr: Math.max(0, apr), minPayment: Math.max(0, min || 0) });
    closeSheet(); refresh(); toast('Saved');
  },
  'debt-pay': async (f) => {
    const amt = readMoney(f.amount);
    if (!amt || amt <= 0) return;
    const d = byId('debts', f.id);
    const balance = Math.max(0, d.balance - amt);
    await put('debts', { ...d, balance, paidOffAt: balance === 0 ? today() : null, payments: [...(d.payments || []), { date: today(), amount: amt }] });
    const coin = await giveCoin('debt:' + d.id);
    closeSheet(); refresh();
    toast(balance === 0 ? `🎉 ${esc(d.name)} is paid off!${coin}` : `Payment saved. ${money(balance)} to go${coin}`);
  }
};

export const changes = {
  'debt-extra': async (el) => { await setKV('debtPlan', { ...S.state.debtPlan, extraPerPaycheck: Number(el.value) }); refresh(); }
};
document.addEventListener('input', (e) => {
  if (e.target.dataset && e.target.dataset.input === 'debt-extra-live') {
    const out = document.getElementById('extra-out');
    if (out) out.textContent = money(Number(e.target.value), { whole: true });
  }
});
