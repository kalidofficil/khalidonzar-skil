// Quick log: tap 1 the amount, tap 2 the category, tap 3 Save. Also logs money in.
import { S, put, remove, undoRemove } from '../core/store.js';
import { refresh, today } from '../core/bus.js';
import { toCents, currencySymbol } from '../engine/money.js';
import { addDays } from '../engine/dates.js';
import { safeToSpend } from '../engine/safeToSpend.js';
import { icon, esc, money, dateLabel } from '../ui/kit.js';
import { openSheet, updateSheet, closeSheet, toast, sheetOpen } from '../ui/overlay.js';
import { giveCoin } from './shared.js';

const IN_KINDS = [['paycheck', 'Paycheck', '💼'], ['side', 'Side money', '🪴'], ['refund', 'Refund', '↩️'], ['gift', 'Gift', '🎁']];
let ql = null;

function recentCats() {
  const cats = S.state.categories.filter((c) => !c.archived).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const last = {};
  for (const t of S.state.tx) if (t.catId && (!last[t.catId] || t.date > last[t.catId])) last[t.catId] = t.date;
  return [...cats].sort((a, b) => (last[b.id] || '').localeCompare(last[a.id] || '')).slice(0, 8);
}

function display() {
  const sym = currencySymbol(S.state.settings.currency, S.state.settings.locale);
  const [w, f] = ql.amount.split('.');
  const whole = (w || '0').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `<span class="cur">${esc(sym)}</span>${whole}${ql.amount.includes('.') ? '.' + (f || '') : ''}${ql.amount ? '' : '<span class="keypad__ph">.00</span>'}`;
}

function body() {
  const cents = toCents(ql.amount || '0') || 0;
  const spend = ql.kind === 'spend';
  const r = safeToSpend(S.state, today());
  const after = r.safe - cents;
  const cats = spend
    ? recentCats().map((c) => `<button class="cat" data-act="ql-cat" data-id="${c.id}" aria-pressed="${ql.catId === c.id}"><span class="cat__emoji">${esc(c.emoji)}</span>${esc(c.name)}</button>`).join('')
    : IN_KINDS.map(([id, n, e]) => `<button class="cat" data-act="ql-cat" data-id="${id}" aria-pressed="${ql.catId === id}"><span class="cat__emoji">${e}</span>${n}</button>`).join('');
  const dateChips = [[today(), 'Today'], [addDays(today(), -1), 'Yesterday'], [addDays(today(), -2), dateLabel(addDays(today(), -2), { weekday: true }).split(',')[0]]];
  return `<div class="seg" role="group" aria-label="Spent or money in"><button data-act="ql-kind" data-k="spend" aria-pressed="${spend}">Spent</button><button data-act="ql-kind" data-k="in" aria-pressed="${!spend}">Money in</button></div>
  <div class="keypad__display" aria-live="polite"><div class="keypad__amount${spend ? '' : ' good'}">${display()}</div>
    <div class="small muted">${spend ? (cents ? `Leaves ${money(Math.max(0, after))} safe to spend${after < 0 ? ` (${money(-after)} over)` : ''}` : 'What did it cost?') : 'Adds to this paycheck'}</div></div>
  <div class="cats">${cats}</div>
  <div class="keypad__grid">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0'].map((k) => `<button class="key" data-act="ql-key" data-k="${k}">${k}</button>`).join('')}<button class="key" data-act="ql-key" data-k="del" aria-label="Delete">${icon('backspace')}</button></div>
  <details class="ql-more" ${ql.moreOpen ? 'open' : ''}><summary data-act="ql-more">${icon('edit', { size: 16 })} Note or date</summary>
    <div class="stack-sm" style="margin-top:var(--s2)"><div class="cluster">${dateChips.map(([d, l]) => `<button class="chip${ql.date === d ? ' is-on' : ''}" data-act="ql-date" data-d="${d}">${l}</button>`).join('')}<input class="input input--date" type="date" value="${ql.date}" max="${today()}" data-change="ql-date" aria-label="Pick a date"></div>
    <input class="input" id="ql-note" placeholder="${spend ? 'Note, like Coffee with Jo' : 'Note, like Paycheck from work'}" value="${esc(ql.note)}" maxlength="80"></div></details>
  <button class="btn btn--primary btn--block ql-save" data-act="ql-save" ${cents > 0 ? '' : 'disabled'}>${icon('check')} ${cents > 0 ? `Save ${money(cents)}` : 'Save'}</button>`;
}

function redraw() { const n = document.getElementById('ql-note'); if (n) ql.note = n.value; updateSheet(body()); }

export function openQuickLog(kind = 'spend') {
  ql = { kind, amount: '', catId: null, date: today(), note: '', moreOpen: false };
  openSheet(body(), { label: kind === 'spend' ? 'Log a spend' : 'Log money in' });
}

function key(k) {
  let a = ql.amount;
  if (k === 'del') a = a.slice(0, -1);
  else if (k === '.') { if (!a.includes('.')) a = (a || '0') + '.'; }
  else {
    const [w, f] = a.split('.');
    if (f !== undefined && f.length >= 2) return;
    if (f === undefined && (w || '').length >= 7) return;
    a = a === '0' ? k : a + k;
  }
  ql.amount = a;
  redraw();
}

async function save() {
  const cents = toCents(ql.amount || '0') || 0;
  if (cents <= 0) return;
  const n = document.getElementById('ql-note');
  const note = n ? n.value.trim() : ql.note;
  let rec, store, label;
  if (ql.kind === 'spend') {
    const cat = S.state.categories.find((c) => c.id === ql.catId) || S.state.categories.find((c) => c.id === 'other');
    store = 'tx';
    rec = await put('tx', { date: ql.date, amount: cents, catId: cat ? cat.id : null, note, source: 'manual' });
    label = `${money(cents)} · ${esc(cat ? cat.name : 'Spend')}`;
  } else {
    const kind = ql.catId || 'paycheck';
    if (kind === 'refund') {
      store = 'tx';
      rec = await put('tx', { date: ql.date, amount: -cents, catId: null, note: note || 'Refund', source: 'manual' });
    } else {
      store = 'income';
      rec = await put('income', { date: ql.date, amount: cents, kind: kind === 'gift' ? 'side' : kind, note });
    }
    label = `${money(cents)} in`;
  }
  let coin = '';
  if (ql.kind === 'spend' && ql.date === today() && !S.state.checkins[today()]) {
    await put('checkins', { date: today(), answer: 'logged', at: Date.now() });
    coin = await giveCoin('checkin');
  }
  closeSheet(true);
  refresh();
  if (navigator.vibrate && !S.state.settings.reduceMotion) navigator.vibrate(10);
  toast(`Saved ${label}${coin}`, { undo: async () => { await remove(store, rec.id); refresh(); toast('Removed'); } });
}

export const actions = {
  'quick-log': () => openQuickLog('spend'),
  'log-in': () => openQuickLog('in'),
  'ql-key': (el) => key(el.dataset.k),
  'ql-cat': (el) => { ql.catId = el.dataset.id; redraw(); },
  'ql-kind': (el) => { ql.kind = el.dataset.k; ql.catId = null; redraw(); },
  'ql-date': (el) => { ql.date = el.dataset.d; ql.moreOpen = true; redraw(); },
  'ql-more': (el, e) => { e.preventDefault(); ql.moreOpen = !ql.moreOpen; redraw(); },
  'ql-save': () => save()
};
export const changes = {
  'ql-date': (el) => { if (el.value && el.value <= today()) { ql.date = el.value; ql.moreOpen = true; redraw(); } }
};

// Keyboard on laptops: type digits, Backspace, Enter.
document.addEventListener('keydown', (e) => {
  if (!ql || !sheetOpen() || !document.querySelector('.keypad__grid')) return;
  if (e.target.matches('input, textarea, select')) return;
  if (/^[0-9.]$/.test(e.key)) { e.preventDefault(); key(e.key); }
  else if (e.key === 'Backspace') { e.preventDefault(); key('del'); }
  else if (e.key === 'Enter') { e.preventDefault(); save(); }
});
