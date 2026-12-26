// Black Girl Vision Board Kit 2027: page builder.
//   node build.mjs                 -> dist/*.pdf (Letter + A4, colour + ink saver) and the piece counts
//   node build.mjs preview <dir>   -> small JPG of every Letter page, to look at
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { WORDS, TITLES, CARDS, CHECKS, PASSES, TALK, BINGO } from './content.mjs';
import { NAMES, sticker } from './art.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
export const HERE = path.dirname(fileURLToPath(import.meta.url));
const b64 = (f) => fs.readFileSync(path.join(HERE, f)).toString('base64');
const face = (fam, file, w, st = 'normal') => `@font-face{font-family:'${fam}';font-weight:${w};font-style:${st};src:url(data:font/woff2;base64,${b64('fonts/' + file)}) format('woff2')}`;
const FONTS = [
  ...[500, 700, 900].flatMap((w) => [face('Bodoni', `bodoni-moda-latin-${w}-normal.woff2`, w), face('Bodoni', `bodoni-moda-latin-${w}-italic.woff2`, w, 'italic')]),
  face('Anton', 'anton-latin-400-normal.woff2', 400), ...[400, 500, 600].map((w) => face('Jost', `jost-latin-${w}-normal.woff2`, w)),
  face('Italianno', 'italianno-latin-400-normal.woff2', 400), ...[400, 700].map((w) => face('Courier P', `courier-prime-latin-${w}-normal.woff2`, w))].join('\n');
export const C = { emerald: '#0E4B3A', leaf: '#2F7A5F', mint: '#DCE9E1', ivory: '#FBF6EC', gold: '#B98B36', sand: '#EBD9B8', cocoa: '#4A2A1E', coral: '#DE6B54', blush: '#F6D9CF', ink: '#1B1714' };
export const SIZE = { letter: { w: 8.5, h: 11 }, a4: { w: 8.27, h: 11.69 } };
let INK = false; const pieces = {}; const count = (k, n = 1) => { pieces[k] = (pieces[k] || 0) + n; };
const DARK = new Set([C.emerald, C.leaf, C.gold, C.cocoa, C.coral, C.ink]);
const tone = (bg, fg) => (INK ? `background:#fff;color:${DARK.has(bg) ? bg : fg};` : `background:${bg};color:${fg};`);

const css = (s) => `${FONTS}
*{box-sizing:border-box;margin:0;padding:0}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font-family:Jost;color:${C.ink};background:#fff}@page{size:${s.w}in ${s.h}in;margin:0}
.page{position:relative;width:${s.w}in;height:${s.h}in;padding:.42in .45in .36in;overflow:hidden;break-after:page;background:#fff;display:flex;flex-direction:column}
.top{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:.15in;color:${C.emerald}}
.top b{font:italic 700 17pt Bodoni}.top span{font:500 7.5pt Jost;letter-spacing:.16em;text-transform:uppercase;color:#756b61}
.foot{padding-top:.09in;display:flex;justify-content:space-between;font:400 7pt Jost;color:#81776d}
.body{flex:1;min-height:0;display:flex;flex-direction:column}
.cut{border:.8pt dashed #b3a99e}
.row{display:flex;gap:.1in;min-height:0}.row+.row{margin-top:.1in}
.w{min-width:0;min-height:0;display:flex;align-items:center;justify-content:center;text-align:center;overflow:hidden;padding:.05in .15in}
.w span{display:block;white-space:nowrap;line-height:1.04}
.grid{flex:1;min-height:0;display:grid;gap:.1in}
.card{position:relative;min-height:0;padding:.14in .22in .3in;display:flex;align-items:center;justify-content:center;text-align:center}
.card p{font:500 18pt/1.18 Bodoni;text-wrap:balance}.card em{display:inline-block}.card i{position:absolute;left:0;right:0;bottom:.12in;font:500 6.4pt Jost;letter-spacing:.2em;text-transform:uppercase}
.tile{display:flex;align-items:center;justify-content:center;line-height:1}
.ln{border-bottom:.8pt solid #9b9186;height:.34in}.lab{font:600 7.5pt Jost;letter-spacing:.14em;text-transform:uppercase;color:${C.emerald}}
h1{font:900 40pt/1 Bodoni;color:${C.emerald};letter-spacing:-.01em}h1 em{font-weight:500}.sub{font:400 11.5pt/1.45 Jost;color:#4b423b;margin-top:.08in;max-width:7.4in}
.box{border:1pt solid ${C.emerald};padding:.16in}
.ph{width:100%;height:100%;background-size:cover;background-position:center}`;

// Runs in the page: makes each word as big as its box allows, on one line or two.
const FIT = () => {
  for (const el of document.querySelectorAll('.w')) {
    const s = el.firstElementChild, cs = getComputedStyle(el), W = el.clientWidth - parseFloat(cs.paddingLeft) * 2, H = el.clientHeight - parseFloat(cs.paddingTop) * 2, max = +el.dataset.max * 4 / 3, txt = s.textContent, k = +el.dataset.h || 1;
    const best = (html) => { s.innerHTML = html; let lo = 6, hi = max; for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; s.style.fontSize = m + 'px'; const r = s.getBoundingClientRect(); (r.width <= W && r.height * k <= H) ? lo = m : hi = m; } return lo; };
    let html = txt, f = best(txt); const ws = txt.split(' ');
    if (ws.length > 1 && f < max * .8) { let o = [1e9, 1]; for (let i = 1; i < ws.length; i++) { const d = Math.abs(ws.slice(0, i).join(' ').length - ws.slice(i).join(' ').length); if (d < o[0]) o = [d, i]; } const h2 = ws.slice(0, o[1]).join(' ') + '<br>' + ws.slice(o[1]).join(' '), f2 = best(h2); if (f2 > f * 1.18) { html = h2; f = f2; } }
    s.innerHTML = html; s.style.fontSize = f + 'px';
  }
};
export const page = (title, tag, body, foot = 'Print at 100% and cut on the dashed lines') => `<section class="page"><div class="top"><b>${title}</b><span>${tag}</span></div><div class="body">${body}</div><div class="foot"><span>${foot}</span><span>The QuietWins Studio · Personal use only</span></div></section>`;

// ---- words -------------------------------------------------------------------------------------
const FACE = { bod: "font-family:Bodoni;font-weight:900;letter-spacing:-.01em", ital: 'font-family:Bodoni;font-style:italic;font-weight:500', ant: 'font-family:Anton;text-transform:uppercase;letter-spacing:.01em', scr: 'font-family:Italianno', typ: "font-family:'Courier P';font-weight:700", jos: 'font-family:Jost;font-weight:600;letter-spacing:.14em;text-transform:uppercase' };
const MAX = { bod: 62, ital: 46, ant: 50, scr: 74, typ: 24, jos: 24 };
const paint = () => ({ white: ['#fff', C.emerald], white2: ['#fff', C.cocoa], white3: ['#fff', C.coral], white4: ['#fff', C.ink], em: [C.emerald, C.ivory], em2: [C.emerald, C.sand], blush: [C.blush, C.cocoa], sand: [C.sand, C.ink], mint: [C.mint, C.emerald], cocoa: [C.cocoa, C.ivory], coral: [C.coral, '#fff'], gold: [C.gold, '#fff'] });
const word = (t, f, p, grow, max) => { const [bg, fg] = paint()[p]; count('words and phrases'); return `<div class="w cut" data-max="${max || MAX[f]}" data-h="${f === 'scr' ? 1.06 : 1}" style="flex:${grow.toFixed(2)} 1 0;${tone(bg, fg)}"><span style="${FACE[f]}">${t}</span></div>`; };
const BIG = [['bod', 'em'], ['scr', 'blush'], ['ant', 'coral'], ['ital', 'mint'], ['bod', 'sand'], ['ant', 'cocoa'], ['scr', 'em2'], ['bod', 'white2'], ['ital', 'cocoa'], ['ant', 'gold'], ['bod', 'coral'], ['scr', 'white']];
const MID = [['ital', 'white'], ['ant', 'sand'], ['typ', 'white4'], ['scr', 'em2'], ['bod', 'white2'], ['ital', 'blush'], ['jos', 'mint'], ['ant', 'white3'], ['typ', 'blush'], ['bod', 'mint'], ['scr', 'white2'], ['ital', 'sand'], ['ant', 'white'], ['bod', 'gold'], ['ital', 'white4'], ['typ', 'sand'], ['bod', 'white'], ['scr', 'coral'], ['ant', 'mint']];
const SML = [['jos', 'cocoa'], ['bod', 'coral'], ['scr', 'mint'], ['ant', 'em'], ['jos', 'gold'], ['ital', 'sand'], ['bod', 'em']];
const ROWS = ['B MM SM MM B MM MS MM M SM', 'MM B MS MM SM M B MM MM MS', 'B M MM SM MM MS B MM SM MM', 'SM MM B MM MS MM M MM B MS'].map((r) => r.split(' '));
const H = { B: 1.75, M: .85, MM: 1, SM: 1.05, MS: 1.05 };
let mi = 0, bi = 0, si = 0;
const wordPages = () => WORDS.flatMap((t, ti) => [0, 1].map((h) => {
  const big = t.big.slice(h * 2, h * 2 + 2), sm = t.small.slice(h * 3, h * 3 + 3), mid = t.mid.slice(h * 12, h * 12 + 12);
  const solo = mid.splice(mid.reduce((b, x, i) => (x.length > mid[b].length ? i : b), 0), 1)[0];
  const rows = ROWS[(ti * 2 + h + (ti > 1 ? 1 : 0)) % 4].map((r) => {
    const cells = r === 'B' ? [[big.shift(), 'b']] : r === 'M' ? [[solo, 'm']] : r.split('').map((c) => (c === 'M' ? [mid.shift(), 'm'] : [sm.shift(), 's']));
    return `<div class="row" style="flex:${H[r]} 1 0">${cells.map(([x, k]) => { let [f, p] = k === 'b' ? BIG[bi++ % 12] : k === 'm' ? MID[mi++ % 19] : SML[si++ % 7]; if (f === 'jos' && x.length > 15) f = 'bod'; if (r === 'M' && f === 'scr') f = 'ital'; if (f === 'typ' && x.length > 24) f = 'ital'; return word(x, f, p, k === 's' ? 8 : Math.max(9, x.length) ** .8 * 1.35, k === 'b' ? { bod: 74, scr: 104, ant: 72, ital: 70 }[f] : 0); }).join('')}</div>`;
  });
  return page(t.name, `Words to cut · ${h + 1} of 2`, rows.join(''));
}));
const titlePage = () => { const st = [['bod', 'em', 130], ['scr', 'white', 96], ['ant', 'coral', 50], ['ital', 'mint', 50], ['bod', 'white2', 40], ['scr', 'blush', 70], ['typ', 'white4', 30], ['ant', 'cocoa', 50], ['ital', 'white', 44], ['bod', 'gold', 40], ['ant', 'sand', 48], ['scr', 'em2', 70]]; let i = 0;
  const w = (n) => { const o = TITLES.slice(i, i + n).map((x, j) => { const [f, p, m] = st[i + j]; return word(x, f, p, Math.max(6, x.length) ** .8, m); }).join(''); i += n; return o; };
  return page('Board titles', 'Words to cut', [[1, 2.4], [1, 1.5], [2, 1], [1, 1], [2, 1], [2, 1], [1, 1], [2, 1.1]].map(([n, h]) => `<div class="row" style="flex:${h} 1 0">${w(n)}</div>`).join('')); };

// ---- cards, stickers, letters, tape --------------------------------------------------------------
const TONE = { emerald: [C.emerald, C.ivory, C.sand], blush: [C.blush, C.cocoa, '#A03F2C'], sand: [C.sand, C.ink, '#7A5A1E'], ivory: [C.ivory, C.emerald, '#8A6420'], mint: [C.mint, C.emerald, C.leaf], coral: [C.coral, '#fff', '#fff'], cocoa: [C.cocoa, C.ivory, C.sand] };
const ORDER = ['emerald', 'blush', 'sand', 'ivory', 'mint', 'coral', 'cocoa', 'emerald', 'ivory', 'blush', 'coral', 'sand', 'emerald', 'mint'];
const cardPages = () => Array.from({ length: 12 }, (_, p) => { const set = CARDS.slice(p * 10, p * 10 + 10);
  return page(`Affirmations: ${set[0][1]}`, '10 cards to cut', `<div class="grid" style="grid-template:repeat(5,1fr)/1fr 1fr">${set.map(([t, k], i) => { const [bg, fg, ac0] = TONE[ORDER[(p * 3 + i) % 14]]; const ac = INK && DARK.has(bg) ? C.coral : ac0; count('affirmation cards'); return `<div class="card cut" style="${tone(bg, fg)}"><p>${t.replace(/\*(.+?)\*/g, `<em style="color:${ac}">$1</em>`)}</p><i style="font-style:normal;color:${ac}">${k}</i></div>`; }).join('')}</div>`); });
const stickerPages = (s) => ['emerald', 'coral', 'cocoa'].map((w, i) => page('Stickers', `42 pieces · page ${i + 1} of 3`, `<div class="grid" style="gap:0;grid-template:repeat(7,1fr)/repeat(6,1fr)">${NAMES.map((n) => { count('stickers'); return `<div class="tile">${sticker(n, w, Math.min((s.w - .9) / 6, (s.h - 1.4) / 7) * 96 * .97)}</div>`; }).join('')}</div>`, 'Print on sticker paper or plain paper, then cut around the white border'));
const letterPages = () => [0, 1].map((v) => { const ch = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZAEINORST01234567892027', '2027', 'My', 'the', 'and', '&amp;', '!', '?', '$']; const P = paint(), fs = v ? ['ant', 'typ', 'bod'] : ['bod', 'ital', 'scr'], ps = v ? ['em', 'white4', 'sand', 'coral', 'white', 'mint', 'cocoa', 'white3', 'gold', 'blush', 'white2'] : ['white', 'blush', 'em2', 'white2', 'sand', 'mint', 'white3', 'cocoa', 'white4', 'gold', 'coral'];
  return page('Letters & numbers', `${ch.length} tiles · set ${v + 1} of 2`, `<div class="grid" style="gap:.09in;grid-template:repeat(8,1fr)/repeat(7,1fr)">${ch.map((c, i) => { const f = fs[(i * 2 + (i >> 2)) % 3], [bg, fg] = P[ps[(i * 4 + (i / 7 | 0)) % 11]], n = c.replace('&amp;', '&').length; count('letters and numbers'); return `<div class="tile cut" style="${tone(bg, fg)}${FACE[f]};letter-spacing:0;${n > 1 ? 'text-transform:none;' : ''}font-size:${(n > 3 ? 22 : n > 1 ? 30 : f === 'scr' ? 62 : 46)}pt">${c}</div>`; }).join('')}</div>`); });
const tapePage = () => { const S = (d, c) => `url(&quot;data:image/svg+xml,${encodeURIComponent(d.replace(/@/g, c))}&quot;)`;
  const pat = { dots: "<svg xmlns='http://www.w3.org/2000/svg' width='22' height='22'><circle cx='6' cy='6' r='2.6' fill='@'/><circle cx='17' cy='17' r='2.6' fill='@'/></svg>", lines: "<svg xmlns='http://www.w3.org/2000/svg' width='14' height='14'><path d='M-2 16L16-2M-2 2L2-2M12 16l4-4' stroke='@' stroke-width='3'/></svg>", zig: "<svg xmlns='http://www.w3.org/2000/svg' width='24' height='16'><path d='M0 12L12 3l12 9' fill='none' stroke='@' stroke-width='2.6'/></svg>", arch: "<svg xmlns='http://www.w3.org/2000/svg' width='32' height='24'><path d='M3 24a13 13 0 0 1 26 0M9 24a7 7 0 0 1 14 0' fill='none' stroke='@' stroke-width='2.4'/></svg>", tri: "<svg xmlns='http://www.w3.org/2000/svg' width='28' height='24'><path d='M4 20L14 5l10 15z' fill='@'/></svg>", check: "<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20'><path d='M0 0h10v10H0zM10 10h10v10H10z' fill='@'/></svg>", leaf: "<svg xmlns='http://www.w3.org/2000/svg' width='34' height='22'><path d='M4 18C4 9 10 4 18 4c0 9-5 14-14 14zM20 18c0-7 4-11 11-12 0 8-4 12-11 12z' fill='@'/></svg>", heart: "<svg xmlns='http://www.w3.org/2000/svg' width='26' height='22'><path d='M13 18C5 12 4 9 4 7c0-4 6-5 9 0 3-5 9-4 9 0 0 2-1 5-9 11z' fill='@'/></svg>" };
  const L = [['dots', C.emerald, C.sand], ['lines', C.blush, C.coral], ['zig', C.cocoa, C.sand], ['arch', C.sand, C.emerald], ['tri', C.mint, C.emerald], ['check', C.ivory, C.gold], ['leaf', C.coral, '#ffffff'], ['heart', C.blush, C.emerald], ['lines', C.emerald, C.leaf], ['arch', C.cocoa, C.gold], ['dots', C.sand, C.coral], ['zig', C.mint, C.leaf], ['leaf', C.ivory, C.emerald], ['tri', C.gold, C.ivory], ['heart', C.emerald, C.sand], ['check', C.blush, '#ffffff']];
  return page('Paper tape', '16 strips to cut', `<div class="grid" style="grid-template:repeat(16,1fr)/1fr">${L.map(([p, bg, c]) => { count('tape strips'); return `<div class="cut" style="background:${S(pat[p], INK && !DARK.has(c) ? bg : c)} center/auto,${INK ? '#fff' : bg}"></div>`; }).join('')}</div>`); };

// ---- checks and passes ---------------------------------------------------------------------------
const line = (l, x = '') => `<div style="display:flex;align-items:flex-end;gap:.08in;${x}"><span style="font:500 6.8pt Jost;letter-spacing:.1em;text-transform:uppercase;white-space:nowrap">${l}</span><span style="flex:1;border-bottom:.8pt solid currentColor;height:.2in"></span></div>`;
const guil = (c) => `repeating-radial-gradient(circle at 0 50%,transparent 0 6px,${c} 6px 6.7px),repeating-radial-gradient(circle at 100% 50%,transparent 0 6px,${c} 6px 6.7px)`;
const check = (head, bg, fg) => { count('vision checks'); return `<div class="cut" style="padding:.08in;min-height:0"><div style="height:100%;padding:.15in .24in;color:${fg};background:${guil(fg + '14')},${INK ? '#fff' : bg};border:1.4pt solid ${fg};display:flex;flex-direction:column;justify-content:space-between">
 <div style="display:flex;justify-content:space-between;align-items:flex-start"><div><div style="font:700 17pt Bodoni">${head}</div><div style="font:500 6.6pt Jost;letter-spacing:.16em;text-transform:uppercase;margin-top:.02in">Vision check · not real money</div></div><div style="width:1.7in">${line('Date')}</div></div>
 <div style="display:flex;gap:.2in;align-items:flex-end">${line('Pay to', 'flex:1')}<div style="border:1.2pt solid ${fg};background:#fff;width:1.55in;height:.36in;padding:.04in .1in;font:700 14pt Bodoni">$</div></div>
 ${line('Amount in words')}<div style="display:flex;gap:.3in">${line('For', 'flex:1')}${line('Signed, future me', 'flex:1.2')}</div></div></div>`; };
const bars = (n) => { let o = '', x = 0; for (let i = 0; i < n; i++) { const k = 1 + ((i * 7 + 3) % 4); o += `<rect x="${x}" width="${k}" height="40"/>`; x += k + 1 + ((i * 5) % 3); } return `<svg viewBox="0 0 ${x} 40" preserveAspectRatio="none" style="width:100%;height:.3in;fill:currentColor">${o}</svg>`; };
const PLANE = '<svg viewBox="0 0 24 24" style="width:.28in;height:.28in;fill:currentColor"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" transform="rotate(90 12 12)"/></svg>';
const pass = ([from, stub], bg, fg) => { count('boarding passes'); const f = (l, v = '') => `<div><div style="font:500 6.2pt Jost;letter-spacing:.14em;text-transform:uppercase">${l}</div><div style="font:700 12.5pt Bodoni;border-bottom:.8pt solid currentColor;min-height:.26in;white-space:nowrap">${v}&nbsp;</div></div>`;
 return `<div class="cut" style="padding:.08in;min-height:0"><div style="height:100%;${tone(bg, fg)}${INK ? 'border:1.4pt solid currentColor;' : ''}display:grid;grid-template-columns:1fr 2in">
 <div style="padding:.16in .24in;display:flex;flex-direction:column;justify-content:space-between"><div style="display:flex;justify-content:space-between;align-items:center"><span style="font:400 19pt Anton;letter-spacing:.02em">BOARDING PASS</span>${PLANE}</div>
 <div style="display:grid;grid-template-columns:1fr .25in 1fr;gap:.08in;align-items:end">${f('From', from)}<span style="font:700 12pt Bodoni;padding-bottom:.03in">to</span>${f('To')}</div><div style="display:grid;grid-template-columns:2fr 1fr 1fr;gap:.14in">${f('Passenger')}${f('Date')}${f('Seat', '1A')}</div></div>
 <div style="padding:.16in .18in;border-left:1.4pt dashed currentColor;display:flex;flex-direction:column;justify-content:space-between"><div style="font:italic 700 13.5pt/1.1 Bodoni;text-wrap:balance">${stub}</div>${f('With')}${bars(34)}</div></div></div>`; };
const four = (a) => `<div class="grid" style="grid-template:repeat(4,1fr)/1fr">${a.join('')}</div>`;
const CK = [[C.mint, C.emerald], [C.sand, C.cocoa], [C.blush, '#8F3A29'], [C.ivory, C.emerald], [C.sand, C.emerald], [C.mint, C.cocoa], [C.ivory, '#8F3A29'], [C.blush, C.cocoa]];
const PK = [[C.emerald, C.ivory], [C.coral, '#fff'], [C.cocoa, C.ivory], [C.sand, C.cocoa], [C.mint, C.emerald], [C.gold, '#fff'], [C.blush, C.cocoa], [C.emerald, C.sand]];
const checkPages = () => [0, 1].map((p) => page('Vision checks', `Write, sign, cut · ${p + 1} of 2`, four(CHECKS.slice(p * 4, p * 4 + 4).map((h, i) => check(h, ...CK[p * 4 + i])))));
const passPages = () => [0, 1].map((p) => page('Boarding passes', `Write, cut · ${p + 1} of 2`, four(PASSES.slice(p * 4, p * 4 + 4).map((h, i) => pass(h, ...PK[p * 4 + i])))));

// ---- goals and party -------------------------------------------------------------------------------
const lines = (n, h = .36) => Array.from({ length: n }, () => `<div class="ln" style="height:${h}in"></div>`).join('');
const goal = (tag, h1, sub, body, top = 'My 2027') => page(top, tag, `<h1>${h1}</h1><p class="sub">${sub}</p><div style="flex:1;min-height:0;margin-top:.22in;display:flex;flex-direction:column">${body}</div>`, 'Print as many copies as you need');
const lay = (name, tip, cells, cols, rows) => `<div style="display:grid;grid-template-columns:2.5in 1fr;gap:.35in;min-height:0"><div style="border:1.2pt solid ${C.emerald};padding:.08in;display:grid;gap:.06in;grid-template:repeat(${rows},1fr)/repeat(${cols},1fr)">${cells.map(([a, k]) => `<div style="grid-area:${a};${tone({ P: C.mint, W: C.coral, A: C.sand, T: C.emerald }[k], { P: C.emerald, W: '#fff', A: C.cocoa, T: C.ivory }[k])}border:.6pt solid #8d8379;display:flex;align-items:center;justify-content:center;font:600 6.6pt Jost;letter-spacing:.06em;text-transform:uppercase">${{ P: 'Picture', W: 'Words', A: 'Card', T: '2027' }[k]}</div>`).join('')}</div><div style="align-self:center"><div style="font:700 21pt/1.05 Bodoni;color:${C.emerald}">${name}</div><p style="font:400 11.5pt/1.45 Jost;margin-top:.08in">${tip}</p></div></div>`;
const layoutPage = () => page('Before you glue', 'Three ways to lay out your board', `<h1>Lay it out <em>first</em></h1><p class="sub">Put everything down without glue, take a photo with your phone, and look at it small. Move what feels wrong, then glue.</p><div class="grid" style="grid-template:repeat(3,1fr)/1fr;gap:.22in;margin-top:.22in">${[
  lay('The magazine wall', 'Pictures edge to edge, words on top of the joins. Start with the biggest picture near the middle and work out to the corners. Best when you have many pictures.', [['1/1/3/3', 'P'], ['1/3/2/5', 'P'], ['1/5/3/7', 'P'], ['2/3/4/5', 'T'], ['3/1/5/3', 'P'], ['3/5/4/7', 'W'], ['4/3/6/5', 'P'], ['4/5/6/7', 'P'], ['5/1/6/3', 'A']], 6, 5),
  lay('Four corners', 'One part of your life in each corner, for example money, home, love and rest. Your title goes in the center. Best when you want a calm board that is easy to read.', [['1/1/3/3', 'P'], ['1/3/2/4', 'A'], ['2/3/3/4', 'W'], ['1/5/3/7', 'P'], ['1/4/3/5', 'P'], ['3/1/4/7', 'T'], ['4/1/6/3', 'P'], ['4/3/6/4', 'P'], ['4/4/5/5', 'W'], ['5/4/6/5', 'A'], ['4/5/6/7', 'P']], 6, 5),
  lay('One big dream', 'One picture takes half the board. Everything else is smaller and supports it. Best when 2027 is about one thing: the house, the degree, the business.', [['1/1/5/4', 'P'], ['5/1/6/4', 'W'], ['1/4/2/7', 'T'], ['2/4/4/6', 'P'], ['2/6/3/7', 'A'], ['3/6/4/7', 'P'], ['4/4/6/5', 'A'], ['4/5/6/7', 'P']], 6, 5)].join('')}</div>`, 'Keep this page next to you while you build');
const AREAS = ['Money', 'Home', 'Career & learning', 'My business', 'Love', 'Family', 'Sisterhood', 'Health & strength', 'Hair & beauty', 'Rest', 'Faith & purpose', 'Travel & fun'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const goalPages = () => [
  goal('Goals · 1 of 6', 'My word <em>for the year</em>', 'One word you can say to yourself on a hard morning. Pick from the word pages, or write your own.', `<div class="box" style="height:2.3in;display:flex;align-items:flex-end;justify-content:center;padding-bottom:.35in"><div style="width:80%;border-bottom:1.2pt solid ${C.gold}"></div></div>${['Why this word?', 'What will I do more of?', 'What will I say no to?'].map((q) => `<div style="flex:1;padding-top:.2in"><div class="lab">${q}</div>${lines(3)}</div>`).join('')}`),
  goal('Goals · 2 of 6', 'Twelve parts <em>of my life</em>', 'One sentence for each. Leave a box empty if it is fine as it is.', `<div class="grid" style="grid-template:repeat(6,1fr)/1fr 1fr;gap:.12in">${AREAS.map((a) => `<div class="box" style="padding:.1in .14in"><div class="lab">${a}</div>${lines(2, .4)}</div>`).join('')}</div>`),
  goal('Goals · 3 of 6', 'My money <em>page</em>', 'Three numbers and three moves. Keep it simple enough to look at.', `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:.14in">${['I want to save', 'I want to pay off', 'I want to earn'].map((q) => `<div class="box" style="height:1.35in"><div class="lab">${q}</div><div style="font:700 24pt Bodoni;color:${C.gold};margin-top:.12in">$</div></div>`).join('')}</div>${['My next three money moves', 'What I will spend on with joy', 'Who or what helps me stay on track'].map((q, i) => `<div style="flex:1;padding-top:.22in"><div class="lab">${q}</div>${lines(i ? 3 : 4)}</div>`).join('')}`),
  goal('Goals · 4 of 6', 'The next <em>90 days</em>', 'Three goals from your board. One small step each week is plenty.', `<div class="grid" style="grid-template:repeat(3,1fr)/1fr;gap:.16in">${[1, 2, 3].map((n) => `<div class="box" style="align-content:space-between;display:grid;grid-template-columns:1fr 1.35fr;gap:.25in"><div><div class="lab">Goal ${n}</div>${lines(2, .4)}<div class="lab" style="margin-top:.16in">My first step</div>${lines(1, .4)}<div class="lab" style="margin-top:.16in">By</div>${lines(1, .3)}</div><div><div class="lab">Weeks</div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:.1in;margin-top:.1in">${Array.from({ length: 12 }, (_, i) => `<div style="border:.8pt solid #9b9186;height:.5in;padding:.04in .06in;font:500 8pt Jost;color:#756b61">${i + 1}</div>`).join('')}</div></div></div>`).join('')}</div>`),
  goal('Goals · 5 of 6', 'Twelve small <em>check-ins</em>', 'On the last day of each month, look at your board and write one line.', `<div style="flex:1;display:flex;flex-direction:column;justify-content:space-between"><div style="display:grid;grid-template-columns:1.05in 1fr 1fr;gap:.15in"><span></span><span class="lab">What moved</span><span class="lab">What I am proud of</span></div>${MONTHS.map((m) => `<div style="display:grid;grid-template-columns:1.05in 1fr 1fr;gap:.15in;align-items:end"><span style="font:italic 700 13pt Bodoni;color:${C.emerald}">${m}</span><span class="ln"></span><span class="ln"></span></div>`).join('')}</div>`),
  goal('Goals · 6 of 6', 'A letter <em>to December me</em>', 'Write it in January, fold it behind your board, and open it on December 31, 2027.', `<div style="font:italic 500 15pt Bodoni;color:${C.cocoa}">Dear me,</div>${lines(17, .355)}<div style="font:italic 500 15pt Bodoni;color:${C.cocoa};margin-top:.2in">With love,</div>`),
];
const rnd = (seed) => () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const bingo = (n) => { const r = rnd(n * 7919 + 13), a = [...BINGO]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } a.splice(12, 0, '<b style="font:italic 700 12pt Bodoni">Free: she is here</b>'); count('bingo cards');
  return `<div class="cut" style="padding:.14in;min-height:0;display:flex;flex-direction:column"><div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:.08in"><span style="font:900 19pt/1 Bodoni;color:${C.emerald}">Find someone who…</span><span class="lab">Bingo card ${n}</span></div><div style="flex:1;min-height:0;display:grid;grid-template:repeat(5,1fr)/repeat(5,1fr);gap:.05in">${a.slice(0, 25).map((x, i) => `<div style="${i === 12 ? tone(C.coral, '#fff') : i % 2 ? tone(C.mint, C.ink) : 'background:#fff;'}border:.8pt solid ${C.emerald};display:flex;align-items:center;justify-content:center;text-align:center;font:500 9.6pt/1.12 Jost;padding:.04in">${x}</div>`).join('')}</div></div>`; };
const invite = (bg, fg, ac) => `<div class="cut" style="padding:.1in;min-height:0"><div style="height:100%;${tone(bg, fg)}${INK ? 'border:1.4pt solid;' : ''}padding:.26in .4in;display:flex;flex-direction:column;justify-content:space-between;text-align:center"><div><div style="font:500 8pt Jost;letter-spacing:.24em;text-transform:uppercase">You are invited</div><div style="font:900 44pt/1 Bodoni;margin-top:.12in">Vision Board Party</div><div style="font:400 34pt/1 Italianno;color:${INK ? C.coral : ac};margin-top:.04in">snacks, scissors and big plans</div></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:.42in .35in;text-align:left">${['For', 'Date and time', 'Where', 'RSVP'].map((l) => line(l)).join('')}</div><div style="font:500 9pt Jost">Bring: one photo of yourself, a pair of scissors and one dream you have not said out loud.</div></div></div>`;
const partyPages = () => [
  page('Vision board party', 'Invitations · 2 to cut', `<div class="grid" style="grid-template:1fr 1fr/1fr">${invite(C.emerald, C.ivory, C.sand)}${invite(C.blush, C.cocoa, '#A03F2C')}</div>`),
  goal('Hosting plan', 'Host it <em>without the stress</em>', 'A two-hour plan for 4 to 10 people. National Vision Board Day is Saturday, January 9, 2027.', `<div style="display:grid;grid-template-columns:1.15fr 1fr;gap:.35in;flex:1"><div style="display:flex;flex-direction:column">${[['0:00', 'Arrive, eat, music on. Hand out bingo cards.'], ['0:20', 'One question each from the talk cards.'], ['0:40', 'Everyone picks 10 pictures and 10 words. No gluing yet.'], ['1:00', 'Lay it out, trade pieces, then glue.'], ['1:40', 'Show your board. One sentence is enough.'], ['1:55', 'Group photo. Set a date for a check-in call.']].map(([h, x]) => `<div style="display:grid;flex:1;align-content:center;grid-template-columns:.75in 1fr;border-bottom:.8pt solid #d8cfc3"><b style="font:700 17pt/1.1 Bodoni;color:${C.gold}">${h}</b><span style="font:400 12.5pt/1.35 Jost">${x}</span></div>`).join('')}</div><div class="box"><div class="lab">Print before they come</div>${['Pictures: 1 set for every 3 people', 'Words and cards: 1 set for every 3 people', 'Bingo: 1 card each', 'Talk cards: 1 set'].map((x) => `<p style="font:400 10.5pt/1.35 Jost;padding:.055in 0">☐ ${x}</p>`).join('')}<div class="lab" style="margin-top:.16in">Buy</div>${['Poster board or cork boards', 'Scissors, 1 for 2 people', 'Glue sticks and tape', 'Markers', 'Snacks and drinks'].map((x) => `<p style="font:400 10.5pt/1.35 Jost;padding:.055in 0">☐ ${x}</p>`).join('')}<div class="lab" style="margin-top:.16in">Who is coming</div>${lines(9, .3)}</div></div>`, 'Vision board party'),
  ...[0, 1].map((p) => page('Talk cards', `8 cards to cut · ${p + 1} of 2`, `<div class="grid" style="grid-template:repeat(4,1fr)/1fr 1fr">${TALK.slice(p * 8, p * 8 + 8).map((q, i) => { count('talk cards'); const [bg, fg] = TONE[['mint', 'emerald', 'cocoa', 'blush', 'sand', 'coral', 'emerald', 'ivory'][i]]; return `<div class="card cut" style="${tone(bg, fg)}padding-bottom:.14in"><p style="font-size:17pt">${q}</p></div>`; }).join('')}</div>`)),
  ...[0, 1, 2, 3].map((p) => page('Party bingo', `2 cards to cut · ${p + 1} of 4`, `<div class="grid" style="grid-template:1fr 1fr/1fr">${bingo(p * 2 + 1)}${bingo(p * 2 + 2)}</div>`)),
];

export const SETS = {
  words: (s) => [titlePage(), ...wordPages(), ...cardPages(), ...letterPages(), ...stickerPages(s), tapePage(), ...checkPages(), ...passPages()],
  goals: () => [layoutPage(), ...goalPages(), ...partyPages()],
};
export async function open() { const b = await chromium.launch(); return b; }
export async function render(b, size, pages, ink = false) {
  const pg = await b.newPage({ viewport: { width: Math.round(SIZE[size].w * 96), height: Math.round(SIZE[size].h * 96) } });
  await pg.setContent(`<!doctype html><html lang="en"><meta charset="utf-8"><title>Black Girl Vision Board Kit 2027</title><style>${css(SIZE[size])}${ink ? '.w,.card{border-color:#8d8379}' : ''}</style>${pages.join('')}`);
  await pg.evaluate(() => document.fonts.ready); await pg.evaluate(FIT);
  const bad = await pg.evaluate(() => [...document.querySelectorAll('.page')].flatMap((p, i) => { const o = [], h = p.getBoundingClientRect(), t = p.querySelector('.top').textContent; if (p.scrollHeight > p.clientHeight + 1 || p.scrollWidth > p.clientWidth + 1) o.push(`${i + 1} ${t}: page overflow ${p.scrollHeight - p.clientHeight}`); const b = p.querySelector('.body'); if (b.scrollHeight > b.clientHeight + 1) o.push(`${i + 1} ${t}: body overflow ${b.scrollHeight - b.clientHeight}`); p.querySelectorAll('.card p,.w span').forEach((e) => { const r = e.getBoundingClientRect(), q = e.parentElement.getBoundingClientRect(); if (r.top < q.top || r.bottom > q.bottom + .5 || r.left < q.left || r.right > q.right) o.push(`${i + 1} ${t}: text out of its box: ${e.textContent.slice(0, 40)}`); if (e.matches('.w span') && parseFloat(e.style.fontSize) < 17) o.push(`${i + 1} ${t}: small word ${e.textContent}`); }); return o; }));
  return { pg, bad };
}
const make = (set, size, ink) => { INK = ink; mi = bi = si = 0; for (const k in pieces) delete pieces[k]; const p = SETS[set](SIZE[size]); INK = false; return p; };
if (process.argv[1]?.endsWith('build.mjs')) {
  const [, , mode, dir] = process.argv; const b = await open();
  if (mode === 'preview') {
    fs.mkdirSync(dir, { recursive: true }); const ink = process.argv[4] === 'ink';
    for (const set of ['words', 'goals']) { const { pg, bad } = await render(b, 'letter', make(set, 'letter', ink), ink); console.log(set, bad); const els = await pg.$$('.page'); for (let i = 0; i < els.length; i++) await els[i].screenshot({ path: `${dir}/${set}-${String(i + 1).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 85 }); }
  } else {
    fs.mkdirSync(path.join(HERE, 'dist'), { recursive: true });
    const jobs = []; for (const size of ['letter', 'a4']) for (const [set, ink] of [['words', false], ['words', true], ['goals', false]]) { const pages = make(set, size, ink); if (size === 'letter' && !ink) console.log(set, pages.length, 'pages', JSON.stringify(pieces)); jobs.push([size, set, ink, pages]); }
    await Promise.all(jobs.map(async ([size, set, ink, pages]) => { const { pg, bad } = await render(b, size, pages, ink); const f = `dist/${set}${ink ? '-ink-saver' : ''}-${size}.pdf`; await pg.pdf({ path: path.join(HERE, f), width: SIZE[size].w + 'in', height: SIZE[size].h + 'in', printBackground: true }); await pg.close(); console.log(f, (fs.statSync(path.join(HERE, f)).size / 1e6).toFixed(1) + ' MB', bad.length ? bad : 'ok'); }));
  }
  await b.close();
}
