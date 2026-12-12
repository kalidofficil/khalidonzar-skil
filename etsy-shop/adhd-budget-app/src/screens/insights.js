// Insights: this paycheck vs last, where the money went (donut), month in review with "Save as image".
import { S } from '../core/store.js';
import { today } from '../core/bus.js';
import { byCategory, periodCompare, monthReview } from '../engine/insights.js';
import { periodFor } from '../engine/safeToSpend.js';
import { addDays, parts } from '../engine/dates.js';
import { sum } from '../engine/money.js';
import { icon, esc, money, topbar, monthName, isFull, unlock, bar } from '../ui/kit.js';
import { toast } from '../ui/overlay.js';
import { APP_NAME } from '../config.js';

export const title = 'Insights';
export const tab = 'more';

function donut(items, total) {
  const R = 52, C = 2 * Math.PI * R;
  let off = 0;
  const segs = items.map((x, i) => {
    const len = total ? (x.amount / total) * C : 0;
    const s = `<circle cx="70" cy="70" r="${R}" fill="none" stroke="var(--chart-${(i % 6) + 1})" stroke-width="22" stroke-dasharray="${Math.max(0, len - 2).toFixed(2)} ${C.toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}"/>`;
    off += len;
    return s;
  }).join('');
  return `<svg viewBox="0 0 140 140" class="donut" role="img" aria-label="Spending by category"><g transform="rotate(-90 70 70)"><circle cx="70" cy="70" r="${R}" fill="none" stroke="var(--surface-2)" stroke-width="22"/>${segs}</g>
    <text x="70" y="66" text-anchor="middle" class="donut__t">${esc(money(total, { whole: true }))}</text><text x="70" y="84" text-anchor="middle" class="donut__s">spent</text></svg>`;
}

export function render({ st, day }) {
  const head = topbar('Insights', { back: 'more', sub: 'Gentle numbers, no judging' });
  if (!isFull()) return head + unlock('Insights are in the Full app', 'Compare paychecks, see where the money went, and get a month in review you can save as an image.');
  const c = periodCompare(st, day);
  const period = periodFor(st, day);
  const cats = byCategory(st.tx, st.categories, period.start, day);
  const top = cats.slice(0, 5);
  const rest = sum(cats.slice(5), (x) => x.amount);
  const items = rest ? [...top, { cat: { name: 'Other', emoji: '•' }, amount: rest }] : top;
  const total = sum(items, (x) => x.amount);
  const m = monthReview(st, day);
  const max = Math.max(c.current, c.previous, 1);
  return `${head}
  <section class="card"><div class="card__title">This paycheck so far</div>
    <div class="compare"><div><span class="small muted">Now</span><b class="num">${money(c.current, { whole: true })}</b>${bar(c.current / max)}</div><div><span class="small muted">Same days last paycheck</span><b class="num muted">${money(c.previous, { whole: true })}</b>${bar(c.previous / max, 'accent')}</div></div>
    <p class="small" style="margin-top:var(--s3)">${c.previous ? (c.diff <= 0 ? `<b class="good">${money(-c.diff)} less</b> than last time. Quietly winning.` : `${money(c.diff)} more than last time. Still plenty of paycheck left to even out.`) : 'Next paycheck you\'ll see a comparison here.'}</p></section>
  <section class="card"><div class="card__title" style="margin-bottom:var(--s3)">Where it went</div>
    ${items.length ? `<div class="donut-wrap">${donut(items, total)}<div class="donut-legend">${items.map((x, i) => `<div><i style="background:var(--chart-${(i % 6) + 1})"></i><span>${esc(x.cat.emoji)} ${esc(x.cat.name)}</span><b class="num">${money(x.amount, { whole: true })}</b></div>`).join('')}</div></div>` : '<p class="small muted">Log a few spends and this fills in.</p>'}</section>
  <section class="card review" id="review"><div class="spread"><div class="card__title">${monthName(parts(day).m)} in review</div><button class="btn btn--soft btn--sm" data-act="review-image">${icon('download')} Save as image</button></div>
    <div class="stats" style="margin-top:var(--s3)">
      <div class="stat"><span>Money in</span><b>${money(m.income, { whole: true })}</b></div>
      <div class="stat"><span>Spent</span><b>${money(m.spent, { whole: true })}</b></div>
      <div class="stat"><span>Saved</span><b class="good">${money(m.saved, { whole: true })}</b></div>
      <div class="stat"><span>Debt paid</span><b class="good">${money(m.debtPaid, { whole: true })}</b></div>
      <div class="stat"><span>Bills paid</span><b>${m.billsPaid}</b></div>
      <div class="stat"><span>No-spend days</span><b>${m.noSpendDays}</b></div>
    </div>
    ${m.adhdTax ? `<p class="small muted" style="margin-top:var(--s3)">ADHD tax: ${money(m.adhdTax)}. Just a number to learn from.</p>` : ''}</section>`;
}

/** Draws the month in review on a canvas and downloads it as a PNG. */
function reviewImage() {
  const st = S.state, day = today();
  const m = monthReview(st, day);
  const css = getComputedStyle(document.documentElement);
  const v = (n) => css.getPropertyValue(n).trim();
  const W = 1080, H = 1350, cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const grad = g.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, v('--hero-a')); grad.addColorStop(1, v('--hero-b'));
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  const font = (w, s) => `${w} ${s}px Nunito, system-ui, sans-serif`;
  g.fillStyle = v('--hero-ink');
  g.font = font(800, 40); g.fillText(APP_NAME, 80, 120);
  g.font = font(800, 92); g.fillText(`${monthName(parts(day).m)} ${parts(day).y}`, 80, 250);
  g.font = font(700, 40); g.fillText('My month in review', 80, 315);
  const stats = [['Money in', money(m.income, { whole: true })], ['Spent', money(m.spent, { whole: true })], ['Saved', money(m.saved, { whole: true })], ['Debt paid', money(m.debtPaid, { whole: true })], ['Bills paid', String(m.billsPaid)], ['No-spend days', String(m.noSpendDays)]];
  stats.forEach(([l, val], i) => {
    const x = 80 + (i % 2) * 470, y = 400 + Math.floor(i / 2) * 250;
    g.fillStyle = v('--surface'); g.globalAlpha = 0.85;
    g.beginPath(); g.roundRect(x, y, 440, 210, 36); g.fill(); g.globalAlpha = 1;
    g.fillStyle = v('--text-muted'); g.font = font(800, 34); g.fillText(l, x + 40, y + 70);
    g.fillStyle = v('--text'); g.font = font(800, 76); g.fillText(val, x + 40, y + 160);
  });
  g.fillStyle = v('--hero-ink'); g.font = font(700, 36); g.fillText('Small wins count. 🌱', 80, H - 110);
  const a = document.createElement('a');
  a.href = cv.toDataURL('image/png'); a.download = `month-in-review-${day.slice(0, 7)}.png`;
  document.body.appendChild(a); a.click(); a.remove();
  toast('Image saved');
}

export const actions = { 'review-image': () => reviewImage() };
