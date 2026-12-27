// The eight films of the four listings: camera, light, flying things and words, as functions of time (seconds). Helpers: ../../money-3d/video/shots.js (served as /kit.js).
import { cl, ss, lerp, smoother, bez, back, camera, lin, mix, mul, O, ONE, text, twinkle, xform, ID, sway, pageMap, lifted, stamp } from './kit.js';
const POP = (t, a, b, d = .5) => back((t - a) / d) * (1 - ss(b, b + .3, t));                                     // comes in with a small bounce, leaves softly
const word = (b, t, L, i) => { for (const [a, e] of L) { if (t < a || t > e + .3) continue; const k = Math.max(.01, POP(t, a, e)), c = b.pos, u = 1 - ss(a, a + .5, t); return { M: xform(c, [c[0], c[1] - .3 * u, c[2] + .010 * Math.sin(t * 1.9) - .22 * u], k, .5 * u + .02 * Math.sin(t * 1.4), 0, .03 * Math.sin(t * 1.1 + i)) }; } return null; };
const away = (b, i, t, a, z, up = 1.4) => { const u = ss(a, a + .55, t) - ss(z, z + .7, t); return u > .995 ? null : sway(b, i, t, u * up, 1); };      // floats up out of the picture and comes back
const SKYZ = [.2, 1.0, 1.8, 2.6, 3.4, 4.2];
const ramp = (S, z) => { const u = cl((z - .2) / 4.0); let i = 0; while (i < S.length - 2 && u > S[i + 1][0]) i++; const [a, c] = S[i], [b, d] = S[i + 1]; return mix(lin(c), lin(d), cl((u - a) / (b - a))); };
const SKY = { day: [[0, '#DDF1FC'], [.30, '#A9DBF5'], [.62, '#79C3EC'], [1, '#4FA9DF']], dusk: [[0, '#FBC3BE'], [.26, '#EC94B4'], [.55, '#9C5FA6'], [.8, '#57377F'], [1, '#33235F']] };
const T3 = (a, b, k) => lin(a).map((x, i) => x / lin(b)[i] * k);

export const FILMS = {};
// ---------- Debt Payoff: the snow world ----------
const DUSK = SKYZ.map((z) => ramp(SKY.dusk, z).map((x, i) => x / ramp(SKY.day, z)[i] / .55));
const snow = (t, n) => { const on = n * twinkle(t), sun = 1 - n * .92, INK = lin('#1F5C86'), CR = lin('#FFE7C4'); return { eve: n, moon: on * .8, gain: 1, sheen: 1 - .5 * n, leaf: 0, sky: DUSK.map((c) => mix(ONE, c, n)), light: [mul(ONE, lerp(1, .55, n)), mul(ONE, sun), mul(ONE, .9 * on), mul([.42, .42, .42], 1 - .4 * n), mul([1, .92, .97], .6 * n)],
  tint: { wall: ONE, panel: mix(ONE, T3('#F6CADD', '#FFFFFF', 1.05), n), shelf: mix(ONE, T3('#EBCBE8', '#FFFFFF', 1.0), n), stk: mix(ONE, [1.3, 1.22, 1.28], n), vase: mix(ONE, [1.02, .88, 1.05], n), moon: ONE }, edge: { col: mix(mul(INK, 1.1), mul(CR, .5), n), glow: mix(O, mul(CR, .5), n) }, gone: null, text: [null, null], pen: null }; };
const flagAt = (b, t, k = 1) => { const c = b.pos; return { M: xform(c, [c[0] - .26, c[1], c[2]], k, 0, .03 * Math.sin(t * 1.3), .02 * Math.sin(t * .9)) }; };      // a little to the left, so the words never touch the edge
const L_ = 8, TITLE = 8, CARD = 9, CARD2 = 10, FLAG = 11, DB = 12, WD = 20;
FILMS.date = ({ geo }) => {
  const P = pageMap(geo), g = geo.stk, fr = P.at(141, 215); fr[1] -= .02; const s0 = .16, C1 = [5.45, 6.05, 0, 6.85, 7.4], C2 = [9.9, 10.45, 10.85, 11.55, 12.1];
  const cam = camera([[-1.2, 5.1, 0, 1.30, -.5, 2.05], [.85, 4.95, 0, 1.28, .1, 2.03], [1.95, 2.95, 0, 1.18, .15, 1.88], [2.7, 2.62, -.16, 1.24, -.2, 1.86], [4.4, 2.58, -.10, 1.25, -.05, 1.86], [5.5, 3.05, 0, 1.20, .15, 1.9], [6.9, 2.98, 0, 1.20, -.1, 1.9], [8.2, 2.56, -.12, 1.16, -.2, 1.86], [9.1, 2.6, -.10, 1.17, -.1, 1.86], [10.0, 3.05, 0, 1.20, .2, 1.9], [11.6, 2.98, 0, 1.20, .1, 1.9], [12.4, 2.6, .10, 1.22, .2, 1.87], [13.1, 2.62, .08, 1.22, .1, 1.87], [14.2, 4.95, 0, 1.28, -.1, 2.03], [16.4, 5.1, 0, 1.30, .3, 2.05]]);
  const W = { 0: [[2.05, 4.5]], 1: [[8.15, 9.45]], 2: [[10.95, 11.75]], 6: [[12.1, 13.3]] }, c1 = lifted(g[CARD], fr, s0, [-.02, -1.2, 1.12], .78, P.tilt, C1, .97), c2 = lifted(g[CARD], fr, s0, [-.02, -1.2, 1.12], .78, P.tilt, C2, .97), c3 = lifted(g[CARD2], fr, s0, [-.02, -1.2, 1.12], .78, P.tilt, C2, .97);
  return { camera: cam, state: (t) => ({ ...snow(t, 0), gone: g.map(() => 0), stickers: g.map((b, i) => (i < 8 ? sway(b, i, t) : i === TITLE ? (t < 1.6 ? word(b, t, [[-1, 1.15]], 0) : word(b, t, [[13.7, 99]], 0)) : i === CARD ? c1(t, false) || c2(t, false) : i === CARD2 ? c3(t, true) : i === FLAG ? flagAt(b, t) : i >= WD ? word(b, t, W[i - WD] || [], i) : null)) }) };
};
FILMS.ways = ({ geo }) => {
  const P = pageMap(geo), g = geo.stk, n = (t) => ss(10.95, 11.65, t) - ss(13.2, 13.9, t), out = (i) => 7.75 + i * .09, home = (i) => 10.0 + (7 - i) * .05, src = (i) => P.at([2, 1, 1, 0, 0, 2, 3, 4][i] * 239 + 141, [330, 140, 330, 140, 330, 140, 140, 140][i]);
  const cam = camera([[-1.2, 5.1, 0, 1.30, .5, 2.05], [.85, 4.95, 0, 1.28, -.1, 2.03], [1.85, 2.95, 0, 1.18, -.2, 1.88], [3.0, 2.72, -.10, 1.23, -.25, 1.86], [3.9, 2.78, .10, 1.22, .15, 1.86], [4.9, 2.6, .12, 1.24, .25, 1.86], [6.3, 2.56, .10, 1.23, .1, 1.86], [7.0, 3.0, 0, 1.22, 0, 1.9], [8.2, 5.0, 0, 1.55, -.15, 2.05], [9.9, 4.9, 0, 1.55, .25, 2.05], [11.0, 3.5, 0, 1.24, .1, 1.95], [11.9, 3.05, 0, 1.20, -.15, 1.9], [13.0, 3.0, 0, 1.20, -.05, 1.9], [14.2, 4.95, 0, 1.28, .1, 2.03], [16.4, 5.1, 0, 1.30, -.3, 2.05]]);
  const W = { 3: [[1.95, 3.95]], 4: [[4.75, 6.5]], 5: [[8.35, 9.95]], 7: [[11.55, 13.15]] };
  const debt = (b, i, t) => { const a = out(i), z = home(i), c = b.pos, s = src(i); if (t < a || t > z + .6) return null; if (t < a + .85) { const u = (t - a) / .85, e = 1 - Math.pow(1 - u, 2.6), w = Math.sin(Math.PI * u), sd = Math.sign(c[0]), p = bez(s, [s[0] + sd * .2, -1.3, s[2] + .5], [c[0] * 1.05, -.5, c[2] + .4], c, e); return { M: xform(c, p, lerp(.2, 1, Math.pow(e, .8)), -.3 * w, 0, -sd * .5 * w), fly: u < .5 ? 1 : 0, c: p, hw: .5 * e, hh: .36 * e }; } if (t < z) return sway(b, i, t); const e = Math.pow((t - z) / .6, 1.7), p = bez(c, [c[0], -.2, c[2]], [s[0] + c[0] * .3, -.9, s[2] + .5], s, e); return { M: xform(c, p, Math.max(.02, lerp(1, .15, e)), -.3 * Math.sin(Math.PI * e), 0, 0) }; };
  return { camera: cam, state: (t) => { const st = snow(t, n(t)), fl = ss(7.5, 7.85, t) - ss(10.5, 10.9, t), k = 1 - fl; return { ...st, gone: g.map((b, i) => (i === FLAG ? fl : 0)), stickers: g.map((b, i) => (i < 8 ? (t > 7 && t < 12 ? away(b, i, t, 7.3 + i * .03, 10.5 + i * .04) : sway(b, i, t)) : i === TITLE ? (t < 1.6 ? word(b, t, [[-1, 1.1]], 0) : word(b, t, [[13.7, 99]], 0)) : i === FLAG ? (k < .02 ? null : flagAt(b, t, k)) : i >= DB && i < WD ? debt(b, i - DB, t) : i >= WD ? word(b, t, W[i - WD] || [], i) : null)) }; } };
};

// ---------- Book Tracker: the raspberry corner with the bookcase ----------
const DIM = T3('#7A3A78', '#FFFFFF', 1.5);
const nook = (t, n) => { const on = twinkle(t), CR = lin('#FFF1DC'); return { eve: n * .8, moon: lerp(.16, .85, n) * on, gain: 1, sheen: 1 - .45 * n, leaf: .45 * (1 - n), light: [mul(ONE, lerp(1, .06, n)), mul(ONE, lerp(1, .10, n)), mul(ONE, lerp(.35, 1.15, n) * on), mul([.42, .40, .42], 1 - .4 * n), mul([1, .90, 1], .62 * n)],
  tint: { wall: mix(ONE, DIM, n), panel: mix(ONE, [.92, .82, .95], n), shelf: mix(ONE, [.92, .80, .92], n), stk: mix(ONE, [1.12, 1.02, 1.12], n), vase: mix(ONE, [.98, .86, .98], n), moon: ONE }, edge: { col: mix(mul(CR, 1.02), mul(CR, .62), n), glow: mix(O, mul(CR, .25), n) }, gone: null, text: [null, null], pen: null }; };
const lit = (m, k) => m && { ...m, tint: [k, k * .93, k * .84] };
const still = (b, dz = 0, k = 1) => ({ M: xform(b.pos, [b.pos[0], b.pos[1], b.pos[2] + dz], k, 0, 0, 0) });
// a thing comes out of the screen at the point s, flies towards you and lands in its place in the room
const fly = (b, t, a, d, s, s0, front = -1.35, up = .5, spin = .5) => { const u = (t - a) / d, c = b.pos; if (u < 0) return null; if (u >= 1) { const v = t - a - d; return still(b, .02 * Math.exp(-v * 9) * Math.abs(Math.sin(v * 14))); } const e = u * u * (3 - 2 * u), w = Math.sin(Math.PI * u), sd = Math.sign(c[0] - s[0]) || 1, p = bez(s, [s[0] + sd * .1, front, s[2] + up], [c[0], front * .55, c[2] + up * .7], c, e); return { M: xform(c, p, lerp(s0, 1, Math.pow(e, .7)), -.35 * w, sd * spin * w, -sd * .22 * w), fly: u < .72 ? 1 : 0, c: p, hw: .19 * lerp(s0, 1, Math.pow(e, .7)), hh: .29 * lerp(s0, 1, Math.pow(e, .7)) }; };
const BK = 5, B1 = 6, BW = 10;
FILMS.shelf = ({ geo }) => {
  const P = pageMap(geo), g = geo.stk, S = [[95, 404], [95, 687], [569, 404], [411, 687]].map(([x, y]) => P.at(x, y)), A = [7.75, 8.05, 8.35, 8.65], D = 1.05;
  const cam = camera([[-1.2, 5.1, 0, 1.36, -.5, 2.05], [.85, 4.95, 0, 1.34, .1, 2.03], [1.95, 2.95, 0, 1.24, .15, 1.88], [2.8, 2.55, -.10, 1.16, -.2, 1.86], [4.0, 2.55, -.04, 1.17, -.1, 1.86], [5.2, 2.55, .04, 1.17, .15, 1.86], [6.6, 2.7, 0, 1.20, .1, 1.88], [7.4, 3.0, 0, 1.24, 0, 1.9], [8.4, 4.9, 0, 1.36, -.15, 2.05], [10.0, 4.8, 0, 1.36, .2, 2.05], [11.0, 2.75, 0, 1.24, .15, 1.88], [12.7, 2.68, 0, 1.22, -.1, 1.88], [14.2, 4.95, 0, 1.34, -.1, 2.03], [16.4, 5.1, 0, 1.36, .3, 2.05]]);
  const W = { 0: [[2.1, 3.55]], 1: [[4.0, 6.5]], 2: [[8.75, 10.05]], 3: [[10.95, 12.95]] };
  return { camera: cam, state: (t) => ({ ...nook(t, 0), gone: g.map((b, i) => (i < 4 ? ss(1.7, 1.8, t) - ss(A[i] + D - .16, A[i] + D, t) : 0)), stickers: g.map((b, i) => (i < 4 ? (t < 1.8 ? still(b) : fly(b, t, A[i], D, S[i], .48)) : i === 4 || i === BK ? still(b) : i >= BW ? word(b, t, W[i - BW] || [], i) : null)) }) };
};
FILMS.year = ({ geo }) => {
  const P = pageMap(geo), g = geo.stk, n = (t) => ss(11.85, 12.5, t) - ss(13.35, 14.05, t), s37 = P.at(474, 295), a37 = 5.95, d37 = 1.1, NS = [176, 494, 811, 1129].map((x) => P.at(x, 202)), NA = [9.95, 10.1, 10.25, 10.4], NZ = [11.55, 11.62, 11.69, 11.76];
  const cam = camera([[-1.2, 5.1, 0, 1.36, .5, 2.05], [.8, 4.95, 0, 1.34, -.1, 2.03], [1.8, 2.9, 0, 1.24, -.2, 1.88], [3.4, 2.75, 0, 1.22, .15, 1.88], [4.5, 2.68, -.06, 1.24, .2, 1.87], [5.7, 2.74, -.10, 1.24, .1, 1.87], [6.6, 3.5, -.36, 1.18, 0, 1.92], [7.2, 3.3, -.24, 1.20, -.1, 1.9], [8.0, 2.68, 0, 1.22, -.2, 1.87], [9.1, 2.72, 0, 1.22, -.05, 1.87], [10.1, 4.8, 0, 1.38, .1, 2.05], [11.5, 4.7, 0, 1.38, -.15, 2.05], [12.35, 3.35, 0, 1.28, -.1, 1.94], [13.2, 3.3, 0, 1.28, 0, 1.94], [14.25, 4.95, 0, 1.34, .1, 2.03], [16.4, 5.1, 0, 1.36, -.3, 2.05]]);
  const W = { 4: [[1.95, 3.75]], 5: [[4.5, 6.1]], 6: [[7.75, 9.25]], 7: [[10.3, 11.75]], 8: [[12.15, 13.4]] };
  const num = (b, i, t) => { const a = NA[i], z = NZ[i], s = NS[i], c = b.pos; if (t < a || t > z + .55) return null; if (t < z) { const m = fly(b, t, a, .85, s, .34, -1.1, .3, .25); return t > a + .85 ? sway(b, i, t) : m; } const e = Math.pow((t - z) / .55, 1.6), p = bez(c, [c[0], -.3, c[2]], [s[0], -.9, s[2] + .2], s, e); return { M: xform(c, p, Math.max(.02, lerp(1, .2, e)), -.2 * Math.sin(Math.PI * e), 0, 0) }; };
  return { camera: cam, state: (t) => ({ ...nook(t, n(t)), gone: g.map((b, i) => (i === 4 ? ss(1.6, 1.7, t) - ss(a37 + d37 - .16, a37 + d37, t) : 0)), stickers: g.map((b, i) => (i === 4 ? (t < 1.7 ? still(b) : fly(b, t, a37, d37, s37, .30, -1.5, .3, -.4)) : i < 4 || i === BK ? still(b) : i >= B1 && i < BW ? num(b, i - B1, t) : i >= BW ? (i - BW === 8 ? lit(word(b, t, W[8], i), lerp(1, 5.5, n(t))) : word(b, t, W[i - BW] || [], i)) : null)) }) };
};

// ---------- ADHD Budget app: the apricot room ----------
const DUSKW = T3('#5C2F55', '#F9B885', 1.3), DUSKP = T3('#5C2F55', '#F4A56C', 1.2), DAYW = [1.10, 1.16, 1.18];
const sunny = (t, n) => { const on = twinkle(t), INK = lin('#24503B'), CR = lin('#FFE7C4'); return { eve: n * .9, moon: lerp(.10, .85, n) * on, gain: 1, sheen: 1 - .45 * n, leaf: .5 * (1 - n), light: [mul(ONE, lerp(1, .05, n)), mul(ONE, lerp(1, .10, n)), mul(ONE, lerp(.12, 1.05, n) * on), mul([.42, .42, .42], 1 - .3 * n), mul([1, .92, .98], .60 * n)],
  tint: { wall: mix(DAYW, DUSKW, n), panel: mix([1.12, 1.24, 1.32], DUSKP, n), shelf: mix(ONE, [.95, .84, .92], n), stk: mix(ONE, [1.15, 1.06, 1.1], n), vase: mix(ONE, [1, .9, .98], n), moon: ONE }, edge: { col: mix(mul(INK, 1.1), mul(CR, .5), n), glow: mix(O, mul(CR, .45), n) }, gone: null, text: [null, null], pen: null }; };
const toJar = (b, t, a, s, slot, d = 1.0) => { const u = (t - a) / d; if (u <= 0 || u >= 1) return null; const e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2, p = bez(s, [s[0] + .1, s[1] - .75, s[2] + .55], [slot[0], slot[1] - .15, slot[2] + .75], slot, e), k = Math.min(1, u * 6) * lerp(.7, .9, e) * (1 - ss(.93, 1, u) * .7); return { M: xform(b.pos, p, k, .5 * Math.sin(u * 5), u * 7, .3 * Math.sin(u * 4)), fly: u < .8 ? 1 : 0, c: p, hw: .07 * Math.min(1, u * 6), hh: .07 * Math.min(1, u * 6) }; };
const JAR = [1.46, -.06, .93], AT = 0, SEAL = 2, GO = 3, AW = 6;
const wide = (s) => [[-1.2, 5.1, 0, 1.36, -.5 * s, 2.05], [.85, 4.95, 0, 1.34, .1 * s, 2.03]], out = (s) => [[14.2, 4.95, 0, 1.34, -.1 * s, 2.03], [16.4, 5.1, 0, 1.36, .5 * s, 2.05]];
FILMS.safe = ({ geo }) => {
  const P = pageMap(geo), g = geo.stk, s = P.at(357, 530), K = [7.12, 99, 99];      // one bill, one coin: that is what the app gives
  const cam = camera([...wide(1), [2.0, 2.66, -.42, 1.08, .15, 1.7], [3.2, 2.58, -.40, 1.06, -.1, 1.7], [5.4, 2.56, -.38, 1.05, -.2, 1.68], [6.4, 2.62, -.36, 1.06, 0, 1.7], [7.5, 3.62, .07, 1.14, .15, 1.82], [8.9, 3.56, .05, 1.14, .05, 1.82], [10.0, 2.66, -.40, 1.08, -.1, 1.7], [11.4, 2.62, -.42, 1.08, .1, 1.7], [13.1, 2.62, -.40, 1.08, .2, 1.7], ...out(1)]);
  const W = { 0: [[1.9, 3.35]], 1: [[3.6, 5.5]], 2: [[7.0, 9.1]], 3: [[9.8, 11.4]], 4: [[11.75, 13.3]] };
  return { camera: cam, state: (t) => ({ ...sunny(t, 0), gone: g.map(() => 0), stickers: g.map((b, i) => (i < 2 ? still(b) : i === SEAL ? sway(b, 1, t) : i < AW ? toJar(b, t, K[i - GO], s, JAR, 1.25) : word(b, t, W[i - AW] || [], i))) }) };
};
FILMS.calm = ({ geo }) => {
  const P = pageMap(geo), g = geo.stk, n = (t) => ss(10.85, 11.4, t) - ss(12.95, 13.6, t), s = P.at(100, 560), K = [3.42, 99, 99];
  const cam = camera([...wide(-1), [2.0, 3.68, .06, 1.14, -.15, 1.82], [4.2, 3.60, .04, 1.14, .1, 1.82], [5.0, 2.66, -.42, 1.08, .15, 1.7], [6.5, 2.58, -.40, 1.05, -.1, 1.68], [8.4, 2.60, -.40, 1.07, .1, 1.7], [10.4, 2.64, -.42, 1.08, -.15, 1.7], [11.3, 2.95, -.36, 1.12, .1, 1.76], [13.0, 2.9, -.36, 1.12, .2, 1.76], ...out(-1)]);
  const W = { 5: [[1.95, 4.2]], 6: [[4.75, 6.35]], 7: [[6.8, 8.6]], 8: [[9.05, 10.6]], 9: [[11.05, 13.0]] };
  return { camera: cam, state: (t) => ({ ...sunny(t, n(t)), gone: g.map(() => 0), stickers: g.map((b, i) => (i < 2 ? still(b) : i === SEAL ? sway(b, 1, t) : i < AW ? toJar(b, t, K[i - GO], s, JAR) : i - AW === 9 ? lit(word(b, t, W[9], i), lerp(1, 6.5, n(t))) : word(b, t, W[i - AW] || [], i))) }) };
};

// ---------- ADHD Digital Planner: the butter-yellow room with the pink brain ----------
const PLUMW = T3('#5A2450', '#FADB88', 1.25), PLUMP = T3('#5A2450', '#F2C964', 1.15);
const honey = (t, n) => { const on = twinkle(t), INK = lin('#8E2F5E'), CR = lin('#FFE9F0'); return { eve: n * .9, moon: lerp(.12, .85, n) * on, gain: 1, sheen: 1 - .45 * n, leaf: .5 * (1 - n), light: [mul(ONE, lerp(1, .05, n)), mul(ONE, lerp(1, .10, n)), mul(ONE, lerp(.15, 1.1, n) * on), mul([.42, .42, .42], 1 - .3 * n), mul([1, .92, .98], .62 * n)],
  tint: { wall: mix(ONE, PLUMW, n), panel: mix(ONE, PLUMP, n), shelf: mix(ONE, [.92, .80, .95], n), stk: mix(ONE, [1.15, 1.02, 1.12], n), vase: mix(ONE, [1, .9, 1], n), moon: ONE }, edge: { col: mix(mul(INK, 1.1), mul(CR, .5), n), glow: mix(O, mul(CR, .45), n) }, gone: null, text: [null, null], pen: null }; };
const BR = 0, SLEEP = 1, T27 = 3, NOTE = 4, MINI = 8, PW = 12;
// the brain: breathes, and hops when something happens
const hopAt = (t, H) => H.reduce((m, a) => { const u = (t - a) / .55; return u > 0 && u < 1 ? Math.max(m, Math.sin(u * Math.PI)) : m; }, 0);
const thinker = (b, t, H, nod = 0) => { const h = hopAt(t, H), c = b.pos; return { M: xform(c, [c[0], c[1], c[2] + .20 * h], 1 + .010 * Math.sin(t * 2.2) + .03 * h, 0, .05 * Math.sin(t * 1.2) * (1 - nod), .05 * Math.sin(t * .9) * (1 - nod) + .10 * h * (Math.sin(t * 9) > 0 ? 1 : -1) * .5 - .05 * nod) }; };
FILMS.links = ({ geo }) => {
  const g = geo.stk, H = [1.75, 3.2, 4.8, 6.0, 7.3, 8.05], HM = [10.45, 10.9, 11.35, 11.8].map((t) => t - .1);
  const cam = camera([[-1.2, 5.1, 0, 1.36, -.5, 2.05], [.85, 4.95, 0, 1.34, .1, 2.03], [1.95, 3.0, 0, 1.20, .15, 1.88], [3.0, 2.80, 0, 1.16, -.15, 1.86], [4.6, 2.78, -.02, 1.16, -.1, 1.86], [6.2, 2.74, .02, 1.16, .15, 1.86], [7.6, 2.80, 0, 1.16, .1, 1.86], [9.3, 2.90, 0, 1.18, 0, 1.88], [10.3, 4.8, -.06, 1.31, -.15, 1.98], [12.2, 4.7, -.06, 1.31, .15, 1.98], [13.0, 4.75, -.05, 1.31, .15, 1.98], [14.2, 4.95, 0, 1.34, -.1, 2.03], [16.4, 5.1, 0, 1.36, .5, 2.05]]);
  const W = { 0: [[1.95, 4.1]], 1: [[4.65, 6.6]], 2: [[7.1, 9.5]], 3: [[10.1, 12.9]] };
  return { camera: cam, state: (t) => ({ ...honey(t, 0), gone: g.map((b, i) => (i === BR ? .5 * hopAt(t, H) : 0)), stickers: g.map((b, i) => (i === BR ? thinker(b, t, H) : i === SLEEP ? null : i === 2 ? still(b) : i === T27 ? word(b, t, [[-1, 1.05], [13.6, 99]], 0) : i < MINI ? null : i < PW ? word(b, t, [[HM[i - MINI], 13.1 + (i - MINI) * .06]], i) : word(b, t, W[i - PW] || [], i))) }) };
};
FILMS.write = ({ geo }) => {
  const P = pageMap(geo), g = geo.stk, n = (t) => ss(10.85, 11.45, t) - ss(13.0, 13.65, t), H = [5.15, 5.45, 5.75, 6.05, 9.35], S = [0, 1, 2, 3].map((k) => P.at(470, 640 + k * 30));
  const cam = camera([[-1.2, 5.1, 0, 1.36, .5, 2.05], [.8, 4.95, 0, 1.34, -.1, 2.03], [1.8, 2.75, -.08, 1.16, -.2, 1.86], [3.4, 2.66, -.12, 1.15, .1, 1.86], [4.7, 2.72, -.12, 1.16, .15, 1.86], [5.45, 4.78, -.06, 1.31, .1, 1.98], [6.35, 4.72, -.06, 1.31, 0, 1.98], [7.4, 2.72, -.06, 1.16, -.1, 1.86], [8.6, 2.78, 0, 1.16, -.15, 1.86], [10.4, 2.76, 0, 1.16, .1, 1.86], [11.5, 3.9, -.50, 1.26, .15, 1.97], [12.9, 3.8, -.50, 1.26, .2, 1.97], [14.25, 4.95, 0, 1.34, .1, 2.03], [16.4, 5.1, 0, 1.36, -.5, 2.05]]);
  const W = { 4: [[1.9, 3.15]], 5: [[3.45, 4.75]], 6: [[5.1, 7.05]], 7: [[7.35, 8.75]], 8: [[9.2, 10.75]], 9: [[11.2, 12.95]] };
  // a thought: jumps out of the brain, waits a moment, then lands in the brain-dump box
  const thought = (b, t, k) => { const a = 5.15 + k * .3, z = 6.02 + k * .3, d = .62, c = b.pos, s = [g[BR].pos[0], g[BR].pos[1] - .3, .75]; if (t < a || t > z + d) return null; if (t < z) { const u = ss(a, a + .6, t), p = bez(s, [s[0], s[1], c[2] + .3], [c[0], c[1], c[2] + .35], [c[0], c[1], c[2] + .02 * Math.sin(t * 3 + k)], u); return { M: xform(c, p, .15 + .85 * back((t - a) / .6), 0, .10 * Math.sin(t * 2 + k * 2) * u, (1 - u) * -1.2 + (k % 2 ? -.10 : .10)) }; }
    const u = ss(z, z + d, t), q = S[k], p = bez(c, [c[0] + .3, c[1] - .3, c[2] + .35], [q[0], q[1] - .5, q[2] + .4], q, u); return { M: xform(c, p, lerp(1, .62, u) * (1 - ss(.86, 1, u) * .75), 0, .3 * Math.sin(u * 3), (k % 2 ? -.10 : .10) + .5 * Math.sin(u * 3.1)), fly: u < 1 ? 1 : 0, c: p, hw: .19 * lerp(1, .62, u) * (1 - ss(.86, 1, u) * .75), hh: .19 * lerp(1, .62, u) * (1 - ss(.86, 1, u) * .75) }; };
  return { camera: cam, state: (t) => { const m = n(t), sl = ss(11.15, 11.35, t) - ss(13.1, 13.3, t); return { ...honey(t, m), gone: g.map((b, i) => (i === BR ? .5 * hopAt(t, H) : 0)), stickers: g.map((b, i) => (i === BR ? (sl > .5 ? null : thinker(b, t, H)) : i === SLEEP ? (sl > .5 ? thinker(b, t, [], 1) : null) : i === 2 ? still(b) : i === T27 ? word(b, t, [[-1, 1.0], [13.6, 99]], 0) : i < MINI ? thought(b, t, i - NOTE) : i < PW ? null : i - PW === 9 ? lit(word(b, t, W[9], i), lerp(1, 6, m)) : word(b, t, W[i - PW] || [], i))) }; } };
};
