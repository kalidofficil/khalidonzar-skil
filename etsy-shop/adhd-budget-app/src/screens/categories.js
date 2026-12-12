// Categories: optional limits inside the safe-to-spend number, with rollover and "Cover it" moves.
import { S, put, byId } from '../core/store.js';
import { refresh, today } from '../core/bus.js';
import { periodFor } from '../engine/safeToSpend.js';
import { categoryStatus, coverSources } from '../engine/categories.js';
import { sum } from '../engine/money.js';
import { icon, esc, money, topbar, subnav, bar, emojiPicker, toggleRow, moneyField, field, isFull, unlock } from '../ui/kit.js';
import { openSheet, closeSheet, toast } from '../ui/overlay.js';
import { readMoney } from './shared.js';
import { SPEND_NAV } from './spend.js';

export const title = 'Categories';
export const tab = 'spend';
let coverFor = null;

export function render({ st, day }) {
  const period = periodFor(st, day);
  const cats = st.categories.filter((c) => !c.archived).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const rows = cats.map((c) => ({ c, s: categoryStatus(c, st, period, day) }));
  const withBudget = rows.filter((x) => x.c.budget > 0);
  const totalBudget = sum(withBudget, (x) => x.s.budget + x.s.rolledIn + x.s.moved);
  const totalSpent = sum(withBudget, (x) => x.s.spent);
  const card = ({ c, s }) => {
    const over = s.left < 0;
    const has = c.budget > 0;
    return `<div class="cat-row">
      <button class="cat-row__main" data-act="cat-edit" data-id="${c.id}" aria-label="Edit ${esc(c.name)}">
        <span class="row__icon">${esc(c.emoji)}</span>
        <span class="grow"><span class="spread"><b>${esc(c.name)}</b><span class="num ${over ? 'attention' : ''}">${has ? (over ? `${money(-s.left)} over` : `${money(s.left)} left`) : money(s.spent) + ' spent'}</span></span>
        ${has ? bar(s.pct, over ? 'attention' : s.pct > 0.85 ? 'accent' : '') : ''}
        <span class="small muted">${has ? `${money(s.spent)} of ${money(s.budget + s.rolledIn + s.moved)} · ${c.per === 'month' ? 'this month' : 'this paycheck'}` : 'No limit, just tracking'}${s.rolledIn ? ` · ${money(s.rolledIn)} rolled in` : ''}${s.moved ? ` · ${s.moved > 0 ? '+' : '−'}${money(Math.abs(s.moved))} moved` : ''}</span></span>
      </button>
      ${over && isFull() ? `<button class="btn btn--soft btn--sm" data-act="cat-cover" data-id="${c.id}">Cover it</button>` : ''}
      ${c.rollover ? '<span class="chip chip--xs chip--good" title="Leftovers roll over">↻</span>' : ''}
    </div>`;
  };
  return `${topbar('Spend', { sub: 'Categories', end: `<button class="icon-btn" data-act="cat-new" aria-label="Add a category">${icon('plus')}</button>` })}
  <div>${subnav(SPEND_NAV, 'spend/categories')}</div>
  ${withBudget.length ? `<section class="feature-card"><div class="small"><b>Category limits this paycheck</b></div><div class="spread" style="align-items:flex-end"><div class="big-num">${money(Math.max(0, totalBudget - totalSpent), { whole: true })}<span class="small"> left</span></div><span class="small">${money(totalSpent, { whole: true })} of ${money(totalBudget, { whole: true })}</span></div>${bar(totalBudget ? totalSpent / totalBudget : 0)}<p class="small" style="margin-top:var(--s2)">Limits live inside your safe-to-spend number. They are a guide, not a cage.</p></section>`
    : `<div class="note">${icon('info')}<div>Categories are optional. Give one a limit if you want a nudge, like Eating out. Tap a category to set it.</div></div>`}
  <section class="card"><div class="cat-list">${rows.map(card).join('')}</div></section>
  ${!isFull() ? unlock('Rollover and Cover it are in the Full app', 'Carry leftovers into the next paycheck and move money between categories in one tap.') : ''}`;
}

function catForm(c) {
  const isNew = !c.id;
  return `<h2>${isNew ? 'New category' : `${esc(c.emoji)} ${esc(c.name)}`}</h2>
  <form class="stack-sm" data-form="cat-save"><input type="hidden" name="id" value="${esc(c.id || '')}">
    ${field('Name', `<input class="input" name="name" value="${esc(c.name || '')}" required maxlength="24" placeholder="Like Coffee" ${isNew ? 'autofocus' : ''}>`)}
    ${emojiPicker('emoji', c.emoji || '✨')}
    ${moneyField('budget', 'Limit (optional)', c.budget || null, 'Leave empty to just track it.')}
    ${field('Limit is for', `<select class="input" name="per"><option value="period" ${c.per !== 'month' ? 'selected' : ''}>Each paycheck</option><option value="month" ${c.per === 'month' ? 'selected' : ''}>Each month</option></select>`)}
    ${isFull() ? toggleRow('rollover', 'Roll over what\'s left', 'Unspent money carries into the next one. Overspending never carries.', c.rollover) : ''}
    <div class="form-actions">${isNew ? '' : `<button type="button" class="btn btn--danger-soft" data-act="cat-archive" data-id="${c.id}">Hide</button>`}<button class="btn btn--primary">${icon('check')} Save</button></div>
  </form>`;
}

export const actions = {
  'cat-new': () => openSheet(catForm({}), { label: 'New category' }),
  'cat-edit': (el) => openSheet(catForm(byId('categories', el.dataset.id)), { label: 'Edit category' }),
  'cat-archive': async (el) => {
    const c = byId('categories', el.dataset.id);
    await put('categories', { ...c, archived: true });
    closeSheet(); refresh();
    toast(`${esc(c.name)} hidden. Old spends keep it.`, { undo: async () => { await put('categories', { ...c, archived: false }); refresh(); } });
  },
  'cat-cover': (el) => {
    const st = S.state, day = today();
    const period = periodFor(st, day);
    const c = byId('categories', el.dataset.id);
    const s = categoryStatus(c, st, period, day);
    const src = coverSources(st.categories.filter((x) => x.budget > 0), st, period, day, c.id).slice(0, 4);
    coverFor = { c, s, need: -s.left };
    openSheet(`<h2>Cover ${esc(c.emoji)} ${esc(c.name)}</h2><p class="muted">${money(-s.left)} over. Move it from a category with room. Your safe-to-spend number does not change.</p>
      <div class="stack-sm">${src.length ? src.map((x) => `<button class="choice" data-act="cat-cover-from" data-id="${x.cat.id}"><span class="choice__emoji">${esc(x.cat.emoji)}</span><span class="grow"><b>From ${esc(x.cat.name)}</b><span class="small muted">${money(x.status.left)} left there</span></span><span class="num">${money(Math.min(x.status.left, -s.left))}</span></button>`).join('') : '<p class="small muted">No category has room right now. That\'s fine, it comes out of your safe-to-spend number anyway.</p>'}</div>`, { label: 'Cover it' });
  },
  'cat-cover-from': async (el) => {
    const st = S.state, day = today();
    const period = periodFor(st, day);
    const from = byId('categories', el.dataset.id);
    const fs = categoryStatus(from, st, period, day);
    const amount = Math.min(fs.left, coverFor.need);
    await put('catMoves', { windowStart: coverFor.s.window.start, fromCat: from.id, toCat: coverFor.c.id, amount, at: Date.now() });
    closeSheet(); refresh(); toast(`Moved ${money(amount)} from ${esc(from.name)}`);
  }
};

export const forms = {
  'cat-save': async (d) => {
    if (!d.name.trim()) return;
    const old = d.id ? byId('categories', d.id) : { order: S.state.categories.length, createdAt: today() };
    const budget = d.budget.trim() ? readMoney(d.budget) : 0;
    const rec = { ...old, name: d.name.trim(), emoji: d.emoji || '✨', budget: Math.max(0, budget || 0), per: d.per, rollover: !!d.rollover };
    if (!d.id) rec.id = d.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 16) + '-' + Math.random().toString(36).slice(2, 5);
    await put('categories', rec);
    closeSheet(); refresh(); toast('Saved');
  }
};
