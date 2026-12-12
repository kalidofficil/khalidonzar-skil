// More: the tools that are not on the main tabs.
import { icon, esc, money, topbar, isFull } from '../ui/kit.js';
import { taxForMonth } from '../engine/adhd.js';
import { APP_NAME, EDITION } from '../config.js';

export const title = 'More';
const TILES = [
  ['more/insights', '📊', 'Insights', 'This paycheck vs last, month in review', true],
  ['more/date', '☕', 'Money date', '10 minutes a week, with a timer', true],
  ['more/tax', '🧾', 'ADHD tax', 'Late fees and oops costs, no shame', true],
  ['more/jar', '🫙', 'Reward jar', 'Coins for small wins', true],
  ['spend/park', '🅿️', 'Park it', 'Pause an impulse buy for 48h', true],
  ['plan/subs', '🔁', 'Subscriptions', 'What they cost a year', false],
  ['more/settings', '⚙️', 'Settings & backup', 'Look, money, backup file', false],
  ['more/help', '💬', 'Help', 'FAQ and Add to Home Screen', false]
];

export function render({ st, day }) {
  const tax = taxForMonth(st.adhdTax, day);
  return `${topbar('More', { sub: APP_NAME })}
  <div class="menu-grid">${TILES.map(([to, e, t, s, full]) => `<a class="menu-tile" href="#/${to}"><span class="menu-tile__icon">${e}</span><b>${t}</b><span>${to === 'more/tax' && tax.total ? `${money(tax.total)} this month` : s}</span>${full && !isFull() ? '<span class="chip chip--xs">Full app</span>' : ''}</a>`).join('')}</div>
  <p class="small muted" style="text-align:center">${esc(APP_NAME)} · ${EDITION === 'demo' ? 'Demo' : EDITION === 'lite' ? 'Lite' : 'Full'} edition · private, on this device only</p>`;
}
