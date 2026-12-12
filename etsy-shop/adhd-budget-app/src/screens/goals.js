// Savings pots: a ring for each goal, "$X a paycheck to get there", add money, finished → archive or use again.
import { S, put, remove, byId } from '../core/store.js';
import { refresh, today } from '../core/bus.js';
import { perPaycheck, progress, useAgain, paychecksToFull, isActivePot } from '../engine/pots.js';
import { nextPaydays } from '../engine/payPeriods.js';
import { sum } from '../engine/money.js';
import { icon, esc, money, topbar, subnav, ring, empty, ART, moneyField, field, emojiPicker, dateLabel, monthYear } from '../ui/kit.js';
import { openSheet, closeSheet, toast } from '../ui/overlay.js';
import { readMoney, giveCoin } from './shared.js';

export const title = 'Savings';
export const GOALS_NAV = [['goals', 'Savings pots'], ['goals/debt', 'Debt payoff']];

function fullBy(p, st, day) {
  const per = perPaycheck(p, st.pay, day);
  const n = paychecksToFull(p, per);
  if (!n || !st.pay || st.pay.rhythm === 'irregular') return '';
  const days = nextPaydays(st.pay, day, Math.min(n, 120));
  return days.length ? days[days.length - 1] : '';
}

export function render({ st, day }) {
  const pots = st.pots.filter((p) => !p.archivedAt);
  const done = pots.filter((p) => p.target && p.saved >= p.target);
  const active = pots.filter((p) => !(p.target && p.saved >= p.target));
  const archived = st.pots.filter((p) => p.archivedAt);
  const total = sum(pots, (p) => p.saved);
  const per = sum(active.filter(isActivePot), (p) => perPaycheck(p, st.pay, day));
  const head = `${topbar('Goals', { sub: 'Savings pots', end: `<button class="icon-btn" data-act="pot-new" aria-label="New pot">${icon('plus')}</button>` })}<div>${subnav(GOALS_NAV, 'goals')}</div>`;
  if (!pots.length && !archived.length) return `${head}<section class="card">${empty({ art: ART.jar(6, 20), title: 'No pots yet', text: 'A pot is money for one thing: a trip, the holidays, car repairs, a calm fund. We work out how much to put in each paycheck.', action: 'Make a pot', act: 'pot-new' })}</section>`;
  const potCard = (p) => {
    const pp = perPaycheck(p, st.pay, day);
    const by = fullBy(p, st, day);
    const pct = progress(p);
    const full = p.target && p.saved >= p.target;
    return `<section class="card pot${full ? ' pot--full' : ''}">
      <div class="pot__top">${ring(pct, `<span class="pot__emoji">${esc(p.emoji || '🌱')}</span>`, { size: 84, stroke: 10 })}
        <button class="icon-btn" data-act="pot-edit" data-id="${p.id}" aria-label="Edit ${esc(p.name)}">${icon('edit')}</button></div>
      <b class="pot__name">${esc(p.name)}</b>
      <div class="pot__nums"><span class="num">${money(p.saved, { whole: true })}</span><span class="muted"> of ${money(p.target, { whole: true })}</span></div>
      <div class="small muted">${full ? '🎉 Full! You did it.' : pp ? `${money(pp)} a paycheck${by ? ` · full by ${monthYear(by)}` : ''}` : p.targetDate ? `By ${dateLabel(p.targetDate, { weekday: false, year: true })}` : 'Add when you can'}</div>
      ${full ? `<div class="grid2"><button class="btn btn--soft btn--sm" data-act="pot-again" data-id="${p.id}">Use again</button><button class="btn btn--quiet btn--sm" data-act="pot-archive" data-id="${p.id}">Archive</button></div>`
        : `<button class="btn btn--soft btn--sm btn--block" data-act="pot-add" data-id="${p.id}">${icon('plus')} Add money</button>`}
    </section>`;
  };
  return `${head}
  <section class="feature-card"><div class="spread"><div><div class="small"><b>Saved in pots</b></div><div class="big-num">${money(total)}</div><div class="small">${per ? `${money(per)} goes in each paycheck, already taken out of your number.` : 'Add a target date and we\'ll plan it per paycheck.'}</div></div><div class="jar" style="width:64px;height:80px">${ART.jar(Math.round(Math.min(1, total / Math.max(1, sum(pots, (p) => p.target || 0))) * 20), 20)}</div></div></section>
  <div class="pot-grid">${[...done, ...active].map(potCard).join('')}
    <button class="pot pot--new" data-act="pot-new">${icon('plus', { size: 28 })}<b>New pot</b><span class="small muted">Trip, gifts, car, pet…</span></button></div>
  ${archived.length ? `<details class="card"><summary class="card__title">Archived (${archived.length})</summary><div class="list">${archived.map((p) => `<div class="row"><div class="row__icon">${esc(p.emoji)}</div><div class="row__main"><div class="row__title">${esc(p.name)}</div><div class="row__sub">${money(p.saved)} saved</div></div><button class="btn btn--quiet btn--sm" data-act="pot-again" data-id="${p.id}">Use again</button></div>`).join('')}</div></details>` : ''}`;
}

function potForm(p) {
  const isNew = !p.id;
  return `<h2>${isNew ? 'New savings pot' : `Edit ${esc(p.name)}`}</h2>
  <form class="stack-sm" data-form="pot-save"><input type="hidden" name="id" value="${esc(p.id || '')}">
    ${field('Name', `<input class="input" name="name" value="${esc(p.name || '')}" required maxlength="30" placeholder="Like Beach trip" ${isNew ? 'autofocus' : ''}>`)}
    ${emojiPicker('emoji', p.emoji || '🌱')}
    <div class="grid2">${moneyField('target', 'Goal', p.target)}${moneyField('saved', 'Saved so far', p.saved || 0)}</div>
    ${field('By when? (optional)', `<input class="input" type="date" name="targetDate" value="${esc(p.targetDate || '')}" min="${today()}">`, 'We split what is left across your paychecks until then.')}
    ${moneyField('fixed', 'Or a set amount each paycheck (optional)', p.fixedPerPaycheck || null)}
    <div class="form-actions">${isNew ? '' : `<button type="button" class="btn btn--danger-soft" data-act="pot-del" data-id="${p.id}" aria-label="Delete">${icon('trash')}</button>`}<button class="btn btn--primary">${icon('check')} Save</button></div>
  </form>`;
}

export const actions = {
  'pot-new': () => openSheet(potForm({}), { label: 'New pot' }),
  'pot-edit': (el) => openSheet(potForm(byId('pots', el.dataset.id)), { label: 'Edit pot' }),
  'pot-del': async (el) => { const old = await remove('pots', el.dataset.id); closeSheet(); refresh(); toast(`${esc(old.name)} deleted`, { undo: async () => { await put('pots', old); refresh(); } }); },
  'pot-archive': async (el) => { const p = byId('pots', el.dataset.id); await put('pots', { ...p, archivedAt: Date.now() }); refresh(); toast('Archived. Well done.'); },
  'pot-again': async (el) => { const p = byId('pots', el.dataset.id); await put('pots', useAgain(p)); refresh(); toast('Ready for next time'); },
  'pot-add': (el) => {
    const p = byId('pots', el.dataset.id);
    const pp = perPaycheck(p, S.state.pay, today());
    const quick = [...new Set([pp, 1000, 2500, 5000].filter((x) => x > 0))].slice(0, 4);
    openSheet(`<h2>${esc(p.emoji)} Add to ${esc(p.name)}</h2>
      <div class="cluster">${quick.map((q) => `<button class="chip" data-act="pot-quick" data-amt="${q}">+${money(q, { whole: q % 100 === 0 })}</button>`).join('')}</div>
      <form class="stack-sm" data-form="pot-money"><input type="hidden" name="id" value="${p.id}">${moneyField('amount', 'Amount', null, 'Taking money out? Use a minus, like -20.', 'autofocus')}
      <button class="btn btn--primary btn--block">${icon('check')} Save</button></form>`, { label: 'Add money' });
  },
  'pot-quick': (el) => { const i = document.querySelector('#sheet-root input[name="amount"]'); i.value = (Number(el.dataset.amt) / 100).toFixed(2); document.querySelector('#sheet-root form').requestSubmit(); }
};

export const forms = {
  'pot-save': async (d) => {
    const target = readMoney(d.target);
    if (!d.name.trim() || !target) { toast('Add a name and a goal amount'); return; }
    const old = d.id ? byId('pots', d.id) : { history: [], createdAt: today() };
    const rec = { ...old, name: d.name.trim(), emoji: d.emoji || '🌱', target, saved: Math.max(0, readMoney(d.saved) || 0), targetDate: d.targetDate || null, fixedPerPaycheck: d.fixed.trim() ? readMoney(d.fixed) : null };
    await put('pots', rec);
    closeSheet(); refresh(); toast('Saved. Your plan includes it now.');
  },
  'pot-money': async (d) => {
    const amt = readMoney(d.amount);
    if (!amt) return;
    const p = byId('pots', d.id);
    const saved = Math.max(0, p.saved + amt);
    await put('pots', { ...p, saved, history: [...(p.history || []), { date: today(), amount: amt }] });
    const coin = amt > 0 ? await giveCoin('pot:' + p.id) : '';
    closeSheet(); refresh();
    toast(p.target && saved >= p.target ? `🎉 ${esc(p.name)} is full!${coin}` : `${amt > 0 ? 'Added' : 'Took out'} ${money(Math.abs(amt))}${coin}`);
  }
};
