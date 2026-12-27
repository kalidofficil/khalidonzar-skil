# Path-traced layers for the films of the four listings (Blender Cycles, no AI pictures).
#   python plates.py <assets> <out> <debt|books|adhdapp|adhdplan> [width] [samples] [geo | plate names...]
# Same idea and same second half as ../../money-3d/video/plates.py; every world (room, light, things that fly, words) is in sets.py here.
import sys, os, json, time
VID = os.path.dirname(os.path.abspath(__file__)); F4D = os.path.dirname(VID); MP = os.path.join(F4D, '../money-3d/video/plates.py')
A, OUT, SET = sys.argv[1:4]; WPX, SPP = int(sys.argv[4]), int(sys.argv[5]); ONLY = [a for a in sys.argv[6:] if a != 'geo']; GEO_ONLY = 'geo' in sys.argv[6:]
argv = sys.argv; sys.argv = ['world.py', A, SET, 'none', OUT, str(WPX), str(SPP)]; W3 = os.path.join(F4D, 'world.py')
exec(compile(open(W3).read().replace('os.path.abspath(__file__)', repr(W3), 1), 'four.py', 'exec')); sys.argv = argv; os.makedirs(OUT, exist_ok=True)
from bpy_extras.object_utils import world_to_camera_view
WY = 1.3; WHITE = '#EDEDED'; PHONE = False; NIGHTLIGHT = dict(loc=(-4.4, -2.4, 4.6), size=1.2, energy=210, color=(.82, .72, 1)); SUND = (.62, .66, -.42)
def made(fn): a = set(col.objects); r = fn(); bpy.context.view_layer.update(); return r, [o for o in col.objects if o not in a]
def T(s, f, size, x, z, w, y=1.285, e=.012, b=.004): return (s, f, size, x, z, y, e, b, w)
exec(open(os.path.join(VID, 'sets.py')).read()); D_ = SETS[SET](); globals().update(D_)
src = open(MP).read(); src = src[src.index('_, bg = made(room_)'):]
def swap(a, b):
    global src; assert a in src, a; src = src.replace(a, b)
swap("light(WY, tint=TINT)", "light_()")
a_ = src.index("LX, LY, LR = (2.16"); b_ = src.index("things = []"); src = src[:a_] + "_, moon_ = made(lamp_thing); mlight = next(o for o in moon_ if o.type == 'LIGHT'); moon_ = [o for o in moon_ if o.type in ('MESH', 'CURVE', 'FONT')]\n" + src[b_:]
swap("night_ = area((-4.4, -2.4, 4.6), (.3, .6, 1.2), 1.2, 210, (.82, .72, 1) if SET != 'budget' else (.70, .92, .95))", "night_ = area(NIGHTLIGHT['loc'], (.3, .6, 1.2), NIGHTLIGHT['size'], NIGHTLIGHT['energy'], NIGHTLIGHT['color'])")
swap("add('wall', [x for x in bg if x.name.startswith('wall')]); add('panel', [x for x in bg if x.name.startswith(PANEL)]); add('shelf', [x for x in bg if x.name.startswith(('shelf', 'rail'))])", "add('wall', [x for x in bg if x.name.startswith(WALL)]); add('shelf', [x for x in bg if x.name.startswith(SHELF)]); add('panel', [x for x in bg if not x.name.startswith(WALL + SHELF)])")
swap("or s[0] in ('seal', 'month')]", "or s[0] not in ('num', 'coin')]"); swap("[LX, LY, LR + .05]", "LAMP"); swap("[390, 844] if PHONE else [1400, 933] if SET == 'app' else [1306, 871]", "PAGE"); swap("Vector((.62, .66, -.42))", "Vector(SUND)"); swap("bz = dev['bz'] if PHONE else 0", "bz = dev.get('bz', 0)")
swap("add('vase', vase_)", "add('vase', [x for x in vase_ if x.type == 'MESH' and not x.name.startswith('band')])")      # letters on a spine are already in the picture
swap("for o in stk + vase_: o.lightgroup = 'room'", "for o in stk + vase_ + bg: o.lightgroup = 'room'")
exec(compile(src, 'plates-tail', 'exec'))
