// The look of the Black Men kit: forest, espresso, cognac, brass and cream. Workshop letters, no frames, no frills.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
export const HERE = path.dirname(fileURLToPath(import.meta.url));
const face = (fam, file, w = 400, st = 'normal') => `@font-face{font-family:${fam};font-weight:${w};font-style:${st};src:url(data:font/woff2;base64,${fs.readFileSync(`${HERE}/fonts/${file}.woff2`).toString('base64')}) format('woff2')}`;
export const FONTS = [face('Alfa', 'alfa-slab-one-latin-400-normal'), face('Big', 'big-shoulders-display-latin-800-normal', 800), face('Zilla', 'zilla-slab-latin-600-normal', 600), face('Zilla', 'zilla-slab-latin-700-normal', 700), face('Zilla', 'zilla-slab-latin-600-italic', 600, 'italic'), face('Yellow', 'yellowtail-latin-400-normal'), face('Typ', 'special-elite-latin-400-normal'), face('Work', 'work-sans-latin-400-normal'), face('Work', 'work-sans-latin-500-normal', 500), face('Work', 'work-sans-latin-700-normal', 700)].join('\n');
export const C = { forest: '#1E3D2D', deep: '#13261C', espresso: '#2F1D13', cognac: '#9C4E27', brass: '#C99F55', sand: '#E3CFAB', cream: '#F7EEDF', sage: '#A9B79C', ink: '#1B1410' };
export const TONES = [[C.forest, C.cream], [C.sand, C.espresso], [C.cognac, '#fff'], ['#fff', C.forest], [C.espresso, C.cream], [C.cream, C.cognac], [C.brass, C.espresso], ['#fff', C.espresso], [C.sage, C.deep]];
export const FACES = { alfa: 'font-family:Alfa', big: 'font-family:Big;font-weight:800;text-transform:uppercase;letter-spacing:.015em', zil: 'font-family:Zilla;font-weight:600;font-style:italic', yel: 'font-family:Yellow', typ: 'font-family:Typ', cap: 'font-family:Work;font-weight:700;text-transform:uppercase;letter-spacing:.12em', slab: 'font-family:Zilla;font-weight:700' };
// One page size that prints at 100% on US Letter and on A4.
export const PAGE = { w: 8.27, h: 11 };
export const css = `${FONTS}
*{box-sizing:border-box;margin:0;padding:0}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}@page{size:${PAGE.w}in ${PAGE.h}in;margin:0}
body{font:400 10.5pt/1.45 Work;color:${C.ink};background:#fff}
.page{position:relative;width:${PAGE.w}in;height:${PAGE.h}in;padding:.4in .45in .32in;overflow:hidden;break-after:page;display:flex;flex-direction:column}
.top{display:flex;align-items:center;gap:.12in;height:.36in;margin-bottom:.12in;color:${C.forest}}.top i{font:400 15pt/.34in Alfa;background:${C.forest};color:${C.cream};width:.42in;text-align:center}.top b{font:400 17pt/1 Alfa}.top span{margin-left:auto;font:500 8pt Work;color:#6a5d50}
.foot{display:flex;justify-content:space-between;font:400 7pt Work;color:#6a5d50;margin-top:.08in}
.body{flex:1;min-height:0;display:flex;flex-direction:column;gap:.1in}.row{display:flex;gap:.1in;min-height:0}
.ph{background-size:cover;background-position:50% 50%}
.w{display:flex;align-items:center;justify-content:center;text-align:center;padding:.07in .12in;min-width:0;overflow:hidden}.w span{display:inline-block;line-height:1.04;white-space:nowrap}
.w.line{outline:1pt solid #cdbfa9;outline-offset:-1pt}
.card{display:flex;align-items:center;justify-content:center;text-align:center;padding:.22in .28in;position:relative}
p+p{margin-top:.08in}h2{font:400 15pt/1.15 Alfa;color:${C.forest};margin-bottom:.07in}
.ln{border-bottom:.8pt solid #9c8f7f;height:.34in}`;
export const has = (id) => fs.existsSync(`${HERE}/photos/${id}.jpg`);
// size: '' = the picture in photos/; print copies made by prep.py: 'l' large, 'm' medium, 's' small
export const ph = (id, pos = '', style = '', size = '') => `<div class="ph" style="background-image:url(file://${HERE}/${size ? `dist/img/${size === 'm' ? '' : size + '-'}` : 'photos/'}${id}.jpg);${pos ? `background-position:${pos};` : ''}${style}"></div>`;
// Makes every word as large as its box allows, on one line or two. Runs in the page.
export const FIT = () => { for (const el of document.querySelectorAll('.w')) { const s = el.firstElementChild, cs = getComputedStyle(el), W = el.clientWidth - parseFloat(cs.paddingLeft) * 2, H = el.clientHeight - parseFloat(cs.paddingTop) * 2, max = +(el.dataset.max || 60) * 4 / 3, txt = s.textContent, yel = s.style.fontFamily.includes('Yellow');
  const best = (h) => { s.innerHTML = h; let lo = 5, hi = max; for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; s.style.fontSize = m + 'px'; s.offsetWidth * (yel ? 1.09 : 1) <= W && s.offsetHeight <= H ? lo = m : hi = m; } return lo; };
  const ws = txt.split(' '); let html = txt, f = best(txt); for (const k of [2, 3]) if (ws.length >= k) { const L = txt.length / k, l = [[]]; for (const x of ws) { if (l.length < k && l.at(-1).length && (l.at(-1).join(' ') + ' ' + x).length > L * 1.18) l.push([]); l.at(-1).push(x); } const h = l.map((x) => x.join(' ')).join('<br>'), g = best(h); if (g > f * 1.15) { html = h; f = g; } }
  s.innerHTML = html; s.style.fontSize = f + 'px'; } };
// Badge stickers, drawn as SVG (viewBox 200 x 200).
const esc = (s) => s.replace(/&/g, '&amp;'); let n = 0;
const fit = (s, size, w, k) => Math.min(size, w / (s.length * k));
export const badge = ([shape, a, b], i) => { const P = [[C.forest, C.cream, C.brass], [C.cognac, '#fff', C.sand], [C.espresso, C.cream, C.brass], [C.brass, C.espresso, C.espresso], [C.sand, C.forest, C.cognac]], [bg, fg, ac] = P[(i * 2 + (i / 7 | 0)) % 5], id = 'c' + n++; a = esc(a); b = esc(b);
  const T = (s, y, size, w, f = 'Alfa', c = fg, k = .82, x = 100) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="${f}" font-size="${fit(s, size, w, k).toFixed(1)}" fill="${c}">${s}</text>`;
  const Y = (s, y, size = 24, w = 130, c = ac) => T(s, y, size, w, 'Yellow', c, .46); let box = '0 0 200 200', g;
  if (shape === 'round') g = `<circle cx="100" cy="100" r="96" fill="#fff"/><circle cx="100" cy="100" r="90" fill="${bg}"/><circle cx="100" cy="100" r="84" fill="none" stroke="${ac}" stroke-width="2"/><circle cx="100" cy="100" r="58" fill="none" stroke="${ac}" stroke-width="2"/><path id="${id}" d="M100 100m-66 0a66 66 0 1 1 132 0a66 66 0 1 1 -132 0" fill="none"/><text font-family="Big" font-weight="800" font-size="17" fill="${fg}" textLength="396" lengthAdjust="spacing"><textPath href="#${id}">${b} ★ </textPath></text>${T(a, 112, 38, 100)}`;
  else if (shape === 'plate') { box = '0 40 200 120'; g = `<rect x="3" y="43" width="194" height="114" rx="12" fill="#fff"/><rect x="9" y="49" width="182" height="102" rx="8" fill="${bg}"/><rect x="15" y="55" width="170" height="90" rx="5" fill="none" stroke="${ac}" stroke-width="2"/>${[[24, 64], [176, 64], [24, 136], [176, 136]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="${ac}"/>`).join('')}${T(a, 105, 38, 150, 'Alfa', fg, .84)}${Y(b, 132, 22)}`; }
  else if (shape === 'flag') { box = '0 30 200 140'; g = `<path d="M3 36L197 82V118L3 164Z" fill="#fff"/><path d="M10 45L188 87V113L10 155Z" fill="${bg}"/><path d="M10 45L26 49V151L10 155Z" fill="${ac}"/>${T(a, 103, 33, 122, 'Alfa', fg, .84, 90)}${T(b, 126, 21, 112, 'Yellow', ac === bg ? fg : ac, .44, 86)}`; }
  else if (shape === 'tag') { box = '20 0 160 200'; g = `<path d="M100 3L172 52V196H28V52Z" fill="#fff" stroke="#fff" stroke-width="6" stroke-linejoin="round"/><path d="M100 11L165 56V189H35V56Z" fill="${bg}"/><circle cx="100" cy="42" r="9" fill="#fff" stroke="${ac}" stroke-width="3"/><path d="M46 72H154M46 172H154" stroke="${ac}" stroke-width="2"/>${T(a, 126, 38, 112)}${Y(b, 156, 25, 104)}`; }
  else if (shape === 'shield') g = `<path d="M100 4L184 30V102C184 152 144 182 100 196C56 182 16 152 16 102V30Z" fill="#fff"/><path d="M100 12L177 36V101C177 146 141 174 100 188C59 174 23 146 23 101V36Z" fill="${bg}"/><path d="M100 20L170 42V100C170 142 136 168 100 181C64 168 30 142 30 100V42Z" fill="none" stroke="${ac}" stroke-width="2"/><path d="M100 36l4.7 9.6 10.6 1.5-7.7 7.5 1.8 10.5-9.4-5-9.4 5 1.8-10.5-7.7-7.5 10.6-1.5z" fill="${ac}"/>${T(a, 108, 34, 122)}${Y(b, 138, 24, 108)}`;
  else { box = '0 50 200 100'; g = `<path d="M8 54H192V86a14 14 0 0 0 0 28V146H8V114a14 14 0 0 0 0-28Z" fill="#fff" stroke="#fff" stroke-width="7" stroke-linejoin="round"/><path d="M8 54H192V86a14 14 0 0 0 0 28V146H8V114a14 14 0 0 0 0-28Z" fill="${bg}"/><path d="M36 60V140M164 60V140" stroke="${ac}" stroke-width="2" stroke-dasharray="5 5"/>${T(a, 102, 32, 116)}${Y(b, 128, 21, 112)}`; }
  return { box, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" style="width:100%;height:100%;display:block;filter:drop-shadow(0 0 .6px #8a7a66)">${g}</svg>` }; };
