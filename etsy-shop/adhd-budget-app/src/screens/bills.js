// Bills: a month calendar with dots, the upcoming list with Paid toggles, add/edit, real amounts for variable bills.
import { S, put, remove, byId } from '../core/store.js';
import { refresh, today } from '../core/bus.js';
import { dueBetween, REPEATS } from '../engine/bills.js';
import { paydaysBetween } from '../engine/payPeriods.js';
import { addDays, addMonths, parts, startOfMonth, endOfMonth, startOfWeek, daysBetween } from '../engine/dates.js';
import { sum } from '../engine/money.js';
import { icon, esc, money, dateLabel, topbar, subnav, empty, ART, emojiPicker, toggleRow, moneyField, field, monthName, plural } from '../ui/kit.js';
import { openSheet, closeSheet, toast } from '../ui/overlay.js';
import { billRow, readMoney } from './shared.js';

export const title = 'Bills';
export const tab = 'plan';
export const PLAN_NAV = [['plan', 'Paychecks'], ['plan/bills', 'Bills'], ['plan/subs', 'Subscriptions']];

const REPEAT_LABEL = { weekly: 'Every week', biweekly: 'Every 2 weeks', monthly: 'Every month', quarterly: 'Every 3 months', yearly: 'Every year', once: 'Just once' };
let view = { month: null, picked: null };

function calendar(st, day) {
  const month = view.month || startOfMonth(day);
  const end = endOfMonth(month);
  const ws = st.settings.weekStart || 0;
  const gridStart = startOfWeek(month, ws);
  const weeks = Math.ceil((daysBetween(gridStart, end) + 1) / 7);
  const due = dueBetween(st.bills, st.billPays, gridStart, addDays(gridStart, weeks * 7 - 1));
  const paydays = new Set(st.pay && st.pay.rhythm !== 'irregular' ? paydaysBetween(st.pay, gridStart, addDays(gridStart, weeks * 7 - 1)) : []);
  const wds = Array.from({ length: 7 }, (_, i) => ['S', 'M', 'T', 'W', 'T', 'F', 'S'][(i + ws) % 7]);
  const cells = Array.from({ length: weeks * 7 }, (_, i) => {
    const d = addDays(gridStart, i);
    const items = due.filter((x) => x.date === d);
    const cls = [d.slice(0, 7) !== month.slice(0, 7) ? 'is-out' : '', d === day ? 'is-today' : '', paydays.has(d) ? 'is-payday' : ''].join(' ');
    const label = `${dateLabel(d)}${paydays.has(d) ? ', payday' : ''}${items.length ? `, ${plural(items.length, 'bill')}` : ''}`;
    return `<button class="cal__day ${cls}" data-act="cal-pick" data-d="${d}" aria-pressed="${view.picked === d}" aria-label="${label}">${parts(d).d}${items.length ? `<span class="cal__dots">${items.slice(0, 3).map((x) => `<i class="${x.paid ? 'is-paid' : ''}"></i>`).join('')}</span>` : paydays.has(d) ? '<span class="cal__pay">💸</span>' : ''}</button>`;
  }).join('');
  const p = parts(month);
  const pickedItems = view.picked ? due.filter((x) => x.date === view.picked) : [];
  const monthTotal = sum(due.filter((x) => x.date.slice(0, 7) === month.slice(0, 7)), (x) => x.amount);
  return `<section class="card">
    <div class="cal__head"><button class="icon-btn" data-act="cal-month" data-n="-1" aria-label="Previous month">${icon('back')}</button>
      <div style="text-align:center"><b>${monthName(p.m)} ${p.y}</b><div class="xs muted">${money(monthTotal, { whole: true })} in bills</div></div>
      <button class="icon-btn" data-act="cal-month" data-n="1" aria-label="Next month">${icon('next')}</button></div>
    <div class="cal__grid">${wds.map((w) => `<div class="cal__wd">${w}</div>`).join('')}${cells}</div>
    <div class="legend"><span><i style="background:var(--attention)"></i>Due</span><span><i style="background:var(--good)"></i>Paid</span><span><i style="background:var(--primary-soft);border-radius:3px"></i>Payday</span></div>
    ${view.picked ? `<div class="list" style="margin-top:var(--s3)">${pickedItems.length ? pickedItems.map((x) => billRow(x, day, { showDate: false })).join('') : `<p class="small muted">Nothing due on ${dateLabel(view.picked)}.</p>`}</div>` : ''}
  </section>`;
}

export function render({ st, day }) {
  const upcoming = dueBetween(st.bills, st.billPays, addDays(day, -7), addDays(day, 30)).filter((x) => !(x.paid && x.date < addDays(day, -2)));
  const active = st.bills.filter((b) => b.active !== false);
  const monthly = sum(active, (b) => Math.round(b.amount * ({ weekly: 52, biweekly: 26, monthly: 12, quarterly: 4, yearly: 1, once: 0 }[b.repeat] || 0) / 12));
  const overdue = upcoming.filter((x) => !x.paid && x.date < day);
  return `${topbar('Plan', { sub: 'Bills', end: `<button class="icon-btn" data-act="bill-new" aria-label="Add a bill">${icon('plus')}</button>` })}
  <div class="span-all">${subnav(PLAN_NAV, 'plan/bills')}</div>
  ${!st.bills.length ? `<section class="card">${empty({ art: ART.calendar, title: 'No bills yet', text: 'Add rent, phone and subscriptions once. They repeat on their own, and your number plans for them.', action: 'Add a bill', act: 'bill-new' })}</section>` : `
  <div class="stats"><div class="stat"><span>Bills a month</span><b>${money(monthly, { whole: true })}</b></div><div class="stat"><span>Due in 30 days</span><b>${upcoming.filter((x) => !x.paid && x.date >= day).length}</b></div><div class="stat"><span>Paid in 2 weeks</span><b class="good">${dueBetween(st.bills, st.billPays, addDays(day, -14), day).filter((x) => x.paid).length}</b></div></div>
  ${overdue.length ? `<div class="note note--attention">${icon('info')}<div><b>${plural(overdue.length, 'bill')} past the due date.</b> Already paid? Tick it. If not, paying today often avoids a fee.</div></div>` : ''}
  ${calendar(st, day)}
  <section class="card"><div class="card__head"><div class="card__title">Next 30 days</div><span class="chip">${money(sum(upcoming.filter((x) => !x.paid), (x) => x.amount), { whole: true })} to pay</span></div>
    <div class="list">${upcoming.map((x) => billRow(x, day) + (x.bill.variable && !x.paid ? `<div class="row-extra"><button class="btn btn--quiet btn--sm" data-act="bill-real" data-bill="${x.bill.id}" data-date="${x.date}">${icon('edit')} Type the real amount</button></div>` : '')).join('')}</div></section>
  <section class="card"><div class="card__head"><div class="card__title">All bills</div><button class="card__link" data-act="bill-new">Add</button></div>
    <div class="list">${[...st.bills].sort((a, b) => b.amount - a.amount).map((b) => `<button class="row row--link" data-act="bill-edit" data-id="${b.id}"><div class="row__icon">${esc(b.emoji || '🧾')}</div><div class="row__main"><div class="row__title">${esc(b.name)}</div><div class="row__sub">${REPEAT_LABEL[b.repeat] || ''}${b.isSubscription ? ' · subscription' : ''}${b.variable ? ' · changes' : ''}${b.active === false ? ' · paused' : ''}</div></div><div class="row__end num">${money(b.amount)}</div>${icon('next', { size: 18 })}</button>`).join('')}</div></section>`}`;
}

function billForm(b) {
  const isNew = !b.id;
  return `<h2>${isNew ? 'Add a bill' : 'Edit bill'}</h2>
  <form class="stack-sm" data-form="bill-save">
    <input type="hidden" name="id" value="${esc(b.id || '')}">
    ${field('Name', `<input class="input" name="name" value="${esc(b.name || '')}" placeholder="Rent, Phone, Netflix…" required maxlength="40" ${isNew ? 'autofocus' : ''}>`)}
    ${emojiPicker('emoji', b.emoji || '🧾')}
    <div class="grid2">${moneyField('amount', b.variable ? 'About' : 'Amount', b.amount)}
    ${field('Next due date', `<input class="input" type="date" name="date" value="${esc(b.nextDate || today())}" required>`)}</div>
    ${field('Repeats', `<select class="input" name="repeat">${REPEATS.map((r) => `<option value="${r}" ${r === (b.repeat || 'monthly') ? 'selected' : ''}>${REPEAT_LABEL[r]}</option>`).join('')}</select>`)}
    ${toggleRow('variable', 'The amount changes', 'Like electric or water. Type the real amount when it comes.', b.variable)}
    ${toggleRow('isSubscription', 'It\'s a subscription', 'Shows in the subscriptions check-up', b.isSubscription)}
    ${isNew ? '' : toggleRow('active', 'Active', 'Turn off to pause it without deleting', b.active !== false)}
    <div class="form-actions">${isNew ? '' : `<button type="button" class="btn btn--danger-soft" data-act="bill-del" data-id="${b.id}">${icon('trash')}</button>`}<button class="btn btn--primary">${icon('check')} Save</button></div>
  </form>`;
}

export const actions = {
  'bill-new': () => openSheet(billForm({ repeat: 'monthly' }), { label: 'Add a bill' }),
  'bill-edit': (el) => {
    const b = byId('bills', el.dataset.id);
    const next = dueBetween([b], [], today(), addMonths(today(), 13))[0];
    openSheet(billForm({ ...b, nextDate: next ? next.date : b.anchorDate }), { label: 'Edit bill' });
  },
  'bill-del': async (el) => {
    const old = await remove('bills', el.dataset.id);
    closeSheet(); refresh();
    toast(`${esc(old.name)} deleted`, { undo: async () => { await put('bills', old); refresh(); } });
  },
  'bill-real': (el) => {
    const b = byId('bills', el.dataset.bill);
    openSheet(`<h2>${esc(b.emoji)} ${esc(b.name)}: real amount</h2><p class="small muted">Due ${dateLabel(el.dataset.date)}. Your number updates right away.</p>
      <form class="stack-sm" data-form="bill-real"><input type="hidden" name="bill" value="${b.id}"><input type="hidden" name="date" value="${el.dataset.date}">
      ${moneyField('amount', 'Amount', b.amount, '', 'autofocus')}${toggleRow('paid', 'Paid already', '', false)}<button class="btn btn--primary btn--block">${icon('check')} Save</button></form>`, { label: 'Real amount' });
  },
  'cal-month': (el) => { view.month = addMonths(view.month || startOfMonth(today()), Number(el.dataset.n), 1); view.picked = null; refresh(); },
  'cal-pick': (el) => { view.picked = view.picked === el.dataset.d ? null : el.dataset.d; refresh(); }
};

export const forms = {
  'bill-save': async (d) => {
    const amount = readMoney(d.amount);
    if (!d.name.trim() || amount == null || amount < 0) { toast('Add a name and an amount'); return; }
    const old = d.id ? byId('bills', d.id) : {};
    const rec = { ...old, name: d.name.trim(), emoji: d.emoji || '🧾', amount, repeat: d.repeat, anchorDate: d.date, dueDay: parts(d.date).d,
      variable: !!d.variable, isSubscription: !!d.isSubscription, active: d.id ? !!d.active : true };
    if (!rec.isSubscription) rec.subVerdict = null;
    if (!d.id) delete rec.id;
    await put('bills', rec);
    closeSheet(); refresh();
    toast(`${esc(rec.name)} saved. Your number knows about it.`);
  },
  'bill-real': async (d) => {
    const amount = readMoney(d.amount);
    if (amount == null) return;
    const existing = S.state.billPays.find((p) => p.billId === d.bill && p.dueDate === d.date);
    await put('billPays', { ...(existing || { id: `${d.bill}@${d.date}`, billId: d.bill, dueDate: d.date }), amount, paidAt: d.paid ? Date.now() : (existing && existing.paidAt) || null });
    closeSheet(); refresh(); toast('Amount saved');
  }
};
