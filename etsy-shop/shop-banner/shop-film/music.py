# Original music and sounds for the shop film, made from sine waves and noise (no samples, no loops, nothing borrowed). F major, 100 beats a minute.
# The sound times come from the EVENTS list in shots.js, so every ting, pop and page flick sits on its picture.
#   python music.py <out.wav>
import sys, os, json, subprocess, wave, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR, BEAT, BEATS = 48000, .6, 72; HERE = os.path.dirname(os.path.abspath(__file__)); TAIL = 0.0; LEN = int((BEAT * BEATS + 4) * SR); rng = np.random.default_rng(27)
EV = json.loads(subprocess.run(['node', '--input-type=module', '-e', f"import {{EVENTS}} from '{HERE}/shots.js'; console.log(JSON.stringify(EVENTS))"], capture_output=True, text=True, check=True).stdout)
BUS = {k: np.zeros((LEN, 2)) for k in ('piano', 'bell', 'pad', 'bass', 'arp', 'drum', 'shake', 'fx')}; SEND = np.zeros((LEN, 2)); GAIN = dict(piano=.40, bell=1.25, pad=.62, bass=.80, arp=2.3, drum=1.15, shake=4.2, fx=1.75)                      # the mixing desk
N = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'Bb': 10, 'B': 11}
def hz(n): return 440 * 2 ** ((N[n[:-1]] + 12 * (int(n[-1]) + 1) - 69) / 12)
def tt(d): return np.arange(int(d * SR)) / SR
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x, axis=0)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x, axis=0)
def put(bus, t, x, g=1., pan=0., rev=0.):
    """pan -1..1, rev = how much goes into the room"""
    i = int(round(t * SR)); x = np.asarray(x); x = x if x.ndim == 2 else np.stack([x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)], 1) * 1.2
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), LEN - i)
    if n > 0: BUS[bus][i:i + n] += x[:n] * g; SEND[i:i + n] += x[:n] * g * rev * GAIN[bus]
def bp2(x, lo, hi): return sosfilt(butter(1, [lo, hi], 'band', fs=SR, output='sos'), x, axis=0)
def fade(x, a=.002, r=.01):
    x = x.copy(); na, nr = int(a * SR), int(r * SR); x[:na] *= np.linspace(0, 1, na) if x.ndim == 1 else np.linspace(0, 1, na)[:, None]; x[-nr:] *= np.linspace(1, 0, nr) if x.ndim == 1 else np.linspace(1, 0, nr)[:, None]; return x

# ---------- instruments ----------
def felt(f, d=2.4, v=.6):
    """A soft upright piano with felt on the hammers."""
    t = tt(d + .5); y = np.zeros((len(t), 2)); B = .00035
    for k in range(1, 13):
        fk = f * k * np.sqrt(1 + B * k * k)
        if fk > 9000: break
        a = k ** -(1.72 - .75 * v) * (1 - .55 * (k == 7)); tau = 2.6 * (220 / f) ** .45 / (1 + .30 * (k - 1)); e = .72 * np.exp(-t / (tau * .32)) + .28 * np.exp(-t / tau)
        for s, dt in ((0, -.35), (1, .35)): y[:, s] += a * e * np.sin(2 * np.pi * (fk + dt * (1 + .1 * k)) * t + rng.uniform(0, .6))
    y += (lp(rng.normal(size=len(t)), 700) * np.exp(-t / .012) * .35)[:, None]; off = np.clip((d - t) / .25 + 1, 0, 1); return fade(y * off[:, None] * np.minimum(1, t / .004)[:, None], .001, .05) * v
def kal(f, d=1.6, v=.6):
    """Thumb piano: the tune."""
    t = tt(d); y = np.sin(2 * np.pi * f * t) * np.exp(-t / .55) + .40 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / .26) + .12 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t / .16) + .26 * np.sin(2 * np.pi * 5.42 * f * t + .4) * np.exp(-t / .08) + .13 * np.sin(2 * np.pi * 8.9 * f * t) * np.exp(-t / .03)
    return fade((y + bp(rng.normal(size=len(t)), 900, 2600) * np.exp(-t / .006) * .25) * np.minimum(1, t / .0015), .0005, .05) * v
def pad(fs, d, v=.5):
    t = tt(d + 1.2); y = np.zeros((len(t), 2)); e = np.minimum(1, t / .9) * np.clip((d + 1.2 - t) / 1.4, 0, 1); e = e * e * (3 - 2 * e)
    for f in fs:
        for s, dts in ((0, (-1.7, .6)), (1, (-.5, 1.9))):
            for c in dts:
                g = f * 2 ** (c * 3 / 1200); ph = rng.uniform(0, 6.28); vib = .0012 * np.sin(2 * np.pi * .31 * t + ph)
                for k in range(1, 11): y[:, s] += np.sin(2 * np.pi * g * k * (t + vib / 6) + ph * k) / k ** 1.45 * (1 + .3 * np.sin(2 * np.pi * .13 * t + k))
    return y * e[:, None] * v / len(fs) * .5
def bass(f, d, v=.7):
    t = tt(d + .1); e = np.minimum(1, t / .008) * (.55 + .45 * np.exp(-t / .25)) * np.clip((d + .1 - t) / .1, 0, 1); return np.tanh((np.sin(2 * np.pi * f * t) + .28 * np.sin(4 * np.pi * f * t) + .08 * np.sin(6 * np.pi * f * t)) * 1.1) * e * v
def pluck(f, d=.5, v=.5):
    t = tt(d); return fade(sum(np.sin(2 * np.pi * f * k * t) / k ** 1.05 * np.exp(-t * (6 + 3 * k)) for k in range(1, 11)), .001, .02) * v
def kick(v=1.):
    t = tt(.32); return fade(np.sin(2 * np.pi * (47 * t + 62 * .028 * (1 - np.exp(-t / .028)))) * np.exp(-t / .11) + lp(rng.normal(size=len(t)), 1800) * np.exp(-t / .004) * .22, .0008, .03) * v
def clap(v=1.):
    t = tt(.28); n = bp(rng.normal(size=len(t)), 1000, 4200); e = sum(np.where(t > a, np.exp(-(t - a) / .008), 0) for a in (0, .011, .021)) * .5 + np.where(t > .028, np.exp(-(t - .028) / .06), 0) * .7; return n * e * v
def shake(v=1.):
    t = tt(.09); return hp(rng.normal(size=len(t)), 6200) * np.minimum(1, t / .012) * np.exp(-t / .022) * v
def ting(f, v=1., d=1.8):
    """The gold tick on wood."""
    t = tt(d); y = sum(a * np.sin(2 * np.pi * f * r * (t + 0 * k)) * np.exp(-t / tau) for k, (r, a, tau) in enumerate(((1, .9, .55), (1.0035, .5, .5), (2.41, .5, .30), (3.86, .34, .18), (5.12, .26, .12), (6.71, .16, .07)))); return fade(y * np.minimum(1, t / .0006) + bp(rng.normal(size=len(t)), 3000, 9000) * np.exp(-t / .003) * .5, .0002, .05) * v
def thud(f=120, v=1., d=.22): t = tt(d); return fade(np.sin(2 * np.pi * (f * .62 * t + f * .4 * .02 * (1 - np.exp(-t / .02)))) * np.exp(-t / .055) + lp(rng.normal(size=len(t)), 900) * np.exp(-t / .012) * .8, .0005, .03) * v
def click(v=1., f=2400): t = tt(.05); return fade(bp(rng.normal(size=len(t)), f * .6, f * 1.7) * np.exp(-t / .0035) + .4 * np.sin(2 * np.pi * f * .5 * t) * np.exp(-t / .004), .0002, .01) * v
def sweep(d, f0, f1, v=1., peak=.6, q=.55):
    """Air moving past: noise through a filter that glides, done in short overlapping pieces."""
    n = int(d * SR); x = rng.normal(size=n + SR); y = np.zeros(n); w = 1024; win = np.hanning(2 * w)
    for i in range(-w, n, w):
        u = np.clip((i + w) / n, 0, 1); f = f0 * (f1 / f0) ** u; s = bp(x[max(0, i):max(0, i) + 2 * w + 2000], f * (1 - q * .6), min(20000, f * (1 + q))) [2000:]
        a, b = max(0, i), min(n, i + 2 * w); y[a:b] += s[:b - a] * win[a - i:b - i]
    t = np.linspace(0, 1, n); e = np.where(t < peak, (t / peak) ** 2, ((1 - t) / (1 - peak)) ** 1.6); return y * e * v
def paper(v=1.): t = tt(.16); n = bp(rng.normal(size=len(t)), 1500, 7000); return fade(n * (np.exp(-t / .012) + .55 * np.where(t > .045, np.exp(-(t - .045) / .02), 0)), .0005, .02) * v
def pop(f, v=1.): t = tt(.12); return fade(np.sin(2 * np.pi * (f * t + f * .9 * .02 * (np.exp(-t / .02) - 1) * -1)) * np.exp(-t / .028), .001, .02) * v

# ---------- the song: two bars for every room ----------
CH = [('F2', 'F3 A3 C4 E4'), ('F2', 'F3 A3 C4 G4'), ('F2', 'F3 A3 C4 E4'), ('A2', 'E3 G3 C4 E4'), ('D2', 'F3 A3 C4 E4'), ('Bb1', 'F3 A3 Bb3 D4'), ('A2', 'F3 A3 C4 F4'), ('Bb1', 'F3 Bb3 C4 D4'), ('G2', 'F3 G3 Bb3 D4'), ('C2', 'F3 G3 Bb3 D4'),
      ('D2', 'F3 A3 C4 E4'), ('Bb1', 'F3 A3 Bb3 D4'), ('G2', 'F3 Bb3 D4 F4'), ('C2', 'G3 Bb3 C4 F4'), ('F2', 'F3 A3 C4 G4'), ('Bb1', 'F3 A3 Bb3 D4'), ('D2', 'F3 A3 C4 E4'), ('Bb1', 'F3 Bb3 C4 D4')]
hum = lambda s=.006: rng.normal(0, s)
for b, (r, c) in enumerate(CH):
    t0 = b * 4 * BEAT; c = c.split(); f = [hz(x) for x in c]; full = b >= 14; quiet = b < 2; lvl = [.30, .16][b] if quiet else 1
    put('pad', t0 - (.25 if b else 0), pad([hz(x) for x in c] + [hz(r) * 2], 4 * BEAT, 1.0), (.55 if quiet else .60 + .2 * full), 0, .35)
    if b == 0:                                                                 # the first chord, rolled
        for i, x in enumerate(c + ['C5', 'F5']): put('piano', .02 + i * .045, felt(hz(x), 2.6, .62), .62, -.3 + .12 * i, .4)
        put('piano', .02, felt(hz('F2'), 2.8, .5), .55, -.2, .3)
    elif b == 1: pass
    else:
        for q, (h, v) in enumerate(((0, .62), (1.5, .40), (2.5, .46))[:2 if b == 17 else 3]):
            for i, x in enumerate(f): put('piano', t0 + h * BEAT + i * .008 + abs(hum(.004)), felt(x, (1.4 if q == 0 else .8), v + hum(.02)), .50 + .08 * full, -.35 + .2 * i, .28)
        for h, d, v in (((0, 1.4, .8), (1.5, .45, .55), (2.5, 1.2, .68)) if b < 6 else ((0, .9, .8), (1.5, .4, .6), (2, .4, .5), (2.5, .9, .7), (3.5, .4, .5)))[:2 if b == 17 else 9]: put('bass', t0 + h * BEAT, bass(hz(r) * (2 if hz(r) < 58 and False else 1), d * BEAT, v), .62)
    if b >= 2:                                                                 # drums come in room by room
        for h in ((0, 2) if b < 6 else (0, 1.5, 2) if b < 14 else (0, 1.5, 2, 3.5) if b < 17 else (0, 1.5, 2)): put('drum', t0 + h * BEAT, kick(.9 if h in (0, 2) else .5), .74)
        if b >= 4:
            for h in (1, 3)[:1 if b == 17 else 2]: put('drum', t0 + h * BEAT, clap(.75), .40, .06, .22)
        for h in np.arange(0, 4, .5 if b < 8 else .25):
            if b < 3 and h % 1 == 0 or b == 17 and h > 2: continue
            put('shake', t0 + (h + (.04 if (h * 4) % 2 else 0)) * BEAT, shake(.9 if h % 1 == .5 else .45 if (h * 4) % 2 == 0 else .28), .15, .35)
    if b >= 4:                                                                 # little broken chords, left and right
        up = [f[0] * 2, f[1] * 2, f[2] * 2, f[3] * 2]; pat = (0, 2, 1, 3, 2, 1, 3, 2)
        for i, k in enumerate(pat[:4 if b == 17 else 8]): put('arp', t0 + i * .5 * BEAT + abs(hum(.003)), pluck(up[k], .5, .5 if i % 2 else .62), .20 + .06 * full, (-.6 if i % 2 else .6), .35)
TUNE = {2: 'A4:0 C5:1.5 D5:2.5 C5:3.5', 3: 'G4:1 A4:1.5 C5:2.5', 4: 'D5:0 C5:1.5 A4:2.5 C5:3.5', 5: 'D5:1 F5:1.5 D5:2.5', 6: 'C5:0 D5:1 F5:1.5 G5:2.5 F5:3.5', 7: 'D5:1 C5:1.5 D5:2.5', 8: 'G4:0 Bb4:1 D5:1.5 F5:2.5 D5:3.5', 9: 'C5:1 D5:1.5 G4:2.5',
        10: 'A4:0 D5:1 E5:1.5 F5:2.5 E5:3.5', 11: 'D5:1 C5:1.5 A4:2.5', 12: 'Bb4:0 D5:1 F5:1.5 G5:2.5 A5:3.5', 13: 'G5:1 F5:1.5 G5:2.5 A5:3 C6:3.5', 14: 'A5:0 G5:1.5 F5:2.5 G5:3.5', 15: 'F5:1 D5:1.5 C5:2.5 D5:3.5', 16: 'F5:0 G5:1 A5:1.5 C6:2.5 A5:3.5', 17: 'G5:1 F5:2'}
for b, s in TUNE.items():
    for q in s.split():
        n, h = q.split(':'); h = float(h); t = (b * 4 + h) * BEAT + hum(.004); put('bell', t, kal(hz(n), 1.7, .62), .40, .12, .42)
        if b >= 14: put('bell', t, kal(hz(n) / 2, 1.4, .4), .22, -.25, .3)
END = 70 * BEAT                                                                # last breath: the first chord again, so the film can start over
put('bass', END, bass(hz('F2'), 1.1, .7), .62)
for i, x in enumerate(['F3', 'A3', 'C4', 'F4', 'C5', 'F5']): put('piano', END + i * .03, felt(hz(x), 1.4, .55), .50, -.3 + .12 * i, .4)

# ---------- sounds of the cabinet ----------
UPN = ['F6', 'G6', 'A6', 'C7', 'D7', 'F7']; DOWN = ['A5', 'G5', 'F5', 'D5', 'C5', 'A4']; PX = [-.35, -.2, -.3, -.3, -.2, -.35]; cnt = {}
for e in EV:
    t, s = e['t'], e['s']; i = cnt.get(s, 0); cnt[s] = i + 1; k = e.get('k', 0)
    if s == 'off': j = 5 - k; put('fx', t, click(.9, 1700), .30, [-.6, 0, .6][k % 3], .25); put('fx', t, thud(150, .5), .28, 0, .2); put('bell', t, kal(hz(DOWN[j]), 1.2, .5), .42, [-.4, 0, .4][k % 3], .5)
    elif s == 'fall': put('fx', t, sweep(.46, 5200, 1500, .35, .85, .3), .20, PX[k], .4); [put('fx', t + .05 * q, ting(hz('C7') * 2 ** (-q / 12), .10, .3), .10, PX[k], .5) for q in range(8)]
    elif s == 'land': put('fx', t, ting(hz(UPN[k]) / 2, .62), .33, PX[k], .5); put('fx', t, ting(hz(UPN[k]), .4), .20, PX[k], .5); put('fx', t, thud(130, .9), .42, PX[k], .1); put('fx', t + .015, click(.8, 2600), .26, .1, .2); put('fx', t, sweep(.55, 300, 1300, .5, .12, .6), .13, 0, .5)
    elif s == 'hop': put('fx', t, ting(hz(UPN[k]) / 2, .3, 1.0), .24, PX[k], .5); put('fx', t, thud(170, .4), .28, PX[k], .1); put('fx', t + .20, ting(hz(UPN[k]) / 2, .14, .7), .20, PX[k], .5)
    elif s == 'whoosh' and k: put('fx', t, np.stack([sweep(1.12, 260, 900, 1, .55) * np.linspace(1, .35, int(1.12 * SR)), sweep(1.12, 280, 940, 1, .55) * np.linspace(.35, 1, int(1.12 * SR))], 1)[:, ::(1 if k in (1, 2) else -1)], .17, 0, .3)
    elif s == 'whoosh': put('fx', t - .5, sweep(1.6, 200, 700, 1, .6), .15, 0, .4)
    elif s == 'tick': put('fx', t, pop(hz(['C5', 'F5', 'A5'][i % 3]), .8), .34, .4, .3)
    elif s in ('pola', 'pc'): x = [-.4, -.4, 0, 0, .1, .1, 0, .2, .3, .5, .4, .2, -.4][i % 13] if s == 'pc' else [-.5, -.3, -.4, .5, .5][i % 5]; put('fx', t, paper(.8), .21, x, .15); put('fx', t, thud(190, .5, .14), .24, x, .08); put('fx', t - .22, sweep(.24, 900, 2600, .5, .8), .10, x, .1)
    elif s == 'bar': put('fx', t, pluck(hz(['D5', 'C5', 'A4', 'F4'][i % 4]), .7, .8), .36, .45, .35); put('fx', t, thud(140, .5), .22, .45, .1)
    elif s == 'flag': put('fx', t, sweep(.4, 700, 2200, .7, .3), .13, .5, .2); [put('fx', t + .09 * q, kal(hz(n), 1.4, .6), .34, .4, .5) for q, n in enumerate(('F5', 'A5', 'D6'))]
    elif s == 'book': put('fx', t, thud(118 - 4 * i, 1, .25), .50, .5, .12); put('fx', t, paper(.35), .12, .5, .15); put('fx', t - .25, sweep(.27, 700, 1500, .5, .85), .09, .5, .1)
    elif s == 'pig': put('fx', t, ting(hz(['G5', 'A5', 'C6', 'D6'][e['j']]) * 1, .42, .7), .26, .5, .3); put('fx', t + .035, pop(560, .8), .26, .5, .25); put('fx', t + .11, ting(hz('D6'), .12, .3), .18, .5, .3)
    elif s == 'back': put('fx', t, sweep(2.5, 180, 1100, 1, .5), .20, 0, .4)
    elif s in ('flip', 'flip2', 'home'): put('fx', t, sweep(.5, 500, 1800, .8, .35), .15, 0, .3); put('fx', t + .30, thud(140, .7), .26, 0, .2)
    if s == 'flip': [put('bell', t + .1 + q * .055, kal(hz(n), 1.6, .5), .24, -.5 + .14 * q, .6) for q, n in enumerate(('F5', 'A5', 'C6', 'D6', 'F6', 'A6', 'C7'))]
    elif s == 'pen': d = e['d']; x = bp(rng.normal(size=int(d * SR)), 2200, 6500); q = tt(d)[:len(x)]; m = np.abs(np.sin(2 * np.pi * 4.3 * q + 1.2 * np.sin(2 * np.pi * 1.7 * q))) ** 1.5 * (np.sin(2 * np.pi * 1.35 * q) > -.55); put('fx', t, fade(x * lp(m, 40), .02, .05), .050, -.1, .1)
    elif s == 'dots': [put('fx', t + e['d'] * q / 22, pop(700 + 22 * q, .35), .13, .1 + .02 * q, .2) for q in range(22)]
    elif s == 'tap': put('fx', t, click(.6, 1500), .16, -.4, .1)
    elif s == 'save': put('fx', t, pop(hz('C6'), .6), .18, -.4, .3); put('fx', t + .09, pop(hz('F6'), .6), .18, -.4, .3)
    elif s == 'check': put('fx', t, click(.6, 2100), .14, -.1, .1); put('fx', t, pop(hz(['F5', 'G5', 'A5', 'C6', 'D6'][e['j']]), .6), .18, -.1, .3)

# ---------- mix ----------
duck = np.ones(LEN); d = 1 - .30 * np.exp(-tt(.4) / .09)
for b in range(2, 18):
    for h in (0, 2): i = int((b * 4 + h) * BEAT * SR); duck[i:i + len(d)] = np.minimum(duck[i:i + len(d)], d)
BUS['pad'] *= duck[:, None]; BUS['bass'] *= (.25 + .75 * duck)[:, None]; BUS['pad'] = hp(lp(BUS['pad'], 4600, 1), 190); BUS['piano'] = hp(BUS['piano'], 110); BUS['arp'] = hp(BUS['arp'], 300)
G = GAIN; bar = np.arange(LEN) / SR / BEAT / 4; swell = np.interp(bar, [0, 1.9, 2, 5.9, 6, 9.9, 10, 13.5, 14, 18], [.95, .95, .74, .76, .82, .84, .90, .97, 1.08, 1.04])[:, None]; mix = sum(BUS[k] * G[k] * (1 if k == 'fx' else swell) for k in BUS)     # every room a little fuller
t = tt(1.9); ir = np.stack([lp(rng.normal(size=len(t)), 5200) * np.exp(-t / .42) for _ in range(2)], 1); ir[:int(.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum(0)); wet = np.stack([fftconvolve(hp(SEND[:, c], 220), ir[:, c])[:LEN] for c in range(2)], 1); mix = mix + wet * .30
mix = hp(mix, 32); mix = mix + .75 * hp(mix, 2600, 1) - .18 * bp2(mix, 220, 480); n = int(BEAT * BEATS * SR); mix = mix[:n]; mix[-int(.35 * SR):] *= np.linspace(1, 0, int(.35 * SR))[:, None] ** 1.2
mix *= 10 ** (-18.3 / 20) / np.sqrt((mix ** 2).mean()); L = int(.004 * SR); pk = np.abs(mix).max(1); need = np.minimum(1, .72 / np.maximum(pk, 1e-9))                       # level first, then only the tallest peaks are held back
from scipy.ndimage import minimum_filter1d, uniform_filter1d
hold = minimum_filter1d(need, 2 * L + 1); rel = np.empty(n); g = 1.; a = np.exp(-1 / (.12 * SR))
for q in range(n): g = min(hold[q], 1 - (1 - g) * a); rel[q] = g
mix *= uniform_filter1d(rel, L)[:, None]; print('held back at most', round(20 * np.log10(rel.min()), 1), 'dB,', round(100 * (rel < .89).mean(), 1), '% of the time more than 1 dB')
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes())
print({k: round(20 * np.log10(np.sqrt((BUS[k][:n] ** 2).mean()) * G[k] + 1e-9), 1) for k in BUS}, 'seconds', n / SR)
