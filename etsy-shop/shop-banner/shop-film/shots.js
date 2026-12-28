// The shop film as functions of time (seconds): camera, lights, gold ticks, things that fly in, screens. 100 beats a minute, one room is eight beats.
// EVENTS lists every little sound with its time, so music.py stays in step with the picture.
export const BEAT = .6, B = (n) => n * BEAT, T_END = B(72);
const cl = (x) => Math.max(0, Math.min(1, x)), ss = (a, b, x) => { const u = cl((x - a) / (b - a)); return u * u * (3 - 2 * u); }, lerp = (a, b, u) => a + (b - a) * u, smoother = (u) => { u = cl(u); return u * u * u * (u * (6 * u - 15) + 10); }, mix = (a, b, u) => a.map((x, i) => lerp(x, b[i], u)), back = (u, s = 1.6) => { u = cl(u); return 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2); };
let rs = 7; const rnd = (a = 0, b = 1) => { rs = (rs * 16807) % 2147483647; return a + (b - a) * (rs / 2147483647); };
// 4x4, column by column: scale (per axis), tilt x, roll y, yaw z around the point c, which moves to p
export const xform = (c, p, s, rx = 0, ry = 0, rz = 0) => { const S = Array.isArray(s) ? s : [s, s, s], ca = Math.cos(rx), sa = Math.sin(rx), cb = Math.cos(ry), sb = Math.sin(ry), cg = Math.cos(rz), sg = Math.sin(rz);
  const M = [[cg * cb, cg * sb * sa - sg * ca, cg * sb * ca + sg * sa], [sg * cb, sg * sb * sa + cg * ca, sg * sb * ca - cg * sa], [-sb, cb * sa, cb * ca]].map((r) => r.map((x, i) => x * S[i])), T = M.map((r, i) => p[i] - r[0] * c[0] - r[1] * c[1] - r[2] * c[2]);
  return new Float32Array([M[0][0], M[1][0], M[2][0], 0, M[0][1], M[1][1], M[2][1], 0, M[0][2], M[1][2], M[2][2], 0, T[0], T[1], T[2], 1]); };
const ID = xform([0, 0, 0], [0, 0, 0], 1);

// ---------- the clock ----------
export const LAND = [0, 1, 2, 3, 4, 5].map((k) => B(8 + 8 * k)), OUT = B(56), FLIP = B(60), FLIP2 = B(61.5), HOME = B(70.4);       // a tick lands in room k; the camera leaves the last room; the title turns over; it turns back
export const OFF = [5, 4, 3, 2, 1, 0].map((k) => B(3) + k * B(1 / 3));                                                               // the lights go out one by one, the last room first
const FALL = .46, HOPS = [[.34, .30], [.20, .07]];
const POPS = { 1: ['tick', [2.5, 3, 3.5]], 2: ['pola', [1, 1.5, 2, 2.5, 3]], 3: ['pc', [1, 1.25, 1.5, 1.75, 2, 3.5, 2.25, 2.5, 2.75, 3, 4, 4.5, 4.75]], 5: ['bar', [1, 1.5, 2, 2.5]], 6: ['book', [1, 1.5, 2, 2.5, 3, 3.5]] }, PIG = [1, 2, 3, 4], FLAG = 3.5;
export const WHEN = {}; for (const [r, [n, L]] of Object.entries(POPS)) L.forEach((b, j) => { WHEN[`${r}/${n}${j}`] = LAND[r - 1] + B(b); }); WHEN['5/flag'] = LAND[4] + B(FLAG);
export const EVENTS = [
  ...OFF.map((t, k) => ({ t, s: 'off', k })), ...LAND.flatMap((t, k) => [{ t: t - FALL, s: 'fall', k }, { t, s: 'land', k }, { t: t + HOPS[0][0], s: 'hop', k }, { t: t - 1.12, s: 'whoosh', k }]),
  ...Object.entries(WHEN).map(([n, t]) => ({ t, s: n.split('/')[1].replace(/\d+$/, ''), n })), ...PIG.map((b, j) => ({ t: LAND[3] + B(b), s: 'pig', j })), { t: OUT - .1, s: 'back' }, { t: FLIP, s: 'flip' }, { t: FLIP2, s: 'flip2' }, { t: HOME, s: 'home' },
  { t: LAND[0] + .45, s: 'pen', d: 1.1 }, { t: LAND[0] + 1.5, s: 'pen', d: .9 }, { t: LAND[0] + 2.7, s: 'pen', d: 1.3 }, { t: LAND[1] + 2.35, s: 'dots', d: 1.4 }, { t: LAND[3] + .75, s: 'tap' }, { t: LAND[3] + 1.02, s: 'tap' }, { t: LAND[3] + 1.17, s: 'tap' }, { t: LAND[3] + 1.32, s: 'tap' }, { t: LAND[3] + 2.62, s: 'save' }, ...[0, 1, 2, 3, 4].map((j) => ({ t: LAND[4] + 1.62 + j * .33, s: 'check', j }))
].sort((a, b) => a.t - b.t);

// ---------- screens: [seconds after the tick lands, second of the recorded screen]; straight lines between the points, a jump where two points share a time ----------
const REC = {
  0: ['write', 14, [[-9, 1.55], [.30, 1.95], [1.35, 3.02], [1.35, 3.38], [2.35, 5.0], [2.35, 6.3], [4.0, 8.3], [99, 8.3]]],
  2: ['vision', 14.6, [[-9, 1.9], [.25, 2.15], [1.75, 3.7], [2.30, 3.7], [2.30, 9.42], [3.95, 11.1], [99, 11.1]]],
  3: ['pocket', 0, [[-9, 0], [.35, 1.85], [2.85, 4.42], [99, 4.6]]],
  5: ['ways', 0, [[-9, 0], [1.30, 0], [1.30, 4.75], [3.40, 6.85], [99, 6.85]]],
  6: ['shelf', 4.4, [[-9, .9], [.30, 1.30], [3.45, 4.42], [99, 4.42]]]
};
const at = (K, u) => { let i = 0; while (i < K.length - 2 && u >= K[i + 1][0]) i++; const [a, x] = K[i], [b, y] = K[i + 1]; return b > a ? lerp(x, y, cl((u - a) / (b - a))) : y; };
export const STILL = { 1: 'lilac-P-d20270316', 4: 'S-L-dash' };
export const trackTime = (i, t) => { const [, rest, K] = REC[i], L = LAND[+PARTROOM[i] - 1]; return t < B(5.2) || t > OUT + 1.6 ? rest : at(K, t - L); };
const PARTROOM = { 0: 1, 1: 1, 2: 2, 3: 4, 4: 4, 5: 5, 6: 6 };

export const SHOTS = (geo) => {
  const [RW, RH, DV, BD, FY, BY] = geo.room, ORG = geo.org, PART = Object.fromEntries(geo.parts.map((g) => [g.name, g])), [CX_, CY_, CR] = geo.coin;
  // ---------- camera ----------
  const WIDE = (t) => { const z = t < 12 ? cl(t / 5) : 1 - cl((t - OUT) / (T_END - OUT)); return { fw: 15.5 - .5 * z, tx: .10 * Math.sin(t * .35) * z, tz: 3.40, ox: .5 * Math.sin(t * .4) * z, h: 3.6, focus: .8, ap: .02 }; };
  const AIM = [[-.06], [.02], [0], [0], [0], [.02]];
  const ROOM = (k, t) => { const u = t - LAND[k], [x, z] = ORG[k], sd = k % 2 ? -1 : 1, z_ = ss(-.3, 4.4, u); return { fw: lerp(5.34, 4.86, z_), tx: x + AIM[k][0] * z_, tz: z + lerp(1.08, 1.09, z_), ox: sd * lerp(.62, -.42, cl((u + .9) / 5.6)), h: z + 1.55, focus: .85, ap: .016 }; };
  const blend = (a, b, u) => { const o = {}; for (const k in a) o[k] = k === 'fw' ? Math.exp(lerp(Math.log(a.fw), Math.log(b.fw), u)) : lerp(a[k], b[k], u); return o; };
  const HOPT = 1.02;
  const camera = (t) => {
    let c; const D0 = B(4.3), D1 = LAND[0] - .10;
    if (t < D0) c = WIDE(t); else if (t < D1) { const u = smoother((t - D0) / (D1 - D0)); c = blend(WIDE(t), ROOM(0, t), u); }
    else if (t < OUT) { let k = 0; while (k < 5 && t > LAND[k + 1] - .10) k++; c = ROOM(k, t); const s = LAND[k + 1] - .10 - HOPT; if (k < 5 && t > s) { const u = smoother((t - s) / HOPT); c = blend(c, ROOM(k + 1, t), u); c.fw *= 1 + .10 * Math.sin(Math.PI * u); } }
    else { const u = smoother((t - OUT) / 2.5); c = blend(ROOM(5, t), WIDE(t), u); }
    c.D = 7.7 * Math.pow(c.fw / 4.95, 1.13); return c;
  };
  // ---------- lights ----------
  const lamp = (k, t) => { if (t < 12 && k >= 0 && t < LAND[k] - .01 && t < B(7)) return 1 - ss(0, .13, t - OFF[k]); const u = t - LAND[k]; if (u < 0) return 0; return (u < .07 ? u / .07 * .7 : u < .13 ? .7 - (u - .07) / .06 * .35 : u < .24 ? .35 + (u - .13) / .11 * .85 : 1.2 - .2 * ss(.24, .8, u)) * (1 + .22 * Math.exp(-Math.pow((t - (FLIP + .1 + k * .1)) / .16, 2))); };
  const light = (t) => { const on = [0, 1, 2, 3, 4, 5].map((k) => lamp(k, t)), n = on.reduce((a, b) => a + Math.min(1, b), 0) / 6, L = { amb: mix([.78, .62, 1.0], [1, 1, 1], n), top: mix([.42, .32, .46], [1, 1, 1], ss(.2, 1, n)) }; on.forEach((v, k) => { L['r' + (k + 1)] = [v * .90, v * .90, v * .90]; }); return { L, on, n }; };
  // ---------- gold ticks ----------
  const coin = (k, t) => {
    const [x0, z0] = ORG[k], c = [0, 0, 0], X = x0 + CX_, Z = z0 + CR; let p = [X, CY_, Z], ry = 0, rz = .16 * Math.sin(k * 2.1 + .6), rx = -.10, s = 1; const lit = Math.max(.55, lamp(k, t));
    if (t < B(7) && k >= 0 && t < LAND[k] - FALL) { const u = (t - OFF[k] + .05) / .32; if (u > 1) return null; if (u > 0) { p = [X, CY_ - .2 * u, Z + .9 * Math.sin(u * 2.2)]; rz += u * 9; s = 1 - Math.pow(u, 3); } return { p, lit, M: xform(c, p, s, rx, ry, rz) }; }
    const v = t - LAND[k]; if (v < -FALL) return null;
    if (v < 0) { const u = 1 + v / FALL, e = u * u; p = [X + .34 * (1 - u), lerp(-1.75, CY_, Math.pow(u, 2.4)), Z + 3.3 * (1 - e)]; rz = (1 - u) * 7.5; rx = -.10 * u; ry = (1 - u) * .8; }
    else { let a = 0; for (const [d, h] of HOPS) { if (v < a + d) { const w = (v - a) / d; p = [X, CY_, Z + 4 * h * w * (1 - w)]; rz += 6.2832 * (h > .2 ? smoother(w) : 0); break; } a += d; } rx += .13 * Math.exp(-v * 3) * Math.sin(v * 16); ry = .10 * Math.exp(-v * 2.4) * Math.sin(v * 13); if (t > FLIP) { const w = cl((t - FLIP - .1 - k * .1) / .7); p[2] += .30 * Math.sin(Math.PI * w); rz += 6.2832 * smoother(w); } }
    return { p, lit, M: xform(c, p, s, rx, ry, rz) };
  };
  // ---------- things that arrive ----------
  const away = (r, t) => ss(.05, .32, t - OFF[r - 1]);
  const mover = (g, t) => {
    const rest = { M: ID }, w0 = WHEN[g.name], r = g.room, n = g.layer, c = g.c, low = [c[0], c[1], g.lo[2]]; if (t < B(7)) { const u = away(r, t); return u <= 0 ? rest : u < 1 ? { M: xform(low, low, 1 - u) } : null; }                       // the first picture shows everything; a room is cleared when its light goes out
    if (n.startsWith('coin')) { const L = LAND[3]; for (const b of PIG) { const u = t - L - B(b); if (u > -.42 && u < .20) { if (b === 4 && u > 0) return { M: xform(c, [c[0], c[1], c[2] + .06 * Math.exp(-u * 12) * Math.abs(Math.sin(u * 26))], 1) }; const z = u < 0 ? 1.55 * (1 - Math.pow(1 + u / .42, 2)) : -.42 * cl(u / .16); return { M: xform(c, [c[0], c[1], c[2] + z], 1, 0, 0, u < 0 ? u * 9 : 0) }; } } return t > L + B(4) ? rest : null; }
    const u = t - w0;
    if (n.startsWith('pc') || n.startsWith('pola')) { const d = .30; if (u < -d) return null; if (u < 0) { const e = Math.pow(1 + u / d, 1.7), sd = c[0] > ORG[r - 1][0] ? 1 : -1; return { M: xform(c, [c[0] + sd * .55 * (1 - e), c[1] - 1.5 * (1 - e), c[2] + .45 * (1 - e)], 1 + .45 * (1 - e), -.5 * (1 - e), sd * .55 * (1 - e), sd * .4 * (1 - e)) }; } return { M: xform([c[0], c[1], g.hi[2] - .05], [c[0], c[1], g.hi[2] - .05], 1, 0, .10 * Math.exp(-u * 5) * Math.sin(u * 15), 0) }; }
    if (n.startsWith('tick')) { if (u < -.06) return null; const e = back((u + .06) / .36, 2.4); return { M: xform(low, [low[0], low[1], low[2] + .16 * Math.sin(Math.PI * cl(u / .3))], Math.max(.01, e), 0, .16 * Math.exp(-u * 6) * Math.sin(u * 18), 0) }; }
    if (n.startsWith('bar')) { if (u < -.05) return null; const e = Math.max(.02, back((u + .05) / .42, 1.5)); return { M: xform(low, low, [1, 1, e]) }; }
    if (n === 'flag') { if (u < -.1) return null; const e = back((u + .1) / .45, 1.3), q = [g.hi[0], c[1], g.lo[2]]; return { M: xform(q, q, [Math.max(.05, back((u - .05) / .5, 1.8)), 1, Math.max(.02, e)], 0, .03 * Math.sin(t * 1.6), .06 * Math.sin(t * 1.3)) }; }
    if (n.startsWith('book')) { const d = .34; if (u < -d) return null; if (u < 0) { const e = Math.pow(1 + u / d, 2); return { M: xform(low, [low[0], low[1] - .5 * (1 - e), low[2] + 1.7 * (1 - e)], 1, .25 * (1 - e), .35 * (1 - e), 0) }; } return { M: xform([g.lo[0], c[1], g.lo[2]], [g.lo[0], c[1], g.lo[2] + .05 * Math.exp(-u * 9) * Math.abs(Math.sin(u * 17))], 1, 0, .09 * Math.exp(-u * 5.5) * Math.abs(Math.sin(u * 11)), 0) }; }
    return rest;
  };
  const turn = (g, t, inT, outT, z0) => { const a = inT < 0 ? 1 : back((t - inT) / .62, 1.1), b = ss(outT, outT + .34, t), q = [0, g.c[1], z0]; if (t < inT || b > .995) return null; return { M: xform(q, [q[0], q[1], q[2] + (g.name === 'title2' ? .22 : .10)], g.name === 'title2' ? .80 : 1, -(1 - a) * 1.5708 - b * 1.62, 0, 0) }; };        // letters fall over backwards and others stand up
  const flap = (g, t, inT, outT) => { const a = inT < 0 ? 1 : back((t - inT) / .4, 1.2), b = ss(outT, outT + .22, t); if (t < inT || b > .98) return null; return { M: xform(g.c, g.c, [1, 1, Math.max(.02, a * (1 - b))]) }; };
  // ---------- sparks and paper ----------
  rs = 11; const SP = LAND.flatMap((L, k) => Array.from({ length: 16 }, () => ({ L, k, a: rnd(.15, Math.PI - .15), v: rnd(1.0, 2.5), s: rnd(.035, .085), d: rnd(.35, .75), y: rnd(-.5, .1) })));
  const GL = Array.from({ length: 46 }, () => ({ x: rnd(-8, 8), z: rnd(-.6, 7.6), y: rnd(-3.2, -1.4), p: rnd(0, 6.28), f: rnd(.5, 1.1), s: rnd(.03, .07) })), COLS = [[.86, .48, .10], [.80, .22, .36], [.93, .80, .68], [.42, .06, .20], [.90, .52, .62], [.86, .48, .10]];
  const PA = Array.from({ length: 170 }, (_, i) => ({ t: FLIP - .35 + 2.9 * Math.pow(rnd(), 1.25), x: rnd(-8.6, 8.6), y: rnd(-5.5, -1.3), v: rnd(1.75, 2.75), w: rnd(1.5, 5), q: rnd(0, 6.28), s: rnd(.06, .11), r: rnd(.35, .6), c: COLS[i % COLS.length], sw: rnd(.12, .4) }));
  const spark = (t, n) => {
    const L = []; for (const q of SP) { const u = t - q.L; if (u < 0 || u > q.d) continue; const [x, z] = ORG[q.k], f = 1 - u / q.d, dr = q.v * (1 - Math.exp(-u * 4)) / 4 * 1.5, s = q.s * (.5 + .5 * f) * 1.6; L.push({ p: [x + CX_ + Math.cos(q.a) * dr, CY_ - .25 + q.y * u, z + .10 + Math.sin(q.a) * dr - 1.1 * u * u], a: [s, 0, 0], b: [0, 0, s], c: [1.5 * f, 1.02 * f, .50 * f, 1] }); }
    LAND.forEach((l, k) => { const u = t - l; if (u >= 0 && u < .4) { const [x, z] = ORG[k], s = .35 + u * 2.2, f = Math.pow(1 - u / .4, 2); L.push({ p: [x + CX_, CY_ - .3, z + .2], a: [s, 0, 0], b: [0, 0, s], c: [.9 * f, .62 * f, .34 * f, 1] }); } });
    const d = (t < 6 ? 1 - ss(.9, 2.9, t) * .75 : ss(OUT + .6, OUT + 2.6, t)); if (d > .01 && (t < 5 || t > OUT)) for (const q of GL) { const a = Math.max(0, Math.sin(t * q.f + q.p)); if (a < .1) continue; const s = q.s * 1.7, f = a * a * d * .55; L.push({ p: [q.x + .1 * Math.sin(t * .3 + q.p), q.y, q.z + .12 * Math.sin(t * .22 + q.p)], a: [s, 0, 0], b: [0, 0, s], c: [1.1 * f, .78 * f, .52 * f, 1] }); }
    return L;
  };
  const paper = (t) => { const L = []; if (t < FLIP - .5 || t > FLIP + 8) return L; for (const q of PA) { const u = t - q.t; if (u < 0) continue; const z = 8.6 - q.v * u; if (z < -1.8) continue; const a = q.q + q.w * u, b = q.q * 2 + q.w * .7 * u, ax = [Math.cos(a), Math.sin(a) * .5, Math.sin(a) * .6], bx = [-Math.sin(a) * Math.cos(b) * .5, Math.sin(b), Math.cos(b)], nl = Math.abs(Math.sin(b + .7)), k = .55 + .75 * Math.pow(nl, 3); L.push({ p: [q.x + q.sw * Math.sin(u * 2 + q.q), q.y, z], a: ax.map((x) => x * q.s), b: bx.map((x) => x * q.s * q.r), c: [...q.c.map((x) => Math.min(1, x * k)), 1] }); } return L; };
  // ---------- the whole state ----------
  const state = (t) => {
    const { L, on, n } = light(t), mov = {}, gone = {}, page = {}; for (const g of geo.parts) if (g.kind === 'mov') { const m = mover(g, t); mov[g.name] = m; gone[g.name] = t < B(7) ? away(g.room, t) : m ? (WHEN[g.name] ? 1 - ss(-.12, .04, t - WHEN[g.name]) : 0) : 1; }
    mov.title1 = t > HOME - .1 ? turn(PART.title1, t, HOME, 999, geo.top + .13) : turn(PART.title1, t, -1, FLIP, geo.top + .13); mov.title2 = turn(PART.title2, t, FLIP + .20, HOME - .30, geo.top + .13); mov.base1 = t > HOME ? flap(PART.base1, t, HOME + .22, 999) : flap(PART.base1, t, -1, FLIP2 - .2); mov.base2 = flap(PART.base2, t, FLIP2, HOME);
    geo.parts.filter((g) => g.kind === 'screen').forEach((g, i) => { if (STILL[i]) { page[g.name] = `/still/${STILL[i]}.jpg`; return; } const f = Math.floor(trackTime(i, t) * 30); page[g.name] = `/screen/${REC[i][0]}/${window.TRACKS[REC[i][0]][Math.min(window.TRACKS[REC[i][0]].length - 1, f)]}.jpg`; });
    const c = camera(t), kw = ss(6.4, 9.6, c.fw); let k = 0; if (t >= OUT) k = 5; else while (k < 5 && t > LAND[k + 1] - .10 - HOPT - .02) k++; const near = [k + 1, k < 5 ? k + 2 : 5, k > 0 ? k : 6];
    return { kw, near, light: L, mov, gone, page, coins: [0, 1, 2, 3, 4, 5].map((i) => coin(i, t)), screen: on.map((v) => Math.min(1, v) * .96), glow: LAND.map((l, i) => { const u = t - l; if (u < -.02 || u > 1.4) return null; const [x, z] = ORG[i], f = Math.exp(-Math.max(0, u) * 3.2) * .55; return { p: [x + CX_, CY_ + .1, z + .1], c: [f, f * .72, f * .42] }; }), spark: spark(t, n), paper: paper(t) };
  };
  return { camera, state, fast: [...LAND.map((t) => [t, FALL, .1]), ...Object.values(WHEN).map((t) => [t, .32, .05]), [FLIP, 0, .8], [HOME, .3, .5]] };
};
