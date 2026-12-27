// The design system of "Twelve Rooms": colours, type, the arch (door) and the twelve keys.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
export const HERE = path.dirname(fileURLToPath(import.meta.url));
const b64 = (f) => fs.readFileSync(path.join(HERE, f)).toString('base64');
const face = (fam, file, w, st = 'normal') => `@font-face{font-family:'${fam}';font-weight:${w};font-style:${st};src:url(data:font/woff2;base64,${b64('fonts/' + file)}) format('woff2')}`;
const FONTS = [
  ...[500, 700, 900].flatMap((w) => [face('Bodoni', `bodoni-moda-latin-${w}-normal.woff2`, w), face('Bodoni', `bodoni-moda-latin-${w}-italic.woff2`, w, 'italic')]),
  face('League', 'league-gothic-latin-400-normal.woff2', 400), face('Italiana', 'italiana-latin-400-normal.woff2', 400), face('Delafield', 'mrs-saint-delafield-latin-400-normal.woff2', 400),
  ...[400, 500, 600].map((w) => face('Jost', `jost-latin-${w}-normal.woff2`, w)), ...[400, 700].map((w) => face('Courier P', `courier-prime-latin-${w}-normal.woff2`, w))].join('\n');
// Three directions were tried on real pages (see STRATEGY.md). B won.
const PAL = {
  A: { wine: '#3B2218', rose: '#8B5A3C', blush: '#EFE1D4', pink: '#E2C9B5', cream: '#FAF5EC', champ: '#C2A36B', gold: '#8A6A35', sand: '#E4D0B0', cocoa: '#5A3524', caramel: '#B07A4A', olive: '#7A7356', ink: '#1C1310' },
  B: { wine: '#5B0F1F', rose: '#8E2F40', blush: '#F6E7E1', pink: '#E8C4BD', cream: '#FBF5EB', champ: '#C6A365', gold: '#96682F', sand: '#EAD7B7', cocoa: '#3B2218', caramel: '#A8683F', olive: '#6B6A45', ink: '#17110E' },
  C: { wine: '#17110E', rose: '#5B4A3E', blush: '#EFE7DB', pink: '#DDCDB9', cream: '#F8F4EC', champ: '#C8A96A', gold: '#86672F', sand: '#E2CFA8', cocoa: '#3A2A20', caramel: '#A9784A', olive: '#6F6A55', ink: '#17110E' },
};
export const C = PAL[process.env.PAL || 'B'];
// One page size for the whole world: 8.27 x 11 inches prints at 100% on US Letter and on A4.
export const PAGE = { w: 8.27, h: 11 };
export const DARK = new Set([C.wine, C.rose, C.cocoa, C.caramel, C.olive, C.ink]);
// Each room has its own four or five tones out of the system. First pair = the room colour.
const T = {
  wine: [[C.wine, C.cream], ['#fff', C.wine], [C.pink, C.wine], [C.sand, C.cocoa], [C.cocoa, C.cream], ['#fff', C.ink]],
  blush: [[C.pink, C.wine], ['#fff', C.rose], [C.rose, C.cream], [C.cream, C.cocoa], [C.wine, C.pink], ['#fff', C.ink]],
  cocoa: [[C.cocoa, C.cream], ['#fff', C.cocoa], [C.sand, C.cocoa], [C.caramel, '#fff'], [C.blush, C.wine], ['#fff', C.ink]],
  caramel: [[C.caramel, '#fff'], ['#fff', C.cocoa], [C.sand, C.cocoa], [C.cream, C.wine], [C.cocoa, C.sand], ['#fff', C.caramel]],
  cream: [[C.sand, C.cocoa], ['#fff', C.gold], [C.cream, C.wine], [C.cocoa, C.sand], [C.blush, C.cocoa], ['#fff', C.ink]],
  olive: [[C.olive, C.cream], ['#fff', C.olive], [C.cream, C.cocoa], [C.sand, C.olive], [C.cocoa, C.cream], ['#fff', C.ink]],
};
T.terracotta = [[C.caramel, C.cream], ['#fff', C.rose], [C.pink, C.wine], [C.sand, C.cocoa], [C.rose, C.cream], ['#fff', C.ink]];
export const tones = (room) => T[room];
export const css = () => `${FONTS}
*{box-sizing:border-box;margin:0;padding:0}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font-family:Jost;color:${C.ink};background:#fff}@page{size:${PAGE.w}in ${PAGE.h}in;margin:0}
.page{position:relative;width:${PAGE.w}in;height:${PAGE.h}in;padding:.42in .45in .36in;overflow:hidden;break-after:page;background:#fff;display:flex;flex-direction:column}
.top{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:.15in;color:${C.wine}}
.top b{font:italic 700 17pt Bodoni}.top span{font:500 7.5pt Jost;letter-spacing:.16em;text-transform:uppercase;color:#756b61}
.foot{padding-top:.09in;display:flex;justify-content:space-between;font:400 7pt Jost;color:#81776d}
.body{flex:1;min-height:0;display:flex;flex-direction:column}
.cut{outline:.8pt dashed #b3a99e;outline-offset:-.4pt}
.row{display:flex;gap:.1in;min-height:0}.row+.row{margin-top:.1in}
.w{min-width:0;min-height:0;display:flex;align-items:center;justify-content:center;text-align:center;overflow:hidden;padding:.05in .15in}
.w span{display:block;white-space:nowrap;line-height:1.04}
.grid{flex:1;min-height:0;display:grid;gap:.1in}
.card{position:relative;min-height:0;padding:.14in .22in .3in;display:flex;align-items:center;justify-content:center;text-align:center}
.card p{font:500 18pt/1.18 Bodoni;text-wrap:balance}.card em{display:inline-block}.card i{position:absolute;left:0;right:0;bottom:.12in;font:500 6.4pt Jost;letter-spacing:.2em;text-transform:uppercase}
.tile{display:flex;align-items:center;justify-content:center;line-height:1}
.ln{border-bottom:.8pt solid #9b9186;height:.34in}.lab{font:600 7.5pt Jost;letter-spacing:.14em;text-transform:uppercase;color:${C.wine}}
h1{font:900 40pt/1 Bodoni;color:${C.wine};letter-spacing:-.01em}h1 em{font-weight:500}.sub{font:400 11.5pt/1.45 Jost;color:#4b423b;margin-top:.08in;max-width:7.2in}
.box{border:1pt solid ${C.wine};padding:.16in}
.ph{position:relative;min-width:0;min-height:0;width:100%;height:100%;background-size:cover;background-position:center;overflow:hidden}
.ph.no{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font:500 8.5pt/1.3 Jost;padding:.1in}.ph.no b{font:italic 700 13pt Bodoni;display:block}`;

// ---- pictures: photos/<id>.jpg when it exists, a labelled space until then ------------------------------------
const cache = {};
export const has = (id) => (cache[id] ??= ['jpg', 'png', 'webp'].map((e) => path.join(HERE, 'photos', `${id}.${e}`)).find((f) => fs.existsSync(f)) || '');
export const photo = (id, name, tone, x = '') => (has(id) ? `<div class="ph" style="background-image:url('file://${has(id)}');${x}"></div>` : `<div class="ph no" style="background:linear-gradient(160deg,${tone[0]},${tone[1]});color:${tone[2]};${x}"><b>${name}</b>${id}</div>`);

// ---- the twelve keys: one bow per room ------------------------------------------------------------------------
const star = (cx, cy, R, r, n) => { let d = ''; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r : R; d += `${i ? 'L' : 'M'}${(cx + q * Math.cos(a)).toFixed(1)} ${(cy + q * Math.sin(a)).toFixed(1)}`; } return d + 'Z'; };
const ring = (x, y, R, r, c) => `<path fill-rule="evenodd" fill="${c}" d="M${x - R} ${y}a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0zM${x - r} ${y}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0z"/>`;
const around = (n, R, f, o = 0) => Array.from({ length: n }, (_, i) => { const a = o - Math.PI / 2 + i * 2 * Math.PI / n; return f(50 + R * Math.cos(a), 46 + R * Math.sin(a), a * 180 / Math.PI + 90); }).join('');
const BOW = [
  (c) => ring(50, 46, 36, 27, c) + ring(50, 46, 20, 14, c) + around(8, 23.5, (x, y, a) => `<rect x="${x - 1.8}" y="${y - 4}" width="3.6" height="8" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`) + `<circle cx="50" cy="46" r="6" fill="${c}"/>`,
  (c) => `<path fill-rule="evenodd" fill="${c}" d="M50 86C22 64 10 48 12 30 14 14 30 6 42 14c4 3 7 6 8 10 1-4 4-7 8-10 12-8 28 0 30 16 2 18-10 34-38 56zm0-13c18-15 28-28 27-41-1-10-11-14-18-9-5 4-8 9-9 16-1-7-4-12-9-16-7-5-17-1-18 9-1 13 9 26 27 41z"/><circle cx="50" cy="8" r="4.5" fill="${c}"/>`,
  (c) => ring(50, 46, 36, 28, c) + `<rect x="30" y="43" width="40" height="6" rx="2" fill="${c}"/><rect x="28" y="33" width="7" height="26" rx="2.5" fill="${c}"/><rect x="65" y="33" width="7" height="26" rx="2.5" fill="${c}"/><rect x="36.5" y="37" width="5" height="18" rx="2" fill="${c}"/><rect x="58.5" y="37" width="5" height="18" rx="2" fill="${c}"/>`,
  (c) => `<path fill-rule="evenodd" fill="${c}" d="M50 6L10 40v42h80V40zM50 17l31 27v29H19V44z"/><path fill="${c}" d="M40 74V54a10 10 0 0 1 20 0v20z"/><circle cx="50" cy="33" r="4.5" fill="${c}"/>`,
  (c) => ring(50, 46, 36, 29, c) + around(6, 14, (x, y, a) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="10" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`) + around(12, 40, (x, y) => `<circle cx="${x}" cy="${y}" r="3" fill="${c}"/>`),
  (c) => `<ellipse cx="50" cy="44" rx="30" ry="38" fill="none" stroke="${c}" stroke-width="8"/><ellipse cx="50" cy="44" rx="19" ry="27" fill="none" stroke="${c}" stroke-width="2.4"/>` + `<path d="${star(50, 40, 12, 3.4, 4)}" fill="${c}"/><circle cx="50" cy="59" r="3" fill="${c}"/><circle cx="50" cy="4" r="4" fill="${c}"/>`,
  (c) => ring(50, 46, 25, 18, c) + `<circle cx="50" cy="46" r="10" fill="${c}"/>` + around(12, 34, (x, y, a) => `<path d="M${x - 4} ${y + 7}L${x} ${y - 9}L${x + 4} ${y + 7}z" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`),
  (c) => ring(50, 25, 19, 12, c) + ring(32, 54, 19, 12, c) + ring(68, 54, 19, 12, c) + `<circle cx="50" cy="44" r="4.6" fill="${c}"/>`,
  (c) => `<path fill-rule="evenodd" fill="${c}" d="M50 4L92 46 50 88 8 46zM50 16L20 46l30 30 30-30z"/><path d="${star(50, 46, 19, 8, 5)}" fill="${c}"/>`,
  (c) => ring(50, 46, 36, 29, c) + `<g stroke="${c}" stroke-width="4.4" stroke-linecap="round" fill="none"><path d="M40 24l14 30M60 24L46 54"/><circle cx="42" cy="60" r="6"/><circle cx="58" cy="60" r="6"/></g>`,
  (c) => ring(50, 46, 36, 30, c) + `<path fill="${c}" d="M50 20c10 12 14 18 14 26a14 14 0 0 1-28 0c0-8 4-14 14-26z"/>` + `<path fill="${C.cream}" d="M50 40c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z" data-hole="1"/>` + around(4, 40, (x, y, a) => `<path d="M${x - 5} ${y + 3}L${x} ${y - 7}L${x + 5} ${y + 3}z" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`),
  (c) => around(5, 21, (x, y, a) => `<path d="M${x} ${y - 21}C${x + 15} ${y - 8} ${x + 11} ${y + 10} ${x} ${y + 15}C${x - 11} ${y + 10} ${x - 15} ${y - 8} ${x} ${y - 21}z" fill="none" stroke="${c}" stroke-width="5" transform="rotate(${a} ${x} ${y})"/>`) + `<circle cx="50" cy="46" r="7" fill="${c}"/>`,
];
const BIT = ['M56 196h22v9h-9v7h9v9H56z', 'M56 192h16v8h8v9h-8v12H56z', 'M56 190h24v7H66v7h14v7H66v10H56z', 'M56 194h20v26h-7v-9h-5v9h-8z'];
export const key = (i, c = C.champ, h = '100%', x = '') => `<svg viewBox="-2 -2 104 232" style="height:${h};display:block;${x}">${BOW[i](c)}${i === 7 ? `<rect x="46.4" y="44" width="7.2" height="44" fill="${c}"/>` : i === 11 ? `<rect x="46.4" y="58" width="7.2" height="30" fill="${c}"/>` : ''}<rect x="42" y="84" width="16" height="7" rx="2" fill="${c}"/><rect x="45" y="94" width="10" height="5" rx="2" fill="${c}"/><rect x="46.4" y="84" width="7.2" height="142" rx="3" fill="${c}"/><path d="${BIT[i % 4]}" fill="${c}"/></svg>`;
// a door: arch-shaped frame
export const arch = (w, h, inner, line, gap = .09) => `<div style="position:relative;width:${w}in;height:${h}in"><div style="position:absolute;inset:-${gap}in;border:1.2pt solid ${line};border-radius:${w / 2 + gap}in ${w / 2 + gap}in 0 0"></div><div style="position:absolute;inset:-${gap * 1.75}in;border:.5pt solid ${line};border-radius:${w / 2 + gap * 2}in ${w / 2 + gap * 2}in 0 0"></div><div style="position:absolute;inset:0;border-radius:${w / 2}in ${w / 2}in 0 0;overflow:hidden">${inner}</div></div>`;
