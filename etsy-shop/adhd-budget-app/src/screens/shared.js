// Actions and pieces used by more than one screen: paid toggles, coins, the number breakdown, Cover it.
import { S, put, remove, setKV } from '../core/store.js';
import { refresh, today, go } from '../core/bus.js';
import { safeToSpend, coverOptions, ledgerFor } from '../engine/safeToSpend.js';
import { addCoin, coinToday } from '../engine/adhd.js';
import { toCents } from '../engine/money.js';
import { icon, esc, money, dateLabel, relDay } from '../ui/kit.js';
import { openSheet, closeSheet, toast } from '../ui/overlay.js';

export const payKey = (billId, date) => `${billId}@${date}`;

/** One coin per reason per day. Returns a short line for the toast. */
export async function giveCoin(reason) {
  const day = today();
  const jar = S.state.jar || { coins: 0 };
  if (coinToday(jar, reason, day)) return '';
  const goal = (S.state.settings.rewardGoal && S.state.settings.rewardGoal.coins) || 20;
  const r = addCoin(jar, reason, day, goal);
  await setKV('jar', r.jar);
  if (r.justFilled) {
    setTimeout(() => toast(`🎉 Your jar is full! Time for: ${esc(S.state.settings.rewardGoal.label || 'a treat')}`, { ms: 6000 }), 900);
  }
  return ' · +1 coin 🪙';
}

export function billRow(item, day, { showDate = true } = {}) {
  const { bill, date, amount, paid } = item;
  const soon = !paid && (date <= day || relDay(day, date) === 'tomorrow');
  const when = paid ? 'Paid' : relDay(day, date);
  const whenTxt = when.charAt(0).toUpperCase() + when.slice(1);
  return `<div class="row${paid ? ' is-done' : ''}">
    <div class="row__icon">${esc(bill.emoji || '🧾')}</div>
    <div class="row__main"><div class="row__title">${esc(bill.name)}</div>
      <div class="row__sub">${soon ? `<span class="chip chip--attention chip--xs">${whenTxt}</span> ` : ''}${showDate ? dateLabel(date, { weekday: !soon }) : ''}${!soon ? ' · ' + esc(when) : ''}${bill.variable && !paid ? ' · about' : ''}</div></div>
    <div class="row__end num">${money(amount)}</div>
    <button class="check" data-act="bill-paid" data-bill="${bill.id}" data-date="${date}" aria-pressed="${paid}" aria-label="${esc(bill.name)} ${dateLabel(date)}: ${paid ? 'paid' : 'mark as paid'}">${icon('check')}</button>
  </div>`;
}

function breakdownHtml(r) {
  const line = (label, v, sign, note = '') => `<div class="sum-row"><span>${label}${note ? `<span class="note-line">${note}</span>` : ''}</span><b class="num">${sign}${money(Math.abs(v))}</b></div>`;
  return `<h2>How your number is worked out</h2>
  <p class="small muted">For this paycheck: ${dateLabel(r.period.start)} to ${dateLabel(r.end)}.</p>
  <div class="sum">
    ${line('Money in', r.income, '+', r.incomeExpected ? 'expected paycheck' : '')}
    ${r.rolloverIn ? line('Carried over', r.rolloverIn, '+') : ''}
    ${r.covered ? line('Moved from savings', r.covered, '+') : ''}
    ${line('Bills this paycheck', r.bills, '−', `${r.billItems.length} bills, paid or not`)}
    ${r.savings ? line('Savings pots', r.savings, '−') : ''}
    ${r.extraDebt ? line('Extra on debt', r.extraDebt, '−') : ''}
    ${line('Spent so far', r.spent, '−')}
    <div class="sum-row sum-row--total"><span>Safe to spend</span><b class="num">${r.safe < 0 ? '−' : ''}${money(Math.abs(r.safe))}</b></div>
  </div>
  <p class="small muted">Spread over ${r.daysLeft} ${r.daysLeft === 1 ? 'day' : 'days'} until payday, that is about <b>${money(r.perDay)} a day</b>. Categories are optional limits inside this number.</p>
  <button class="btn btn--soft btn--block" data-act="close-sheet">Got it</button>`;
}

function coverHtml(r, opts) {
  const text = (o) => o.type === 'pot' ? `Move ${money(o.amount)} from <b>${esc(o.name)}</b>` : o.type === 'saveLess' ? `Save ${money(o.amount)} less this paycheck` : `Pause ${money(o.amount)} extra on debt this paycheck`;
  return `<div class="cover__art">${icon('heart', { size: 36 })}</div>
  <h2>${money(r.overBy)} over this paycheck</h2>
  <p class="muted">That happens. Pick one easy fix, and your number is back to zero.</p>
  <div class="stack-sm">${opts.map((o, i) => `<button class="choice" data-act="cover-apply" data-i="${i}"><span class="choice__emoji">${o.type === 'pot' ? '🫙' : o.type === 'saveLess' ? '🌱' : '⏸️'}</span><span class="grow">${text(o)}</span>${icon('next')}</button>`).join('')}</div>
  <button class="btn btn--quiet btn--block" data-act="close-sheet">Leave it for now</button>`;
}

let coverOpts = [];
export const actions = {
  'bill-paid': async (el) => {
    const { bill: billId, date } = el.dataset;
    const key = payKey(billId, date);
    const existing = S.state.billPays.find((p) => p.billId === billId && p.dueDate === date);
    const bill = S.state.bills.find((b) => b.id === billId);
    if (existing && existing.paidAt) {
      await put('billPays', { ...existing, paidAt: null });
      refresh();
      return;
    }
    await put('billPays', { ...(existing || { id: key, billId, dueDate: date }), paidAt: Date.now() });
    const coin = await giveCoin('bill:' + key);
    refresh();
    toast(`${esc(bill ? bill.name : 'Bill')} paid${coin}`);
  },
  'how-number': () => openSheet(breakdownHtml(safeToSpend(S.state, today())), { label: 'How the number works' }),
  'cover': () => {
    const r = safeToSpend(S.state, today());
    coverOpts = coverOptions(S.state, today(), r);
    openSheet(coverHtml(r, coverOpts), { label: 'Cover it' });
  },
  'cover-apply': async (el) => {
    const o = coverOpts[Number(el.dataset.i)];
    if (!o) return;
    const r = safeToSpend(S.state, today());
    const start = r.period.start;
    const led = { start, ...ledgerFor(S.state, start) };
    if (o.type === 'pot') {
      const pot = S.state.pots.find((p) => p.id === o.potId);
      await put('pots', { ...pot, saved: pot.saved - o.amount, history: [...(pot.history || []), { date: today(), amount: -o.amount }] });
      led.covers = [...(led.covers || []), { potId: o.potId, amount: o.amount }];
    } else if (o.type === 'saveLess') led.saveLess = (led.saveLess || 0) + o.amount;
    else led.pauseExtraDebt = true;
    await put('periods', led);
    closeSheet(); refresh();
    toast('Covered. You\'re back on track.');
  },
  'checkin': async (el) => {
    const answer = el.dataset.answer;
    await put('checkins', { date: today(), answer, at: Date.now() });
    if (answer === 'logged') { go('home'); document.querySelector('[data-act="quick-log"]')?.click(); return; }
    const coin = await giveCoin('checkin');
    refresh();
    toast(`No-spend day noted${coin}`);
  },
  'checkin-undo': async () => { await remove('checkins', today()); refresh(); },
  'go': (el) => go(el.dataset.to)
};

/** Read a money input and return cents, or null. */
export const readMoney = (v) => { const c = toCents(v); return c == null || Number.isNaN(c) ? null : c; };
