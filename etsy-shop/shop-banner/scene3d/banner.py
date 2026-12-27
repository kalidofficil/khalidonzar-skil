# The shop banner of QuietWinsMoney as a 3D room (4:1), built and lit in Blender Cycles from code. No AI pictures.
#   python banner.py <assets> <night|day> <out.png> [width] [samples] [json options]        1 unit = 10 cm
# The screens are real pages of four products: Vision Planner, Money Planner App, Ultimate 2027 Planner, Reading Journal.
import os, sys, json
HERE_ = os.path.dirname(os.path.abspath(__file__)); M = os.path.join(HERE_, '../../money-3d/world.py'); AR = sys.argv[1:]
sys.argv = ['world.py', AR[0], 'app', 'none'] + AR[2:]; __file__ = M; exec(compile(open(M).read(), 'money world', 'exec'))
WHICH = AR[1]; FW, FH = 11.6, 2.9; ZB = -.24                       # width and height of the picture at y = 0, lower edge
NIGHT = WHICH == 'night'
P = dict(wall='#5B2646', panel='#4B1C3A', rail='#7E4066', shelf='#63294D', head='#FFF1E6', script='#F9B9D0', caps='#F2C98C', body='#E8BFCB', tok='#F0B94F', off='#7D3A61') if NIGHT else \
    dict(wall='#F8D3D6', panel='#F2BCC6', rail='#FFF3F1', shelf='#FFF6F2', head='#5A1F43', script='#C4386F', caps='#8E2A5B', body='#F0CFD8', tok='#E0457F', off='#FFFFFF')
WY = 1.35

def wall_():
    box('wall', (22, .1, 10), mat('wall', P['wall'], .92, bump=(5, .2, .02)), (0, WY + .05, 2), .001)
    box('shelf', (22, WY + .9, .5), mat('shelf', P['shelf'], .42, bump=(9, .05, .008), coat=.3), (0, (WY - .9) / 2, -.25), .03)
    n, per, dep = 12, .20, .045; xs = [-7.4 + i * per / n for i in range(int(14.8 / per) * n + 1)]; me = bpy.data.meshes.new('fl'); bm = bmesh.new()
    a = [bm.verts.new((x, WY - dep * abs(math.sin(math.pi * x / per)) ** .6, 0)) for x in xs]; b = [bm.verts.new((v.co.x, v.co.y, .62)) for v in a]
    for i in range(len(xs) - 1): bm.faces.new((a[i], a[i + 1], b[i + 1], b[i]))
    bm.to_mesh(me); bm.free(); obj('flute', me, mat('fl', P['panel'], .7, bump=(6, .1, .01))); box('rail', (14.8, .13, .055), mat('rail', P['rail'], .45, coat=.25), (0, WY - .03, .645), .014)

def token(x, y, r=.17, on=True, turn=0, lean=8):
    """One small win: a round badge with a tick, like one day in a habit tracker."""
    g = empty((x, y, 0), (R(-lean), 0, R(turn))); c = empty((0, 0, r), parent=g); m = goldm(P['tok']) if NIGHT else mat('tokd', P['tok'], .25, coat=.6)
    pts = [(r * math.cos(2 * math.pi * i / 90), r * math.sin(2 * math.pi * i / 90)) for i in range(90)]; plate('tok', pts, 2 * r, 2 * r, -.035, .035, m if on else mat('tokoff', P['off'], .4, coat=.3), .012, c)
    if on: tube([(-.45 * r, -.045, .02 * r), (-.12 * r, -.045, -.32 * r), (.48 * r, -.045, .36 * r)], r * .095, mat('tick', '#5A1F43' if NIGHT else '#FFFFFF', .35, coat=.4), c)

def emit(name, c, k):
    m = bpy.data.materials.new(name); m.use_nodes = True; e = m.node_tree.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = rgb(c); e.inputs[1].default_value = k; m.node_tree.links.new(e.outputs[0], m.node_tree.nodes['Material Output'].inputs[0]); return m
def shade_(on):
    """Milky pleated shade: bright low down where the bulb is, softer and warmer at the top."""
    m = mat('shade', '#FFEBDD', .5, coat=.15, sss=.15)
    if on:
        n, l = m.node_tree.nodes, m.node_tree.links; tc, sx, rp = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeSeparateXYZ'), n.new('ShaderNodeValToRGB'); e = rp.color_ramp.elements
        e[0].position, e[1].position = 0, 1; e[0].color = rgb('#FFD9A8'); e[1].color = rgb('#C9663C'); q = e.new(.45); q.color = rgb('#FFB877'); b = n['Principled BSDF']; b.inputs['Base Color'].default_value = rgb('#E7B79A')
        l.new(tc.outputs['Generated'], sx.inputs[0]); l.new(sx.outputs[2], rp.inputs[0]); l.new(rp.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .85
    return m
def lamp(x, y, s=1, on=True):
    """A small mushroom lamp: ribbed foot, milky shade, warm light."""
    g = empty((x, y, 0)); g.scale = (s,) * 3; F = mat('lampf', '#E9B9A6' if NIGHT else '#F3C7BE', .35, coat=.4)
    lathe('foot', [(0, 0), (.30, 0), (.31, .03), (.29, .07)] + spline([(.13, .12), (.085, .30), (.085, .62), (.12, .78)]) + [(0, .78)], F, (0, 0, 0), parent=g)
    dome = [(.02, .74), (.50, .72)] + [(.55 * math.cos(R(a)), .76 + .42 * math.sin(R(a))) for a in range(0, 91, 6)]
    pleat = lathe('shade', dome, shade_(on), (0, 0, 0), 240, parent=g)
    for v in pleat.data.vertices: k = 1 - .022 * abs(math.sin(24 * math.atan2(v.co.y, v.co.x))); v.co.x *= k; v.co.y *= k
    if on:
        for z, e in ((.60, 34), (1.35, 30)): l = bpy.data.lights.new('lp', 'POINT'); l.energy = e; l.color = (1, .60, .32); l.shadow_soft_size = .22; o = bpy.data.objects.new('lp', l); col.objects.link(o); o.location = (x - .02, y - .15, z * s)
def lights():
    if NIGHT:
        area((-6.5, -8, 6.5), (-3.6, .3, .8), 2.6, 230, (1, .90, .84)); area((6.5, -8, 6.5), (3.6, .3, .8), 2.6, 230, (1, .90, .84)); area((0, -6.5, 5.2), (0, WY, 1.75), 2.0, 330, (1, .84, .74)); area((0, -13, 4), (0, 0, 1), 8, 110, (1, .80, .86)); area((0, -2.2, 6.5), (0, .1, 0), 3, 120, (1, .82, .70)); area((5.2, -1.2, 4.6), (4.6, 1.3, .9), 1.2, 60, (1, .66, .42))
        W = (.80, .52, .66); amb = .20
    else:
        area((-5.5, -7, 7), (-1.5, .3, 1.1), 3.2, 560, (1, .95, .91)); area((6.5, -8, 5), (3, .3, 1), 5, 320, (1, .93, .95)); area((0, -13, 5), (0, 0, 1.2), 8, 260); leaves(WY, 1.5, -.4, 9, 2.0); W = (1, .88, .90); amb = .42
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = (*W, 1); b.inputs[1].default_value = amb

def line(parts, x, z, y, gap, ext, bev, glow):
    """One line of words in different fonts, centred on x."""
    obs = [text(t, f, sz, c, 0, z, y, ext, bev, .97, align='LEFT', glow=gl) for t, f, sz, c, gl in parts]; bpy.context.view_layer.update(); w = sum(o.dimensions.x for o in obs) + gap * (len(obs) - 1); u = x - w / 2
    for o in obs: o.location.x = u - min(v[0] for v in o.bound_box); u += o.dimensions.x + gap
    return w
def words():
    g = .30 if NIGHT else 0
    w = line([('A', 'fr', .91, P['head'], g), ('calmer', 'fi', .91, P['script'], g), ('2027', 'fr', .91, P['head'], g)], 0, 1.655, WY - .03, .20, .03, .008, g); print('headline', round(w, 2))
    text('one small win at a time', 'cv', .46, P['head'], 0, 1.245, WY - .012, .008, .003, 1.0, glow=g)
    o = text('Planners  •  Budgets  •  Reading journals', 'nu', .262, P['caps'], 0, .845, WY - .012, .010, .003, 1.03, glow=g); bpy.context.view_layer.update(); print('line', round(o.dimensions.x, 2))

def props():
    B = P['body']; K = '#FFF8F6'; sc = dict(glow=.72, base=.40) if NIGHT else dict(glow=.60, base=.44)
    lamp(-5.52, .72, 1.0, NIGHT); laptop('L-vision-berry', (-3.98, .60, 0), 2.02, 9, 13, body=B, keys=K, **sc)
    phone('A-P-home', (-2.60, -.34, 0), 1.26, 13, 9, body=B, **sc)
    tablet('rose-P-home', (3.14, .46, 0), 1.56, -8, 9, body=B, **sc)
    tablet('shelf-L-', (4.47, -.10, 0), 1.33, -12, 9, body=B, **sc)
    z = books(1.62, .36, 0, [(.86, .60, .13, '#A8456F'), (.78, .56, .11, '#F0D3C4'), (.72, .52, .10, '#7B2C55')], 5, -8); candle(1.62, .32, .135, .22, '#F6DDD3', z)
    cup(-1.72, .22, 0, .92, '#F6DDD3' if NIGHT else '#FFFFFF'); tulips(5.72, .85, 0, .92, 5, 8, (('#F4B7C6', '#D8527F'), ('#FFE3E6', '#F0A3BA')), '#F0CDC4')
    for i in range(7): token(-.96 + i * .32, .12, .135, i < 5, (i - 3) * -1.5)
    if NIGHT: fairy(2.60, WY - .12, 62, x0=-6.4, x1=6.4, sag=.15, swags=7)

wall_(); props(); words(); lights(); D = 21; camera(FW, ZB + FH / 2, 4.2, D, .1, 7)
_c = _b.split('bpy.ops.render.render')[0]; exec(compile(_c, 'settings', 'exec'))
S.render.resolution_x = WPX; S.render.resolution_y = WPX // 4; bpy.ops.render.render(write_still=True)
