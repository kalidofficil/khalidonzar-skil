# keys3d.py <svg dir> <out dir> [which...]: the twelve keys and the year in 3D gold, transparent background
import bpy, sys, math, os
svg, out = sys.argv[1], sys.argv[2]; which = sys.argv[3:]
os.makedirs(out, exist_ok=True)
try: bpy.ops.preferences.addon_enable(module='io_curve_svg')
except Exception as e: print('addon', e)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    try: bpy.ops.preferences.addon_enable(module='io_curve_svg')
    except Exception as e: print(e)
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = 40; s.cycles.use_denoising = True; s.render.film_transparent = True; s.render.threads_mode = 'FIXED'; s.render.threads = 2
    s.view_settings.view_transform = 'Standard'; s.render.image_settings.color_mode = 'RGBA'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.55, .46, .40, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55
    def area(loc, size, e, col=(1, .95, .88)):
        l = bpy.data.lights.new('a', 'AREA'); l.energy = e; l.size = size; l.color = col; o = bpy.data.objects.new('a', l); o.location = loc; s.collection.objects.link(o)
        import mathutils; o.rotation_euler = (mathutils.Vector((0, 0, 0)) - mathutils.Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    area((-1.2, 2.2, 6), 2.6, 330); area((-3, 4, 5), 1.4, 260); area((4, 1, 4), 1.2, 160); area((0, -5, 3), 3, 90, (1, .8, .75)); area((-5, -1, 1.5), 1, 90)
    return s
def mat(name, col, metal, rough, coat=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat
    t = m.node_tree; n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1.5; n.inputs['Detail'].default_value = 3; q = t.nodes.new('ShaderNodeBump'); q.inputs['Strength'].default_value = .22; q.inputs['Distance'].default_value = .18; g = t.nodes.new('ShaderNodeTexCoord'); t.links.new(g.outputs['Window'] if False else g.outputs['Object'], n.inputs['Vector']); mp = t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (SC,) * 3; t.links.new(g.outputs['Object'], mp.inputs['Vector']); t.links.new(mp.outputs['Vector'], n.inputs['Vector']); t.links.new(n.outputs['Fac'], q.inputs['Height']); t.links.new(q.outputs['Normal'], b.inputs['Normal']); return m
def shoot(s, objs, f, tilt=0):
    dg = bpy.context.evaluated_depsgraph_get(); import mathutils
    P = [o.matrix_world @ mathutils.Vector(c) for o in objs for c in o.bound_box]; mn = [min(p[i] for p in P) for i in range(3)]; mx = [max(p[i] for p in P) for i in range(3)]
    c = [(a + b) / 2 for a, b in zip(mn, mx)]; W, H = mx[0] - mn[0], mx[1] - mn[1]
    cam = bpy.data.cameras.new('c'); cam.lens = 60; D = max(W, H) * 1.06 * 60 / 36; o = bpy.data.objects.new('c', cam); o.location = (c[0], c[1], mx[2] + D); s.collection.objects.link(o); s.camera = o
    k = 620 / max(W, H) / 1.06; s.render.resolution_x = int(W * k * 1.06) + 8; s.render.resolution_y = int(H * k * 1.06) + 8; s.render.filepath = f; bpy.ops.render.render(write_still=True)
GOLD = (.86, .58, .24); SC = 1.6
for n in which:
    s = reset()
    if n.startswith('k'):
        i = int(n[1:]); SC = 60; bpy.ops.import_curve.svg(filepath=f'{svg}/{i}.svg'); objs = [o for o in bpy.data.objects if o.type == 'CURVE']; m = mat('g', GOLD, 1, .2)
        import re
        W = []; grp = None
        for t in re.finditer(r'<(/?)(g|path|circle|rect|ellipse)([^>]*)>', open(f'{svg}/{i}.svg').read()):
            if t[2] == 'g': grp = None if t[1] else t[3]; continue
            at = t[3] if 'fill=' in t[3] or not grp else grp; sw = re.search(r'stroke-width="([\d.]+)"', at); W.append(float(sw[1]) if 'fill="none"' in at and sw else 0)
        print(len(W), len(objs), W)
        for q, o in enumerate(objs):
            c = o.data; c.dimensions = '2D'; c.fill_mode = 'BOTH'; big = 1 / .06; c.extrude = .0009 + q * .00006; c.bevel_depth = .0009; c.offset = -.00062; c.bevel_resolution = 4; o.scale = (60, 60, 60)
            if q < len(W) and W[q]: c.dimensions = '3D'; c.extrude = 0; c.offset = 0; c.bevel_depth = W[q] / 2 * .000264583; c.bevel_resolution = 6
            c.materials.clear(); c.materials.append(m)
            o.location = (o.location.x * 60, o.location.y * 60, 0)
        bpy.context.view_layer.update(); shoot(s, objs, f'{out}/key-{i + 1:02d}.png')
    else:
        word, col = n.split(':'); SC = .45; font = bpy.data.fonts.load('/tmp/claude-0/s/543757155411/scratchpad/bl/fr.ttf'); c = bpy.data.curves.new('t', 'FONT'); c.body = word; c.font = font; c.size = 2; c.extrude = .12; c.bevel_depth = .055; c.bevel_resolution = 6; c.space_character = 1.06; o = bpy.data.objects.new('t', c); s.collection.objects.link(o)
        c.materials.append(mat('t', *{'gold': (GOLD, 1, .3), 'wine': ((.22, .008, .025), .8, .3, .15), 'blush': ((.86, .48, .42), .85, .26, .3)}[col])); bpy.context.view_layer.update(); shoot(s, [o], f'{out}/{word}-{col}.png')
    print('done', n, flush=True)
