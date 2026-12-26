// Black Girl Vision Board Kit 2027: page builder.
// node build.mjs samples        -> samples/*.jpg + samples/sample-pages.pdf (US Letter)
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const HERE = path.dirname(fileURLToPath(import.meta.url));
const b64 = (f) => fs.readFileSync(path.join(HERE, f)).toString('base64');
const face = (fam, file, w, st = 'normal') => `@font-face{font-family:'${fam}';font-weight:${w};font-style:${st};src:url(data:font/woff2;base64,${b64('fonts/' + file)}) format('woff2')}`;
const FONTS = [
  ...[500, 700, 900].flatMap((w) => [face('Bodoni', `bodoni-moda-latin-${w}-normal.woff2`, w), face('Bodoni', `bodoni-moda-latin-${w}-italic.woff2`, w, 'italic')]),
  face('Anton', 'anton-latin-400-normal.woff2', 400),
  ...[400, 500, 600].map((w) => face('Jost', `jost-latin-${w}-normal.woff2`, w)),
  face('Italianno', 'italianno-latin-400-normal.woff2', 400),
  ...[400, 700].map((w) => face('Courier P', `courier-prime-latin-${w}-normal.woff2`, w)),
].join('\n');

// One palette for the whole kit: pictures, words and cards all match.
export const C = { emerald: '#0E4B3A', leaf: '#2F7A5F', mint: '#DCE9E1', ivory: '#FBF6EC', gold: '#B98B36', sand: '#EBD9B8', cocoa: '#4A2A1E', coral: '#DE6B54', blush: '#F6D9CF', ink: '#1B1714' };
export const SIZE = { letter: { w: 8.5, h: 11 }, a4: { w: 8.27, h: 11.69 } };

const css = (s) => `${FONTS}
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font-family:Jost;color:${C.ink};background:#fff}
@page{size:${s.w}in ${s.h}in;margin:0}
.page{position:relative;width:${s.w}in;height:${s.h}in;padding:.42in .45in .4in;overflow:hidden;page-break-after:always;background:#fff;display:flex;flex-direction:column}
.top{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:.16in;color:${C.emerald}}
.top b{font:italic 700 17pt Bodoni}.top span{font:500 7.5pt Jost;letter-spacing:.16em;text-transform:uppercase;color:#7c7268}
.foot{margin-top:auto;padding-top:.09in;display:flex;justify-content:space-between;font:400 7pt Jost;color:#8a8077}
.cut{border:.8pt dashed #b9b0a6}
/* words */
.row{display:flex;gap:.11in;margin-bottom:.11in}
.w{flex:1 1 auto;display:flex;align-items:center;justify-content:center;text-align:center;white-space:nowrap;padding:.05in .16in}
.w.br{white-space:normal}
/* cards */
.cards{display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:1fr;gap:.12in;flex:1}
.card{position:relative;padding:.2in;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.card i.k{position:absolute;left:0;right:0;bottom:.17in;font:500 6.8pt Jost;letter-spacing:.2em;text-transform:uppercase;font-style:normal}
/* photos */
.ph{background-size:cover;background-position:center}
`;

const w = (t, st, grow = 1) => `<div class="w cut" style="flex-grow:${grow};${st}">${t}</div>`;
const F = {
  bod: (s, x = '') => `font:900 ${s}pt/1 Bodoni;letter-spacing:-.01em;${x}`,
  ital: (s, x = '') => `font:italic 500 ${s}pt/1 Bodoni;${x}`,
  ant: (s, x = '') => `font:400 ${s}pt/1 Anton;text-transform:uppercase;letter-spacing:.01em;${x}`,
  scr: (s, x = '') => `font:400 ${s}pt/1 Italianno;${x}`,
  typ: (s, x = '') => `font:700 ${s}pt/1 'Courier P';${x}`,
  jos: (s, x = '') => `font:600 ${s}pt/1 Jost;letter-spacing:.16em;text-transform:uppercase;${x}`,
};
const on = (bg, fg) => `background:${bg};color:${fg};`;
const page = (title, tag, body) => `<section class="page"><div class="top"><b>${title}</b><span>${tag}</span></div>${body}<div class="foot"><span>Print at 100% and cut on the dashed lines</span><span>The QuietWins Studio · Personal use only</span></div></section>`;

const wordsPage = () => page('Money & Home', 'Words to cut', [
  [w('Debt Free', F.bod(58, on(C.emerald, C.ivory)))],
  [w('my name on the deed', F.ital(23, `color:${C.emerald};`)), w('PAID IN FULL', F.ant(25, on(C.coral, '#fff')))],
  [w('Homeowner', F.scr(70, on(C.blush, C.cocoa)), 3), w('SAVED<br>FIRST', F.ant(29, `color:${C.emerald};line-height:1.06;`), 1)],
  [w('new keys, who this?', F.typ(17, on(C.sand, C.ink))), w('credit score: glowing', F.typ(15))],
  [w('Generational', F.bod(41, `color:${C.cocoa};`)), w('wealth', F.scr(60, on(C.emerald, C.sand)))],
  [w('Six Figures', F.ital(33, on(C.mint, C.emerald))), w('money loves me', F.jos(12.5, on(C.cocoa, C.ivory)))],
  [w('EMERGENCY FUND: FULL', F.ant(27, `color:${C.coral};`)), w('front porch<br>evenings', F.ital(18, on(C.blush, C.cocoa) + 'line-height:1.08;'))],
  [w('The house. The garden. The peace.', F.bod(21, on(C.sand, C.cocoa)))],
  [w('budget queen', F.scr(42, `color:${C.emerald};`)), w('INVESTED', F.jos(20, on(C.gold, '#fff'))), w('enough', F.ital(27))],
].map((r) => `<div class="row" style="flex:1 1 auto">${r.join('')}</div>`).join(''));

const AFF = [
  ['I am allowed to rest <em>before</em> I am tired.', 'Rest', 'emerald'], ['My hair grows. My patience grows. <em>I grow.</em>', 'Natural hair', 'blush'],
  ['I signed the lease, the loan and <em>the checks.</em> I can do this too.', 'Money', 'sand'], ['I do not have to be strong <em>every day.</em>', 'Peace', 'ivory'],
  ['Somebody prayed for the life <em>I am living.</em>', 'Faith', 'mint'], ['My friends clap when I win. <em>I clap louder.</em>', 'Sisterhood', 'coral'],
  ['It is not too late. I am <em>right on time.</em>', 'New start', 'cocoa'], ['I take up space, and I bring <em>a chair for the next one.</em>', 'Career', 'emerald'],
];
const TONE = { emerald: [C.emerald, C.ivory, C.sand], blush: [C.blush, C.cocoa, '#a35442'], sand: [C.sand, C.ink, '#7a5a1e'], ivory: [C.ivory, C.emerald, '#8A6420'], mint: [C.mint, C.emerald, C.leaf], coral: [C.coral, '#fff', '#fff'], cocoa: [C.cocoa, C.ivory, C.sand] };
const cardsPage = () => page('Affirmations', 'Cards to cut', `<div class="cards">${AFF.map(([t, k, c]) => { const [bg, fg, ac] = TONE[c]; return `<div class="card cut" style="background:${bg};color:${fg}"><style>.c-${c} em{color:${ac}}</style><p class="c-${c}" style="font:500 21pt/1.2 Bodoni;text-wrap:balance">${t}</p><i class="k" style="color:${ac}">${k}</i></div>`; }).join('')}</div>`);

const line = (l, x = '') => `<div style="display:flex;align-items:flex-end;gap:.08in;${x}"><span style="font:500 7pt Jost;letter-spacing:.1em;text-transform:uppercase;white-space:nowrap">${l}</span><span style="flex:1;border-bottom:.8pt solid currentColor;height:.24in"></span></div>`;
const guil = (c) => `repeating-radial-gradient(circle at 0 50%,transparent 0 6px,${c} 6px 6.7px),repeating-radial-gradient(circle at 100% 50%,transparent 0 6px,${c} 6px 6.7px)`;
const check = (bg, fg, head, g) => `<div class="cut" style="padding:.09in;flex:1"><div style="height:100%;padding:.2in .26in;color:${fg};background:${guil(g)},${bg};border:1.4pt solid ${fg};display:flex;flex-direction:column;justify-content:space-between">
 <div style="display:flex;justify-content:space-between;align-items:flex-start"><div><div style="font:700 19pt Bodoni">${head}</div><div style="font:500 7pt Jost;letter-spacing:.16em;text-transform:uppercase;margin-top:.03in">Vision check · not real money</div></div><div style="width:1.7in">${line('Date')}</div></div>
 <div style="display:flex;gap:.2in;align-items:flex-end">${line('Pay to', 'flex:1')}<div style="border:1.2pt solid ${fg};background:#fff;width:1.55in;height:.4in;padding:.05in .1in;font:700 15pt Bodoni">$</div></div>
 ${line('Amount in words')}
 <div style="display:flex;gap:.3in">${line('For', 'flex:1')}${line('Signed, future me', 'flex:1.2')}</div></div></div>`;
const bars = (n) => { let o = '', x = 0; for (let i = 0; i < n; i++) { const k = 1 + ((i * 7 + 3) % 4); o += `<rect x="${x}" width="${k}" height="40"/>`; x += k + 1 + ((i * 5) % 3); } return `<svg viewBox="0 0 ${x} 40" preserveAspectRatio="none" style="width:100%;height:.36in;fill:currentColor">${o}</svg>`; };
const plane = `<svg viewBox="0 0 24 24" style="width:.3in;height:.3in;fill:currentColor"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" transform="rotate(90 12 12)"/></svg>`;
const pass = (bg, fg, from) => { const f = (l, v = '') => `<div><div style="font:500 6.4pt Jost;letter-spacing:.14em;text-transform:uppercase;opacity:.75">${l}</div><div style="font:700 13pt Bodoni;border-bottom:.8pt solid currentColor;min-height:.27in">${v}&nbsp;</div></div>`;
 return `<div class="cut" style="padding:.09in;flex:1"><div style="height:100%;background:${bg};color:${fg};display:grid;grid-template-columns:1fr 2in">
 <div style="padding:.2in .24in;display:flex;flex-direction:column;justify-content:space-between"><div style="display:flex;justify-content:space-between;align-items:center"><span style="font:400 21pt Anton;letter-spacing:.02em">BOARDING PASS</span>${plane}</div>
 <div style="display:grid;grid-template-columns:1fr .3in 1fr;gap:.08in;align-items:end">${f('From', from)}<span style="font:700 13pt Bodoni">to</span>${f('To')}</div>
 <div style="display:grid;grid-template-columns:2fr 1fr 1fr;gap:.14in">${f('Passenger')}${f('Date')}${f('Seat', '1A')}</div></div>
 <div style="padding:.2in;border-left:1.4pt dashed currentColor;display:flex;flex-direction:column;justify-content:space-between"><div style="font:italic 700 15pt/1.1 Bodoni">First class<br>to 2027</div>${f('With')}${bars(34)}</div></div></div>`; };
const extrasPage = () => page('Checks & Passes', 'Write on them, then cut', `<div style="flex:1;display:flex;flex-direction:column;gap:.12in">${check(C.mint, C.emerald, 'The Bank of My Own Hands', '#0e4b3a16')}${check(C.sand, C.cocoa, 'Paid in Peace &amp; Purpose', '#4a2a1e14')}${pass(C.emerald, C.ivory, 'Where I am')}</div>`);

const img = (f) => `background-image:url(data:image/jpeg;base64,${fs.readFileSync(path.join(HERE, f)).toString('base64')})`;
const P = '../vision-planner-2027/src/photos/';
const ph = (f, x) => `<div class="cut" style="padding:.06in;${x}"><div class="ph" style="width:100%;height:100%;${img(P + f)}"></div></div>`;
const photosPage = () => page('Home & Travel', '5 big pictures', `<div style="flex:1;display:grid;gap:.12in;grid-template-columns:repeat(6,1fr);grid-template-rows:1.45fr 1fr 1fr">${ph('travel.jpg', 'grid-column:1/7')}${ph('home.jpg', 'grid-column:1/5')}${ph('flowers.jpg', 'grid-column:5/7')}${ph('camera.jpg', 'grid-column:1/4')}${ph('morning.jpg', 'grid-column:4/7')}</div>`);

const mode = process.argv[2] || 'samples';
if (mode === 'samples') {
  const pages = [wordsPage, cardsPage, extrasPage, photosPage];
  const html = `<!doctype html><meta charset="utf-8"><title>Sample pages</title><style>${css(SIZE.letter)}</style>${pages.map((p) => p()).join('')}`;
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 816, height: 1056 }, deviceScaleFactor: 2 });
  await pg.setContent(html); await pg.evaluate(() => document.fonts.ready);
  const over = await pg.evaluate(() => [...document.querySelectorAll('.page')].map((p, i) => [i + 1, p.scrollHeight - p.clientHeight, p.scrollWidth - p.clientWidth, [...p.querySelectorAll('.w,.card')].filter((e) => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1).map((e) => e.textContent.slice(0, 20))]));
  console.log(JSON.stringify(over));
  const els = await pg.$$('.page');
  const names = ['words', 'affirmations', 'checks-passes', 'photos'];
  for (let i = 0; i < els.length; i++) await els[i].screenshot({ path: path.join(HERE, `samples/0${i + 1}-${names[i]}.jpg`), type: 'jpeg', quality: 88 });
  await pg.pdf({ path: path.join(HERE, 'samples/sample-pages.pdf'), width: '8.5in', height: '11in', printBackground: true });
  await b.close();
}
