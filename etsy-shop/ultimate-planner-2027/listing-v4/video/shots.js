// The two films: camera, light, stickers, wall texts, room colour and pen, as functions of time (seconds).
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
const lin = (h) => [1, 3, 5].map((i) => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }), over = (a, b) => lin(a).map((x, i) => x / lin(b)[i]), mix = (a, b, u) => a.map((x, i) => lerp(x, b[i], u)), mul = (a, k) => a.map((x) => x * k);
const WALL = '#C6B4EE', SHELF = '#F1EBFC', INK = mul(lin('#323B63'), 1.1), DEEP = mul(lin('#3F2A8C'), 1.15), ROSE = mul(lin('#93305A'), 1.1), CREAM = lin('#FFE3A8'), LILAC = lin('#E3D6FF'), O = [0, 0, 0];
// the room by colourway: wall, shelf, letters (colour + their own light)
const ROOM = {
  day: { wall: [1, 1, 1], shelf: [1, 1, 1], ink: INK, ink2: DEEP, glow: O, glow2: O, lift: [1, 1, 1] },
  night: { wall: over('#4B5186', WALL), shelf: over('#6A70A6', SHELF), ink: mul(CREAM, .5), ink2: mul(LILAC, .5), glow: mul(CREAM, .62), glow2: mul(LILAC, .6), lift: [1.5, 1.5, 1.5] },
  rose: { wall: over('#F3BACB', WALL), shelf: over('#FDEDF2', SHELF), ink: INK, ink2: ROSE, glow: O, glow2: O, lift: [1, 1, 1] }
};
const blend = (a, b, u) => Object.fromEntries(Object.keys(a).map((k) => [k, mix(a[k], b[k], u)]));
// name, start, seconds to write on, end, seconds to leave
const text = (L) => (t, R) => { const r = L.filter((x) => t >= x[1] && t < x[3] + .4).map(([n, a, d, b, e]) => ({ n, in: ss(0, 1, (t - a) / d) * (t >= a ? 1 : 0), out: ss(0, 1, (t - b) / (e || .35)), col: n === 'sub' ? R.ink2 : R.ink, glow: n === 'sub' ? R.glow2 : R.glow })); while (r.length < 2) r.push(null); return r; };
const twinkle = (t) => 1 + .04 * Math.sin(t * 1.7) + .02 * Math.sin(t * 4.1);
// 4x4, column by column: scale, then tilt (x), roll (y), yaw (z), around the centre c, moved to p
const xform = (c, p, s, rx, ry, rz) => { const [a, b, g] = [rx, ry, rz], ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cg = Math.cos(g), sg = Math.sin(g);
  const R = [[cg * cb, cg * sb * sa - sg * ca, cg * sb * ca + sg * sa], [sg * cb, sg * sb * sa + cg * ca, sg * sb * ca - cg * sa], [-sb, cb * sa, cb * ca]].map((r) => r.map((x) => x * s)); const T = R.map((r, i) => p[i] - r[0] * c[0] - r[1] * c[1] - r[2] * c[2]);
  return new Float32Array([R[0][0], R[1][0], R[2][0], 0, R[0][1], R[1][1], R[2][1], 0, R[0][2], R[1][2], R[2][2], 0, T[0], T[1], T[2], 1]); };
const ID = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);


export const FILMS = {
  // ---------- 1. "Tap, write, done": stickers fly onto the month, a tap opens the day, the week fills, the evening comes ----------
  plan({ geo, track }) {
    const TL = geo.screen[0], Rt = geo.screen[1].map((x, i) => x - TL[i]), Dn = geo.screen[3].map((x, i) => x - TL[i]), at = (x, y) => TL.map((v, i) => v + Rt[i] * x / 1080 + Dn[i] * y / 810), SH = Math.hypot(...Dn);
    const FLY = 1.05, B = geo.stk.map((b, i) => { const c = b.pos, q = track.spot[i], to = at(q.x, q.y), side = Math.sign(c[0]) || 1, land = track.land[i], low = c[2] < .6; to[1] -= .02; return { c, to, s: q.h / 810 * SH / b.h, land, go: land - FLY, side, h: b.h, P1: low ? [c[0] + side * .1, c[1] - 1.0, c[2] + .9] : [c[0] - side * .05, c[1] - 1.7, c[2] + .25], P2: [to[0] + side * .5, to[1] - 1.05, to[2] + .35], back: 12.45 + i * .09 }; });
    const cam = camera([[-1.2, 4.9, 0, 1.36, -.5, 2.05], [1.35, 4.66, 0, 1.35, .25, 2.03], [2.7, 3.12, 0, 1.2, .1, 1.86], [3.7, 3.04, 0, 1.2, -.15, 1.86], [4.6, 2.36, -.12, 1.45, -.4, 1.84], [6.5, 2.32, -.2, 1.42, -.1, 1.84], [7.3, 2.3, .16, 1.45, .3, 1.84], [8.4, 2.3, .2, 1.46, .4, 1.84], [9.2, 3.06, 0, 1.2, .1, 1.86], [11.6, 2.96, 0, 1.22, -.25, 1.86], [13.1, 4.7, 0, 1.35, -.3, 2.02], [16.2, 4.9, 0, 1.36, .3, 2.05]]);
    const txt = text([['title', -1, .1, 1.35, .4], ['sub', -1, .1, 1.45, .4], ['stick', 2.0, .5, 3.45, .3], ['tap', 3.55, .4, 4.45, .25], ['day', 4.65, .5, 8.45, .3], ['week', 9.05, .5, 10.75, .3], ['dark', 11.2, .55, 12.5, .3], ['title', 12.95, .7, 99], ['sub', 13.25, .7, 99]]), pn = pen(track.way);
    const state = (t) => {
      const eve = ss(10.7, 12.0, t), on = ss(11.5, 11.9, t) * twinkle(t), gold = Math.sin(Math.PI * cl((t - 10.5) / 1.2)), sun = Math.pow(1 - eve, 1.6), R = blend(ROOM.day, ROOM.night, ss(10.9, 11.9, t));
      const gone = B.map((b) => Math.max(0, ss(b.go + .02, b.go + .35, t) - ss(b.back, b.back + .3, t)));
      const stickers = B.map((b, i) => {
        if (t < b.go) return { M: ID };
        if (t < b.land) { const u = (t - b.go) / FLY, e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2.4) / 2, p = bez(b.c, b.P1, b.P2, b.to, e), s = lerp(1, b.s, Math.pow(ss(.25, 1, e), .9)), w = Math.sin(Math.PI * e); return { M: xform(b.c, p, s, lerp(0, -.087, e) + .2 * w, b.side * .3 * w, b.side * .55 * w), fly: 1, c: p, hw: b.h * s * .4, hh: b.h * s * .4 }; }
        if (t < b.back) return null;
        const u = cl((t - b.back) / .5), k = 1 + 2.6 * Math.pow(u - 1, 3) + 1.6 * Math.pow(u - 1, 2); return { M: xform(b.c, [b.c[0], b.c[1] - .25 * (1 - u) * (1 - u), b.c[2]], Math.max(.01, k), 0, b.side * .3 * (1 - k), 0) };   // stuck back on, with a small overshoot
      });
      return { eve, moon: on, gain: lerp(1, .98, eve), sheen: 1 - .7 * eve, gone, stickers, text: txt(t, R), edge: { col: R.ink2, glow: mul(R.glow, .8) }, tint: { wall: R.wall, shelf: R.shelf, stk: mul([1, 1, 1], R.lift[0]) }, pen: pn(t),
        light: [[lerp(1, .46, eve), lerp(1, .44, eve), lerp(1, .5, eve)], [sun * (1 + .3 * gold), sun, sun * (1 - .25 * gold)], mul([1, 1, 1], 1.15 * on), mul([.42, .4, .46], lerp(1, .3, eve)), mul([1, .96, .92], .6 * eve)] };
    };
    return { camera: cam, state };
  },
  // ---------- 2. "Look inside": one tablet, every kind of page, and the room follows the colourway ----------
  inside({ geo, track }) {
    const cam = camera([[-.5, 3.5, 0, 1.16, .5, 1.9], [1.0, 3.12, 0, 1.2, .1, 1.86], [1.7, 2.5, -.1, 1.4, -.35, 1.84], [2.7, 2.46, .02, 1.4, .1, 1.84], [3.4, 3.04, 0, 1.2, .2, 1.86], [4.7, 3.0, 0, 1.2, -.15, 1.86], [5.7, 2.52, -.06, 1.39, -.4, 1.84], [7.1, 2.48, .16, 1.39, .3, 1.84], [7.8, 2.62, -.1, 1.35, .35, 1.84], [8.7, 2.6, .05, 1.35, 0, 1.84], [9.3, 3.04, 0, 1.2, -.2, 1.86], [10.6, 3.0, 0, 1.2, .2, 1.86], [11.4, 3.06, 0, 1.2, .1, 1.88], [12.6, 3.1, 0, 1.2, -.2, 1.88], [13.7, 4.64, 0, 1.35, -.1, 2.03], [16, 4.86, 0, 1.36, .3, 2.05]]);
    const txt = text([['open', -1, .1, .95, .3], ['goals', 1.15, .45, 2.95, .3], ['vision', 3.1, .5, 4.95, .3], ['habits', 5.35, .5, 7.3, .3], ['money', 7.45, .45, 8.95, .3], ['life', 9.1, .45, 10.85, .3], ['looks', 11.1, .5, 12.85, .3], ['title', 13.1, .65, 99], ['sub', 13.35, .7, 99]]), pn = pen(track.way), stickers = geo.stk.map(() => ({ M: ID })), gone = Array(8).fill(0);
    return { camera: cam, state: (t) => { const n = ss(11.35, 11.9, t) * (1 - ss(12.2, 12.8, t)), r = ss(12.2, 12.8, t), R = blend(blend(ROOM.day, ROOM.night, n), ROOM.rose, r), sun = 1 - n * .85, on = n * twinkle(t);
      return { eve: n, moon: on, gain: 1, sheen: 1 - .6 * n, gone, stickers, text: txt(t, R), edge: { col: R.ink2, glow: mul(R.glow, .8) }, tint: { wall: R.wall, shelf: R.shelf, stk: mul([1, 1, 1], R.lift[0]) }, pen: pn(t), light: [[lerp(1, .5, n), lerp(1, .48, n), lerp(1, .54, n)], [sun, sun, sun], mul([1, 1, 1], 1.1 * on), mul([.42, .4, .46], 1 - .6 * n), mul([1, .96, .92], .55 * n)] }; } };
  }
};
