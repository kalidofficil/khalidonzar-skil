// Park it: an impulse pause. Park the thing, wait 48 hours, then decide. Shows what waiting saved.
import { S, put, remove, byId } from '../core/store.js';
import { refresh, today } from '../core/bus.js';
import { readyToDecide, hoursLeft, savedByWaiting, PAUSE_MS } from '../engine/adhd.js';
import { icon, esc, money, topbar, subnav, ring, empty, ART, moneyField, field, emojiPicker, isFull, unlock } from '../ui/kit.js';
import { openSheet, closeSheet, toast } from '../ui/overlay.js';
import { readMoney, giveCoin } from './shared.js';
import { SPEND_NAV } from './spend.js';

export const title = 'Park it';
export const tab = 'spend';
const now = () => (S.shots ? Date.parse('2027-01-13T09:00:00') : Date.now());

export function render({ st }) {
  const head = `${topbar('Spend', { sub: 'Park it · the 48-hour pause', end: isFull() ? `<button class="icon-btn" data-act="park-new" aria-label="Park something">${icon('plus')}</button>` : '' })}<div>${subnav(SPEND_NAV, 'spend/park')}</div>`;
  if (!isFull()) return head + unlock('Park it is in the Full app', 'Pause an impulse buy for 48 hours, then decide. See how much waiting saves you.');
  const t = now();
  const list = st.wishlist || [];
  const ready = list.filter((i) => readyToDecide(i, t));
  const waiting = list.filter((i) => !i.decision && !readyToDecide(i, t));
  const done = list.filter((i) => i.decision).sort((a, b) => (b.decidedAt || 0) - (a.decidedAt || 0));
  const saved = savedByWaiting(list);
  return `${head}
  <section class="feature-card"><div class="spread"><div><div class="small"><b>Saved by waiting</b></div><div class="big-num">${money(saved)}</div><div class="small">${done.filter((i) => i.decision === 'let-go').length} things you let go. Future you says thanks.</div></div><span class="feature-icon" aria-hidden="true">${icon('pause')}</span></div>
    <button class="btn btn--primary" style="margin-top:var(--s3)" data-act="park-new">${icon('pause')} Park something</button></section>
  ${ready.length ? `<div class="section-h"><h2>Ready to decide</h2><span class="chip chip--accent">${ready.length}</span></div>
    ${ready.map((i) => `<section class="card park park--ready"><div class="spread"><div class="row__icon">${esc(i.emoji || '🛍️')}</div><div class="grow"><b>${esc(i.name)}</b><div class="small muted">${money(i.amount)} · waited 48 hours</div></div></div>
      <p class="checkin__q" style="margin:var(--s3) 0">Still want it?</p><div class="grid2"><button class="btn btn--soft" data-act="park-decide" data-id="${i.id}" data-v="let-go">🌱 Let it go</button><button class="btn btn--ghost" data-act="park-decide" data-id="${i.id}" data-v="bought">Yes, buy it</button></div></section>`).join('')}` : ''}
  ${waiting.length ? `<div class="section-h"><h2>Waiting</h2></div><section class="card"><div class="list">${waiting.map((i) => {
    const h = hoursLeft(i, t);
    return `<div class="row"><div class="row__icon">${esc(i.emoji || '🛍️')}</div><div class="row__main"><div class="row__title">${esc(i.name)}</div><div class="row__sub">${money(i.amount)} · decide in ${h} ${h === 1 ? 'hour' : 'hours'}</div></div>${ring(1 - h * 3600e3 / PAUSE_MS, `<span class="xs">${h}h</span>`, { size: 48, stroke: 12 })}<button class="icon-btn" data-act="park-del" data-id="${i.id}" aria-label="Remove">${icon('close')}</button></div>`;
  }).join('')}</div></section>` : ''}
  ${!list.length ? `<section class="card">${empty({ art: ART.sprout, title: 'Nothing parked', text: 'Want something right now? Park it here. In 48 hours the urge is often gone, and the money stays.', action: 'Park something', act: 'park-new' })}</section>` : ''}
  ${done.length ? `<div class="section-h"><h2>Decided</h2></div><section class="card"><div class="list">${done.slice(0, 12).map((i) => `<div class="row"><div class="row__icon">${esc(i.emoji || '🛍️')}</div><div class="row__main"><div class="row__title">${esc(i.name)}</div><div class="row__sub">${i.decision === 'let-go' ? 'Let it go' : 'Bought it, guilt-free'}</div></div><div class="row__end num ${i.decision === 'let-go' ? 'good' : 'muted'}">${i.decision === 'let-go' ? '+' : ''}${money(i.amount)}</div></div>`).join('')}</div></section>` : ''}`;
}

export const actions = {
  'park-new': () => openSheet(`<h2>Park something</h2><p class="small muted">Write it down and walk away. We'll ask again in 48 hours.</p>
    <form class="stack-sm" data-form="park-save">${field('What is it?', '<input class="input" name="name" required maxlength="40" placeholder="Like New sneakers" autofocus>')}
    ${moneyField('amount', 'Price', null)}${emojiPicker('emoji', '🛍️')}
    <button class="btn btn--primary btn--block">${icon('pause')} Park it for 48 hours</button></form>`, { label: 'Park something' }),
  'park-decide': async (el) => {
    const i = byId('wishlist', el.dataset.id);
    await put('wishlist', { ...i, decision: el.dataset.v, decidedAt: Date.now() });
    const coin = el.dataset.v === 'let-go' ? await giveCoin('park:' + i.id) : '';
    refresh();
    toast(el.dataset.v === 'let-go' ? `${money(i.amount)} stayed with you${coin}` : 'Enjoy it. You waited, that is the win.');
  },
  'park-del': async (el) => {
    const old = await remove('wishlist', el.dataset.id);
    refresh(); toast('Removed', { undo: async () => { await put('wishlist', old); refresh(); } });
  }
};
export const forms = {
  'park-save': async (d) => {
    const amount = readMoney(d.amount);
    if (!d.name.trim() || !amount) { toast('Add a name and a price'); return; }
    await put('wishlist', { name: d.name.trim(), amount, emoji: d.emoji || '🛍️', parkedAt: Date.now(), decision: null });
    closeSheet(); refresh(); toast('Parked. See you in 48 hours.');
  }
};
