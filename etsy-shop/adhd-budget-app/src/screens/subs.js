// Subscriptions check-up: what they cost a month and a year, Keep or Cancel for each.
import { S, put, byId } from '../core/store.js';
import { refresh } from '../core/bus.js';
import { subscriptionTotals, yearlyCost } from '../engine/bills.js';
import { sum } from '../engine/money.js';
import { icon, esc, money, topbar, subnav, empty, ART } from '../ui/kit.js';
import { toast } from '../ui/overlay.js';
import { PLAN_NAV } from './bills.js';

export const title = 'Subscriptions';
export const tab = 'plan';
const PER = { weekly: 'week', biweekly: '2 weeks', monthly: 'month', quarterly: '3 months', yearly: 'year', once: 'once' };

export function render({ st }) {
  const subs = st.bills.filter((b) => b.isSubscription && b.active !== false);
  const t = subscriptionTotals(st.bills);
  const cancel = subs.filter((b) => b.subVerdict === 'cancel');
  const saved = sum(cancel, yearlyCost);
  const undecided = subs.filter((b) => !b.subVerdict).length;
  const head = `${topbar('Plan', { sub: 'Subscriptions check-up' })}<div>${subnav(PLAN_NAV, 'plan/subs')}</div>`;
  if (!subs.length) return `${head}<section class="card">${empty({ art: ART.coins, title: 'No subscriptions yet', text: 'When you add a bill, switch on "It\'s a subscription". They all show up here with what they cost in a year.', action: 'Add a bill', act: 'bill-new' })}</section>`;
  return `${head}
  <section class="feature-card"><div class="spread"><div><div class="small"><b>Subscriptions you keep</b></div><div class="big-num">${money(t.monthly)}<span class="small"> /month</span></div><div class="small">That is ${money(t.yearly, { whole: true })} a year.</div></div><span class="feature-icon" aria-hidden="true">${icon('repeat')}</span></div>
    ${saved ? `<div class="chip" style="margin-top:var(--s3);background:var(--surface)">${icon('sparkle')} Cancelling ${cancel.length} saves ${money(saved, { whole: true })} a year</div>` : ''}</section>
  ${undecided ? `<div class="note">${icon('info')}<div><b>${undecided} to check.</b> For each one, ask: did I use it in the last month? Keep or cancel, no wrong answer.</div></div>` : `<div class="note note--good">${icon('heart')}<div>All checked. Nice. Come back in a few months.</div></div>`}
  <section class="card"><div class="list">${[...subs].sort((a, b) => yearlyCost(b) - yearlyCost(a)).map((b) => `
    <div class="row"><div class="row__icon">${esc(b.emoji || '🔁')}</div>
      <div class="row__main"><div class="row__title">${esc(b.name)}</div><div class="row__sub">${money(b.amount)} a ${PER[b.repeat]} · <b>${money(yearlyCost(b), { whole: true })}/yr</b></div></div>
      <div class="verdict" role="group" aria-label="${esc(b.name)}"><button class="keep" data-act="sub-verdict" data-id="${b.id}" data-v="keep" aria-pressed="${b.subVerdict === 'keep'}">Keep</button><button class="cancel" data-act="sub-verdict" data-id="${b.id}" data-v="cancel" aria-pressed="${b.subVerdict === 'cancel'}">Cancel</button></div>
    </div>`).join('')}</div></section>
  ${cancel.length ? `<p class="small muted">Marked "Cancel" are left out of your plan. Remember to cancel them with the company too. Done? Delete them in Bills.</p>` : ''}`;
}

export const actions = {
  'sub-verdict': async (el) => {
    const b = byId('bills', el.dataset.id);
    const v = b.subVerdict === el.dataset.v ? null : el.dataset.v;
    await put('bills', { ...b, subVerdict: v });
    refresh();
    if (v === 'cancel') toast(`${esc(b.name)}: ${money(yearlyCost(b), { whole: true })} a year back in your pocket`);
  }
};
