// Styleguide: every component, in the theme picked in the bar (or via ?theme=&mode=).
import { icon, ART } from './ui/icons.js';

const THEMES = [['sage', 'Sage Linen'], ['peach', 'Peach Sorbet'], ['lavender', 'Lavender Haze'], ['midnight', 'Midnight Calm']];
const q = new URLSearchParams(location.search);
const root = document.documentElement;
root.dataset.theme = q.get('theme') || 'sage';
root.dataset.mode = q.get('mode') || 'light';
if (q.get('lowstim')) root.dataset.lowstim = 'on';
if (q.get('font')) root.dataset.font = q.get('font');
if (q.has('shot')) document.body.classList.add('sg-shot');

function bar() {
  document.getElementById('sg-theme').innerHTML = THEMES.map(([id, name]) => `<button data-t="${id}" aria-pressed="${root.dataset.theme === id}">${name}</button>`).join('');
  document.getElementById('sg-mode').innerHTML = ['light', 'dark'].map((m) => `<button data-m="${m}" aria-pressed="${root.dataset.mode === m}">${icon(m === 'light' ? 'sun' : 'moon', { size: 18 })}</button>`).join('');
}
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-t]'), m = e.target.closest('[data-m]');
  if (t) root.dataset.theme = t.dataset.t;
  if (m) root.dataset.mode = m.dataset.m;
  if (t || m) bar();
  const chk = e.target.closest('.check');
  if (chk) { const on = chk.getAttribute('aria-pressed') !== 'true'; chk.setAttribute('aria-pressed', on); chk.closest('.row').classList.toggle('is-done', on); }
});

const ring = (pct, label, color = 'var(--primary)', size = 76) => {
  const r = 42, c = 2 * Math.PI * r;
  return `<div class="ring" style="--size:${size}px;--ring:${color}"><svg viewBox="0 0 100 100"><circle class="ring__track" cx="50" cy="50" r="${r}" fill="none" stroke-width="11"/><circle class="ring__bar" cx="50" cy="50" r="${r}" fill="none" stroke-width="11" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct)}"/></svg><div class="ring__label">${label}</div></div>`;
};
const bill = (emoji, name, sub, amt, done) => `<div class="row${done ? ' is-done' : ''}"><div class="row__icon">${emoji}</div><div class="row__main"><div class="row__title">${name}</div><div class="row__sub">${sub}</div></div><div class="row__end num">${amt}</div><button class="check" aria-pressed="${done}" aria-label="Paid">${icon('check')}</button></div>`;
const week = [['S', 'yes'], ['M', 'yes'], ['T', 'rest'], ['W', 'yes'], ['T', 'yes'], ['F', ''], ['S', 'today']];

document.getElementById('sg').innerHTML = `
<header class="topbar">
  <div class="brand"><span class="brand__mark">${icon('sprout')}</span></div>
  <div class="topbar__title"><div class="topbar__hello">Good morning</div><h1>Your money, calm</h1></div>
  <button class="icon-btn" aria-label="Settings">${icon('settings')}</button>
</header>

<section class="hero" aria-label="Safe to spend">
  <div class="hero__label">${icon('wallet', { size: 18 })} Safe to spend until payday</div>
  <div class="hero__num">$412<small>.50</small></div>
  <div class="hero__sub">About $58 a day · 7 days to payday (Fri, Dec 18)</div>
  <div class="battery"><div class="battery__track"><div class="battery__fill" style="width:62%"></div></div>
  <div class="battery__meta"><span>62% of this paycheck left</span><span>$2,100 in</span></div></div>
  <div class="hero__foot"><span class="chip">${icon('bill')} 2 bills left</span><span class="chip">${icon('leaf')} $150 to savings</span></div>
</section>

<div class="sg-section">Buttons</div>
<div class="cluster">
  <button class="btn btn--primary">${icon('plus')} Log spend</button>
  <button class="btn btn--soft">Plan paycheck</button>
  <button class="btn btn--accent">Park it</button>
  <button class="btn btn--ghost">Skip</button>
</div>

<div class="sg-section">Chips</div>
<div class="cluster">
  <span class="chip chip--good"><i class="dot"></i>On track</span>
  <span class="chip chip--attention"><i class="dot"></i>Due tomorrow</span>
  <span class="chip chip--info">Bonus paycheck</span>
  <span class="chip chip--accent">${icon('sparkle')} 5-day streak</span>
  <button class="chip is-on">This paycheck</button>
  <button class="chip">This month</button>
</div>
<div class="seg" role="group" aria-label="Payoff method"><button aria-pressed="true">Snowball</button><button aria-pressed="false">Avalanche</button><button aria-pressed="false">Custom</button></div>

<section class="card">
  <div class="card__head"><div class="card__title">Bills this paycheck</div><button class="card__link">See all</button></div>
  <div class="list">
    ${bill('🏠', 'Rent', 'Due Jan 1 · autopay', '$1,400', true)}
    ${bill('📱', 'Phone', 'Due Dec 15', '$45.00', false)}
    ${bill('🎬', 'Streaming', 'Due Dec 16 · subscription', '$15.49', false)}
  </div>
</section>

<div class="grid2">
  <section class="card stack-sm">
    <div class="spread">${ring(0.68, '68%')}<div class="jar">${ART.jar(14, 20)}</div></div>
    <div class="card__title">Christmas 2027</div>
    <div class="small muted">$408 of $600 · $20 a paycheck</div>
  </section>
  <section class="card stack-sm">
    <div class="card__title">Debt-free</div>
    <div class="num" style="font-size:var(--fs-xl);color:var(--primary);white-space:nowrap">Oct 2029</div>
    <div class="progress"><i style="width:34%"></i></div>
    <div class="small muted">34% paid off · $2,940 interest saved</div>
  </section>
</div>

<section class="card">
  <div class="card__head"><div class="card__title">No-spend days</div><span class="chip chip--accent">1 rest day used</span></div>
  <div class="week">${week.map(([d, s]) => `<div class="week__day"><div class="week__dot ${s === 'yes' ? 'is-yes' : s === 'rest' ? 'is-rest' : s === 'today' ? 'is-today' : ''}">${s === 'yes' ? '✓' : s === 'rest' ? '☾' : ''}</div>${d}</div>`).join('')}</div>
</section>

<div class="sg-section">Quick log</div>
<section class="sheet sheet--static" aria-label="Quick log">
  <div class="sheet__grip"></div>
  <div class="keypad__display"><div class="keypad__amount"><span class="cur">$</span>12.40</div><div class="small muted">Groceries · today</div></div>
  <div class="cats" style="margin-bottom:var(--s3)">
    <button class="cat" aria-pressed="true"><span class="cat__emoji">🛒</span>Groceries</button>
    <button class="cat" aria-pressed="false"><span class="cat__emoji">🍜</span>Eating out</button>
    <button class="cat" aria-pressed="false"><span class="cat__emoji">🚗</span>Transport</button>
    <button class="cat" aria-pressed="false"><span class="cat__emoji">🎈</span>Fun</button>
  </div>
  <div class="keypad__grid">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0'].map((k) => `<button class="key">${k}</button>`).join('')}<button class="key" aria-label="Delete">${icon('backspace')}</button></div>
  <button class="btn btn--primary btn--block" style="margin-top:var(--s3)">${icon('check')} Save</button>
</section>

<div class="sg-section">Notes, forms, states</div>
<div class="note note--attention">${icon('info')}<div><b>$60 over this paycheck.</b> That happens. Move $60 from Christmas 2027, or save $40 less this time?</div></div>
<div class="note note--good">${icon('heart')}<div>You waited 48 hours and let it go. <b>$49.99</b> stayed with you.</div></div>
<div class="field"><label class="label" for="sg-amt">Usual paycheck</label><input id="sg-amt" class="input" inputmode="decimal" placeholder="$0.00" value="$2,100.00"><span class="hint">After tax. You can change it anytime.</span></div>
<label class="spread card card--flat"><span><b>Low-stim mode</b><br><span class="small muted">Flat colours, no motion</span></span><span class="toggle"><input type="checkbox" checked><span></span></span></label>
<section class="unlock">
  <div class="unlock__lock">${icon('lock')}</div>
  <h3>Debt payoff is in the Full app</h3>
  <p class="small muted">See your debt-free date, snowball or avalanche.</p>
  <button class="btn btn--primary btn--sm">See the Full app</button>
</section>
<section class="card empty">${ART.calendar}<h3>No bills yet</h3><p class="small muted">Add rent, phone and subscriptions once. They repeat on their own.</p><button class="btn btn--soft btn--sm">${icon('plus')} Add a bill</button></section>
<div><div class="toast toast--static">${icon('check', { size: 18 })} Saved $12.40 to Groceries <button>Undo</button></div></div>

<nav class="tabbar tabbar--static" aria-label="Main">
  <a class="tab" aria-current="page" href="#">${icon('home')}Home</a>
  <a class="tab" href="#">${icon('plan')}Plan</a>
  <button class="fab" aria-label="Log spend">${icon('plus')}</button>
  <a class="tab" href="#">${icon('goals')}Goals</a>
  <a class="tab" href="#">${icon('more')}More</a>
</nav>`;
bar();
document.fonts.ready.then(() => document.body.dataset.ready = '1');
