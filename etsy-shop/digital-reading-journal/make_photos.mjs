// Etsy listing photos for the QuietWins Reading Journal, made from the real journal pages.
//   node make_photos.mjs           all photos
//   node make_photos.mjs 01 03     only some
// Output: listing-photos/NN-name.jpg, 3000 x 2250 (4:3). Every page shown is a real spread rendered from the
// same HTML as the PDF; some are filled in with sample handwriting (public-domain classics only).
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildHtml, THEMES } from './build.mjs';
import { tablet, card, callout, ic, kick, title, em, lead, pill, photo, abs, FONTS, P, W, H } from '../adhd-digital-planner-2027/make_photos.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = fileURLToPath(new URL('./', import.meta.url));
// Edition config. The defaults make the original 5-colour listing photos; make_photos_dark.mjs swaps them.
export const E = { out: 'listing-photos/', th: {}, text: {} };
const TH = (key, def) => E.th[key] ?? def;
const TX = (key, def) => E.text[key] ?? def;
const HW_INK = { midnight: '#F3DDB0', forest: '#DDF0D2', espresso: '#F6D6B4' };
const SHELF_COLS = {
  midnight: ['#E8C47E', '#8E9CC2', '#5C6F9E', '#CBD3EA', '#7FA58C', '#C98F6A'],
  forest: ['#B5DBA5', '#7FAF8E', '#D9C48A', '#E7B7A0', '#5E8A6E', '#CFE2D3'],
  espresso: ['#E6AA6E', '#B48D71', '#E7D4C4', '#9C6A4A', '#C9A46E', '#9DBFA6']
};

// ---------- handwriting helpers, run inside the page ----------
export const HW_JS = `
window.HW = (() => {
  const ink = () => getComputedStyle(document.documentElement).getPropertyValue('--hw').trim() || '#33264F';
  const span = (t, st = '') => { const s = document.createElement('span'); s.className = 'hw'; s.textContent = t; s.style.cssText = st; return s; };
  const $ = (s) => document.querySelector(s);
  const boxOf = (scope, label) => [...$(scope).querySelectorAll('.box')].find((b) => (b.querySelector('.bl')?.textContent || '').trim().toLowerCase() === label.toLowerCase());
  const tickSvg = () => '<svg viewBox="0 0 24 24" width="22" height="22" style="margin:-5px 0 0 -2px"><path d="M4 12.5l5 5L20 6" fill="none" stroke="' + ink() + '" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  return {
    fld(scope, label, t) { const f = [...$(scope).querySelectorAll('.fld')].find((x) => x.textContent.trim().toLowerCase() === label.toLowerCase()); f.appendChild(span(t, 'margin-left:12px;text-transform:none;letter-spacing:0')); },
    ln(scope, label, texts, gap = 32) { const l = boxOf(scope, label).querySelector('.ln, .dots'); l.style.position = 'relative'; texts.forEach((t, k) => { if (t) l.appendChild(span(t, 'position:absolute;left:4px;top:' + (k * gap + gap - 32) + 'px')); }); },
    ck(scope, label, texts, ticks = []) { const rows = boxOf(scope, label).querySelectorAll('.ck'); texts.forEach((t, k) => { if (t) rows[k].appendChild(span(t)); if (ticks[k]) rows[k].querySelector('i').innerHTML = tickSvg(); }); },
    chips(scope, label, words) { boxOf(scope, label).querySelectorAll('.cp').forEach((c) => { if (words.includes(c.textContent)) c.classList.add('on'); }); },
    stars(scope, label, n) { const s = boxOf(scope, label).querySelectorAll('.stars svg'); s.forEach((v, k) => { if (k < Math.floor(n)) v.setAttribute('fill', 'var(--ac)'); else if (k < n) { v.setAttribute('fill', 'url(#half)'); } }); },
    td(sel, rows) { const trs = $(sel).querySelectorAll('tr'); rows.forEach((r, k) => r.forEach((t, j) => { if (t) trs[k + 1].children[j].appendChild(span(t, 'margin-left:0')); })); },
    tick(sel) { $(sel).innerHTML = tickSvg(); },
    fill(sel, n, color = 'var(--ac)') { [...document.querySelectorAll(sel)].slice(0, n).forEach((e) => e.style.background = color); },
    in(sel, t, st = '') { $(sel).appendChild(span(t, st)); },
    rect(sel, label) { const el = label ? boxOf(sel, label) : $(sel); const r = el.getBoundingClientRect(); const s = el.closest('section').getBoundingClientRect(); return { x: r.x - s.x, y: r.y - s.y, w: r.width, h: r.height }; },
  };
})();`;

let shotPage, cur = null;
async function load(theme) {
  if (cur === theme) return;
  const { html } = buildHtml(theme);
  const ink = HW_INK[theme] ?? (THEMES[theme].dark ? '#FFE3EE' : '#33264F');
  const extra = `${FONTS}:root{--hw:${ink};--sb:${THEMES[theme].warm}}.hw{font-family:Caveat;font-weight:600;font-size:25px;line-height:1;color:${ink};margin-left:10px;white-space:nowrap}
    .cp.on{box-shadow:0 0 0 2.6px ${ink};transform:rotate(-2deg)}
    .sp span.hw{writing-mode:vertical-rl;transform:rotate(180deg);margin:6px 0 0;font-size:22px;max-height:74%;overflow:hidden;width:auto;height:auto;border:0;background:none;border-radius:0;display:block;color:inherit}
    .cvbox .art{width:100%;height:100%;border-radius:8px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:18px;gap:10px}`;
  await shotPage.setContent(html.replace('</style>', extra + '</style>').replace('<body>', '<body><svg width="0" height="0" style="position:absolute"><defs><linearGradient id="half"><stop offset="50%" stop-color="' + THEMES[theme].accent + '"/><stop offset="50%" stop-color="transparent"/></linearGradient></defs></svg>'), { waitUntil: 'load' });
  await shotPage.addScriptTag({ content: HW_JS });
  await shotPage.evaluate(() => document.fonts.ready);
  cur = theme;
}
/** Screenshot one spread. fill: JS run in the page first. rects: {name: [selector, boxLabel?]}. */
export async function spread(theme, id, { fill = '', rects = {} } = {}) {
  await load(theme);
  // Dark Edition colours: sample ticks and year shades follow the theme (the original colours keep their values).
  if (fill && HW_INK[theme]) fill = fill.replaceAll('#33264F', HW_INK[theme]).replace("'#F8E3EB'", `'${THEMES[theme].warm}'`).replace("'#F3CBD8'", `'${THEMES[theme].mid}'`);
  if (fill) await shotPage.evaluate(fill);
  const r = {};
  for (const [k, [sel, label]] of Object.entries(rects)) r[k] = await shotPage.evaluate(([s, l]) => HW.rect(s, l), [sel, label]);
  const buf = await shotPage.locator(`section#${id}`).screenshot({ type: 'jpeg', quality: 90 });
  if (fill) cur = null;
  return { src: `data:image/jpeg;base64,${buf.toString('base64')}`, rects: r };
}
export async function initShots(b) { shotPage = await b.newPage({ viewport: { width: 1366, height: 1024 }, deviceScaleFactor: 2 }); return shotPage; }

// ---------- sample handwriting (public-domain classics) ----------
const COVER = (bg, fg, t, a) => `'<div class="art" style="background:${bg};color:${fg}"><div style="font:600 30px/1.05 Fraunces">${t}</div><div style="width:40px;height:2px;background:${fg};opacity:.6"></div><div style="font:800 12px Nunito;letter-spacing:.16em;text-transform:uppercase">${a}</div></div>'`;
export const FILL_REVIEW = `
  document.querySelector('#b-1 .cvbox').innerHTML = ${COVER('#8E2F5E', '#FFE9F1', 'Pride &amp; Prejudice', 'Jane Austen')};
  HW.fld('#b-1', 'Title', 'Pride and Prejudice'); HW.fld('#b-1', 'Author', 'Jane Austen');
  HW.fld('#b-1', 'Genre', 'Classic romance'); HW.fld('#b-1', 'Pages', '432');
  HW.fld('#b-1', 'Series', 'standalone'); HW.fld('#b-1', 'Started', 'Jan 3'); HW.fld('#b-1', 'Finished', 'Jan 12');
  HW.stars('#b-1', 'My rating', 4.5); HW.stars('#b-1', 'Spice level', 1);
  HW.chips('#b-1', 'How I read it', ['Print', 'My own']);
  HW.chips('#b-1', 'The mood · circle any', ['Funny', 'Romantic', 'Thoughtful']);
  HW.ln('#b-1', 'Tropes & tags', ['enemies to lovers, slow burn', 'first impressions are wrong!']);
  HW.ln('#b-1', 'In one sentence', ['Witty, warm and so much better than I expected.']);
  HW.ln('#b-1', 'My thoughts', ['', 'Lizzy is the best. Funny and stubborn and smart.', 'Mr Darcy started rude but the letter changed', 'everything for me. Loved the sisters too.', 'Slow at the start, could not put it down after', 'the ball at Netherfield.']);
  HW.ln('#b-1', 'Favourite quote', ['', 'The letter scene, p. 201', 'Mrs Bennet and her nerves']);
  HW.ln('#b-1', 'Favourite character', ['', 'Elizabeth Bennet', 'and Mr Bennet, so dry!']);
  HW.chips('#b-1', 'Recommend it?', ['Yes!']); HW.chips('#b-1', 'Reread it?', ['Yes']);
  HW.ln('#b-1', 'Read next · similar books', ['', 'Persuasion, Emma, North and South']);`;
const TITLES = ['Pride and Prejudice', 'Jane Eyre', 'Little Women', 'Emma', 'Dracula', 'The Secret Garden', 'Persuasion', 'Frankenstein', 'Anne of Green Gables', 'Heidi', 'Peter Pan', 'Middlemarch', 'Treasure Island',
  'Wuthering Heights', 'Black Beauty', 'Sherlock Holmes', 'The Odyssey', 'North and South', 'Moby Dick', 'Little Princess', 'Kidnapped', 'Walden', 'Cranford', 'Ivanhoe', 'Rebecca of Sunnybrook'];
export const FILL_SHELF = (theme) => {
  const T = THEMES[theme];
  const cols = SHELF_COLS[theme] ?? (T.dark ? ['#9E4A78', '#C77A9F', '#7A3A62', '#E7A6C1', '#5E8A6E', '#B98A5A'] : ['#C2668D', '#E9A9C0', '#8E2F5E', '#F3CBD8', '#9DBFA6', '#E7C39A']);
  const ink = SHELF_COLS[theme] ? T.desk : T.dark ? '#2A0F22' : '#33264F';
  return TITLES.map((t, k) => `{ const s = document.querySelector('#shelf1 a.sp[href="#b-${k + 1}"]'); s.style.background='${cols[(k * 5) % cols.length]}'; const h = Object.assign(document.createElement('span'), { className: 'hw', textContent: ${JSON.stringify(t)} }); h.style.color='${['#8E2F5E', '#7A3A62', '#9E4A78'].includes(cols[(k * 5) % cols.length]) ? '#FFF1F6' : ink}'; s.insertBefore(h, s.querySelector('span')); }`).join('\n');
};
export const FILL_MONTH = `
  HW.in('#m-1 .h1', 'January', 'font-size:44px;margin-left:16px');
  HW.td('#m-1 .tbl', [['1', 'Pride and Prejudice', 'Jane Austen', '432', '4.5 ★'], ['2', 'The Secret Garden', 'F. H. Burnett', '288', '4 ★'], ['3', 'Dracula', 'Bram Stoker', '418', '3.5 ★'], ['4', 'Persuasion', 'Jane Austen', '256', '5 ★']]);
  [12, 30, 0, 45, 22, 60, 80, 15, 0, 35, 40, 28, 70, 90, 10, 0, 25].forEach((n, k) => { if (n) HW.in('#m-1 .ppd i:nth-child(' + (k + 1) + ')', String(n), 'display:block;margin:22px 0 0 12px;font-size:24px'); });
  ['4', '1,394', '31', '1'].forEach((t, k) => HW.in('#m-1 .stat4 div:nth-child(' + (k + 1) + ') span', t, 'display:block;font-size:34px;margin:4px 0 0'));
  const cr = document.querySelectorAll('#m-1 .cr'); [['Jane Eyre', 6], ['Middlemarch', 2]].forEach(([t, n], k) => { cr[k].querySelector('.fld').appendChild(Object.assign(document.createElement('span'), { className: 'hw', textContent: t })); [...cr[k].querySelectorAll('.prog i')].slice(0, n).forEach((i) => i.style.background = 'var(--ac)'); });
  document.querySelector('#m-1 .cvbox.sm').innerHTML = ${COVER('#5E8A6E', '#F4FFF6', 'Per&shy;sua&shy;sion', 'Jane Austen')}.replace('30px', '19px');
  HW.ln('#m-1', 'Book of the month', ['Persuasion', 'Anne Elliot!!', 'quiet, kind, perfect', 'ending made me cry'], 32);
  HW.ck('#m-1', 'Up next', ['Jane Eyre', 'Little Women', 'Emma'], [1, 0, 0]);
  HW.ln('#m-1', 'Month notes', ['Joined the library book club', 'Reading slump mid month, audiobooks helped', 'Goal for next month: 1 classic + 1 cozy read']);`;
export const FILL_YEAR = `
  HW.in('#year .h1', '2027', 'font-size:44px');
  HW.fld('#year', 'Books goal', '40'); HW.fld('#year', 'Pages goal', '12,000'); HW.fld('#year', 'Word for my reading year', 'curious');
  HW.fill('#year .b100 i', 23);
  [4, 3, 5, 2, 4, 5].forEach((n, m) => [...document.querySelectorAll('#year .bym > div:nth-child(' + (m + 1) + ') span i')].slice(0, n).forEach((i) => i.style.background = 'var(--ac)'));
  const shades = ['${'#F8E3EB'}', '${'#F3CBD8'}', 'var(--ac)', ''];
  const px = [...document.querySelectorAll('#year .pix i')];
  for (let d = 0; d < 31; d++) for (let m = 0; m < 6; m++) { const v = (d * 7 + m * 13) % 10; const c = v < 3 ? shades[0] : v < 7 ? shades[1] : v < 8 ? shades[2] : ''; if (c) px[d * 12 + m].style.background = c; }`;
export const FILL_TBR = `
  HW.td('#tbr .page.l .tbl', [['Jane Eyre', 'Charlotte Bronte', 'Classic', '✓', ''], ['Little Women', 'Louisa May Alcott', 'Classic', '✓', '✓'], ['Emma', 'Jane Austen', 'Romance', '', ''], ['Frankenstein', 'Mary Shelley', 'Horror', '✓', ''], ['Anne of Green Gables', 'L. M. Montgomery', 'Cozy', '', ''], ['Middlemarch', 'George Eliot', 'Literary', '✓', '']]);`;
export const FILL_CHALLENGE = `
  const rows = document.querySelectorAll('#challenge .chl');
  [[0, 'Middlemarch'], [1, 'The Secret Garden'], [2, 'Moby Dick'], [6, 'Persuasion'], [8, 'Dracula (audio)'], [10, 'Pride and Prejudice'], [13, 'Little Women']].forEach(([k, t]) => { rows[k].querySelector('i').innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" style="margin:-5px 0 0 -2px"><path d="M4 12.5l5 5L20 6" fill="none" stroke="#33264F" stroke-width="3.2" stroke-linecap="round"/></svg>'; rows[k].querySelector('em').appendChild(Object.assign(document.createElement('span'), { className: 'hw', textContent: t })); });`;

const SCENE = (bg, icn, cap) => `<div style="position:absolute;inset:0;border-radius:10px;background:${bg};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;color:rgba(255,255,255,.92)">${icn}<span class="hw" style="margin:0;background:#FFFDF8;color:#33264F;padding:4px 12px;border-radius:4px;transform:rotate(-2deg);font-size:22px;box-shadow:0 4px 10px -6px rgba(0,0,0,.4)">${cap}</span></div>`;
const SVG = (p, s = 64) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const IC = {
  cup: '<path d="M5 8h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16M8 3.5c0 1 1 1.5 1 2.5M11.5 3.5c0 1 1 1.5 1 2.5"/>',
  moon: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>',
  heart: '<path d="M12 19.5s-7.5-4.4-7.5-9.6A4.2 4.2 0 0 1 12 7.6a4.2 4.2 0 0 1 7.5 2.3c0 5.2-7.5 9.6-7.5 9.6z"/>',
  house: '<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/>',
  letter: '<rect x="3.5" y="6" width="17" height="12" rx="1.5"/><path d="m4 7 8 6 8-6"/>',
  music: '<path d="M9 17.5V6l10-2v11.5"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/>',
  sprout: '<path d="M12 20v-7"/><path d="M12 13c0-4 3-6.5 7-6.5 0 4-3 6.5-7 6.5zM12 13c0-3-2.3-5-5.5-5 0 3 2.3 5 5.5 5z"/>'
};
export const FILL_MOOD = `
  const ph = document.querySelectorAll('#mb-1 .page.l .ph');
  const sc = [
    [${JSON.stringify('linear-gradient(160deg,#9DBFA6,#5E8A6E)')}, ${JSON.stringify(SVG(IC.house, 90))}, 'Pemberley walks'],
    [${JSON.stringify('linear-gradient(160deg,#E9A9C0,#C2668D)')}, ${JSON.stringify(SVG(IC.letter, 60))}, 'the letter'],
    [${JSON.stringify('linear-gradient(160deg,#E7C39A,#B98A5A)')}, ${JSON.stringify(SVG(IC.cup, 60))}, 'tea at Longbourn'],
    [${JSON.stringify('linear-gradient(160deg,#8E2F5E,#4E1A3B)')}, ${JSON.stringify(SVG(IC.music, 60))}, 'the ball'],
    [${JSON.stringify('linear-gradient(160deg,#F3CBD8,#C77A9F)')}, ${JSON.stringify(SVG(IC.heart, 70))}, 'slow burn'],
  ];
  ph.forEach((p, k) => { const [bg, ic, cap] = sc[k]; p.querySelector('svg').remove(); p.insertAdjacentHTML('beforeend', ${'`'}${SCENE('${bg}', '${ic}', '${cap}')}${'`'}); });
  const r = document.querySelector('#mb-1 .page.r .ph'); r.querySelector('svg').remove(); r.insertAdjacentHTML('beforeend', ${'`'}${SCENE('linear-gradient(160deg,#C7DCEB,#7C9DB8)', SVG(IC.moon, 70), 'rainy reading')}${'`'});
  HW.fld('#mb-1', 'Title', 'Pride and Prejudice'); HW.fld('#mb-1', 'Author', 'Jane Austen');
  HW.fld('#mb-1', '1', 'witty'); HW.fld('#mb-1', '2', 'romantic'); HW.fld('#mb-1', '3', 'cozy');
  ['#C2668D', '#9DBFA6', '#E7C39A', '#F3CBD8', '#4E1A3B'].forEach((c, k) => { const i = document.querySelectorAll('#mb-1 .pal i')[k]; i.style.background = c; i.style.borderStyle = 'solid'; });
  document.querySelectorAll('#mb-1 .pal.ic span').forEach((s, k) => { if (k < 2) { s.style.background = 'var(--ac)'; s.style.color = '#fff'; } });
  const sl = document.querySelectorAll('#mb-1 .li.sm'); ['Moonlight Sonata', 'Clair de Lune', 'Spring · Vivaldi', 'Gymnopédie No. 1'].forEach((t, k) => sl[k].appendChild(Object.assign(document.createElement('span'), { className: 'hw', textContent: t })));
  HW.td('#mb-1 .tbl', [['Lizzy', 'someone witty'], ['Mr Darcy', 'tall + brooding'], ['Jane', 'soft + kind']]);
  HW.ln('#mb-1', 'Scenes I keep picturing', ['', 'Rain at Hunsford', 'The walk at dawn', 'Pemberley lake', 'Mrs Bennet\\'s nerves!'], 31);`;
const qfill = (sel, t, a, g, s, f, p, st, th, bm) => `{
  const q = document.querySelector('${sel}'); const put = (lab, v) => { const f = [...q.querySelectorAll('.fld')].find((x) => x.textContent.trim().toLowerCase() === lab); f.appendChild(Object.assign(document.createElement('span'), { className: 'hw', textContent: v, style: 'text-transform:none;letter-spacing:0;margin-left:10px' })); };
  put('title', '${t}'); put('author', '${a}'); put('genre', '${g}'); put('started', '${s}'); put('finished', '${f}'); put('pages', '${p}');
  q.querySelectorAll('.stars svg').forEach((v, k) => { if (k < ${st}) v.setAttribute('fill', 'var(--ac)'); });
  q.querySelector('.qf i').style.background = 'var(--ac)'; q.querySelector('.qf i').style.color = '#fff';
  const ls = q.querySelectorAll('.ln'); [${JSON.stringify(th)}, ${JSON.stringify(bm)}].forEach((arr, j) => { ls[j].style.position = 'relative'; arr.forEach((x, k) => ls[j].appendChild(Object.assign(document.createElement('span'), { className: 'hw', textContent: x, style: 'position:absolute;left:2px;top:' + (k * 31 + 2) + 'px;font-size:22px' }))); });
}`;
export const FILL_QUICK = [
  qfill('#q-1 .page.l .qk:nth-of-type(2)', 'The Secret Garden', 'F. H. Burnett', 'Classic', 'Feb 2', 'Feb 6', '288', 4, ['So comforting. Mary and', 'Dickon made me smile.'], ['the garden door!']),
  qfill('#q-1 .page.l .qk:nth-of-type(3)', 'Treasure Island', 'R. L. Stevenson', 'Adventure', 'Feb 7', 'Feb 11', '292', 3, ['Fun pirate story, a', 'bit slow in the middle.'], ['Long John Silver']),
  qfill('#q-1 .page.r .qk:nth-of-type(3)', 'Heidi', 'Johanna Spyri', 'Classic', 'Feb 12', 'Feb 15', '240', 5, ['Mountains, goats and', 'grandpa. Pure joy.'], ['the hayloft bed']),
].join('\n');
export const FILL_BINGO = `
  const sq = document.querySelectorAll('#goals .bingo div');
  [[0, 'Peter Pan'], [6, 'Treasure Island'], [12, ''], [18, 'Persuasion'], [24, 'Emma'], [3, 'Dracula'], [8, 'Middlemarch'], [16, 'Black Beauty']].forEach(([k, t]) => { if (k !== 12) { sq[k].style.background = 'var(--sb)'; sq[k].querySelector('em').appendChild(Object.assign(document.createElement('span'), { className: 'hw', textContent: t, style: 'margin:0;font-size:20px' })); } });
  [...document.querySelectorAll('#goals .cnt')].forEach((c, k) => [...c.querySelectorAll('i')].slice(0, [10, 14, 14, 14][k]).forEach((i) => { i.style.background = 'var(--ac)'; i.style.color = '#fff'; }));`;
export const FILL_CLASSICS = `
  const rows = document.querySelectorAll('#classics .cls div');
  [[0, 4.5], [3, 4], [5, 3], [8, 5], [9, 4], [10, 4], [11, 5]].forEach(([k, n]) => { rows[k].querySelector('i').innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" style="margin:-4px 0 0 -2px"><path d="M4 12.5l5 5L20 6" fill="none" stroke="#33264F" stroke-width="3.2" stroke-linecap="round"/></svg>'; rows[k].querySelectorAll('.stars svg').forEach((v, j) => { if (j < Math.floor(n)) v.setAttribute('fill', 'var(--ac)'); else if (j < n) v.setAttribute('fill', 'url(#half)'); }); });
  const tr = document.querySelectorAll('#classics .trp div'); [[0, 'Pride and Prejudice'], [2, 'Little Women'], [9, 'Treasure Island'], [6, 'Persuasion'], [13, 'Peter Pan']].forEach(([k, t]) => { tr[k].querySelector('svg').setAttribute('fill', 'var(--ac)'); tr[k].querySelector('em').appendChild(Object.assign(document.createElement('span'), { className: 'hw', textContent: t, style: 'margin:0;font-size:21px' })); });`;

const mark = (dark = false) => `<div style="${abs(56, 1062, `display:flex;align-items:center;gap:10px;font:800 15px Nunito;letter-spacing:.2em;text-transform:uppercase;color:${dark ? '#F4C9DA' : P.muted};z-index:20`)}">
  <span style="width:26px;height:26px;border-radius:8px;background:${dark ? P.pink : P.rose};display:grid;place-items:center;color:${dark ? P.deep : '#fff'}">${ic('book', 15)}</span>QuietWins Reading Journal</div>`;
const shot = (body, o = {}) => photo(body + (o.mark === false ? '' : mark(o.dark)), { dark: o.dark, mark: false });
const badge = (x, y, big, small, rot = -10) => `<div style="${abs(x, y, `z-index:12;width:158px;height:158px;border-radius:50%;background:${P.rose};color:#fff;display:grid;place-items:center;text-align:center;transform:rotate(${rot}deg);box-shadow:0 18px 30px -14px rgba(46,15,36,.6)`)}"><div><div style="font:600 42px/1 Fraunces">${big}</div><div style="font:800 13.5px/1.2 Nunito;letter-spacing:.06em;margin-top:6px">${small}</div></div></div>`;


// ---------- realistic props for the cover ----------
/** Generic laptop (no logo): screen shows a spread, base drawn in perspective. */
const laptop = (shot, x, y, w, { z = 4 } = {}) => {
  const sh = w * 0.625, bz = w * 0.022;
  return `<div style="${abs(x, y, `width:${w}px;z-index:${z}`)}">
    <div style="position:relative;width:${w}px;height:${sh}px;border-radius:${w * 0.028}px ${w * 0.028}px 6px 6px;background:linear-gradient(160deg,#2A2228,#0E0A0D);box-shadow:0 0 0 1.5px #6B5E66 inset">
      <div style="${abs(bz, bz, `width:${w - bz * 2}px;height:${sh - bz * 2}px;border-radius:6px;overflow:hidden;background:#F2D5E0`)}"><img src="${shot.src}" style="width:100%;height:100%;object-fit:cover;object-position:50% 0"></div>
      <div style="${abs(w / 2 - 3, bz * 0.3, 'width:6px;height:6px;border-radius:50%;background:#333')}"></div></div>
    <div style="position:relative;margin-left:${-w * 0.07}px;width:${w * 1.14}px;height:${w * 0.032}px;border-radius:0 0 ${w * 0.04}px ${w * 0.04}px;background:linear-gradient(180deg,#E9E4E8,#B9B1B7 60%,#8E868C);box-shadow:0 26px 40px -16px rgba(0,0,0,.65)">
      <div style="${abs(w * 0.57 - w * 0.08, 0, `width:${w * 0.16}px;height:${w * 0.011}px;border-radius:0 0 8px 8px;background:#A69EA4`)}"></div></div></div>`;
};
/** Generic phone (no logo), portrait; the shot is cropped to one page. */
const phone = (shot, x, y, w, { z = 7, rot = 0, pos = '0% 0%' } = {}) => {
  const h = w * 2.05, bz = w * 0.045;
  return `<div style="${abs(x, y, `width:${w}px;height:${h}px;z-index:${z};transform:rotate(${rot}deg);border-radius:${w * 0.16}px;background:linear-gradient(150deg,#5A4B54,#1A1418 30%,#110C0F 70%,#4A3B44);box-shadow:0 0 0 1.5px rgba(255,255,255,.18) inset,0 40px 60px -26px rgba(0,0,0,.7)`)}">
    <div style="${abs(bz, bz, `width:${w - bz * 2}px;height:${h - bz * 2}px;border-radius:${w * 0.125}px;overflow:hidden;background:#fff`)}"><img src="${shot.src}" style="width:100%;height:100%;object-fit:cover;object-position:${pos}"></div>
    <div style="${abs(w / 2 - w * 0.15, bz + 10, `width:${w * 0.3}px;height:${w * 0.085}px;border-radius:99px;background:#0B080A`)}"></div>
    <div style="${abs(w - 2, h * 0.22, `width:4px;height:${h * 0.12}px;border-radius:2px;background:#3A3036`)}"></div></div>`;
};
/** A stack of hardcover books lying flat: [width, colour, title]. */
const bookStack = (x, y, books, z = 8) => `<div style="${abs(x, y - books.length * 50, `z-index:${z};display:flex;flex-direction:column;align-items:flex-start`)}">${books.map(([w, c, t], i) => `
  <div style="position:relative;width:${w}px;height:50px;margin-left:${(i % 2 ? 14 : 0) + (i * 7) % 20}px;transform:rotate(${i % 2 ? .8 : -.6}deg)">
    <div style="position:absolute;left:8px;right:0;top:0;height:7px;background:linear-gradient(90deg,#F7EFE6,#E8DCCF);border-radius:2px 3px 0 0;background-image:repeating-linear-gradient(180deg,#F8F1E8 0 1px,#E3D6C8 1px 2px)"></div>
    <div style="position:absolute;left:0;right:6px;top:6px;bottom:0;border-radius:4px 2px 2px 4px;background:linear-gradient(180deg,${c} 0%,${c} 55%,rgba(0,0,0,.22) 100%),${c};box-shadow:inset 0 2px 0 rgba(255,255,255,.25),inset -8px 0 0 rgba(0,0,0,.12),0 10px 16px -8px rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;gap:12px">
      <i style="width:22px;height:2px;background:rgba(255,236,200,.75)"></i><span style="font:600 17px Corm;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,246,232,.92);white-space:nowrap">${t}</span><i style="width:22px;height:2px;background:rgba(255,236,200,.75)"></i></div>
    <div style="position:absolute;right:0;top:6px;bottom:2px;width:7px;background:repeating-linear-gradient(180deg,#FBF5EC 0 1px,#E0D2C3 1px 2px);border-radius:0 2px 2px 0"></div></div>`).join('')}</div>`;

// ---------- the photos ----------
const PHOTOS = {
  async '01-cover'() {
    // Thumbnail: the title and the main tablet sit in the centre, so Etsy's square-ish crop never cuts them.
    const sh = await spread(TH('01-shelf1', 'blush'), 'shelf1', { fill: FILL_SHELF(TH('01-shelf1', 'blush')) });
    const mb = await spread(TH('01-mb-1', 'blush'), 'mb-1', { fill: FILL_MOOD });
    const q = await spread(TH('01-q-1', 'rose'), 'q-1', { fill: FILL_QUICK });
    const fx = `<style>@font-face{font-family:Allura;src:url(data:font/woff2;base64,${readFileSync(HERE + 'fonts/allura-latin-400-normal.woff2').toString('base64')}) format('woff2')}
      @font-face{font-family:Corm;font-weight:600;src:url(data:font/woff2;base64,${readFileSync(HERE + 'fonts/cormorant-garamond-latin-600-normal.woff2').toString('base64')}) format('woff2')}</style>`;
    const T = tablet(mb, 450, 405, 650, { z: 6 });
    const STK = [
      [300, 392, -9, `<span class="stk p" style="background:${P.rose};color:#fff">${ic('book', 22, '#fff')}Currently reading</span>`],
      [975, 382, 8, `<span class="stk c" style="background:#FFE9F1;color:${P.rose}">${'<svg viewBox="0 0 24 24" width="28" height="28"><path d="m12 3.5 2.6 5.4 5.9.7-4.4 4 1.2 5.8L12 16.6l-5.3 2.8 1.2-5.8-4.4-4 5.9-.7z" fill="#C2668D"/></svg>'.repeat(5)}</span>`],
      [262, 900, -6, `<span class="stk t" style="background:#FFF8EF;color:${P.plum}"><i style="font:400 40px/1 Allura">just one more chapter</i></span>`],
      [905, 905, 7, `<span class="stk p" style="background:${P.plum};color:#FFE3EE">${ic('heart', 22, '#FFE3EE')}Book club</span>`],
      [1040, 760, -10, `<span class="stk r" style="background:#F2A7C2;color:${P.deep}"><b style="font:800 26px Nunito">TBR</b></span>`],
      [405, 770, 10, `<span class="stk r sm" style="background:#9DBFA6;color:#fff">${ic('moon', 30, '#fff')}</span>`],
      [610, 958, -4, `<span class="stk p" style="background:#FFF;color:${P.rose}">${ic('sparkle', 22, P.rose)}Plot twist!</span>`],
      [70, 392, -7, `<span class="stk p" style="background:#F2B45A;color:#4E1A3B"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M12 21c-3.9 0-6.5-2.6-6.5-6 0-3.6 3-5.6 3.6-9.5 2.4 1.5 3.9 4 3.9 6.3 1-.9 1.6-2.2 1.6-3.6 2.5 2 3.9 4.5 3.9 6.8 0 3.4-2.6 6-6.5 6z" fill="#B24B79"/></svg>Spicy</span>`],
      [1300, 610, 9, `<span class="stk r" style="background:#FFF1F6;color:${P.rose}"><span style="font:400 30px/1 Allura;text-align:center">book<br>worm</span></span>`],
      [700, 362, 5, `<span class="stk p" style="background:#9DBFA6;color:#fff">${ic('check', 22, '#fff', 3)}Finished!</span>`],
    ];
    const tape = (x, y, r, w = 120) => `<div style="${abs(x, y, `width:${w}px;height:34px;transform:rotate(${r}deg);z-index:9;background:repeating-linear-gradient(90deg,rgba(242,167,194,.82) 0 10px,rgba(255,226,236,.82) 10px 20px);box-shadow:0 4px 10px -6px rgba(0,0,0,.4);clip-path:polygon(3% 0,97% 4%,100% 50%,97% 96%,3% 100%,0 50%)`)}"></div>`;
    return shot(`${fx}<style>
      .stk{display:inline-flex;align-items:center;gap:8px;padding:12px 20px;border-radius:999px;font:800 19px Nunito;box-shadow:0 0 0 6px #fff,0 18px 26px -10px rgba(0,0,0,.55)}
      .stk.c{gap:2px;padding:10px 16px}.stk.t{border-radius:10px;padding:8px 22px 12px}.stk.r{width:86px;height:86px;justify-content:center;padding:0;border-radius:50%}.stk.sm{width:70px;height:70px}
      .stk svg{flex:none}</style>
      <div style="${abs(0, 48, `width:${W}px;text-align:center;z-index:10`)}">
        <div style="font:800 17px Nunito;letter-spacing:.32em;text-transform:uppercase;color:#E9B4CB">${TX('01-kick', 'Book tracker · Reading journal · Moodboards')}</div>
        <div style="font:400 158px/1 Allura;color:${P.pink};margin-top:14px;text-shadow:0 6px 30px rgba(242,167,194,.35)">Reading Journal</div>
        <div style="font:600 54px/1 Corm;letter-spacing:.34em;text-transform:uppercase;color:#FFF1F6;margin-top:4px;padding-left:.34em">${TX('01-sub', 'Book Tracker')}</div></div>
      ${laptop(sh, 40, 455, 560, { z: 4 })}
      ${T.html}
      ${phone(q, 1120, 430, 220, { z: 7, rot: 4, pos: '0% 0%' })}
      ${tape(470, 392, -14)}${tape(985, 905, -10, 110)}
      ${bookStack(1150, 930, [[290, '#8E2F5E', 'Pride & Prejudice'], [262, '#E3A3BB', 'Little Women'], [300, '#5E8A6E', 'Persuasion'], [240, '#C9A46E', 'Jane Eyre']], 8)}
      ${bookStack(-20, 1080, [[250, '#4E1A3B', 'Emma'], [280, '#F3CBD8', 'Heidi'], [236, '#B24B79', 'Dracula']], 8)}
      ${STK.map(([x, y, r, h]) => `<div style="${abs(x, y, `z-index:10;transform:rotate(${r}deg)`)}">${h}</div>`).join('')}
      ${badge(1148, 205, TX('01-badge', '200'), TX('01-badge2', 'BOOKS TO<br>TRACK'), 9)}
      <div style="${abs(0, 1050, `width:${W}px;display:flex;justify-content:center;gap:10px;z-index:11`)}">${pill('256 pages', 'book')}${pill('7,100+ links', 'tap')}${pill('100 moodboards', 'heart')}${pill(TX('01-pill', '5 colours'), 'moon')}</div>`, { dark: true, mark: false });
  },

  async '02-whats-inside'() {
    const idx = await spread(TH('02-index', 'blush'), 'index');
    const T1 = tablet(idx, 760, 330, 680);
    const tiles = [['256', 'pages in every colour'], ['200', 'books: 100 full reviews + 100 quick reviews'], ['100', 'moodboard pages, one per review'], ['7,100+', 'links, every tab and spine tappable'], ['12', 'undated monthly reading logs'], ['5', 'challenges: prompts, goals, bingo, classics, tropes'], TX('02-tile', ['5', 'colours, including dark mode']), ['60+', 'bookish stickers']];
    return shot(`<div style="${abs(80, 80, 'width:1340px;z-index:10')}">${kick('Everything you get')}${title(`One journal, ${em('all of this')} inside.`, 64)}</div>
      <div style="${abs(80, 260, 'width:640px;display:grid;grid-template-columns:1fr 1fr;gap:16px;z-index:10')}">${tiles.map(([n, t]) => `<div style="background:#fff;border-radius:22px;padding:20px 22px;box-shadow:0 14px 30px -20px rgba(46,15,36,.45)"><div style="font:600 42px/1 Fraunces;color:${P.rose}">${n}</div><div style="font:700 16.5px/1.35 Nunito;color:${P.plum};margin-top:8px">${t}</div></div>`).join('')}</div>
      ${T1.html}`);
  },

  async '03-bookshelf'() {
    const sh = await spread(TH('03-shelf1', 'blush'), 'shelf1', { fill: FILL_SHELF(TH('03-shelf1', 'blush')), rects: { sp: ['#shelf1 a.sp[href="#b-1"]'], deco: ['#shelf1 .deco'], tabs: ['#shelf1 .tabs'] } });
    const rv = await spread(TH('03-b-1', 'blush'), 'b-1', { fill: FILL_REVIEW });
    const T = tablet(sh, 70, 280, 860, { z: 4 });
    const r = sh.rects;
    const p = T.at(r.sp, 't');
    return shot(`<div style="${abs(80, 70, 'width:1340px;text-align:center;z-index:10')}">${kick('A bookshelf that links')}${title(`Write the title. ${em('Tap the spine.')}`, 60)}</div>
      ${T.html}${card(rv, 990, 330, 450, { label: 'Opens that book’s review page', z: 6 })}
      <svg style="${abs(0, 0, `width:${W}px;height:${H}px;z-index:9;overflow:visible`)}"><path d="M${p.x} ${p.y} C ${p.x} 200, 1050 200, 1100 320" fill="none" stroke="${P.rose}" stroke-width="3" stroke-dasharray="8 7" stroke-linecap="round"/><path d="M1086 300l15 22 8-25" fill="none" stroke="${P.rose}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${p.x}" cy="${p.y}" r="10" fill="${P.rose}" stroke="#fff" stroke-width="3.5"/></svg>
      ${callout(990, 760, 450, 'book', '100 spines, 100 review pages', 'Colour the spines by genre or rating. Each one is a link.')}`);
  },

  async '04-review'() {
    const rv = await spread(TH('04-b-1', 'blush'), 'b-1', { fill: FILL_REVIEW, rects: { cover: ['#b-1 .cvbox'], rating: ['#b-1', 'My rating'], spice: ['#b-1', 'Spice level'], mood: ['#b-1', 'The mood · circle any'], thoughts: ['#b-1', 'My thoughts'], quote: ['#b-1', 'Favourite character'], nav: ['#b-1 .mh .mnav'] } });
    const T = tablet(rv, 330, 255, 840);
    const r = rv.rects;
    return shot(`<div style="${abs(80, 70, 'width:1340px;text-align:center;z-index:10')}">${kick('A review page for every book')}${title(`Remember ${em('why')} you loved it.`, 60)}</div>
      ${T.html}
      ${callout(40, 300, 260, 'book', 'Draw or paste the cover', 'Plus title, author, genre, pages, series and dates.', T.at(r.cover, 'l'))}
      ${callout(40, 590, 260, 'star', 'Stars & spice', 'Half stars too. Colour them in.', T.at(r.rating, 'l'))}
      ${callout(40, 850, 260, 'heart', 'Mood & tropes', 'Circle the vibe, note the tropes.', T.at(r.mood, 'l'))}
      ${callout(1200, 300, 260, 'arrows', 'Tap to move', 'Shelf, moodboard, next or previous book.', T.at(r.nav, 'r'))}
      ${callout(1200, 560, 260, 'sparkle', 'Your thoughts', 'One sentence, then as much as you like.', T.at(r.thoughts, 'r'))}
      ${callout(1200, 820, 260, 'heart', 'Quotes & characters', 'And would you recommend or reread it?', T.at(r.quote, 'r'))}`);
  },

  async '05-moodboard'() {
    const mb = await spread(TH('05-mb-1', 'blush'), 'mb-1', { fill: FILL_MOOD });
    const rv = await spread(TH('05-b-1', 'blush'), 'b-1', { fill: FILL_REVIEW, rects: { pill: ['#b-1 .mh .mnav a:nth-child(2)'] } });
    const T = tablet(mb, 520, 250, 930, { z: 4 });
    const C = card(rv, 70, 580, 440, { rot: -3, z: 6, label: 'Tap “Moodboard” on any review' });
    return shot(`<div style="${abs(80, 90, 'width:430px;z-index:10')}">${kick('New · moodboards')}${title(`Capture the ${em('feeling')} of a book.`, 58)}
        ${lead('Paste photos and stickers, pick its colours, its soundtrack and your dream cast. 100 moodboards, each linked to its review.')}</div>
      ${T.html}${C}`);
  },

  async '06-quick-log'() {
    const q = await spread(TH('06-q-1', 'rose'), 'q-1', { fill: FILL_QUICK, rects: { strip: ['#q-1 .qs'] } });
    const T = tablet(q, 330, 300, 840);
    const r = q.rects;
    return shot(`<div style="${abs(80, 70, 'width:1340px;text-align:center;z-index:10')}">${kick('Quick log · books 101 to 200')}${title(`Short review? ${em('Four books a spread.')}`, 58)}</div>
      ${T.html}
      ${callout(40, 380, 260, 'star', '100 more books', 'Cover, details, stars, format and a few lines each.')}
      ${callout(40, 680, 260, 'heart', 'Best moment', 'The scene you will still think about next year.')}
      ${callout(1200, 330, 260, 'arrows', 'Jump to any page', 'Tap a number from 1 to 25.', T.at(r.strip, 'r'))}
      ${callout(1200, 640, 260, 'book', '200 books in total', '100 full reviews on the shelf + 100 quick reviews.')}`);
  },

  async '07-month-year'() {
    const mo = await spread(TH('07-m-1', 'blush'), 'm-1', { fill: FILL_MONTH });
    const yr = await spread(TH('07-year', 'blush'), 'year', { fill: FILL_YEAR });
    const T1 = tablet(mo, 470, 300, 960, { z: 4 });
    const T2 = tablet(yr, 70, 580, 520, { rot: -4, z: 6 });
    return shot(`<div style="${abs(80, 80, 'width:620px;z-index:10')}">${kick('Monthly logs & your year')}${title(`Watch your ${em('reading year')} grow.`, 58)}
        ${lead('12 undated months: books finished, pages per day, book of the month. Plus a year at a glance.')}</div>
      ${T1.html}${T2.html}
      <div style="${abs(1140, 228, 'z-index:9')}">${pill('Start any month', 'calendar')}</div>`);
  },

  async '08-lists'() {
    const ids = [['tbr', 'TBR · 40 lines', FILL_TBR], ['wish', 'Wishlist & library loans'], ['series', 'Series & genre tracker'], ['authors', 'Authors, DNF & rereads'], ['quotes', 'Favourite quotes'], ['club', 'Book club notes']];
    const shots = [];
    for (const [id, , f] of ids) shots.push(await spread(TH('08-lists', 'blush'), id, f ? { fill: f } : {}));
    return shot(`<div style="${abs(80, 70, 'width:1340px;text-align:center;z-index:10')}">${kick('Every list a reader needs')}${title(`Your TBR, ${em('finally')} in one place.`, 60)}</div>
      ${ids.map(([, label], i) => card(shots[i], 95 + (i % 3) * 445, 270 + Math.floor(i / 3) * 400, 420, { label })).join('')}`);
  },

  async '09-challenges'() {
    const go = await spread(TH('09-goals', 'rose'), 'goals', { fill: FILL_BINGO });
    const ch = await spread(TH('09-challenge', 'rose'), 'challenge', { fill: FILL_CHALLENGE });
    const cl = await spread(TH('09-classics', 'rose'), 'classics', { fill: FILL_CLASSICS });
    const T1 = tablet(go, 560, 230, 880, { z: 4 });
    return shot(`<div style="${abs(70, 80, 'width:500px;z-index:10')}">${kick('5 reading challenges')}${title(`Read wider, ${em('for fun.')}`, 54)}
        ${lead('Goals for 10, 25, 50 or 100 books, reading bingo, 50 prompts, 25 classics and a trope challenge.', P.muted, 19)}</div>
      ${card(ch, 70, 410, 410, { rot: -3, z: 6, label: '50 prompts' })}${card(cl, 95, 775, 410, { rot: 2, z: 7, label: 'Classics & tropes' })}${T1.html}`, { mark: false });
  },

  async '10-colours'() {
    const keys = TX('10-keys', ['blush', 'rose', 'berry', 'plum', 'plumnight']);
    const shots = [];
    for (const k of keys) shots.push(await spread(k, 'b-1', { fill: FILL_REVIEW }));
    const pos = TX('10-pos', [[80, 230, 640], [780, 230, 640], [80, 760, 410], [545, 760, 410], [1010, 760, 410]]);
    return shot(`<div style="${abs(80, 70, 'width:1340px;text-align:center;z-index:10')}">${kick(TX('10-kick', 'All 5 colours included'))}${title(TX('10-title', `Pick a colour for ${em('your shelf.')}`), 60)}</div>
      ${keys.map((k, i) => card(shots[i], pos[i][0], pos[i][1], pos[i][2], { label: THEMES[k].name + (THEMES[k].dark && !E.text['10-keys'] ? ' (dark mode)' : '') })).join('')}`, { mark: false });
  },

  async '11-stickers'() {
    const st = await spread(TH('11-stickers', 'blush'), 'stickers');
    const st2 = await spread(TH('11-stickers2', 'plumnight'), 'stickers');
    return shot(`<div style="${abs(80, 90, 'width:520px;z-index:10')}">${kick('Bookish stickers')}${title(`Make every page ${em('yours.')}`, 62)}
        ${lead('Currently reading, DNF, five stars, plot twist, month names, star ratings and cozy decor. Copy and paste with the lasso tool.')}</div>
      ${card(st2, 120, 640, 470, { rot: -4, z: 4, label: TX('11-label', 'Dark mode stickers') })}${tablet(st, 640, 230, 810).html}`);
  },

  async '12-how-it-works'() {
    const steps = [['download', 'Download', 'After you buy, open Purchases on Etsy and download the PDF in your colour.'], ['book', 'Open in your app', 'Import the PDF into GoodNotes, Notability, Xodo, Samsung Notes or similar.'], ['tap', 'Tap & read', 'Fill a spine, tap it, review the book. Duplicate any page you need more of.']];
    const apps = ['GoodNotes', 'Notability', 'Noteshelf', 'Xodo', 'Samsung Notes', 'Flexcil'];
    return shot(`<div style="${abs(80, 90, 'width:1340px;text-align:center;z-index:10')}">${kick('How it works', '#F4C9DA')}${title(`Ready in ${em('2 minutes.', P.pink)}`, 66, '#FFF1F6')}</div>
      <div style="${abs(110, 320, 'width:1280px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px;z-index:10')}">${steps.map(([i, t, d], k) => `<div style="background:rgba(255,255,255,.08);border:1.5px solid rgba(255,255,255,.14);border-radius:28px;padding:34px 30px">
        <div style="display:flex;align-items:center;gap:14px"><span style="width:54px;height:54px;border-radius:50%;background:${P.pink};color:${P.deep};display:grid;place-items:center;font:600 26px Fraunces">${k + 1}</span>${ic(i, 30, P.pink)}</div>
        <div style="font:600 32px Fraunces;color:#FFF1F6;margin-top:22px">${t}</div><div style="font:600 19px/1.45 Nunito;color:#E9C3D3;margin-top:10px">${d}</div></div>`).join('')}</div>
      <div style="${abs(110, 735, 'width:1280px;text-align:center;z-index:10')}"><div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center">${apps.map((t) => pill(t, 'check')).join('')}</div></div>
      <div style="${abs(110, 840, 'width:1280px;display:grid;grid-template-columns:1fr 1fr;gap:28px;z-index:10;font:600 18px/1.5 Nunito;color:#E9C3D3')}">
        <div><b style="color:#FFF1F6;font-weight:800">In the download:</b> ${TX('12-files', '5 PDFs, one per colour (Blush, Rose, Berry, Plum, Plum Night). Each is the full 256-page journal.')}</div>
        <div><b style="color:#FFF1F6;font-weight:800">Good to know:</b> digital download, nothing is shipped. Landscape, undated, for iPad, Android tablets and Chromebooks. Personal use.</div></div>`, { dark: true });
  }
};

export { PHOTOS, shot, laptop, phone, bookStack, badge };

export async function runPhotos(only = []) {
  mkdirSync(HERE + E.out, { recursive: true });
  const browser = await chromium.launch();
  await initShots(browser);
  const out = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  for (const [name, fn] of Object.entries(PHOTOS)) {
    if (only.length && !only.some((o) => name.startsWith(o))) continue;
    const html = await fn();
    await out.setContent(html, { waitUntil: 'load' });
    await out.evaluate(() => document.fonts.ready);
    await out.screenshot({ path: `${HERE + E.out}${name}.jpg`, type: 'jpeg', quality: 90 });
    console.log(name);
  }
  await browser.close();
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await runPhotos(process.argv.slice(2));
