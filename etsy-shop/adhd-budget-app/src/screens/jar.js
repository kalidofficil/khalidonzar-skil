// Reward jar: coins for small wins (check-ins, paid bills, savings, letting go). A full jar means your own treat.
import { S, setKV, setSettings } from '../core/store.js';
import { refresh } from '../core/bus.js';
import { icon, esc, topbar, ART, field, isFull, unlock, dateLabel } from '../ui/kit.js';
import { openSheet, closeSheet, toast } from '../ui/overlay.js';

export const title = 'Reward jar';
export const tab = 'more';
const WHY = { checkin: 'Daily check-in', bill: 'Paid a bill', pot: 'Added to savings', debt: 'Paid on a debt', park: 'Let an impulse go', date: 'Money date done' };

export function render({ st }) {
  const head = topbar('Reward jar', { back: 'more', sub: 'Small wins, real treats' });
  if (!isFull()) return head + unlock('The reward jar is in the Full app', 'Earn coins for check-ins and paid bills. A full jar means a treat you choose.');
  const goal = st.settings.rewardGoal || { coins: 20, label: 'A cozy treat' };
  const jar = st.jar || { coins: 0, filledCount: 0, log: [] };
  const recent = [...(jar.log || [])].reverse().slice(0, 8);
  return `${head}
  <section class="feature-card jar-hero"><div class="jar jar--big">${ART.jar(jar.coins, goal.coins)}</div>
    <div class="big-num">${jar.coins}<span class="small"> / ${goal.coins} coins</span></div>
    <p class="small">When it's full: <b>${esc(goal.label)}</b></p>
    ${jar.filledCount ? `<span class="chip" style="background:var(--surface)">🏆 Filled ${jar.filledCount} ${jar.filledCount === 1 ? 'time' : 'times'}</span>` : ''}
    <button class="btn btn--soft btn--sm" data-act="jar-goal">${icon('edit')} Change the reward</button></section>
  <section class="card"><div class="card__title" style="margin-bottom:var(--s2)">How to earn coins</div>
    <div class="list">${Object.entries(WHY).map(([k, l]) => `<div class="row"><div class="row__icon">🪙</div><div class="row__main"><div class="row__title">${l}</div></div><span class="chip chip--accent">+1</span></div>`).join('')}</div>
    <p class="small muted" style="margin-top:var(--s2)">One coin per win per day. No coins are ever taken away.</p></section>
  ${recent.length ? `<section class="card"><div class="card__title" style="margin-bottom:var(--s2)">Recent coins</div><div class="cluster">${recent.map((l) => `<span class="chip">${esc(WHY[l.reason.split(':')[0]] || 'A win')} · ${dateLabel(l.date, { weekday: false })}</span>`).join('')}</div></section>` : ''}`;
}

export const actions = {
  'jar-goal': () => {
    const g = S.state.settings.rewardGoal || { coins: 20, label: '' };
    openSheet(`<h2>Your reward</h2><p class="small muted">Something small that feels good. A fancy coffee, a book, a movie night.</p>
      <form class="stack-sm" data-form="jar-goal">${field('A full jar means…', `<input class="input" name="label" value="${esc(g.label)}" maxlength="40" required autofocus>`)}
      ${field('Coins to fill it', `<select class="input" name="coins">${[10, 15, 20, 30, 50].map((n) => `<option ${n === g.coins ? 'selected' : ''}>${n}</option>`).join('')}</select>`)}
      <button class="btn btn--primary btn--block">${icon('check')} Save</button></form>`, { label: 'Reward' });
  }
};
export const forms = {
  'jar-goal': async (d) => { await setSettings({ rewardGoal: { label: d.label.trim() || 'A treat', coins: Number(d.coins) } }); closeSheet(); refresh(); toast('Reward saved'); }
};
