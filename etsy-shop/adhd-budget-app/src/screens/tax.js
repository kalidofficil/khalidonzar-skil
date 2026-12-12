// ADHD tax: late fees, forgotten subscriptions, impulse regrets, lost things. Logged with no shame, to spot a pattern.
import { S, put, remove } from '../core/store.js';
import { refresh, today } from '../core/bus.js';
import { taxForMonth, TAX_KINDS } from '../engine/adhd.js';
import { addMonths, monthKey } from '../engine/dates.js';
import { sum } from '../engine/money.js';
import { icon, esc, money, topbar, empty, ART, moneyField, field, dateLabel, bar, isFull, unlock, monthName } from '../ui/kit.js';
import { openSheet, closeSheet, toast } from '../ui/overlay.js';
import { readMoney } from './shared.js';

export const title = 'ADHD tax';
export const tab = 'more';
const EMOJI = { 'late-fee': '⏰', 'forgotten-sub': '🔁', impulse: '⚡', lost: '🔑', other: '🌀' };
const TIP = {
  'late-fee': ['Most of it was late fees.', 'Turn on autopay for one bill, or tick bills on Home the day they come.', 'plan/bills', 'Open bills'],
  'forgotten-sub': ['Most of it was subscriptions you forgot.', 'A 2-minute subscriptions check-up finds the ones to cancel.', 'plan/subs', 'Check subscriptions'],
  impulse: ['Most of it was impulse buys.', 'Next time, try Park it: wait 48 hours, then decide.', 'spend/park', 'Open Park it'],
  lost: ['Most of it was lost or replaced things.', 'A key hook or a "launch pad" by the door helps a lot of people.', null, null],
  other: ['A mix of things this month.', 'Spotting it is the first step. You\'re already doing it.', null, null]
};

export function render({ st, day }) {
  const head = topbar('ADHD tax', { back: 'more', sub: 'No shame, just data', end: isFull() ? `<button class="icon-btn" data-act="tax-new" aria-label="Add">${icon('plus')}</button>` : '' });
  if (!isFull()) return head + unlock('ADHD tax tracking is in the Full app', 'See what late fees and forgotten things cost, and get one calm tip to cut it.');
  const t = taxForMonth(st.adhdTax, day);
  const last = taxForMonth(st.adhdTax, addMonths(day, -1));
  const list = st.adhdTax.filter((e) => monthKey(e.date) === monthKey(day)).sort((a, b) => (a.date < b.date ? 1 : -1));
  const tip = t.top ? TIP[t.top] : null;
  return `${head}
  <section class="feature-card"><div class="spread"><div><div class="small"><b>ADHD tax in ${monthName(Number(day.slice(5, 7)))}</b></div><div class="big-num">${money(t.total)}</div><div class="small">${last.total ? (t.total <= last.total ? `${money(last.total - t.total)} less than last month 🌱` : `Last month: ${money(last.total)}`) : 'The cost of busy-brain moments.'}</div></div><span class="feature-icon" aria-hidden="true">${icon('bill')}</span></div>
    <button class="btn btn--primary" style="margin-top:var(--s3)" data-act="tax-new">${icon('plus')} Add one</button></section>
  ${tip ? `<div class="note">${icon('info')}<div><b>${tip[0]}</b> ${tip[1]} ${tip[2] ? `<a href="#/${tip[2]}">${tip[3]}</a>` : ''}</div></div>` : ''}
  ${t.byKind.length ? `<section class="card stack-sm"><div class="card__title">By kind</div>${t.byKind.map((k) => `<div><div class="spread small"><span>${EMOJI[k.kind]} ${esc(TAX_KINDS[k.kind])}</span><b class="num">${money(k.amount)}</b></div>${bar(k.amount / t.total, 'attention')}</div>`).join('')}</section>` : ''}
  ${list.length ? `<section class="card"><div class="list">${list.map((e) => `<div class="row"><div class="row__icon">${EMOJI[e.kind] || '🌀'}</div><div class="row__main"><div class="row__title">${esc(e.note || TAX_KINDS[e.kind])}</div><div class="row__sub">${esc(TAX_KINDS[e.kind])} · ${dateLabel(e.date)}</div></div><div class="row__end num">${money(e.amount)}</div><button class="icon-btn" data-act="tax-del" data-id="${e.id}" aria-label="Remove">${icon('close')}</button></div>`).join('')}</div></section>`
    : `<section class="card">${empty({ art: ART.sprout, title: 'Nothing this month', text: 'Paid a late fee or bought something twice? Add it here. Seeing the pattern is how it shrinks.' })}</section>`}`;
}

export const actions = {
  'tax-new': () => openSheet(`<h2>Add ADHD tax</h2><p class="small muted">It happens to everyone. Writing it down is the brave part.</p>
    <form class="stack-sm" data-form="tax-save"><div class="choice-grid">${Object.entries(TAX_KINDS).map(([k, l], i) => `<label class="choice choice--sm choice--radio"><input type="radio" name="kind" value="${k}" ${i === 0 ? 'checked' : ''} class="sr-only"><span class="choice__emoji">${EMOJI[k]}</span><b class="small">${l}</b></label>`).join('')}</div>
    ${moneyField('amount', 'Cost', null)}${field('Note (optional)', '<input class="input" name="note" maxlength="60" placeholder="Like Library fine">')}
    <button class="btn btn--primary btn--block">${icon('check')} Save</button></form>`, { label: 'Add ADHD tax' }),
  'tax-del': async (el) => { const old = await remove('adhdTax', el.dataset.id); refresh(); toast('Removed', { undo: async () => { await put('adhdTax', old); refresh(); } }); }
};
export const forms = {
  'tax-save': async (d) => {
    const amount = readMoney(d.amount);
    if (!amount) { toast('Add the cost'); return; }
    await put('adhdTax', { date: today(), amount, kind: d.kind, note: d.note.trim() });
    closeSheet(); refresh(); toast('Noted. That\'s the brave part done.');
  }
};
