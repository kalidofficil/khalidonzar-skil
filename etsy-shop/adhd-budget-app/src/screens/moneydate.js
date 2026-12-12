// Weekly money date: 10 minutes, 4 small steps, a timer ring and body-double style company.
import { S, put } from '../core/store.js';
import { refresh, today } from '../core/bus.js';
import { icon, esc, topbar, ring, isFull, unlock, dateLabel } from '../ui/kit.js';
import { toast } from '../ui/overlay.js';
import { giveCoin } from './shared.js';

export const title = 'Money date';
export const tab = 'more';
const STEPS = [
  ['bills', 'Tick off bills you paid', 'Open Bills and tap the circles.', 'plan/bills'],
  ['log', 'Log spends you missed', 'Close enough is good enough.', 'spend'],
  ['leftovers', 'Look at your goals', 'Add a little to a pot if there is room.', 'goals'],
  ['win', 'Write one win', 'Anything counts. Even opening this.', null]
];
const MIN = 10;
let t = { running: false, startedAt: 0, elapsed: 0, timer: null, done: new Set(), win: '' };

const left = () => Math.max(0, MIN * 60000 - (t.elapsed + (t.running ? Date.now() - t.startedAt : 0)));
const mmss = (ms) => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function tick() {
  const el = document.getElementById('md-time');
  if (!el) { clearInterval(t.timer); t.timer = null; return; }
  const l = left();
  el.textContent = mmss(l);
  const bar = document.querySelector('.md-ring .ring__bar');
  if (bar) { const c = Number(bar.getAttribute('stroke-dasharray')); bar.setAttribute('stroke-dashoffset', String(c * (l / (MIN * 60000)))); }
  if (l <= 0) { t.running = false; t.elapsed = MIN * 60000; clearInterval(t.timer); t.timer = null; refresh(); toast('10 minutes done. That counts. 🌱'); }
}

export function render({ st }) {
  const head = topbar('Money date', { back: 'more', sub: '10 minutes, once a week' });
  if (!isFull()) return head + unlock('Money dates are in the Full app', 'A calm 10-minute weekly routine with a timer and 4 small steps.');
  const last = [...st.moneyDates].sort((a, b) => (a.date < b.date ? 1 : -1))[0];
  const l = left();
  return `${head}
  <section class="feature-card md">
    <div class="md-ring">${ring(l / (MIN * 60000), `<span class="num md-time" id="md-time">${mmss(l)}</span>`, { size: 170, stroke: 8 })}</div>
    <p class="small" style="text-align:center">${t.running ? 'Put on a song. I\'m right here with you.' : l < MIN * 60000 ? 'Paused. Pick it up when you\'re ready.' : 'Grab a drink. We\'ll do this together, one small step at a time.'}</p>
    <div class="cluster" style="justify-content:center"><button class="btn btn--primary" data-act="md-timer">${icon(t.running ? 'pause' : 'sparkle')} ${t.running ? 'Pause' : l < MIN * 60000 ? 'Keep going' : 'Start 10 minutes'}</button></div>
  </section>
  <section class="card"><div class="list md-steps">${STEPS.map(([id, title, sub, to], i) => `<div class="row"><button class="check" data-act="md-step" data-id="${id}" aria-pressed="${t.done.has(id)}" aria-label="${title}">${icon('check')}</button><div class="row__main"><div class="row__title">${i + 1}. ${title}</div><div class="row__sub">${sub}</div></div>${to ? `<a class="btn btn--quiet btn--sm" href="#/${to}">Open</a>` : ''}</div>`).join('')}</div>
    <label class="field" style="margin-top:var(--s3)"><span class="label">My win this week</span><input class="input" id="md-win" maxlength="80" value="${esc(t.win)}" placeholder="Like Paid rent on time"></label>
    <button class="btn btn--soft btn--block" style="margin-top:var(--s3)" data-act="md-finish">${icon('check')} Finish the money date</button></section>
  ${last ? `<p class="small muted" style="text-align:center">Last money date: ${dateLabel(last.date)}${last.win ? ` · "${esc(last.win)}"` : ''}</p>` : ''}`;
}
export function after() { if (t.running && !t.timer) t.timer = setInterval(tick, 1000); }

export const actions = {
  'md-timer': () => {
    if (t.running) { t.elapsed += Date.now() - t.startedAt; t.running = false; clearInterval(t.timer); t.timer = null; }
    else { if (left() <= 0) t.elapsed = 0; t.startedAt = Date.now(); t.running = true; }
    refresh();
  },
  'md-step': (el) => { const w = document.getElementById('md-win'); if (w) t.win = w.value; const id = el.dataset.id; t.done.has(id) ? t.done.delete(id) : t.done.add(id); refresh(); },
  'md-finish': async () => {
    const w = document.getElementById('md-win');
    await put('moneyDates', { date: today(), stepsDone: [...t.done], win: (w ? w.value : t.win).trim() });
    const coin = await giveCoin('date');
    clearInterval(t.timer);
    t = { running: false, startedAt: 0, elapsed: 0, timer: null, done: new Set(), win: '' };
    refresh(); toast(`Money date done. See you next week${coin}`);
  }
};
