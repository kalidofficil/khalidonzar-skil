// Cute illustrations drawn by us, in one consistent style: soft pastel fills, a navy outline with round joins,
// a small white shine. Each one fits a 64 x 64 box. Used for page decorations and for the illustrated sticker packs.
//   illo(name, pal)            -> SVG markup (inner) for viewBox 0 0 64 64
//   illo(name, pal, 'die')     -> the same shapes in white with a thick stroke: the die-cut sticker border
//   illoSvg(name, pal, size)   -> a complete <svg>
export const PAL = {
  light: { o: '#3B3F6B', a: '#B9A8E0', p: '#F6C3D2', b: '#BCD6EF', m: '#D7A9C4', g: '#E3C68E', w: '#FFFDF8', l: '#A9CDB0', c: '#C79A74', r: '#EE97AE' },
  dark: { o: '#2A2F55', a: '#C3B4EA', p: '#F6C9D6', b: '#C7DDF2', m: '#DDB3CB', g: '#E8CD97', w: '#FFFDF8', l: '#B2D4B8', c: '#CFA47E', r: '#F0A3B8' },
};

const SW = 2.2;
function mk(P, die) {
  const sw = die ? 9 : SW;
  const col = (k) => (die ? '#FFFFFF' : P[k] || k);
  const st = () => `stroke="${die ? '#FFFFFF' : P.o}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"`;
  return {
    path: (d, f = 'none') => `<path d="${d}" fill="${f === 'none' ? (die ? '#FFFFFF' : 'none') : col(f)}" ${st()}/>`,
    line: (d) => (die ? '' : `<path d="${d}" fill="none" ${st()}/>`), // inner detail lines: not part of the outline
    circ: (cx, cy, r, f) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${col(f)}" ${st()}/>`,
    ell: (cx, cy, rx, ry, f, rot = 0) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${col(f)}" ${st()} transform="rotate(${rot} ${cx} ${cy})"/>`,
    rect: (x, y, w, h, rx, f, rot = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${col(f)}" ${st()} transform="rotate(${rot} ${x + w / 2} ${y + h / 2})"/>`,
    dot: (cx, cy, r, f) => (die ? '' : `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${col(f)}"/>`), // no outline
    shine: (d) => (die ? '' : `<path d="${d}" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>`),
    blush: (cx, cy) => (die ? '' : `<ellipse cx="${cx}" cy="${cy}" rx="3" ry="1.8" fill="${P.r}"/>`),
    face: (cx, cy, s = 1) => (die ? '' : `<circle cx="${cx - 4 * s}" cy="${cy}" r="${1.3 * s}" fill="${P.o}"/><circle cx="${cx + 4 * s}" cy="${cy}" r="${1.3 * s}" fill="${P.o}"/><path d="M${cx - 2 * s} ${cy + 2.6 * s}q${2 * s} ${2 * s} ${4 * s} 0" fill="none" stroke="${P.o}" stroke-width="1.6" stroke-linecap="round"/>`),
  };
}
const heartD = (x, y, s) => `M${x} ${y + 6 * s}c${-1 * s} ${-6 * s} ${-12 * s} ${-6 * s} ${-12 * s} ${2 * s}c0 ${7 * s} ${12 * s} ${12 * s} ${12 * s} ${12 * s}s${12 * s} ${-5 * s} ${12 * s} ${-12 * s}c0 ${-8 * s} ${-11 * s} ${-8 * s} ${-12 * s} ${-2 * s}z`;
const starD = (cx, cy, r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.48 : r; d += `${i ? 'L' : 'M'}${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)}`; } return d + 'Z'; };
const sparkD = (cx, cy, r) => `M${cx} ${cy - r}Q${cx + r * .18} ${cy - r * .18} ${cx + r} ${cy}Q${cx + r * .18} ${cy + r * .18} ${cx} ${cy + r}Q${cx - r * .18} ${cy + r * .18} ${cx - r} ${cy}Q${cx - r * .18} ${cy - r * .18} ${cx} ${cy - r}Z`;
const flower5 = (k, cx, cy, r, f, c) => [0, 72, 144, 216, 288].map((a) => { const x = cx + Math.sin(a * Math.PI / 180) * r * .62, y = cy - Math.cos(a * Math.PI / 180) * r * .62; return k.ell(x, y, r * .42, r * .5, f, a); }).join('') + k.circ(cx, cy, r * .3, c);

const D = {
  // coffee & reading
  coffee: (k) => k.path('M14 26h30v14c0 9-6 15-15 15s-15-6-15-15z', 'w') + k.path('M44 31h4c5 0 6 9 0 10h-5') + k.path(heartD(29, 33, .5), 'p') + k.line('M22 12c-3 4 3 6 0 10M30 10c-3 4 3 6 0 10M38 12c-3 4 3 6 0 10'),
  latte: (k) => k.path('M12 24h34l-3 26c-1 5-4 7-8 7H23c-4 0-7-2-8-7z', 'p') + k.rect(9, 19, 40, 7, 3.5, 'w') + k.path('M24 8h10l-2 11h-6z', 'a') + k.face(29, 38) + k.blush(21, 42) + k.blush(37, 42),
  tea: (k) => k.path('M10 28h36c0 14-7 22-18 22S10 42 10 28z', 'b') + k.path('M46 32c7-1 8 9 0 10') + k.ell(28, 52, 22, 4, 'w') + k.line('M28 28V14') + k.rect(24, 10, 8, 8, 2, 'g'),
  books: (k) => k.rect(10, 42, 44, 10, 3, 'a') + k.rect(14, 32, 38, 10, 3, 'p') + k.rect(12, 22, 40, 10, 3, 'b') + k.line('M18 42v10M22 32v10M46 22v10') + k.path(heartD(32, 9, .45), 'r'),
  openbook: (k) => k.path('M32 18c-6-5-16-6-24-4v34c8-2 18-1 24 4z', 'w') + k.path('M32 18c6-5 16-6 24-4v34c-8-2-18-1-24 4z', 'w') + k.line('M32 18v34M14 22c5-1 9 0 13 2M14 29c5-1 9 0 13 2M37 24c4-2 8-3 13-2M37 31c4-2 8-3 13-2') + k.path('M44 14v14l3-3 3 3V13', 'r'),
  bookmark: (k) => k.path('M20 8h24v48l-12-9-12 9z', 'a') + k.path(heartD(32, 22, .45), 'p') + k.shine('M25 13v10'),
  // stationery
  pencil: (k) => k.path('M14 50l4-12 28-28 8 8-28 28z', 'g') + k.path('M14 50l4-12 8 8z', 'w') + k.path('M42 14l8 8 4-4c2-2 2-4 0-6l-2-2c-2-2-4-2-6 0z', 'p') + k.dot(15.5, 48.5, 2, 'o'),
  pen: (k) => k.path('M18 52l2-10 26-26 6 6-26 26z', 'a') + k.path('M44 18l6 6 3-3c1.5-1.5 1.5-3 0-4.5l-1.5-1.5c-1.5-1.5-3-1.5-4.5 0z', 'g') + k.line('M18 52l3-3'),
  paperclip: (k) => k.path('M24 42V18c0-5 4-8 8-8s8 3 8 8v26c0 7-5 11-10 11s-10-4-10-11V22', 'none') + k.dot(44, 14, 2.5, 'p'),
  washi: (k) => k.circ(28, 32, 18, 'p') + k.circ(28, 32, 7, 'w') + k.path('M38 46l18 4-2 8-19-4z', 'p') + k.dot(22, 22, 1.8, 'w') + k.dot(36, 24, 1.8, 'w') + k.dot(40, 38, 1.8, 'w'),
  notebook: (k) => k.rect(14, 8, 36, 48, 5, 'a') + k.rect(20, 16, 24, 12, 3, 'w') + k.line('M14 16h-4M14 26h-4M14 36h-4M14 46h-4') + k.path(heartD(32, 36, .5), 'p'),
  envelope: (k) => k.rect(8, 16, 48, 34, 5, 'w') + k.path('M10 19l22 18 22-18') + k.path(heartD(32, 36, .5), 'r'),
  calendar: (k) => k.rect(10, 14, 44, 40, 6, 'w') + k.path('M10 26V20c0-3 3-6 6-6h32c3 0 6 3 6 6v6z', 'p') + k.line('M22 9v9M42 9v9') + k.dot(20, 34, 2.4, 'a') + k.dot(32, 34, 2.4, 'a') + k.dot(44, 34, 2.4, 'a') + k.dot(20, 45, 2.4, 'a') + k.path(heartD(38, 42, .45), 'r'),
  scissors: (k) => k.circ(18, 46, 7, 'p') + k.circ(34, 50, 7, 'p') + k.path('M22 40l26-28M30 44L52 18'),
  // study & work
  laptop: (k) => k.rect(14, 14, 36, 26, 4, 'b') + k.path('M6 44h52l-4 8H10z', 'w') + k.path(heartD(32, 22, .45), 'p'),
  gradcap: (k) => k.path('M32 14l26 10-26 10L6 24z', 'a') + k.path('M18 29v10c0 4 6 7 14 7s14-3 14-7V29l-14 5z', 'a') + k.line('M52 26v12') + k.circ(52, 41, 3, 'g'),
  bulb: (k) => k.path('M32 8c-10 0-16 8-16 16 0 6 4 10 7 13v6h18v-6c3-3 7-7 7-13 0-8-6-16-16-16z', 'g') + k.rect(24, 45, 16, 9, 3, 'a') + k.shine('M24 20c1-4 4-6 7-7'),
  clock: (k) => k.circ(32, 34, 20, 'w') + k.line('M32 34V22M32 34l8 5') + k.ell(18, 14, 6, 4, 'p', -30) + k.ell(46, 14, 6, 4, 'p', 30) + k.dot(32, 34, 2.4, 'o'),
  checklist: (k) => k.rect(14, 10, 36, 46, 6, 'w') + k.rect(24, 6, 16, 8, 3, 'a') + k.line('M20 24l3 3 5-6M20 36l3 3 5-6M20 48l3 3 5-6M32 26h12M32 38h12M32 50h12'),
  briefcase: (k) => k.rect(8, 20, 48, 32, 6, 'm') + k.path('M24 20v-5c0-2 1-3 3-3h10c2 0 3 1 3 3v5') + k.line('M8 33h48') + k.rect(28, 30, 8, 6, 2, 'g'),
  // money & shopping
  piggy: (k) => k.ell(32, 36, 22, 16, 'p') + k.path('M18 26l-2-10 9 5', 'p') + k.rect(24, 50, 6, 6, 2, 'p') + k.rect(38, 50, 6, 6, 2, 'p') + k.ell(52, 36, 4, 5, 'm') + k.line('M28 22h10') + k.dot(42, 30, 1.8, 'o') + k.blush(46, 37),
  coins: (k) => k.ell(26, 46, 16, 6, 'g') + k.path('M10 46v-6c0-3 7-6 16-6s16 3 16 6v6', 'g') + k.ell(26, 40, 16, 6, 'g') + k.circ(44, 22, 12, 'g') + k.line('M44 15.5v13') + k.shine('M38 17c1-2 3-3 5-3'),
  wallet: (k) => k.rect(8, 18, 48, 34, 7, 'a') + k.path('M42 30h14v12H42c-3 0-5-3-5-6s2-6 5-6z', 'p') + k.dot(44, 36, 2.2, 'w') + k.path('M14 18l24-8 4 8', 'w'),
  bag: (k) => k.path('M12 22h40l-3 32H15z', 'p') + k.path('M24 26v-8c0-5 4-8 8-8s8 3 8 8v8') + k.path(heartD(32, 34, .55), 'w'),
  receipt: (k) => k.path('M16 8h32v48l-5-4-5 4-6-4-5 4-6-4-5 4z', 'w') + k.line('M22 18h20M22 26h20M22 34h12') + k.circ(40, 42, 5, 'g'),
  card: (k) => k.rect(8, 16, 48, 32, 6, 'b') + k.line('M8 26h48') + k.rect(14, 34, 10, 7, 2, 'g') + k.dot(46, 38, 3, 'p') + k.dot(50, 38, 3, 'a'),
  gift: (k) => k.rect(10, 26, 44, 28, 4, 'p') + k.rect(8, 20, 48, 9, 3, 'a') + k.line('M32 20v34') + k.path('M32 20c-4-8-14-10-14-4s10 4 14 4zM32 20c4-8 14-10 14-4s-10 4-14 4z', 'a'),
  // self-care
  candle: (k) => k.rect(18, 26, 28, 28, 6, 'm') + k.path('M32 8c5 6 5 11 0 14-5-3-5-8 0-14z', 'g') + k.line('M32 22v4') + k.shine('M23 32v14'),
  bath: (k) => k.path('M8 32h48v6c0 9-7 14-16 14H24c-9 0-16-5-16-14z', 'w') + k.path('M14 32V16c0-4 3-6 6-6s6 2 6 6') + k.circ(22, 26, 4, 'b') + k.circ(32, 24, 5, 'b') + k.circ(42, 26, 4, 'b') + k.line('M18 52l-3 5M46 52l3 5'),
  plant: (k) => k.path('M20 38h24l-3 18H23z', 'g') + k.path('M32 38V22') + k.path('M32 26c-8 0-14-6-14-14 8 0 14 6 14 14z', 'l') + k.path('M32 30c8 0 14-6 14-14-8 0-14 6-14 14z', 'l'),
  mask: (k) => k.path('M10 20c8-6 36-6 44 0 0 20-10 32-22 32S10 40 10 20z', 'p') + k.path('M18 26c3-2 6-2 8 0M38 26c3-2 6-2 8 0') + k.path('M26 40c4 3 8 3 12 0') + k.dot(14, 30, 2, 'w') + k.dot(50, 30, 2, 'w'),
  sleep: (k) => k.path('M36 10c-14 2-22 16-16 30 6 12 22 14 32 6-14 0-24-18-16-36z', 'g') + k.line('M44 14h8l-8 8h8') + k.dot(14, 16, 2, 'a') + k.dot(52, 36, 1.8, 'a'),
  water: (k) => k.path('M22 10h20v6l4 6v30c0 3-2 4-4 4H22c-2 0-4-1-4-4V22l4-6z', 'b') + k.path('M18 34c8-3 20 3 28 0v18c0 3-2 4-4 4H22c-2 0-4-1-4-4z', 'w') + k.rect(22, 6, 20, 6, 2, 'a'),
  // seasons & holidays
  snowflake: (k) => k.line('M32 8v48M11 20l42 24M11 44l42-24M32 16l-5-5M32 16l5-5M32 48l-5 5M32 48l5 5') + k.circ(32, 32, 5, 'b'),
  heart: (k) => k.path(heartD(32, 18, 1.6), 'p') + k.shine('M18 22c1-3 3-4 6-4'),
  tulip: (k) => k.path('M32 34V58') + k.path('M32 48c-8 0-12-6-12-10 6 0 12 4 12 10zM32 52c8 0 12-6 12-10-6 0-12 4-12 10z', 'l') + k.path('M20 14c4 4 8 4 12-2 4 6 8 6 12 2v10c0 7-5 12-12 12s-12-5-12-12z', 'p'),
  umbrella: (k) => k.path('M6 32C8 18 19 10 32 10s24 8 26 22c-4-3-8-3-13 0-4-3-9-3-13 0-4-3-9-3-13 0-5-3-9-3-13 0z', 'a') + k.path('M32 32v18c0 4 6 4 6 0'),
  sun: (k) => k.circ(32, 32, 12, 'g') + k.line('M32 8v6M32 50v6M8 32h6M50 32h6M15 15l4 4M45 45l4 4M15 49l4-4M45 19l4-4') + k.face(32, 31, .8),
  icecream: (k) => k.path('M22 32l10 26 10-26z', 'c') + k.circ(32, 24, 12, 'p') + k.dot(32, 11, 3, 'r') + k.line('M26 38h12M28 44h8'),
  shell: (k) => k.path('M32 12C18 12 8 24 10 40l22 14 22-14c2-16-8-28-22-28z', 'p') + k.line('M32 14v38M22 16l6 36M42 16l-6 36M14 26l14 26M50 26 36 52'),
  leaf: (k) => k.path('M12 52C12 26 28 10 54 10c0 26-16 42-42 42z', 'c') + k.line('M12 52L42 22M26 38h-8M34 30v-9'),
  pumpkin: (k) => k.ell(22, 38, 12, 16, 'g') + k.ell(42, 38, 12, 16, 'g') + k.ell(32, 38, 10, 17, 'g') + k.path('M32 21c0-6 2-10 6-12') + k.path('M36 16c6-4 12-2 12 2-6 2-10 0-12-2z', 'l'),
  tree: (k) => k.path('M32 6L14 32h8L10 50h44L42 32h8z', 'l') + k.rect(28, 50, 8, 8, 2, 'c') + k.path(starD(32, 8, 5), 'g') + k.dot(26, 40, 2.4, 'r') + k.dot(38, 30, 2.4, 'p') + k.dot(40, 44, 2.4, 'w'),
  cake: (k) => k.rect(12, 34, 40, 20, 5, 'p') + k.rect(16, 22, 32, 14, 5, 'w') + k.path('M12 40c4 4 8 4 10 0 3 4 7 4 10 0 3 4 7 4 10 0 3 4 7 4 10 0') + k.line('M32 22v-8') + k.path('M32 6c3 3 3 6 0 8-3-2-3-5 0-8z', 'g'),
  balloon: (k) => k.path('M32 8c-10 0-16 8-16 16 0 12 10 20 16 20s16-8 16-20c0-8-6-16-16-16z', 'r') + k.path('M29 44l3 4 3-4z', 'r') + k.line('M32 48c-4 4 4 6 0 10') + k.shine('M24 18c1-4 4-6 7-6'),
  // hearts, bows & sparkles
  star: (k) => k.path(starD(32, 33, 22), 'g') + k.face(32, 35, .8) + k.blush(24, 40) + k.blush(40, 40),
  sparkles: (k) => k.path(sparkD(26, 34, 16), 'g') + k.path(sparkD(48, 16, 8), 'a') + k.path(sparkD(50, 46, 6), 'p'),
  bow: (k) => k.path('M32 32C24 18 8 16 8 26s14 12 24 6zM32 32c8-14 24-16 24-6s-14 12-24 6z', 'p') + k.path('M30 34l-10 22 7-3 4 6 3-24zM34 34l10 22-7-3-4 6-3-24z', 'p') + k.ell(32, 32, 6, 7, 'm'),
  hearts: (k) => k.path(heartD(24, 22, 1), 'p') + k.path(heartD(42, 30, .8), 'a') + k.path(heartD(28, 44, .55), 'r'),
  moon: (k) => k.path('M40 8c-16 2-26 18-20 34 6 14 24 18 36 8-18-2-28-22-16-42z', 'g') + k.dot(46, 26, 2, 'a') + k.path(sparkD(14, 16, 6), 'a'),
  ribbon: (k) => k.path('M8 22h48v16H8z', 'a') + k.path('M8 22l-4 8 4 8M56 22l4 8-4 8', 'a') + k.path(heartD(32, 24, .4), 'p'),
  cloud: (k) => k.path('M16 46h34c6 0 10-4 10-9s-4-9-10-9c-1-8-7-14-15-14-7 0-12 4-14 10-6 0-11 4-11 11 0 6 4 11 6 11z', 'w') + k.face(34, 34) + k.blush(26, 38) + k.blush(42, 38),
  strawberry: (k) => k.path('M32 56C18 50 12 40 14 30c2-8 10-10 18-6 8-4 16-2 18 6 2 10-4 20-18 26z', 'r') + k.path('M22 22c4-2 7-2 10 2 3-4 6-4 10-2-2-4-6-6-10-6s-8 2-10 6z', 'l') + k.dot(26, 36, 1.4, 'w') + k.dot(36, 34, 1.4, 'w') + k.dot(32, 44, 1.4, 'w') + k.dot(40, 42, 1.4, 'w') + k.dot(24, 44, 1.4, 'w'),
  flower: (k) => flower5(k, 32, 30, 22, 'a', 'g') + k.path('M32 46v12'),
};
D.tea = (k) => k.path('M10 28h36c0 14-7 22-18 22S10 42 10 28z', 'b') + k.path('M46 32c7-1 8 9 0 10') + k.ell(28, 52, 22, 4, 'w') + k.line('M28 28V16') + k.rect(24, 10, 8, 8, 2, 'g');

export const ILLO_NAMES = Object.keys(D);
export function illo(name, pal, mode) {
  const fn = D[name];
  if (!fn) throw new Error('no illustration ' + name);
  return fn(mk(pal, mode === 'die'));
}
export const illoSvg = (name, pal, size, st = '') => `<svg viewBox="-6 -6 76 76" width="${size}" height="${size}" style="${st}" xmlns="http://www.w3.org/2000/svg">${illo(name, pal)}</svg>`;
export const illoSticker = (name, pal, size, st = '') => `<svg viewBox="-8 -8 80 80" width="${size}" height="${size}" style="${st}" xmlns="http://www.w3.org/2000/svg">${illo(name, pal, 'die')}${illo(name, pal)}</svg>`;
