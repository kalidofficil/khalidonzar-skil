// Pinterest pins (1000 x 1500, saved at 2x) in a "lifestyle photo" style: the real journal pages on a tablet
// lying on a desk, with props, all drawn in CSS 3D (no AI images, no stock photos).
//   node make_pins.mjs          all pins
//   node make_pins.mjs 01 03    only some
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { spread, initShots, FILL_SHELF, FILL_MOOD, FILL_QUICK, FILL_REVIEW, FILL_BINGO, FILL_MONTH } from './make_photos.mjs';
import { FONTS } from '../adhd-digital-planner-2027/make_photos.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = fileURLToPath(new URL('./', import.meta.url));
const OUT = HERE + 'pins/';
mkdirSync(OUT, { recursive: true });
const PW = 1000, PH = 1500;
const b64 = (f) => readFileSync(HERE + 'fonts/' + f).toString('base64');
const FX = `${FONTS}@font-face{font-family:Allura;src:url(data:font/woff2;base64,${b64('allura-latin-400-normal.woff2')}) format('woff2')}
@font-face{font-family:Corm;font-weight:600;src:url(data:font/woff2;base64,${b64('cormorant-garamond-latin-600-normal.woff2')}) format('woff2')}`;

const svgUrl = (s) => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
// ---------- surfaces ----------
const WOOD = (base, dark, light) => `${svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='1800' height='2400'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='.0025 .09' numOctaves='4' seed='7'/><feColorMatrix values='0 0 0 0 ${dark[0]} 0 0 0 0 ${dark[1]} 0 0 0 0 ${dark[2]} 0 0 0 1.25 -.42'/></filter><rect width='100%' height='100%' fill='${base}'/><rect width='100%' height='100%' filter='url(#g)'/></svg>`)}, linear-gradient(90deg, ${light} 0 49.8%, rgba(0,0,0,.12) 49.8% 50%, transparent 50%)`;
const GRAIN = svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .55 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`);
const LINEN = (c) => `${svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'><filter id='l'><feTurbulence type='fractalNoise' baseFrequency='.9 .03' numOctaves='2' seed='3'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .22 0'/></filter><filter id='m'><feTurbulence type='fractalNoise' baseFrequency='.03 .9' numOctaves='2' seed='9'/><feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .08 0'/></filter><rect width='100%' height='100%' filter='url(#l)'/><rect width='100%' height='100%' filter='url(#m)'/></svg>`)}, ${c}`;
const MARBLE = svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='1800' height='2400'><filter id='v'><feTurbulence type='turbulence' baseFrequency='.0035 .006' numOctaves='5' seed='11'/><feColorMatrix values='0 0 0 0 .55 0 0 0 0 .5 0 0 0 0 .52 -2.2 0 0 0 .62'/></filter><rect width='100%' height='100%' fill='#F4F0EE'/><rect width='100%' height='100%' filter='url(#v)'/></svg>`);
const KNIT = (c1, c2) => svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='26' height='30'><rect width='26' height='30' fill='${c2}'/><ellipse cx='7' cy='15' rx='5.6' ry='11' transform='rotate(-24 7 15)' fill='${c1}'/><ellipse cx='19' cy='15' rx='5.6' ry='11' transform='rotate(24 19 15)' fill='${c1}'/><ellipse cx='7.6' cy='12' rx='2' ry='6' transform='rotate(-24 7 15)' fill='white' opacity='.28'/><ellipse cx='19.6' cy='12' rx='2' ry='6' transform='rotate(24 19 15)' fill='white' opacity='.28'/></svg>`);

// ---------- 3D helpers (all coordinates are on the desk plane, in px; z is height above the desk) ----------
const P3 = 'position:absolute;transform-style:preserve-3d';
/** A box. faces: {top, front, back, left, right} = css backgrounds. */
const box = (x, y, w, d, h, f, { rot = 0, z = 0, inset = 0, topHtml = '', topCss = '' } = {}) => `
<div style="${P3};left:${x}px;top:${y}px;width:${w}px;height:${d}px;transform:translateZ(${z}px) rotateZ(${rot}deg)">
  <div style="position:absolute;left:0;top:0;width:${w}px;height:${d}px;transform:translateZ(${h}px);background:${f.top};${topCss}">${topHtml}</div>
  <div style="position:absolute;left:${inset}px;top:${d - h}px;width:${w - inset * 2}px;height:${h}px;transform-origin:50% 100%;transform:rotateX(-90deg);background:${f.front}"></div>
  <div style="position:absolute;left:${inset}px;top:0;width:${w - inset * 2}px;height:${h}px;transform-origin:50% 0;transform:rotateX(90deg);background:${f.back || f.front}"></div>
  <div style="position:absolute;left:${w - h}px;top:${inset}px;width:${h}px;height:${d - inset * 2}px;transform-origin:100% 50%;transform:rotateY(90deg);background:${f.right || f.front}"></div>
  <div style="position:absolute;left:0;top:${inset}px;width:${h}px;height:${d - inset * 2}px;transform-origin:0 50%;transform:rotateY(-90deg);background:${f.left || f.front}"></div>
</div>`;
/** Soft contact shadow on the desk, under an object (light from the top left). */
const shade = (x, y, w, d, { rot = 0, r = 20, blur = 26, o = .42, dx = 16, dy = 22 } = {}) =>
  `<div style="position:absolute;left:${x + dx}px;top:${y + dy}px;width:${w}px;height:${d}px;border-radius:${r}px;transform:rotateZ(${rot}deg);background:rgba(40,20,25,${o});filter:blur(${blur}px)"></div>
   <div style="position:absolute;left:${x + 3}px;top:${y + 5}px;width:${w}px;height:${d}px;border-radius:${r}px;transform:rotateZ(${rot}deg);background:rgba(30,12,18,${o * .9});filter:blur(5px)"></div>`;
const GLARE = `<div style="position:absolute;inset:0;background:linear-gradient(118deg,rgba(255,255,255,.26) 0%,rgba(255,255,255,.07) 30%,transparent 46%,transparent 78%,rgba(255,255,255,.08) 100%);pointer-events:none"></div>`;
const PAGES = 'repeating-linear-gradient(180deg,#FBF6EE 0 1px,#E4D8CA 1px 2px)';
const PAGESV = 'repeating-linear-gradient(90deg,#FBF6EE 0 1px,#E4D8CA 1px 2px)';

/** Tablet lying flat (no logo). Body colour: 'space' or 'rose'. */
function tablet(shot, x, y, w, { rot = 0, body = 'space', z = 0 } = {}) {
  const bz = w * .032, sw = w - bz * 2, sh = sw * .75, d = sh + bz * 2, r = w * .045;
  const edge = body === 'rose' ? 'linear-gradient(180deg,#F1D3D6,#C9A3A8)' : 'linear-gradient(180deg,#8D8A90,#4D4A50)';
  const top = `<div style="position:absolute;inset:0;border-radius:${r}px;background:#141114;box-shadow:inset 0 0 0 2px ${body === 'rose' ? '#E9C4C9' : '#77737A'}">
    <div style="position:absolute;left:${bz}px;top:${bz}px;width:${sw}px;height:${sh}px;border-radius:${r * .45}px;overflow:hidden;background:#fff"><img src="${shot.src}" style="width:100%;height:100%;object-fit:cover;display:block">${GLARE}</div></div>`;
  return shade(x, y, w, d, { rot, r }) + box(x, y, w, d, 8, { top: 'transparent', front: edge, right: edge, left: edge, back: edge }, { rot, z, inset: r, topHtml: top, topCss: `border-radius:${r}px` });
}
/** Phone lying flat. */
function phone(shot, x, y, w, { rot = 0, pos = '0% 0%' } = {}) {
  const d = w * 2.05, r = w * .15, bz = w * .045;
  const top = `<div style="position:absolute;inset:0;border-radius:${r}px;background:#141114;box-shadow:inset 0 0 0 2px #77737A">
    <div style="position:absolute;left:${bz}px;top:${bz}px;width:${w - bz * 2}px;height:${d - bz * 2}px;border-radius:${r * .8}px;overflow:hidden;background:#fff"><img src="${shot.src}" style="width:100%;height:100%;object-fit:cover;object-position:${pos};display:block">${GLARE}</div>
    <div style="position:absolute;left:${w / 2 - w * .14}px;top:${bz + 8}px;width:${w * .28}px;height:${w * .08}px;border-radius:99px;background:#0B080A"></div></div>`;
  const edge = 'linear-gradient(180deg,#8D8A90,#4D4A50)';
  return shade(x, y, w, d, { rot, r, blur: 18 }) + box(x, y, w, d, 7, { top: 'transparent', front: edge }, { rot, inset: r, topHtml: top, topCss: `border-radius:${r}px` });
}
/** A pen or stylus lying on its side. */
function pen(x, y, len, rot, { th = 20, c = ['#F7DDE6', '#E7B8C8', '#B98497'], tip = '#F4F1F2', z = 0, cap = null, band = null } = {}) {
  const body = `linear-gradient(180deg,${c[0]} 0%,#fff 22%,${c[1]} 52%,${c[2]} 100%)`;
  return `<div style="position:absolute;left:${x + 10}px;top:${y + 16}px;width:${len}px;height:${th}px;border-radius:${th}px;transform:rotateZ(${rot}deg);background:rgba(40,20,25,.38);filter:blur(9px)"></div>
  <div style="${P3};left:${x}px;top:${y}px;width:${len}px;height:${th}px;transform:translateZ(${z + th / 2}px) rotateZ(${rot}deg)">
    <div style="position:absolute;left:${th * 1.3}px;top:0;width:${len - th * 1.3}px;height:${th}px;border-radius:0 ${th / 2}px ${th / 2}px 0;background:${body}"></div>
    ${band ? `<div style="position:absolute;left:${len * .62}px;top:0;width:${len * .1}px;height:${th}px;background:linear-gradient(180deg,${band[0]},#fff 22%,${band[1]} 55%,${band[2]})"></div>` : ''}
    ${cap ? `<div style="position:absolute;left:${len * .7}px;top:-1px;width:${len * .3}px;height:${th + 2}px;border-radius:0 ${th / 2}px ${th / 2}px 0;background:linear-gradient(180deg,${cap[0]},#fff 22%,${cap[1]} 55%,${cap[2]})"></div>` : ''}
    <div style="position:absolute;left:0;top:0;width:${th * 1.4}px;height:${th}px;clip-path:polygon(0 50%,100% 4%,100% 96%);background:linear-gradient(180deg,#fff,${tip} 40%,#9C9497)"></div></div>`;
}
/** A mug (true 3D cylinder) seen from above at an angle. */
function mug(cx, cy, r, h, { c = '#FBF7F3', s = '#C9BDB6', drink = 'latte', handle = 'right' } = {}) {
  const n = 36, seg = 2 * Math.PI * r / n + 1;
  let strips = '';
  for (let i = 0; i < n; i++) {
    const a = i * 360 / n, lum = Math.cos((a - 210) * Math.PI / 180);
    strips += `<div style="position:absolute;left:${-seg / 2}px;top:0;width:${seg}px;height:${h}px;transform-origin:50% 0;transform:rotateZ(${a}deg) translateY(${r}px) rotateX(90deg);background:linear-gradient(180deg,${c},color-mix(in srgb,${c} ${70 + lum * 30}%,${s}))"></div>`;
  }
  const top = drink === 'latte'
    ? `radial-gradient(circle at 50% 54%,#FFF8EE 0 14%,#EAD3B8 15% 22%,#FFF3E4 23% 30%,#C99C72 31% 55%,#8A5A3A 56% 100%)`
    : drink === 'tea' ? `radial-gradient(circle at 46% 44%,#C98A55 0 10%,#9C5A2C 40%,#6E3818 100%)`
      : `radial-gradient(circle at 46% 44%,#7A4A30 0 10%,#3E2416 60%,#2A170D 100%)`;
  const hx = handle === 'right' ? r - 6 : -r - r * .8 + 6;
  return `<div style="position:absolute;left:${cx - r + 22}px;top:${cy - r + 30}px;width:${r * 2.3}px;height:${r * 2.1}px;border-radius:50%;background:rgba(40,20,25,.45);filter:blur(16px)"></div>
  <div style="${P3};left:${cx}px;top:${cy}px;width:0;height:0">${strips}
    <div style="position:absolute;left:${hx}px;top:${-r * .5}px;width:${r * .8}px;height:${r}px;transform-origin:50% 50%;transform:translateZ(${h * .52}px) rotateX(90deg);border:${r * .2}px solid ${c};border-radius:46% 50% 50% 46%;box-shadow:inset -3px 0 6px rgba(0,0,0,.12),2px 2px 4px rgba(0,0,0,.15);${handle === 'right' ? 'border-left-color:transparent' : 'border-right-color:transparent'}"></div>
    <div style="position:absolute;left:${-r}px;top:${-r}px;width:${r * 2}px;height:${r * 2}px;border-radius:50%;transform:translateZ(${h}px);background:${c};box-shadow:inset 0 0 0 1px ${s}">
      <div style="position:absolute;inset:${r * .09}px;border-radius:50%;background:${top};box-shadow:inset 6px 8px 14px rgba(0,0,0,.35)"></div></div></div>`;
}
/** A closed hardcover book lying flat. */
function book(x, y, w, d, h, c, t, { rot = 0, z = 0, a = '' } = {}) {
  const cover = `linear-gradient(135deg,rgba(255,255,255,.14),transparent 40%,rgba(0,0,0,.12)),${c}`;
  const title = `<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;color:rgba(255,244,228,.92);text-align:center;padding:20px">
    <div style="width:46%;height:1.5px;background:rgba(255,236,200,.7)"></div><div style="font:600 ${Math.round(w / 8.5)}px/1.05 Corm;letter-spacing:.06em">${t}</div>
    ${a ? `<div style="font:800 ${Math.round(w / 26)}px Nunito;letter-spacing:.22em;text-transform:uppercase;opacity:.85">${a}</div>` : ''}<div style="width:46%;height:1.5px;background:rgba(255,236,200,.7)"></div></div>`;
  return shade(x, y, w, d, { rot, r: 4, blur: 18, o: .4 }) + box(x, y, w, d, h, { top: cover, front: PAGES, back: PAGES, right: PAGESV, left: `linear-gradient(90deg,rgba(0,0,0,.25),${c} 40%)` }, { rot, z, topHtml: title, topCss: 'border-radius:3px 6px 6px 3px' });
}
/** An open paperback lying flat (text lines on both pages). */
function openBook(x, y, w, d, { rot = 0 } = {}) {
  const lines = `repeating-linear-gradient(180deg,transparent 0 13px,rgba(70,55,60,.42) 13px 15px,transparent 15px 22px)`;
  const page = (side) => `<div style="position:absolute;top:0;${side}:0;width:50%;height:100%;background:linear-gradient(${side === 'left' ? '90deg' : '270deg'},#F6EEE2 0%,#FBF6EE 70%,#D9CDBE 100%)">
    <div style="position:absolute;left:${side === 'left' ? 46 : 30}px;right:${side === 'left' ? 30 : 46}px;top:56px;bottom:60px;background:${lines};-webkit-mask:linear-gradient(180deg,#000 92%,transparent 92% 100%)"></div>
    <div style="position:absolute;bottom:26px;${side}:44px;font:600 13px Corm;color:#8B7B75">${side === 'left' ? 142 : 143}</div></div>`;
  return shade(x, y, w, d, { rot, r: 6, blur: 20, o: .36 }) + `<div style="${P3};left:${x}px;top:${y}px;width:${w}px;height:${d}px;transform:translateZ(5px) rotateZ(${rot}deg);border-radius:4px;box-shadow:0 0 0 3px #E8DDD0,0 0 0 4px #CFC1B2">${page('left')}${page('right')}
    <div style="position:absolute;left:50%;top:0;bottom:0;width:30px;margin-left:-15px;background:linear-gradient(90deg,transparent,rgba(90,60,50,.28),transparent)"></div></div>`;
}
/** Eucalyptus or olive sprig lying flat. */
function sprig(x, y, s, rot, { c = '#8FA79A', c2 = '#6E8A7C' } = {}) {
  const leaves = [[60, 40, 30, -30], [100, 95, 34, 40], [140, 150, 36, -35], [180, 210, 38, 42], [220, 270, 38, -38], [255, 330, 36, 40], [285, 395, 32, -30], [305, 455, 28, 35]];
  return `<svg style="position:absolute;left:${x}px;top:${y}px;transform:translateZ(3px) rotateZ(${rot}deg) scale(${s});transform-origin:0 0;filter:drop-shadow(8px 12px 6px rgba(40,20,25,.32))" width="360" height="520" viewBox="0 0 360 520">
    <path d="M40 20 Q170 200 320 500" stroke="#7B6A55" stroke-width="3.2" fill="none"/>
    ${leaves.map(([lx, ly, r, a], i) => `<g transform="translate(${lx + (i % 2 ? 26 : -26)} ${ly}) rotate(${a})"><ellipse rx="${r}" ry="${r * .62}" fill="${i % 3 ? c : c2}"/><path d="M${-r} 0 L${r} 0" stroke="rgba(255,255,255,.35)" stroke-width="1.4"/></g>`).join('')}</svg>`;
}
/** Dried flower stems (small pink blossoms). */
function flowers(x, y, s, rot) {
  const st = [[0, 0, 300, 10], [10, 6, 280, -8], [4, 12, 320, 4]];
  return `<svg style="position:absolute;left:${x}px;top:${y}px;transform:translateZ(3px) rotateZ(${rot}deg) scale(${s});transform-origin:0 0;filter:drop-shadow(6px 10px 5px rgba(40,20,25,.3))" width="420" height="420" viewBox="0 0 420 420">
    ${st.map(([ox, oy, l, a]) => `<g transform="translate(${30 + ox} ${30 + oy}) rotate(${40 + a})"><path d="M0 0 L${l} 0" stroke="#9A8A66" stroke-width="2.4"/>
      ${[0, 1, 2, 3, 4, 5, 6].map((k) => `<g transform="translate(${8 + k * 11} ${(k % 2 ? -1 : 1) * (6 + k)})"><circle r="${7 - k * .5}" fill="${k % 2 ? '#E8A9BD' : '#D88AA3'}"/><circle r="${3 - k * .2}" fill="#F7D9E3"/></g>`).join('')}
      ${[0, 1, 2].map((k) => `<ellipse cx="${120 + k * 50}" cy="${k % 2 ? -8 : 8}" rx="16" ry="5" transform="rotate(${k % 2 ? -30 : 30} ${120 + k * 50} 0)" fill="#A7B49A"/>`).join('')}</g>`).join('')}</svg>`;
}
const washi = (x, y, w, rot, c = 'rgba(240,170,195,.78)', dots = 'rgba(255,255,255,.75)') => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:46px;transform:translateZ(11px) rotateZ(${rot}deg);background:radial-gradient(circle,${dots} 0 3px,transparent 3.5px) 0 0/18px 18px,${c};clip-path:polygon(0 4%,3% 0,6% 6%,9% 0,100% 0,97% 50%,100% 100%,4% 100%,0 92%,3% 50%);box-shadow:0 2px 3px rgba(0,0,0,.08)"></div>`;
const sticky = (x, y, s, rot, c, text) => `<div style="position:absolute;left:${x + 8}px;top:${y + 12}px;width:${s}px;height:${s}px;transform:rotateZ(${rot}deg);background:rgba(40,20,25,.3);filter:blur(9px)"></div>
  <div style="position:absolute;left:${x}px;top:${y}px;width:${s}px;height:${s}px;transform:translateZ(2px) rotateZ(${rot}deg);background:linear-gradient(160deg,${c},color-mix(in srgb,${c} 82%,#000));padding:22px;font:600 30px/1.15 Caveat;color:#4E1A3B">${text}</div>`;
/** Round glasses lying flat. */
const glasses = (x, y, s, rot) => `<svg style="position:absolute;left:${x}px;top:${y}px;transform:translateZ(4px) rotateZ(${rot}deg) scale(${s});transform-origin:0 0;filter:drop-shadow(10px 14px 6px rgba(40,20,25,.35))" width="420" height="200" viewBox="0 0 420 200">
  <defs><radialGradient id="lens"><stop offset="0" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#fff" stop-opacity=".28"/></radialGradient></defs>
  <circle cx="110" cy="100" r="74" fill="url(#lens)" stroke="#B88A5A" stroke-width="9"/><circle cx="300" cy="100" r="74" fill="url(#lens)" stroke="#B88A5A" stroke-width="9"/>
  <path d="M184 92 Q205 70 226 92" stroke="#B88A5A" stroke-width="8" fill="none"/><path d="M38 88 L4 60" stroke="#B88A5A" stroke-width="7"/><path d="M372 88 L414 64" stroke="#B88A5A" stroke-width="7"/>
  <path d="M70 60 Q90 44 118 46" stroke="#fff" stroke-opacity=".6" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M260 60 Q280 44 308 46" stroke="#fff" stroke-opacity=".6" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`;
/** Jar candle with a flame. */
function candle(cx, cy, r, h) {
  const n = 30, seg = 2 * Math.PI * r / n + 1;
  let strips = '';
  for (let i = 0; i < n; i++) {
    const a = i * 360 / n, lum = Math.cos((a - 200) * Math.PI / 180);
    strips += `<div style="position:absolute;left:${-seg / 2}px;top:0;width:${seg}px;height:${h}px;transform-origin:50% 0;transform:rotateZ(${a}deg) translateY(${r}px) rotateX(90deg);background:linear-gradient(180deg,rgba(255,236,214,${.55 + lum * .2}),rgba(232,168,110,${.75 + lum * .2}))"></div>`;
  }
  return `<div style="position:absolute;left:${cx - 330}px;top:${cy - 330}px;width:660px;height:660px;border-radius:50%;background:radial-gradient(circle,rgba(255,190,110,.42),rgba(255,160,90,.14) 45%,transparent 70%)"></div>
  <div style="${P3};left:${cx}px;top:${cy}px;width:0;height:0">${strips}
    <div style="position:absolute;left:${-r}px;top:${-r}px;width:${r * 2}px;height:${r * 2}px;border-radius:50%;transform:translateZ(${h * .8}px);background:radial-gradient(circle,#FFF3DA 0 18%,#F6D9AE 60%,#E7BC86)"></div>
    <div style="position:absolute;left:-3px;top:-2px;width:6px;height:16px;transform-origin:50% 100%;transform:translateZ(${h * .8}px) translateY(-14px) rotateX(90deg);background:#3A2A20"></div>
    <div style="position:absolute;left:-13px;top:-60px;width:26px;height:58px;transform-origin:50% 100%;transform:translateZ(${h * .8 + 4}px) rotateX(90deg);border-radius:50% 50% 45% 45% / 70% 70% 30% 30%;background:radial-gradient(ellipse at 50% 80%,#fff 0 18%,#FFE6A6 30%,#FFB347 60%,rgba(255,140,50,0) 75%);filter:blur(.6px)"></div></div>`;
}
/** A string of warm fairy lights lying on the desk. */
const fairy = (pts) => {
  const d = 'M' + pts.map((p) => p.join(' ')).join(' L');
  return `<svg style="position:absolute;left:0;top:0;transform:translateZ(2px)" width="1700" height="2300"><path d="${d}" stroke="#5A4A3A" stroke-width="2" fill="none" stroke-linejoin="round"/></svg>` +
    pts.map(([x, y]) => `<div style="position:absolute;left:${x - 70}px;top:${y - 70}px;width:140px;height:140px;border-radius:50%;background:radial-gradient(circle,rgba(255,214,140,.5),transparent 62%);transform:translateZ(3px)"></div>
      <div style="position:absolute;left:${x - 7}px;top:${y - 7}px;width:14px;height:14px;border-radius:50%;background:radial-gradient(circle,#fff,#FFD98C 55%,#F2A54A);box-shadow:0 0 14px 6px rgba(255,200,110,.7);transform:translateZ(5px)"></div>`).join('');
};
/** Laptop (no logo) with the lid open, standing on the desk. */
function laptop(shot, x, y, w, { rot = 0 } = {}) {
  const d = w * .68, h = 10, lh = w * .64, alu = 'linear-gradient(180deg,#DADADD,#A9A9AE)';
  const keys = `<div style="position:absolute;left:${w * .08}px;top:${d * .08}px;width:${w * .84}px;height:${d * .46}px;border-radius:8px;background:#2B2A2E;display:grid;grid-template-columns:repeat(14,1fr);gap:4px;padding:6px">${'<i style="background:#161518;border-radius:3px;box-shadow:inset 0 1px 0 rgba(255,255,255,.12)"></i>'.repeat(70)}</div>
    <div style="position:absolute;left:${w * .34}px;top:${d * .6}px;width:${w * .32}px;height:${d * .3}px;border-radius:10px;background:#C9C9CD;box-shadow:inset 0 0 0 1px #B2B2B7"></div>`;
  const lid = `<div style="position:absolute;left:0;top:${-lh}px;width:${w}px;height:${lh}px;transform-origin:50% 100%;transform:translateZ(${h}px) rotateX(-78deg);border-radius:${w * .03}px ${w * .03}px 4px 4px;background:#111013;box-shadow:inset 0 0 0 2px #59585D">
      <div style="position:absolute;left:${w * .025}px;top:${w * .025}px;right:${w * .025}px;bottom:${w * .05}px;border-radius:6px;overflow:hidden;background:#fff"><img src="${shot.src}" style="width:100%;height:100%;object-fit:cover;object-position:50% 0;display:block">${GLARE}</div></div>`;
  return shade(x, y, w, d, { rot, r: 18, blur: 24 }) + `<div style="${P3};left:${x}px;top:${y}px;width:${w}px;height:${d}px;transform:rotateZ(${rot}deg)">${box(0, 0, w, d, h, { top: alu, front: 'linear-gradient(180deg,#C2C2C7,#7E7E84)' }, { inset: 14, topHtml: keys, topCss: 'border-radius:14px' })}${lid}</div>`;
}

// ---------- the pin frame ----------
/** scene: html on the desk plane. tilt: camera angle (0 = straight from above). */
const pin = (scene, { desk, tilt = 26, text = '', light = .22, dark = false, ox = -350, oy = -420, zoom = 1 }) => `<!doctype html><html><head><meta charset="utf-8"><style>${FX}
*{box-sizing:border-box;margin:0;padding:0}html,body{width:${PW}px;height:${PH}px;overflow:hidden;background:#222}
.stage{position:absolute;inset:0;perspective:1900px;perspective-origin:50% 30%;overflow:hidden}
.desk{position:absolute;left:${ox}px;top:${oy}px;width:1700px;height:2300px;transform-style:preserve-3d;transform-origin:50% 75%;transform:scale(${zoom}) rotateX(${tilt}deg);background:${desk}}
</style></head><body><div class="stage"><div class="desk">${scene}</div></div>
<div style="position:absolute;inset:0;pointer-events:none;background:linear-gradient(125deg,rgba(255,250,240,${light}) 0%,rgba(255,250,240,0) 45%),radial-gradient(ellipse 80% 70% at 50% 55%,transparent 55%,rgba(20,8,14,${dark ? .62 : .28}) 100%)"></div>
<div style="position:absolute;inset:0;pointer-events:none;background:${GRAIN};mix-blend-mode:overlay;opacity:${dark ? .5 : .38}"></div>
${text}</body></html>`;

/** Title card on top of the pin. */
const head = (script, sub, { y = 64, dark = false, line = 'GoodNotes · iPad · Android' } = {}) => `<div style="position:absolute;left:0;right:0;top:${y}px;text-align:center;z-index:20">
  <div style="display:inline-block;padding:20px 54px 26px;border-radius:30px;background:${dark ? 'rgba(46,15,36,.62)' : 'rgba(255,250,246,.84)'};backdrop-filter:blur(10px);box-shadow:0 20px 40px -24px rgba(46,15,36,.55)">
    <div style="font:800 15px Nunito;letter-spacing:.32em;text-transform:uppercase;color:${dark ? '#F4C9DA' : '#B24B79'}">${sub}</div>
    <div style="font:400 98px/1 Allura;color:${dark ? '#FFE3EE' : '#4E1A3B'};margin-top:4px">${script}</div>
    <div style="font:600 21px Corm;letter-spacing:.26em;text-transform:uppercase;color:${dark ? '#E9C3D3' : '#7A4B66'};margin-top:4px">${line}</div></div></div>`;
const foot = (t, { dark = false } = {}) => `<div style="position:absolute;left:0;right:0;bottom:44px;text-align:center;z-index:20">
  <span style="display:inline-block;padding:13px 28px;border-radius:99px;background:${dark ? 'rgba(255,227,238,.92)' : 'rgba(78,26,59,.88)'};color:${dark ? '#4E1A3B' : '#FFF1F6'};font:800 17px Nunito;letter-spacing:.14em;text-transform:uppercase">${t}</span></div>`;

const OAK = WOOD('#E9D6BF', [.55, .38, .24], 'rgba(255,255,255,0)');
const WALNUT = WOOD('#5A3B2A', [.12, .06, .03], 'rgba(0,0,0,0)');

const PINS = {
  async '01-cozy-desk'() {
    const mb = await spread('blush', 'mb-1', { fill: FILL_MOOD });
    return pin(`${openBook(170, 560, 640, 430, { rot: -14 })}
      ${sprig(1180, 470, 1.05, 18)}
      ${tablet(mb, 420, 860, 960, { rot: -7, body: 'rose' })}
      ${pen(700, 1590, 560, -24, {})}
      ${mug(1340, 1560, 120, 130, { c: '#FFF6F2', s: '#E3C9C6' })}
      ${washi(330, 1690, 230, 12)}${washi(1220, 820, 190, -18, 'rgba(198,222,206,.8)')}
      ${flowers(180, 1500, .9, 10)}`, { desk: OAK, text: head('Reading Journal', 'Digital · 256 pages') + foot('A moodboard for every book') });
  },
  async '02-night-reading'() {
    const sh = await spread('plumnight', 'shelf1', { fill: FILL_SHELF('plumnight') });
    return pin(`<div style="position:absolute;left:-60px;top:1420px;width:900px;height:900px;transform:translateZ(6px) rotateZ(-12deg);border-radius:60px 40px 0 0;background:${KNIT('#D9B8C4', '#B893A2')};box-shadow:inset 0 30px 60px rgba(0,0,0,.25),0 -20px 40px rgba(0,0,0,.35)"></div>
      ${fairy([[160, 560], [330, 620], [520, 590], [700, 640], [880, 600], [1060, 650], [1250, 610], [1420, 670], [1560, 640]])}
      ${tablet(sh, 380, 830, 980, { rot: 5 })}
      ${candle(1360, 1560, 105, 150)}
      ${mug(560, 1690, 112, 125, { c: '#3E2A36', s: '#22151D', drink: 'tea', handle: 'left' })}
      ${pen(240, 1270, 520, 62, { c: ['#4E3A46', '#2E1F28', '#140C11'], tip: '#ddd' })}
      ${book(1160, 560, 360, 250, 34, '#6B2C4A', 'Wuthering<br>Heights', { rot: 9, a: 'E. Brontë' })}`,
    { desk: WALNUT, dark: true, light: .06, text: head('Reading Journal', 'Dark mode included', { dark: true }) + foot('Tap a spine · open the review', { dark: true }) });
  },
  async '03-study-desk'() {
    const q = await spread('rose', 'q-1', { fill: FILL_QUICK });
    const rv = await spread('rose', 'b-1', { fill: FILL_REVIEW });
    return pin(`${laptop(q, 470, 470, 820, { rot: 0 })}
      ${openBook(80, 860, 560, 380, { rot: 10 })}
      ${tablet(rv, 380, 1060, 980, { rot: -4 })}
      ${pen(1240, 980, 420, 70, { th: 22, c: ['#FFFFFF', '#F2F0F1', '#B9B4B7'], tip: '#fff' })}
      ${pen(170, 1620, 360, -10, { th: 26, c: ['#FFE6A0', '#F4C64A', '#B98A1E'], cap: ['#FFF3C4', '#F2D36B', '#A97F18'], tip: '#F4C64A' })}
      ${pen(200, 1700, 360, -16, { th: 26, c: ['#FFC7D9', '#F08AAE', '#B24B79'], cap: ['#FFE0EA', '#F4A9C3', '#A84873'], tip: '#F08AAE' })}
      ${pen(230, 1780, 360, -22, { th: 26, c: ['#CDEBD8', '#8CC9A4', '#4F8E68'], cap: ['#E3F4EA', '#A9D8BB', '#4A8763'], tip: '#8CC9A4' })}
      ${mug(1430, 1700, 110, 120, { c: '#F2E6DA', s: '#CDB9A6', drink: 'coffee' })}`,
    { desk: OAK, tilt: 32, oy: -360, text: head('Book Tracker', '200 books · 7,100+ links', { line: 'Review · Quick log · Moodboard' }) + foot('100 reviews + 100 quick reviews') });
  },
  async '04-flatlay'() {
    const sh = await spread('blush', 'shelf1', { fill: FILL_SHELF('blush') });
    const ch = await spread('blush', 'goals', { fill: FILL_BINGO });
    return pin(`${book(130, 420, 420, 300, 40, '#B24B79', 'Pride &amp;<br>Prejudice', { rot: -8, a: 'J. Austen' })}
      ${book(150, 470, 380, 270, 36, '#E3A3BB', 'Emma', { rot: 6, z: 40, a: 'J. Austen' })}
      ${glasses(1020, 470, .9, 14)}
      ${tablet(sh, 330, 830, 1040, { rot: 0, body: 'rose' })}
      ${phone(ch, 1260, 1560, 230, { rot: 12, pos: '100% 0%' })}
      ${sticky(360, 1640, 230, -6, '#F9D3DF', 'TBR:<br>Jane Eyre<br>Persuasion')}
      ${flowers(700, 1560, 1.1, -14)}
      ${mug(1400, 560, 100, 110, { c: '#FFF6F2', s: '#E3C9C6' })}`,
    { desk: LINEN('#F3E9E4'), tilt: 8, oy: -400, light: .18, text: head('Book Tracker', 'Hyperlinked bookshelf', { line: 'Write it · Tap it · Review it' }) + foot('100 spines · each one a link') });
  },
  async '05-cozy-knit'() {
    const rv = await spread('berry', 'b-1', { fill: FILL_REVIEW });
    return pin(`<div style="position:absolute;inset:0;background:${KNIT('#F3D3DE', '#D9A9BA')}"></div>
      <div style="position:absolute;inset:0;background:radial-gradient(ellipse 60% 40% at 30% 30%,rgba(255,255,255,.25),transparent),repeating-linear-gradient(115deg,transparent 0 220px,rgba(120,50,80,.16) 260px,transparent 320px)"></div>
      ${tablet(rv, 360, 860, 1000, { rot: 8 })}
      ${pen(560, 1620, 560, -12, { c: ['#FBE6EE', '#EBC0D0', '#B98497'] })}
      ${mug(1380, 640, 120, 130, { c: '#FFFFFF', s: '#D8CCD0' })}
      ${book(150, 560, 400, 280, 38, '#4E1A3B', 'Little<br>Women', { rot: -10, a: 'L. M. Alcott' })}`,
    { desk: '#E7BFCD', tilt: 24, text: head('Book Review', 'Journal · Berry', { line: 'Stars · Spice · Tropes · Quotes' }) + foot('5 colours included') });
  },
  async '06-marble-challenge'() {
    const go = await spread('plum', 'goals', { fill: FILL_BINGO });
    const mo = await spread('plum', 'm-1', { fill: FILL_MONTH });
    return pin(`${tablet(go, 330, 820, 1020, { rot: -5 })}
      ${phone(mo, 160, 1500, 220, { rot: -14, pos: '0% 0%' })}
      ${pen(1130, 1480, 520, -60, { c: ['#EBDDF0', '#C9A8D8', '#7E5A92'] })}
      ${mug(1350, 560, 112, 125, { c: '#FFFFFF', s: '#D6D2D4' })}
      ${sprig(170, 450, 1, -12, { c: '#A9B8AE', c2: '#869B8C' })}
      ${sticky(620, 1650, 220, 5, '#E8D9F4', '2027 goal:<br>50 books ✓')}`,
    { desk: MARBLE, light: .2, text: head('Reading Challenge', 'Bingo · 50 prompts · Goals', { line: '5 challenges inside' }) + foot('Reading journal · GoodNotes') });
  },
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const browser = await chromium.launch();
  await initShots(browser);
  const out = await browser.newPage({ viewport: { width: PW, height: PH }, deviceScaleFactor: 2 });
  const only = process.argv.slice(2);
  for (const [name, fn] of Object.entries(PINS)) {
    if (only.length && !only.some((o) => name.startsWith(o))) continue;
    await out.setContent(await fn(), { waitUntil: 'load' });
    await out.evaluate(() => document.fonts.ready);
    await out.screenshot({ path: `${OUT}${name}.jpg`, type: 'jpeg', quality: 88 });
    console.log(name);
  }
  await browser.close();
}
