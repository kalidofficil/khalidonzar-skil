// The two films: camera, light, flying prints, balloons, wall texts and room colour, as functions of time (seconds).
const cl = (x) => Math.max(0, Math.min(1, x)), ss = (a, b, x) => { const u = cl((x - a) / (b - a)); return u * u * (3 - 2 * u); }, lerp = (a, b, u) => a + (b - a) * u;
const smoother = (u) => { u = cl(u); return u * u * u * (u * (6 * u - 15) + 10); };
const bez = (a, b, c, d, u) => a.map((_, i) => { const v = 1 - u; return v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]; });

// camera keys: t, frame width at the device, target x, target z, orbit x, camera height
const camera = (K) => (t) => {
  let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], u = smoother((t - a[0]) / (b[0] - a[0])), v = a.map((x, j) => lerp(x, b[j], u)), z = v[1] / 4.72;
  return { fw: v[1] * (1 + .006 * Math.sin(t * .9)), tx: v[2] + .012 * z * Math.sin(t * .7 + 1), tz: v[3] + .010 * z * Math.sin(t * .83), ox: v[4] + .05 * Math.sin(t * .55), cz: v[5], ap: lerp(.009, .017, cl((v[1] - 2) / 2.7)) };
};
const lin = (h) => [1, 3, 5].map((i) => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }), over = (a, b) => lin(a).map((x, i) => x / lin(b)[i]), mix = (a, b, u) => a.map((x, i) => lerp(x, b[i], u)), mul = (a, k) => a.map((x) => x * k);
const WALL = '#F4B4C8', PANEL = '#F0A3BC', SHELF = '#FFF1F0', INK = mul(lin('#5A1B3C'), 1.1), HOT = mul(lin('#B4215F'), 1.1), CREAM = lin('#FFE1C9'), PINK = lin('#FFC4DA'), O = [0, 0, 0];
// the room follows the planner's colour: wall, shelf, letters (colour + their own light)
const day = (wall, panel, shelf, ink, ink2) => ({ wall: over(wall, WALL), panel: over(panel, PANEL), shelf: over(shelf, SHELF), ink: mul(lin(ink), 1.1), ink2: mul(lin(ink2), 1.1), glow: O, glow2: O, lift: [1, 1, 1] });
const ROOM = {
  rose: { wall: [1, 1, 1], panel: [1, 1, 1], shelf: [1, 1, 1], ink: INK, ink2: HOT, glow: O, glow2: O, lift: [1, 1, 1] },
  blush: day('#F9DDE2', '#F5CBD6', '#FFF8F5', '#5A1B3C', '#B4215F'), sage: day('#C5DBC3', '#A9C8A8', '#F6FAF2', '#23402F', '#2F6B48'),
  berry: { ...day('#B9477A', '#9C3564', '#F8D9E2', '#5A1B3C', '#8E1F52'), ink: mul(CREAM, .85), glow: mul(CREAM, .12) },
  night: { wall: over('#5C2A55', WALL), panel: over('#4C2148', PANEL), shelf: over('#7A4A72', SHELF), ink: mul(CREAM, .5), ink2: mul(PINK, .5), glow: mul(CREAM, .6), glow2: mul(PINK, .58), lift: [1.35, 1.35, 1.35] }
};
const blend = (a, b, u) => Object.fromEntries(Object.keys(a).map((k) => [k, mix(a[k], b[k], u)]));
// name, start, seconds to write on, end, seconds to leave
const text = (L, second = 'sub') => (t, R) => { const r = L.filter((x) => t >= x[1] && t < x[3] + .4).map(([n, a, d, b, e]) => ({ n, in: ss(0, 1, (t - a) / d) * (t >= a ? 1 : 0), out: ss(0, 1, (t - b) / (e || .35)), col: n === second ? R.ink2 : R.ink, glow: n === second ? R.glow2 : R.glow })); while (r.length < 2) r.push(null); return r; };
const twinkle = (t) => 1 + .04 * Math.sin(t * 1.7) + .02 * Math.sin(t * 4.1);
// 4x4, column by column: scale, then tilt (x), roll (y), yaw (z), around the centre c, moved to p
const xform = (c, p, s, rx, ry, rz) => { const [a, b, g] = [rx, ry, rz], ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cg = Math.cos(g), sg = Math.sin(g);
  const R = [[cg * cb, cg * sb * sa - sg * ca, cg * sb * ca + sg * sa], [sg * cb, sg * sb * sa + cg * ca, sg * sb * ca - cg * sa], [-sb, cb * sa, cb * ca]].map((r) => r.map((x) => x * s)); const T = R.map((r, i) => p[i] - r[0] * c[0] - r[1] * c[1] - r[2] * c[2]);
  return new Float32Array([R[0][0], R[1][0], R[2][0], 0, R[0][1], R[1][1], R[2][1], 0, R[0][2], R[1][2], R[2][2], 0, T[0], T[1], T[2], 1]); };
const ID = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);


// the colour of the room at a time, from a list of [time, colour, seconds]
const rooms = (L) => (t) => { let R = ROOM[L[0][1]], n = L[0][1] === 'night' ? 1 : 0; for (const [a, k, d] of L.slice(1)) { const u = ss(a, a + d, t); if (u <= 0) break; R = blend(R, ROOM[k], u); n = lerp(n, k === 'night' ? 1 : 0, u); } return { R, n }; };
const lights = (t, n) => { const on = n * twinkle(t), sun = 1 - n * .86; return { eve: n, moon: on, gain: 1, sheen: 1 - .6 * n, light: [[lerp(1, .5, n), lerp(1, .46, n), lerp(1, .54, n)], [sun, sun, sun], mul([1, 1, 1], 1.1 * on), mul([.44, .4, .43], 1 - .6 * n), mul([1, .96, .92], .55 * n)] }; };
const paint = (R) => ({ edge: { col: R.ink2, glow: mul(R.glow, .8) }, tint: { wall: R.wall, panel: R.panel, shelf: R.shelf, stk: mul([1, 1, 1], R.lift[0]), vase: mul([1, 1, 1], R.lift[0]) } });
// a balloon on its thread: it breathes, and it jumps for joy when something is ticked
const float = (b, i, t, joy = []) => { let j = 0; for (const a of joy) { const u = (t - a) / .9; if (u > 0 && u < 1) j = Math.max(j, Math.sin(Math.PI * u) * (1 - u) * 1.5); } const c = b.pos, w = i * 1.9; return { M: xform(c, [c[0] + .008 * Math.sin(t * .9 + w), c[1], c[2] + .012 * Math.sin(t * 1.3 + w) + .1 * j], 1 + .14 * j, .03 * Math.sin(t * 1.1 + w), .035 * Math.sin(t * .8 + w * 2) + .2 * j * (i % 2 ? 1 : -1), .05 * Math.sin(t * .7 + w)) }; };

export const FILMS = {
  // ---------- 1. "Dream it, then do it": the prints on the wall become the vision board, a dream becomes steps, the year fills ----------
  dream({ geo, track }) {
    const TL = geo.screen[0], Rt = geo.screen[1].map((x, i) => x - TL[i]), Dn = geo.screen[3].map((x, i) => x - TL[i]), [PW, PH] = geo.page, at = (x, y) => TL.map((v, i) => v + Rt[i] * x / PW + Dn[i] * y / PH), SH = Math.hypot(...Dn), FLY = 1.0, NP = track.land.length;
    const B = geo.stk.slice(0, NP).map((b, i) => { const c = b.pos, q = track.spot[i], to = at(q.x, q.y), side = Math.sign(c[0]) || 1, land = track.land[i]; to[1] -= .02; return { c, to, s: q.h / PH * SH / b.h, land, go: land - FLY, side, h: b.h, P1: [c[0] - side * .1, c[1] - 1.5, c[2] + .15], P2: [to[0] + side * .45, to[1] - 1.0, to[2] + .3], back: 13.55 + i * .08 }; });
    const cam = camera([[-1.2, 5.05, 0, 1.38, -.5, 2.05], [.9, 4.82, 0, 1.37, .1, 2.03], [2.3, 3.0, 0, 1.17, .15, 1.88], [3.4, 2.92, 0, 1.17, -.1, 1.88], [4.3, 2.94, 0, 1.17, -.2, 1.88], [5.2, 2.1, .3, 1.38, .3, 1.86], [6.0, 2.1, .28, 1.36, .25, 1.86], [6.8, 2.92, 0, 1.17, .1, 1.88], [7.6, 2.12, -.32, 1.38, -.3, 1.86], [8.6, 2.12, -.3, 1.37, -.2, 1.86], [9.35, 2.9, 0, 1.17, 0, 1.88], [10.1, 2.12, .32, 1.38, .3, 1.86], [11.1, 2.12, .3, 1.37, .25, 1.86], [11.9, 2.96, 0, 1.17, .1, 1.88], [13.0, 3.04, 0, 1.18, -.15, 1.88], [14.1, 4.82, 0, 1.37, -.15, 2.03], [16.4, 5.0, 0, 1.38, .3, 2.05]]);
    const txt = text([['sub', -1, .1, 1.2, .35], ['pics', 1.75, .5, 3.45, .3], ['goal', 4.1, .5, 6.3, .3], ['three', 6.75, .5, 8.85, .3], ['year', 9.25, .5, 11.05, .3], ['cols', 11.65, .45, 13.2, .3], ['sub', 13.5, .65, 99]], '');
    const rm = rooms([[0, 'rose'], [12.06, 'sage', .18], [12.48, 'berry', .18], [12.9, 'night', .2], [13.56, 'rose', .5]]);
    const state = (t) => { const { R, n } = rm(t), gone = geo.stk.map((_, i) => { const b = B[i]; return b ? Math.max(0, ss(b.go + .02, b.go + .35, t) - ss(b.back, b.back + .3, t)) : 0; });
      const stickers = geo.stk.map((g, i) => { const b = B[i]; if (!b) return float(g, i, t, i === geo.stk.length - 1 ? [5.5, 7.82, 8.34] : []); if (t < b.go) return { M: ID };
        if (t < b.land) { const u = (t - b.go) / FLY, e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2.4) / 2, p = bez(b.c, b.P1, b.P2, b.to, e), s = lerp(1, b.s, Math.pow(ss(.25, 1, e), .9)), w = Math.sin(Math.PI * e); return { M: xform(b.c, p, s, lerp(0, -.24, e) + .25 * w, b.side * .35 * w, b.side * .6 * w), fly: 1, c: p, hw: b.h * s * .38, hh: b.h * s * .45 }; }
        if (t < b.back) return null;
        const u = cl((t - b.back) / .5), k = 1 + 2.6 * Math.pow(u - 1, 3) + 1.6 * Math.pow(u - 1, 2); return { M: xform(b.c, [b.c[0], b.c[1] - .25 * (1 - u) * (1 - u), b.c[2]], Math.max(.01, k), 0, b.side * .3 * (1 - k), 0) }; });
      return { ...lights(t, n), ...paint(R), gone, stickers, text: txt(t, R), pen: null }; };
    return { camera: cam, state };
  },
  // ---------- 2. "In your pocket": one phone, three small steps, a clear head, a year of dots, five colours ----------
  phone({ geo, track }) {
    const cam = camera([[-1.2, 5.05, 0, 1.37, .5, 2.05], [1.0, 4.84, 0, 1.36, -.1, 2.03], [1.75, 2.34, .05, 1.6, -.3, 1.9], [3.8, 2.26, .06, 1.6, .1, 1.9], [4.9, 2.86, .03, 1.41, .3, 1.88], [6.8, 2.8, -.03, 1.4, .1, 1.88], [7.6, 3.32, 0, 1.24, -.1, 1.9], [8.8, 3.26, 0, 1.24, -.3, 1.9], [9.6, 2.92, 0, 1.35, -.15, 1.9], [10.6, 2.3, .04, 1.6, .25, 1.9], [11.7, 2.26, .02, 1.6, .3, 1.9], [12.5, 3.32, 0, 1.24, .1, 1.9], [13.3, 3.36, 0, 1.25, -.1, 1.9], [14.2, 4.84, 0, 1.36, -.1, 2.03], [16.4, 5.0, 0, 1.37, .3, 2.05]]);
    const txt = text([['title', -1, .1, 1.05, .35], ['sub', -1, .1, 1.1, .35], ['tick', 1.6, .45, 4.1, .3], ['dump', 4.7, .45, 6.85, .3], ['board', 7.4, .45, 9.0, .3], ['many', 9.2, .4, 10.3, .25], ['dots', 10.5, .45, 11.85, .3], ['cols', 12.15, .4, 13.4, .3], ['title', 13.65, .6, 99], ['sub', 13.9, .6, 99]]);
    const rm = rooms([[0, 'rose'], [12.33, 'sage', .18], [12.74, 'berry', .18], [13.15, 'night', .2], [13.72, 'rose', .5]]), NP = geo.stk.filter((b) => b.print).length, none = geo.stk.map(() => 0);
    return { camera: cam, state: (t) => { const { R, n } = rm(t); return { ...lights(t, n), ...paint(R), gone: none, stickers: geo.stk.map((g, i) => (i < NP ? { M: ID } : float(g, i, t, track.tick))), text: txt(t, R), pen: null }; } };
  }
};
