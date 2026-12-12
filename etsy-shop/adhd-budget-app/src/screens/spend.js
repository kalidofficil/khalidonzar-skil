// Transactions: search, filter chips, edit, split, delete with undo, CSV import (map columns once) and export.
import { S, put, remove, byId } from '../core/store.js';
import { refresh, today } from '../core/bus.js';
import { periodFor } from '../engine/safeToSpend.js';
import { startOfMonth, addDays, isIso } from '../engine/dates.js';
import { sum, toCents } from '../engine/money.js';
import { icon, esc, money, dateLabel, topbar, subnav, empty, ART, moneyField, field, toggleRow, relDay } from '../ui/kit.js';
import { openSheet, updateSheet, closeSheet, toast } from '../ui/overlay.js';
import { readMoney } from './shared.js';

export const title = 'Spending';
export const SPEND_NAV = [['spend', 'Transactions'], ['spend/categories', 'Categories'], ['spend/park', 'Park it']];
let f = { range: 'period', cat: null, q: '' };

const catOf = (id) => S.state.categories.find((c) => c.id === id);
function txLabel(t) {
  if (t.splits && t.splits.length) return t.splits.map((s) => (catOf(s.catId) || {}).emoji || '✨').join(' ');
  return (catOf(t.catId) || {}).emoji || (t.amount < 0 ? '↩️' : '✨');
}

function list(st, day) {
  const period = periodFor(st, day);
  const from = f.range === 'period' ? period.start : f.range === 'month' ? startOfMonth(day) : '0000-00-00';
  const q = f.q.trim().toLowerCase();
  const rows = st.tx.filter((t) => t.date >= from && t.date <= day)
    .filter((t) => !f.cat || t.catId === f.cat || (t.splits || []).some((s) => s.catId === f.cat))
    .filter((t) => !q || (t.note || '').toLowerCase().includes(q) || ((catOf(t.catId) || {}).name || '').toLowerCase().includes(q) || String(t.amount / 100).includes(q))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  return { rows, from };
}

export function render({ st, day }) {
  const { rows } = list(st, day);
  const total = sum(rows, (t) => t.amount);
  const byDay = {};
  for (const t of rows) (byDay[t.date] = byDay[t.date] || []).push(t);
  const cats = st.categories.filter((c) => !c.archived);
  const groups = Object.entries(byDay).map(([d, ts]) => `<div class="day-group"><div class="day-group__head"><b>${d === day ? 'Today' : d === addDays(day, -1) ? 'Yesterday' : dateLabel(d)}</b><span class="num small muted">${money(sum(ts, (t) => t.amount))}</span></div>
    <div class="list">${ts.map((t) => `<button class="row row--link" data-act="tx-edit" data-id="${t.id}"><div class="row__icon">${esc(txLabel(t))}</div><div class="row__main"><div class="row__title">${esc(t.note || (t.splits ? 'Split' : (catOf(t.catId) || {}).name || (t.amount < 0 ? 'Refund' : 'Spend')))}</div><div class="row__sub">${t.splits ? t.splits.map((s) => esc((catOf(s.catId) || {}).name || '')).join(' + ') : esc((catOf(t.catId) || {}).name || '')}${t.source === 'csv' ? ' · imported' : ''}</div></div><div class="row__end num${t.amount < 0 ? ' good' : ''}">${t.amount < 0 ? '+' + money(-t.amount) : money(t.amount)}</div></button>`).join('')}</div></div>`).join('');
  return `${topbar('Spend', { sub: 'Every spend in one place', end: `<button class="icon-btn" data-act="csv-menu" aria-label="Import or export CSV">${icon('arrows')}</button>` })}
  <div>${subnav(SPEND_NAV, 'spend')}</div>
  <div class="search"><span>${icon('search', { size: 18 })}</span><input class="input" type="search" placeholder="Search notes, categories, amounts" value="${esc(f.q)}" data-change="tx-search" aria-label="Search"></div>
  <div class="tabs">${[['period', 'This paycheck'], ['month', 'This month'], ['all', 'Everything']].map(([v, l]) => `<button class="chip${f.range === v ? ' is-on' : ''}" data-act="tx-range" data-v="${v}">${l}</button>`).join('')}</div>
  <div class="tabs">${cats.map((c) => `<button class="chip${f.cat === c.id ? ' is-on' : ''}" data-act="tx-cat" data-v="${c.id}">${esc(c.emoji)} ${esc(c.name)}</button>`).join('')}</div>
  ${rows.length ? `<div class="spread small"><span class="muted">${rows.length} ${rows.length === 1 ? 'spend' : 'spends'}</span><b class="num">${money(total)}</b></div><section class="card">${groups}</section>`
    : `<section class="card">${empty({ art: ART.coins, title: f.q || f.cat ? 'Nothing matches' : 'No spends yet', text: f.q || f.cat ? 'Try another filter.' : 'Tap Spent whenever money leaves. Three taps, done.', action: f.q || f.cat ? '' : 'Log a spend', act: 'quick-log' })}</section>`}`;
}

// ---------- edit ----------
function txForm(t) {
  const cats = S.state.categories.filter((c) => !c.archived);
  const opt = (sel) => cats.map((c) => `<option value="${c.id}" ${c.id === sel ? 'selected' : ''}>${esc(c.emoji)} ${esc(c.name)}</option>`).join('');
  const split = t.splits && t.splits.length ? t.splits : null;
  const refund = t.amount < 0;
  return `<h2>Edit ${refund ? 'refund' : 'spend'}</h2>
  <form class="stack-sm" data-form="tx-save"><input type="hidden" name="id" value="${t.id}">
    <div class="grid2">${moneyField('amount', refund ? 'Refund' : 'Amount', Math.abs(t.amount))}${field('Date', `<input class="input" type="date" name="date" value="${t.date}" max="${today()}" required>`)}</div>
    ${field('Note', `<input class="input" name="note" value="${esc(t.note || '')}" maxlength="80" placeholder="What was it?">`)}
    ${refund ? '' : `${toggleRow('split', 'Split between 2 categories', 'Like a store run with food and pet things', !!split)}
    <div class="split-box"${split ? '' : ' hidden'}><div class="grid2">${field('First', `<select class="input" name="cat1">${opt(split ? split[0].catId : t.catId)}</select>`)}${moneyField('amt1', 'Amount', split ? split[0].amount : t.amount)}</div>
    <div class="grid2">${field('Second', `<select class="input" name="cat2">${opt(split && split[1] ? split[1].catId : 'other')}</select>`)}${moneyField('amt2', 'Amount', split && split[1] ? split[1].amount : 0)}</div></div>
    <div class="one-cat"${split ? ' hidden' : ''}>${field('Category', `<select class="input" name="catId">${opt(t.catId)}</select>`)}</div>`}
    <div class="form-actions"><button type="button" class="btn btn--danger-soft" data-act="tx-del" data-id="${t.id}" aria-label="Delete">${icon('trash')}</button><button class="btn btn--primary">${icon('check')} Save</button></div>
  </form>`;
}

// ---------- CSV ----------
function parseCsv(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',' || c === ';' || c === '\t') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((x) => x.trim()));
}
function toIsoDate(s) {
  s = String(s || '').trim();
  let m;
  if ((m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/))) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
  if ((m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})/))) {
    const y = m[3].length === 2 ? '20' + m[3] : m[3];
    const us = (S.state.settings.locale || 'en-US') === 'en-US';
    const [mo, d] = us ? [m[1], m[2]] : [m[2], m[1]];
    return `${y}-${mo.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }
  return null;
}
let csv = null;
const guess = (head, words) => Math.max(0, head.findIndex((h) => words.some((w) => h.toLowerCase().includes(w))));
function csvStep() {
  const head = csv.rows[0];
  const opt = (sel) => head.map((h, i) => `<option value="${i}" ${i === sel ? 'selected' : ''}>${esc(h || `Column ${i + 1}`)}</option>`).join('');
  return `<h2>Import from your bank</h2><p class="small muted">${csv.rows.length - 1} rows found. Tell us which column is which. We remember it for next time.</p>
  <form class="stack-sm" data-form="csv-import">
    ${field('Date', `<select class="input" name="date">${opt(csv.map.date)}</select>`)}
    ${field('Amount', `<select class="input" name="amount">${opt(csv.map.amount)}</select>`)}
    ${field('Description', `<select class="input" name="desc">${opt(csv.map.desc)}</select>`)}
    ${field('Spends in the file are', `<select class="input" name="sign"><option value="neg" ${csv.map.sign === 'neg' ? 'selected' : ''}>Negative numbers (−12.40)</option><option value="pos" ${csv.map.sign === 'pos' ? 'selected' : ''}>Positive numbers (12.40)</option></select>`)}
    <p class="small muted">Money in is skipped. Rows already imported are skipped too.</p>
    <button class="btn btn--primary btn--block">${icon('download')} Import</button></form>`;
}

function download(name, text, type = 'text/csv') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
export { download };

export const actions = {
  'tx-range': (el) => { f.range = el.dataset.v; refresh(); },
  'tx-cat': (el) => { f.cat = f.cat === el.dataset.v ? null : el.dataset.v; refresh(); },
  'tx-edit': (el) => {
    openSheet(txForm(byId('tx', el.dataset.id)), { label: 'Edit spend' });
    const box = document.querySelector('#sheet-root [name="split"]');
    if (box) box.addEventListener('change', () => { document.querySelector('.split-box').hidden = !box.checked; document.querySelector('.one-cat').hidden = box.checked; });
  },
  'tx-del': async (el) => {
    const old = await remove('tx', el.dataset.id);
    closeSheet(); refresh();
    toast('Spend deleted', { undo: async () => { await put('tx', old); refresh(); } });
  },
  'csv-menu': () => openSheet(`<h2>Bank files (CSV)</h2><p class="small muted">Import spends from your bank's CSV download, or export everything to open in a spreadsheet.</p>
    <label class="choice"><span class="choice__emoji">📥</span><span class="grow"><b>Import a CSV</b><span class="small muted">From your bank's website</span></span><input type="file" accept=".csv,text/csv" data-change="csv-file" class="sr-only">${icon('next')}</label>
    <button class="choice" data-act="csv-export"><span class="choice__emoji">📤</span><span class="grow"><b>Export spends</b><span class="small muted">A CSV file for Excel or Sheets</span></span>${icon('next')}</button>`, { label: 'CSV' }),
  'csv-export': () => {
    const lines = [['Date', 'Amount', 'Category', 'Note']];
    for (const t of [...S.state.tx].sort((a, b) => (a.date < b.date ? -1 : 1))) {
      const parts = t.splits && t.splits.length ? t.splits.map((s) => [s.amount, (catOf(s.catId) || {}).name || '']) : [[t.amount, (catOf(t.catId) || {}).name || '']];
      for (const [amt, cat] of parts) lines.push([t.date, (amt / 100).toFixed(2), cat, t.note || '']);
    }
    download(`quietwins-spends-${today()}.csv`, lines.map((r) => r.map((c) => /[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : c).join(',')).join('\n'));
    closeSheet(); toast('Exported');
  }
};

export const forms = {
  'tx-save': async (d) => {
    const t = byId('tx', d.id);
    const amount = readMoney(d.amount);
    if (amount == null || amount <= 0 || !isIso(d.date)) { toast('Check the amount and date'); return; }
    const rec = { ...t, date: d.date, note: d.note.trim() };
    if (t.amount < 0) rec.amount = -amount;
    else if (d.split) {
      const a1 = readMoney(d.amt1) || 0, a2 = readMoney(d.amt2) || 0;
      if (a1 + a2 !== amount) { toast(`The two parts need to add up to ${money(amount)}`); return; }
      rec.amount = amount; rec.splits = [{ catId: d.cat1, amount: a1 }, { catId: d.cat2, amount: a2 }].filter((s) => s.amount > 0); rec.catId = null;
    } else { rec.amount = amount; rec.catId = d.catId; delete rec.splits; }
    await put('tx', rec);
    closeSheet(); refresh(); toast('Saved');
  },
  'csv-import': async (d) => {
    const map = { date: Number(d.date), amount: Number(d.amount), desc: Number(d.desc), sign: d.sign };
    await put('csvMaps', { bankKey: csv.key, ...map });
    const seen = new Set(S.state.tx.map((t) => t.importKey).filter(Boolean));
    let added = 0, skipped = 0;
    for (const r of csv.rows.slice(1)) {
      const date = toIsoDate(r[map.date]);
      let amt = toCents(r[map.amount]);
      if (!date || amt == null) { skipped++; continue; }
      if (map.sign === 'neg') amt = -amt;
      if (amt <= 0) { skipped++; continue; }
      const note = String(r[map.desc] || '').trim().slice(0, 80);
      const key = `${date}|${amt}|${note}`;
      if (seen.has(key)) { skipped++; continue; }
      seen.add(key);
      await put('tx', { date, amount: amt, catId: 'other', note, source: 'csv', importKey: key });
      added++;
    }
    csv = null; closeSheet(); refresh();
    toast(`${added} spends imported${skipped ? `, ${skipped} skipped` : ''}. They are in "Other" until you sort them.`, { ms: 7000 });
  }
};

export const changes = {
  'tx-search': (el) => { f.q = el.value; refresh(); const s = document.querySelector('.search input'); if (s) { s.focus(); s.setSelectionRange(s.value.length, s.value.length); } },
  'csv-file': async (el) => {
    const file = el.files && el.files[0];
    if (!file) return;
    const rows = parseCsv(await file.text());
    if (rows.length < 2) { toast('That file looks empty'); return; }
    const key = rows[0].map((h) => h.trim().toLowerCase()).join('|');
    const saved = S.state.csvMaps.find((m) => m.bankKey === key);
    csv = { rows, key, map: saved || { date: guess(rows[0], ['date', 'posted']), amount: guess(rows[0], ['amount', 'debit', 'value']), desc: guess(rows[0], ['desc', 'memo', 'payee', 'name', 'details']), sign: 'neg' } };
    updateSheet(csvStep());
  }
};
