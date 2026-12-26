// The two films: camera, light, books, wall texts and pen, as functions of time (seconds).
const cl = (x) => Math.max(0, Math.min(1, x)), ss = (a, b, x) => { const u = cl((x - a) / (b - a)); return u * u * (3 - 2 * u); }, lerp = (a, b, u) => a + (b - a) * u;
const smoother = (u) => { u = cl(u); return u * u * u * (u * (6 * u - 15) + 10); };
const bez = (a, b, c, d, u) => a.map((_, i) => { const v = 1 - u; return v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]; });

// camera keys: t, frame width at the tablet, target x, target z, orbit x, camera height
const camera = (K) => (t) => {
  let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], u = smoother((t - a[0]) / (b[0] - a[0])), v = a.map((x, j) => lerp(x, b[j], u)), z = v[1] / 4.72;
  return { fw: v[1] * (1 + .006 * Math.sin(t * .9)), tx: v[2] + .012 * z * Math.sin(t * .7 + 1), tz: v[3] + .010 * z * Math.sin(t * .83), ox: v[4] + .05 * Math.sin(t * .55), cz: v[5], ap: lerp(.009, .017, cl((v[1] - 2) / 2.7)) };
};
const pen = (WAY) => (t) => {
  if (t < WAY[0].t) return null; let i = 0; while (i < WAY.length - 2 && t > WAY[i + 1].t) i++; const a = WAY[i], b = WAY[i + 1]; let u = cl((t - a.t) / Math.max(1e-4, b.t - a.t)); const lin = a.lift === 0 && b.lift === 0; if (!lin) u = u * u * (3 - 2 * u);
  let x = lerp(a.x, b.x, u), y = lerp(a.y, b.y, u), l = lerp(a.lift, b.lift, u); if (!lin && a.lift >= .6 && b.lift >= .6) l += Math.sin(Math.PI * u) * Math.min(.7, Math.hypot(b.x - a.x, b.y - a.y) / 420);
  let rock = 0; if (lin && a.w) { const q = u * a.w * 2 * Math.PI; y += 6.5 * Math.sin(q) + 2 * Math.sin(q * 2.3); x += 2.5 * Math.cos(q); rock = Math.sin(q) * .018; }
  if (l > 3.8) return null; const k = Math.max(0, l - 1);
  return { x: x + k * 210, y: y + k * 90, h: .004 + l * .075 + k * .1, dir: [.54 + rock + .03 * Math.sin(t * 1.7), .52 + rock * .6, .84 + .02 * Math.sin(t * 1.3)] };
};
const text = (L) => (t) => { const r = L.filter((x) => t >= x[1] && t < x[3] + .4).map(([n, a, d, b, e]) => ({ n, in: ss(0, 1, (t - a) / d) * (t >= a ? 1 : 0), out: ss(0, 1, (t - b) / (e || .35)) })); while (r.length < 2) r.push(null); return r; };
const flick = (t) => [.5 * Math.sin(t * 11.3) + .3 * Math.sin(t * 17.9 + 1) + .2 * Math.sin(t * 29.1), .6 * Math.sin(t * 5.1) + .4 * Math.sin(t * 8.7 + 2)];
// 4x4, column by column: scale, then tilt (x), roll (y), yaw (z), around the centre c, moved to p
const xform = (c, p, s, rx, ry, rz) => { const [a, b, g] = [rx, ry, rz], ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cg = Math.cos(g), sg = Math.sin(g);
  const R = [[cg * cb, cg * sb * sa - sg * ca, cg * sb * ca + sg * sa], [sg * cb, sg * sb * sa + cg * ca, sg * sb * ca - cg * sa], [-sb, cb * sa, cb * ca]].map((r) => r.map((x) => x * s)); const T = R.map((r, i) => p[i] - r[0] * c[0] - r[1] * c[1] - r[2] * c[2]);
  return new Float32Array([R[0][0], R[1][0], R[2][0], 0, R[0][1], R[1][1], R[2][1], 0, R[0][2], R[1][2], R[2][2], 0, T[0], T[1], T[2], 1]); };
const ID = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);

export const FILMS = {
  // ---------- 1. "All your books, one tablet": the real books fly into the journal, one review is written, the evening comes ----------
  shelf({ geo, track }) {
    const TL = geo.screen[0], R = geo.screen[1].map((x, i) => x - TL[i]), Dn = geo.screen[3].map((x, i) => x - TL[i]), at = (x, y) => TL.map((v, i) => v + R[i] * x / 1366 + Dn[i] * y / 1024);
    const SPINE = [2, 3, 4, 5, 1, 7, 14, 10], FLY = 1.12, inner = [-1, 0, 1, 2, -1, 4, 5, 6], order = [0, 1, 2, 3, 0, 1, 2, 3];
    const B = geo.books.map((b, i) => { const n = SPINE[i], q = track.spot[n], land = track.land[n], c = [b.pos[0], b.pos[1] - b.w * .17, b.h / 2], to = at(q.x, q.y), side = Math.sign(b.pos[0]); return { c, to, s: q.h / 1024 * 2.0 / b.h, land, go: land - FLY, side, h: b.h, w: b.w, P1: i > 4 ? [c[0] + .1, c[1] - .3, c[2] + 1.35] : [c[0] + side * .02, c[1] - 1.25, c[2] + .2], P2: [to[0] + side * .75, to[1] - 1.15, to[2] + .42], back: 12.3 + order[i] * .13 + (i > 3 ? .06 : 0) }; });
    const cam = camera([[-1.2, 4.95, 0, 1.45, -.5, 2.05], [2.15, 4.72, 0, 1.44, .35, 2.03], [3.35, 3.04, 0, 1.39, .1, 1.86], [4.55, 2.96, -.03, 1.42, -.25, 1.84], [5.2, 2.24, -.37, 1.655, -.5, 1.84], [7.35, 2.18, -.35, 1.665, -.2, 1.84], [7.95, 2.24, .36, 1.655, .3, 1.84], [9.95, 2.18, .42, 1.665, .5, 1.84], [10.6, 2.98, 0, 1.42, .2, 1.86], [12.0, 2.9, 0, 1.445, -.15, 1.86], [13.35, 4.74, .03, 1.44, -.4, 2.02], [16.2, 4.95, .04, 1.45, .3, 2.05]]);
    const txt = text([['title', -1, .1, 2.45, .4], ['fill', 2.95, .5, 3.85, .3], ['tap', 3.98, .45, 4.72, .25], ['rate', 4.8, .45, 7.3, .3], ['write', 7.62, .5, 10.2, .3], ['dark', 11.15, .55, 12.35, .35], ['title', 12.95, .8, 99]]), pn = pen(track.way);
    const state = (t) => {
      const eve = ss(10.7, 12.0, t), lamp = ss(11.2, 11.75, t), flame = ss(11.55, 11.8, t), k = flick(t), gold = Math.sin(Math.PI * cl((t - 10.5) / 1.2)), sun = Math.pow(1 - eve, 1.6), f = 1 + .07 * k[0] + .03 * k[1];
      const gone = B.map((b) => Math.max(0, ss(b.go + .08, b.go + .42, t) - ss(b.back + .3, b.back + .5, t)));
      const books = B.map((b, i) => {
        const j = inner[i], nb = j < 0 ? 0 : Math.max(0, ss(B[j].go + .02, B[j].go + .4, t) - ss(B[j].back + .25, B[j].back + .5, t));
        if (t < b.go) return { M: ID, free: nb };
        if (t < b.land) { const u = (t - b.go) / FLY, e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2.4) / 2, p = bez(b.c, b.P1, b.P2, b.to, e), s = lerp(1, b.s, Math.pow(ss(.28, 1, e), .9)), w = Math.sin(Math.PI * e); return { M: xform(b.c, p, s, lerp(0, -.087, e) + .16 * w, b.side * .16 * w, b.side * .34 * w), free: Math.max(nb, ss(0, .3, u)), fly: 1, c: p, hw: b.w * s / 2, hh: b.h * s / 2 }; }
        if (t < b.back) return null;
        const u = cl((t - b.back) / .72), z = u < .5 ? 1 - Math.pow(u / .5, 2) : u < .8 ? .045 * (1 - Math.pow((u - .65) / .15, 2)) : u < 1 ? .012 * (1 - Math.pow((u - .9) / .1, 2)) : 0; // falls into place, two small bounces
        return { M: xform(b.c, [b.c[0], b.c[1], b.c[2] + 2.6 * z], 1, 0, b.side * .05 * z, 0), free: nb };
      });
      return { eve, flame, flick: k, gain: lerp(1, .97, eve), sheen: 1 - .7 * eve, gone, books, text: txt(t), pen: pn(t),
        light: [[lerp(1, .25, eve), lerp(1, .205, eve), lerp(1, .33, eve)], [sun * (1 + .35 * gold), sun * (1 - .02 * gold), sun * (1 - .3 * gold)], [1, 1, 1].map((x) => 1.9 * flame * f * x), [.6, .52, .56].map((x) => x * lerp(1, .22, eve)), [1, 1, 1].map((x) => x * 1.45 * lamp)] };
    };
    return { camera: cam, state, nobooks: ['fill', 'tap', 'rate', 'write', 'dark'] };
  },
  // ---------- 2. "Look inside": one tablet, every kind of page, all with real taps ----------
  inside({ geo, track }) {
    const cam = camera([[-.5, 3.42, 0, 1.35, .6, 1.9], [1.4, 2.92, 0, 1.41, .05, 1.86], [2.1, 2.26, -.34, 1.65, -.4, 1.84], [3.0, 2.22, -.33, 1.68, -.15, 1.84], [3.6, 2.92, 0, 1.43, .1, 1.86], [4.7, 2.9, 0, 1.42, .3, 1.86], [5.3, 2.5, -.18, 1.58, .4, 1.86], [6.7, 2.46, .2, 1.585, -.35, 1.86], [7.2, 2.92, 0, 1.43, -.2, 1.86], [7.75, 2.32, -.27, 1.65, -.45, 1.86], [8.5, 2.3, -.1, 1.635, -.1, 1.86], [9.0, 2.92, 0, 1.43, .1, 1.86], [9.75, 2.62, .15, 1.54, .45, 1.86], [10.75, 2.58, .17, 1.54, .2, 1.86], [11.3, 2.94, 0, 1.44, 0, 1.86], [13.05, 2.9, 0, 1.465, -.35, 1.86], [14.2, 4.55, 0, 1.43, -.1, 2.03], [16, 4.8, 0, 1.44, .3, 2.05]]);
    const txt = text([['open', -1, .1, 1.55, .3], ['tbr', 1.75, .45, 3.6, .3], ['mood', 4.75, .5, 7.1, .3], ['month', 7.35, .5, 8.95, .3], ['bingo', 9.5, .45, 11.1, .3], ['colours', 11.3, .5, 13.2, .3], ['title', 13.45, .75, 99]]), pn = pen(track.way), none = Array(8).fill(0), books = geo.books.map(() => ({ M: ID, free: 0 }));
    return { camera: cam, nobooks: [], state: (t) => { const k = flick(t), f = 1 + .07 * k[0]; return { eve: 0, flame: 1, flick: k, gain: 1, sheen: 1, gone: none, books, text: txt(t), pen: pn(t), light: [[1, 1, 1], [1, 1, 1], [.13 * f, .13 * f, .13 * f], [.6, .5, .54], [0, 0, 0]] }; } };
  }
};
