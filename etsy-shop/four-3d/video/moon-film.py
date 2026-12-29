# The two films of the Moonlit Library app, 14.8 s, 1440 x 1080, no sound: the real app plays on the screens of the 3D rooms.
#   python3 moon-film.py <assets> <plates> <screens of this film> <out.mp4 | folder> <shelves|read> [still times...]
# Rooms: FILM_KEY=moon bundle-plates.py ... Screens: live-moon.mjs. The camera, the screen and the labels are the ones of bundle-film.py.
import sys, os
FILM = sys.argv[5]; STILL_ = sys.argv[6:]; sys.argv = sys.argv[:5] + STILL_; _s = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bundle-film.py')).read()
exec(compile(_s.split('# ---------- what is on the screens')[0].replace("SEG = [('all'", "SEG_ = [('all'").replace('END, TR = SEG[-1][2], .34', 'TR = .34') + '# ---------- small labels' + _s.split('# ---------- small labels')[1].split('# ---------- the six parts')[0], 'bundle-film', 'exec'))
SEG = {'shelves': [('home', 0, 4.6), ('lib', 4.6, 7.6), ('stats', 7.6, 9.9), ('rooms', 9.9, 12.5), ('end', 12.5, 14.8)], 'read': [('add', 0, 5.4), ('jar', 5.4, 8.2), ('candle', 8.2, 10.7), ('rate', 10.7, 12.9), ('end', 12.9, 14.9)]}[FILM]; END = SEG[-1][2]
TRK = json.load(open(SC + '/track.json'))['idx']; INK, BUT = '#2B1B52', '#FFD978'
@lru_cache(12)
def shotpic(i): return rd(f'{SC}/{i}.jpg')
def app(t, b): return shotpic(TRK[min(len(TRK) - 1, int(min(t, b - .04) * FPS))])   # never past the end of its own room, so the next page does not show too early
def zoomed(n, t, tex, z=1.0, cy=.5, cx=.5, drift=.12, u=0): return screen(n, cam(plate(n + '-room').shape, z, cx, cy, drift * (u - .5), 0, near(n)), tex)
def part(n, t, d):
    a = next(s[1] for s in SEG if s[0] == n); T = a + t; u = t / d
    if n == 'end': return stack('end', 5, t, (.10, .28, .46, .60, .86), .46, cam(plate('end-0').shape, 1 + .03 * (1 - ss(0, 1.6, t)), .5, .55), stamp=4)
    x = app(T, a + d)
    if n == 'home': k = ss(.5, 1.3, t) - ss(3.75, 4.4, t); o = zoomed(n, t, x, 1 + .22 * k, lerp(.5, .60, k), u=u); label(o, 'The moon grows with your goal', t, 1.5, 4.0, INK, BUT); return o
    if n == 'lib': k = ss(.8, 1.4, t); o = zoomed(n, t, x, 1 + .42 * k, lerp(.5, .58, k), lerp(.5, .37, k), u=u); label(o, 'Stars, review, quotes, diary', t, 1.35, 9, INK, BUT); return o
    if n == 'stats': o = zoomed(n, t, x, 1 + .05 * u, .5, u=u); label(o, 'It counts everything for you', t, .35, 9, INK, BUT); return o
    if n == 'rooms': o = zoomed(n, t, x, 1 + .05 * u, .5, u=u); label(o, 'Change it any time', t, .45, 9, INK, BUT); return o
    if n == 'add': k = ss(.65, 1.35, t) - ss(4.55, 5.1, t); o = zoomed(n, t, x, 1 + .72 * k, lerp(.5, .52, k), u=u); label(o, 'Title, author or ISBN', t, 1.35, 3.25, INK, BUT); label(o, 'Example covers shown here', t, 3.45, 4.9, INK, BUT); return o
    if n == 'jar': k = ss(1.45, 1.95, t); o = zoomed(n, t, x, 1 + .46 * k, lerp(.5, .60, k), u=u); label(o, 'Tonight you read...', t, 1.55, 9, INK, BUT); return o
    if n == 'candle': o = zoomed(n, t, x, 1 + .07 * u, .5, u=u); label(o, 'Rain, fireplace, waves or night garden', t, .5, 9, INK, BUT); return o
    if n == 'rate': k = ss(.05, .5, t); o = zoomed(n, t, x, 1 + .50 * k, .5, u=u); label(o, 'Half stars, spice and moods', t, .35, 9, INK, BUT); return o
exec(compile('def frame(t):' + _s.split('def frame(t):')[1], 'film', 'exec'))
