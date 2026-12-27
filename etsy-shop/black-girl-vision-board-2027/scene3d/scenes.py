# The photos of the listing that show the board in a room. Loaded by world.py.
SCENES = {}
def scene(f): SCENES[f.__name__] = f; return f
def console(wood='#8A5A3A', z=0, w=14, d=2.6): box('top', (w, d, .32), mat('wood' + wood, wood, .5, bump=(4, .18, .02), coat=.12), (0, -d / 2, z - .16), .03)
def wall(c='#EADBCB'): box('wall', (60, .2, 40), mat('wall' + c, c, .93, bump=(1.6, .22, .05)), (0, .13, 5), .001)

@scene
def home():
    """Photo 2: board 1 on the wall over a wooden shelf, late sun."""
    wall(OPT.get('wall', '#EADBCB')); console(); board(OPT.get('b', 0), 0, 3.05)
    z = books(-3.05, -1.15, 0, [(1.9, 1.35, .3, '#EFE2D0'), (1.75, 1.25, .24, WINE), (1.6, 1.15, .28, CARAMEL)], 4, 6); candle(-3.05, -1.2, .33, .62, '#8C2F40', z)
    olive(3.98, -1.0, 0, .8, 5, 6)
    text('On your wall tonight', 'bod', .8, WINE, 0, 6.02, -.05, .02, .004, .96)
    lamp(); window_sun((-1.5, 0, 3.4), e=OPT.get('sun', 3)); camera(OPT.get('fw', 9.9), OPT.get('mid', 3.2), 3.6, 17, 1.0, 9)

def layers(front):
    """OPT layer: 'back' = the room without the things on the shelf (their shadows stay), 'front' = only the things, on transparent."""
    L = OPT.get('layer')
    if not L: return
    kids = lambda o: [o] + [k for c in o.children for k in kids(c)]; F = {k for o in front for k in kids(o)}
    for o in bpy.data.objects:
        if o.type not in ('MESH', 'CURVE', 'FONT') or o.name.startswith('g'): continue
        if L == 'back' and o in F: o.visible_camera = False
        if L == 'front' and o not in F: o.is_holdout = True
    S.render.film_transparent = L == 'front'
@scene
def hero():
    """Photo 1, version D: the board on a burgundy wall, the title above it on the wall."""
    wall(OPT.get('wall', '#5B0E1F')); console(OPT.get('wood', '#6B3F28')); board(OPT.get('b', 1), 0, 2.72, tapes=None)
    if OPT.get('title', 1):
        for t, zz, sz in (('Black Girl', 6.5, 1.1), ('Vision Board Kit', 5.58, 1.1)): text(t, 'bod', sz, CREAM, 0, zz, -.05, .03, .006, .94)
    n = set(bpy.data.objects); z = books(-3.62, -1.0, 0, [(1.7, 1.25, .28, '#EFE2D0'), (1.55, 1.15, .22, PINK), (1.42, 1.05, .26, CARAMEL)], 4, 6); candle(-3.62, -1.05, .3, .56, '#F6E7E1', z); olive(3.75, -1.1, 0, .8, 5, 6); n = set(bpy.data.objects) - n
    lamp(key=1150, fill=560); window_sun((-1.5, 0, 4.4), e=OPT.get('sun', 3)); camera(OPT.get('fw', 10.55), OPT.get('mid', 3.57), 3.7, 17, 1.0, 9); layers(n)

@scene
def table():
    """Video: an empty table seen from above, in the late sun."""
    box('table', (40, 40, .3), mat('table', '#EBD9C6', .7, bump=(2.2, .12, .03)), (0, 0, -.15), .01); lamp(700, 420, 0, .55); window_sun((-1.2, .8, 0), (.62, .3, -.72), 2.2, 8.5, 11, 3, 2, .4); camera_at((0, -.01, 17), (0, 0, 0), 10.6, 12)
