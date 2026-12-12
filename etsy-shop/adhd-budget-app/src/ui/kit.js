// Small render helpers shared by every screen. Everything returns HTML strings.
import { fmt } from '../engine/money.js';
import { parts, weekday, daysBetween } from '../engine/dates.js';
import { S } from '../core/store.js';
import { icon, ART } from './icons.js';
import { EDITION, LINKS } from '../config.js';

export { icon, ART };

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

/** Money in the person's currency. */
export function money(cents, opts = {}) {
  const st = S.state && S.state.settings;
  return fmt(cents || 0, (st && st.currency) || 'USD', (st && st.locale) || 'en-US', opts);
}
/** Big number with small cents: $412<small>.50</small> */
export function moneyBig(cents) {
  const s = money(cents);
  const m = s.match(/^(.*?)([.,]\d{2})(\D*)$/);
  return m ? `${esc(m[1])}<small>${esc(m[2])}${esc(m[3])}</small>` : esc(s);
}

const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const monthName = (m) => MONTHS[m - 1];
export const monthShort = (m) => MO[m - 1];
export const weekdayShort = (iso) => WD[weekday(iso)];

/** "Fri, Dec 18" or "Dec 18" */
export function dateLabel(iso, { weekday: wd = true, year = false } = {}) {
  if (!iso) return '';
  const p = parts(iso);
  return `${wd ? WD[weekday(iso)] + ', ' : ''}${MO[p.m - 1]} ${p.d}${year ? ', ' + p.y : ''}`;
}
export const monthYear = (iso) => { const p = parts(iso); return `${MO[p.m - 1]} ${p.y}`; };

/** "today", "tomorrow", "in 3 days", "2 days ago" */
export function relDay(from, to) {
  const n = daysBetween(from, to);
  if (n === 0) return 'today';
  if (n === 1) return 'tomorrow';
  if (n === -1) return 'yesterday';
  return n > 0 ? `in ${n} days` : `${-n} days ago`;
}
export const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;

export function ring(pct, label, { color = 'var(--primary)', size = 76, stroke = 11 } = {}) {
  const r = 50 - stroke / 2 - 1, c = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(1, pct || 0));
  return `<div class="ring" style="--size:${size}px;--ring:${color}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="ring__track" cx="50" cy="50" r="${r}" fill="none" stroke-width="${stroke}"/><circle class="ring__bar" cx="50" cy="50" r="${r}" fill="none" stroke-width="${stroke}" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${(c * (1 - p)).toFixed(2)}"/></svg><div class="ring__label">${label}</div></div>`;
}

export const bar = (pct, variant = '') =>
  `<div class="progress${variant ? ' progress--' + variant : ''}" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round((pct || 0) * 100)}"><i style="width:${Math.max(0, Math.min(100, (pct || 0) * 100)).toFixed(1)}%"></i></div>`;

export function empty({ art = ART.sprout, title, text, action, act, args = '' }) {
  return `<div class="empty">${art}<h3>${esc(title)}</h3>${text ? `<p class="small muted">${esc(text)}</p>` : ''}${action ? `<button class="btn btn--soft btn--sm" data-act="${act}" ${args}>${icon('plus')} ${esc(action)}</button>` : ''}</div>`;
}

/** Full-only features in the Lite edition show this card instead of the screen. Never a pop-up. */
export function unlock(title, text) {
  const link = LINKS.full;
  return `<section class="unlock"><div class="unlock__lock">${icon('lock')}</div><h3>${esc(title)}</h3><p class="small muted">${esc(text)}</p>${link ? `<a class="btn btn--primary btn--sm" href="${esc(link)}" target="_blank" rel="noopener">See the Full app</a>` : '<span class="chip chip--primary">In the Full app</span>'}</section>`;
}
export const isFull = () => EDITION !== 'lite';

export const topbar = (title, { back, sub, end = '' } = {}) => `
<header class="topbar">
  ${back ? `<a class="icon-btn" href="#/${back}" aria-label="Back">${icon('back')}</a>` : ''}
  <div class="topbar__title">${sub ? `<div class="topbar__hello">${esc(sub)}</div>` : ''}<h1>${esc(title)}</h1></div>
  ${end}
</header>`;

export const field = (label, input, hint = '') => `<label class="field"><span class="label">${esc(label)}</span>${input}${hint ? `<span class="hint">${esc(hint)}</span>` : ''}</label>`;

export function seg(name, options, value) {
  return `<div class="seg" role="group">${options.map(([v, l]) => `<button type="button" data-act="seg" data-name="${name}" data-value="${esc(v)}" aria-pressed="${String(v) === String(value)}">${l}</button>`).join('')}</div>`;
}

export function emojiOf(text, fallback = '✨') { return esc(text || fallback); }

/** Sub-navigation chips inside a tab (e.g. Paychecks · Bills · Subscriptions). */
export const subnav = (items, active) => `<nav class="tabs" aria-label="Section">${items.map(([to, label]) => `<a class="chip${to === active ? ' is-on' : ''}" href="#/${to}" ${to === active ? 'aria-current="page"' : ''}>${label}</a>`).join('')}</nav>`;

export const EMOJIS = ['🏠', '📱', '🛜', '💡', '💧', '🔥', '🚗', '🚙', '⛽', '🛡️', '🏥', '💊', '🎬', '🎧', '🎮', '📺', '🏋️', '☁️', '🧘', '📚', '🧸', '🐶', '🐱', '💳', '🎓', '🧾', '🛒', '🍜', '☕', '🎈', '🛍️', '✨', '🌴', '🎄', '🎁', '🛟', '🌱', '💍', '🏖️', '🚲'];
export const emojiPicker = (name, value) => `<div class="emoji-pick" role="radiogroup" aria-label="Icon">${EMOJIS.map((e) => `<label><input type="radio" name="${name}" value="${e}" ${e === value ? 'checked' : ''}><span>${e}</span></label>`).join('')}</div>`;
export const toggleRow = (name, label, sub, checked) => `<label class="spread toggle-row"><span><b>${esc(label)}</b>${sub ? `<br><span class="small muted">${esc(sub)}</span>` : ''}</span><span class="toggle"><input type="checkbox" name="${name}" ${checked ? 'checked' : ''}><span></span></span></label>`;
export const moneyField = (name, label, cents, hint = '', opts = '') => {
  const v = cents != null && cents !== '' ? (cents / 100).toFixed(2) : '';
  return `<label class="field"><span class="label">${esc(label)}</span><div class="money-input"><span>${esc(currencyLabel())}</span><input class="input" name="${name}" inputmode="decimal" autocomplete="off" placeholder="0.00" value="${v}" ${opts}></div>${hint ? `<span class="hint">${esc(hint)}</span>` : ''}</label>`;
};
function currencyLabel() {
  const st = S.state && S.state.settings;
  try { return new Intl.NumberFormat((st && st.locale) || 'en-US', { style: 'currency', currency: (st && st.currency) || 'USD' }).formatToParts(0).find((p) => p.type === 'currency').value; } catch { return '$'; }
}
