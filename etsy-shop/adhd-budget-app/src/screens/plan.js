// Paycheck plan: the next paychecks as cards. Which bills each one pays, savings, debt, and what's left.
import { S, put } from '../core/store.js';
import { refresh, today } from '../core/bus.js';
import { nextPaydays, bonusPaychecks, PAYCHECKS_PER_YEAR } from '../engine/payPeriods.js';
import { assignToPaychecks } from '../engine/bills.js';
import { safeToSpend, plannedSavings, plannedExtraDebt } from '../engine/safeToSpend.js';
import { parts, addDays } from '../engine/dates.js';
import { icon, esc, money, dateLabel, topbar, subnav, monthShort, weekdayShort, plural, empty, ART } from '../ui/kit.js';
import { openSheet, closeSheet, toast } from '../ui/overlay.js';
import { PLAN_NAV } from './bills.js';

export const title = 'Paycheck plan';
let moving = null;

function allocBar(income, bills, savings, debt) {
  const tot = Math.max(income, bills + savings + debt, 1);
  const left = Math.max(0, income - bills - savings - debt);
  const seg = (v, c) => (v > 0 ? `<i style="width:${(v / tot * 100).toFixed(2)}%;background:${c}"></i>` : '');
  return `<div class="alloc" aria-hidden="true">${seg(bills, 'var(--chart-4)')}${seg(savings, 'var(--chart-2)')}${seg(debt, 'var(--chart-5)')}${seg(left, 'var(--chart-1)')}</div>
  <div class="alloc__legend"><span><i style="background:var(--chart-4)"></i>Bills ${money(bills, { whole: true })}</span>${savings ? `<span><i style="background:var(--chart-2)"></i>Savings ${money(savings, { whole: true })}</span>` : ''}${debt ? `<span><i style="background:var(--chart-5)"></i>Debt ${money(debt, { whole: true })}</span>` : ''}<span><i style="background:var(--chart-1)"></i>Left ${money(left, { whole: true })}</span></div>`;
}

export function render({ st, day }) {
  const head = `${topbar('Plan', { sub: 'Paycheck by paycheck' })}<div>${subnav(PLAN_NAV, 'plan')}</div>`;
  if (!st.pay || st.pay.rhythm === 'irregular') {
    const r = safeToSpend(st, day);
    return `${head}<section class="feature-card stack-sm"><div class="small"><b>Irregular income</b></div><div class="big-num">${money(r.income)}</div><p class="small">came in since ${dateLabel(r.period.start)}. Each time money lands, log it and give it a job.</p>
      <button class="btn btn--primary" data-act="log-in">${icon('plus')} Log money in</button></section>
      <section class="card">${empty({ art: ART.coins, title: 'Paychecks show here', text: 'With a regular pay rhythm, you get a card for each upcoming paycheck. You can change your rhythm in Settings.' })}</section>`;
  }
  const r = safeToSpend(st, day);
  const paydays = [r.period.start, ...nextPaydays(st.pay, day, 5)];
  const groups = assignToPaychecks(st.bills, st.billPays, paydays);
  const year = parts(day).y;
  const bonus = new Set([...bonusPaychecks(st.pay, year), ...bonusPaychecks(st.pay, year + 1)]);
  const savings = plannedSavings(st, day);
  const extra = plannedExtraDebt(st);
  const usual = st.pay.usualAmount || 0;

  const cards = groups.map((g, i) => {
    const now = i === 0;
    const income = now ? r.income + r.rolloverIn : usual;
    const bills = g.total;
    const sv = now ? r.savings : savings;
    const ex = now ? r.extraDebt : extra;
    const left = income - bills - sv - ex;
    const p = parts(g.payday);
    const isBonus = bonus.has(g.payday);
    return `<section class="card paycheck${now ? ' paycheck--now' : ''}${isBonus ? ' paycheck--bonus' : ''}">
      <div class="paycheck__head"><div class="paycheck__date"><span>${monthShort(p.m)}</span><b>${p.d}</b></div>
        <div class="grow"><div class="card__title">${now ? 'This paycheck' : i === 1 ? 'Next paycheck' : `${weekdayShort(g.payday)}, ${dateLabel(g.payday, { weekday: false })}`}</div>
        <div class="small muted">${money(income, { whole: true })}${now ? '' : ' expected'} · ${plural(g.items.length, 'bill')}</div></div>
        ${isBonus ? '<span class="chip chip--accent">✨ Bonus</span>' : now ? '<span class="chip chip--primary">Now</span>' : ''}</div>
      ${allocBar(income, bills, sv, ex)}
      ${g.items.length ? `<div class="bill-chips" style="margin-top:var(--s3)">${g.items.map((x) => `<button class="bill-chip${x.paid ? ' is-paid' : ''}" data-act="bill-move" data-bill="${x.bill.id}" data-date="${x.date}" aria-label="${esc(x.bill.name)}, due ${dateLabel(x.date)}. Move to another paycheck">${esc(x.bill.emoji || '🧾')} ${esc(x.bill.name)} <span class="muted">${money(x.amount, { whole: true })}</span></button>`).join('')}</div>` : ''}
      <div class="spread" style="margin-top:var(--s3)"><span class="small muted">${now ? 'Left for spending' : 'Left to spend'}</span><span class="left-big${left < 0 ? ' attention' : ''}">${left < 0 ? '−' : ''}${money(Math.abs(left))}</span></div>
      ${isBonus && !now ? '<p class="small" style="margin-top:var(--s2)">A third paycheck this month. Give it a job? Most bills are already covered.</p>' : ''}
    </section>`;
  }).join('');

  const perYear = PAYCHECKS_PER_YEAR[st.pay.rhythm];
  return `${head}
  <div class="note">${icon('info')}<div>Each bill is paid by the paycheck before it is due. <b>Tap a bill to move it</b> to another paycheck.${perYear === 26 || perYear === 52 ? ' Bonus paychecks are marked ✨.' : ''}</div></div>
  ${cards}`;
}

export const actions = {
  'bill-move': (el) => {
    const st = S.state;
    const day = today();
    const r = safeToSpend(st, day);
    const paydays = [r.period.start, ...nextPaydays(st.pay, day, 5)];
    moving = { bill: el.dataset.bill, date: el.dataset.date };
    const bill = st.bills.find((b) => b.id === moving.bill);
    openSheet(`<h2>Move ${esc(bill.emoji)} ${esc(bill.name)}</h2><p class="small muted">Due ${dateLabel(moving.date)}. Which paycheck should pay it?</p>
      <div class="stack-sm">${paydays.filter((p) => p <= moving.date || p === paydays[0]).concat(paydays.filter((p) => p > moving.date).slice(0, 1)).map((p, i) => `<button class="choice" data-act="bill-move-to" data-to="${p}"><span class="choice__emoji">💸</span><span class="grow"><b>${dateLabel(p)}</b><span class="small muted">${p > moving.date ? 'After the due date, careful' : i === 0 ? 'This paycheck' : 'Before it is due'}</span></span>${icon('next')}</button>`).join('')}</div>
      <button class="btn btn--quiet btn--block" data-act="bill-move-to" data-to="">Back to automatic</button>`, { label: 'Move bill' });
  },
  'bill-move-to': async (el) => {
    const { bill, date } = moving;
    const existing = S.state.billPays.find((p) => p.billId === bill && p.dueDate === date);
    await put('billPays', { ...(existing || { id: `${bill}@${date}`, billId: bill, dueDate: date }), paycheckOverride: el.dataset.to || null });
    closeSheet(); refresh(); toast(el.dataset.to ? `Moved to ${dateLabel(el.dataset.to)}` : 'Back to automatic');
  }
};
