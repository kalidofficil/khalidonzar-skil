# Solid 3D letters with a clear background, for the thumbnail, the photos and the films.
#   python letters.py <font.ttf> <gold|cream> <text> <out.png> [width px] [samples] [letter spacing]
import bpy, sys, math
from mathutils import Vector
FONT, LOOK, TEXT, OUT = sys.argv[1:5]; WPX = int(sys.argv[5]) if len(sys.argv) > 5 else 1200; SMP = int(sys.argv[6]) if len(sys.argv) > 6 else 48; SP = float(sys.argv[7]) if len(sys.argv) > 7 else 1
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; C = S.collection
def lin(h): h = h.lstrip('#'); return [((int(h[i:i + 2], 16) / 255 + .055) / 1.055) ** 2.4 for i in (0, 2, 4)] + [1]
cu = bpy.data.curves.new('t', 'FONT'); cu.body = TEXT; cu.font = bpy.data.fonts.load(FONT); cu.space_character = SP; cu.extrude = .085; cu.bevel_depth = .016; cu.bevel_resolution = 4; cu.resolution_u = 24; cu.offset = -.006
o = bpy.data.objects.new('t', cu); C.objects.link(o); o.rotation_euler = (math.radians(90), 0, 0); bpy.context.view_layer.update()
m = bpy.data.materials.new('m'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; cu.materials.append(m); nt = m.node_tree
if LOOK == 'gold': b.inputs['Base Color'].default_value = lin('#F0CB8C'); b.inputs['Metallic'].default_value = 1; b.inputs['Roughness'].default_value = .2
else: b.inputs['Base Color'].default_value = lin('#FBF1DF'); b.inputs['Roughness'].default_value = .38; b.inputs['Coat Weight'].default_value = .25
bb = [o.matrix_world @ Vector(c) for c in o.bound_box]; x0, x1 = min(v.x for v in bb), max(v.x for v in bb); z0, z1 = min(v.z for v in bb), max(v.z for v in bb); cx, cz, w, h = (x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0
if LOOK == 'gold':  # a very fine brushed surface
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 9; n.inputs['Detail'].default_value = 3; r = nt.nodes.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value = .16; r.inputs['To Max'].default_value = .3; nt.links.new(n.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs['Roughness'])
    # the fronts are bent a little like a cushion (only in the light), so the gold runs from bright to dark inside each letter
    ge = nt.nodes.new('ShaderNodeNewGeometry'); se = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(ge.outputs['Position'], se.inputs[0]); mr = nt.nodes.new('ShaderNodeMapRange'); mr.clamp = False; mr.inputs['From Min'].default_value = z0; mr.inputs['From Max'].default_value = z1; mr.inputs['To Min'].default_value = -.36; mr.inputs['To Max'].default_value = .46; nt.links.new(se.outputs[2], mr.inputs[0])
    cb = nt.nodes.new('ShaderNodeCombineXYZ'); nt.links.new(mr.outputs[0], cb.inputs[2]); ad = nt.nodes.new('ShaderNodeVectorMath'); nt.links.new(ge.outputs['Normal'], ad.inputs[0]); nt.links.new(cb.outputs[0], ad.inputs[1]); no = nt.nodes.new('ShaderNodeVectorMath'); no.operation = 'NORMALIZE'; nt.links.new(ad.outputs[0], no.inputs[0]); nt.links.new(no.outputs[0], b.inputs['Normal'])
def area(p, size, sy, e, c=(1, .93, .82)):
    L = bpy.data.lights.new('a', 'AREA'); L.shape = 'RECTANGLE'; L.size = size; L.size_y = sy; L.energy = e; L.color = c; a = bpy.data.objects.new('a', L); C.objects.link(a); a.location = Vector(p) + Vector((cx, 0, cz)); a.rotation_euler = (Vector((cx, 0, cz)) - a.location).to_track_quat('-Z', 'Y').to_euler()
k = w / 6
g = LOOK == 'gold'
# what the front of the letters mirrors: a tall soft wall in front, dark at the foot and bright at the top
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; wn = W.node_tree; bg = wn.nodes['Background']
tc = wn.nodes.new('ShaderNodeTexCoord'); sx = wn.nodes.new('ShaderNodeSeparateXYZ'); cr = wn.nodes.new('ShaderNodeValToRGB'); wn.links.new(tc.outputs['Generated'], sx.inputs[0]); wn.links.new(sx.outputs[2], cr.inputs[0]); wn.links.new(cr.outputs[0], bg.inputs[0]); e = cr.color_ramp.elements
if g:
    for i, (p, c) in enumerate([(0, '#5A3A18'), (.16, '#B98443'), (.34, '#FFE7B0'), (.43, '#FFF2D0'), (.5, '#8F5F22'), (.6, '#D9A24C'), (.78, '#FFF6DC'), (1, '#E0B06A')]):
        x = e[i] if i < 2 else e.new(p); x.position = p; x.color = lin(c)
    bg.inputs[1].default_value = 1.15
else: e[0].color = lin('#6B5B4A'); e[1].color = lin('#FFFFFF'); bg.inputs[1].default_value = .95
area((-3 * k, -5 * k, 4 * k), 3 * k, 2 * k, (160 if g else 230) * k * k); area((4 * k, -4 * k, 2 * k), 2 * k, 3 * k, (90 if g else 110) * k * k); area((0, -6 * k, -1.5 * k), 7 * k, .5 * k, (40 if g else 20) * k * k, (1, .8, .55))
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); C.objects.link(co); S.camera = co; D = w * 2.1; co.location = (cx, -D, cz + h * .9); co.rotation_euler = (Vector((cx, 0, cz)) - co.location).to_track_quat('-Z', 'Y').to_euler(); cam.sensor_fit = 'HORIZONTAL'; cam.angle = 2 * math.atan(w * .535 / D)
R = S.render; R.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = SMP; S.cycles.use_denoising = True; R.film_transparent = True; R.resolution_x = WPX; R.resolution_y = int(WPX * (h * 1.3 / (w * 1.07))); R.image_settings.file_format = 'PNG'; R.image_settings.color_mode = 'RGBA'; S.view_settings.view_transform = 'Standard'; R.filepath = OUT; R.threads_mode = 'FIXED'; R.threads = 4
bpy.ops.render.render(write_still=True); print('ok', R.resolution_x, R.resolution_y)
