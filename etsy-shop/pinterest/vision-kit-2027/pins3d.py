# 3D scenes of the 30 vision board pins (2:3), in the world of the kit's own listing photos. Built and lit in Blender Cycles from code.
#   python pins3d.py <assets> <scene> <out.png> [width] [samples] [json options]
# <assets> = pages, boards and cut pieces of the kit made by ../../black-girl-vision-board-2027/scene3d/assets.mjs, plus pc/ = the paper pieces from pieces.mjs
import os, sys
PINS = os.path.dirname(os.path.abspath(__file__)); KIT = os.path.join(PINS, '../../black-girl-vision-board-2027')
WP = os.path.join(KIT, 'scene3d/world.py'); __file__ = WP; _w = open(WP).read().split("if SCENE != 'none':")[0]; exec(compile(_w, 'kit world', 'exec'))
exec(open(os.path.join(KIT, 'scene3d/scenes.py')).read()); KEEP = set(SCENES)
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
def shift(o, dx=0, dy=0, dz=0): o.location.x += dx; o.location.y += dy; o.location.z += dz; return o
_font = {}
def foil(ch, loc, h, color='#C98B2B', rot=(0, 0, 0), font='nu', fat=.3, parent=None, rough=.16, seed=1, metal=1.0, px=420):
    """A foil balloon in the shape of a letter or digit: blown up from the outline, with a flat welded seam and small folds along it."""
    key = (ch, font, fat, seed)
    if key not in _font:
        f = ImageFont.truetype(f'{A}/{font}.ttf', px); x0, y0, x1, y1 = f.getbbox(ch); P = 60; im = Image.new('L', (x1 - x0 + 2 * P, y1 - y0 + 2 * P)); ImageDraw.Draw(im).text((P - x0, P - y0), ch, 255, font=f, stroke_width=round(px * .02), stroke_fill=255)
        a = cv2.GaussianBlur(np.asarray(im).astype('f4'), (0, 0), px * .012) > 127; sd = cv2.distanceTransform(a.astype('u1'), cv2.DIST_L2, 5) - cv2.distanceTransform((~a).astype('u1'), cv2.DIST_L2, 5); sd = cv2.GaussianBlur(sd, (0, 0), 1.6)
        # folds: a wave along the outline that dies out toward the middle
        cs, _ = cv2.findContours(a.astype('u1'), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE); s = np.zeros(a.shape, 'f4'); pts, ln = [], []
        for c in cs: c = c[:, 0, :]; pts.append(c); ln.append(np.cumsum(np.r_[0, np.hypot(*np.diff(c, axis=0).T)]))
        from mathutils import kdtree
        kd = kdtree.KDTree(sum(len(p) for p in pts)); L = np.concatenate(ln); i = 0
        for p in pts:
            for q in p: kd.insert((q[0], q[1], 0), i); i += 1
        kd.balance(); st = 3; H, W = a.shape; ys, xs = np.arange(0, H, st), np.arange(0, W, st); D = sd[ys][:, xs]; S_ = np.zeros_like(D); rnd = np.random.RandomState(seed); ph = rnd.rand(4) * 6.28
        for jj, y in enumerate(ys):
            for ii, x in enumerate(xs):
                if D[jj, ii] > -st * 1.5: S_[jj, ii] = L[kd.find((float(x), float(y), 0))[1]]
        R0 = px * fat * .5; rim = px * .018; d = np.clip(D - rim, 0, None); T = np.sqrt(np.clip(1 - (1 - np.clip(d / R0, 0, 1)) ** 2, 0, 1)) * R0 * .92; T = cv2.GaussianBlur(T, (0, 0), 1.2)
        w = np.abs(np.sin(S_ / px * 34 + ph[0] + 1.3 * np.sin(S_ / px * 7 + ph[1]))) ** .7; fall = np.exp(-d / (R0 * .34)) * np.clip(d / (R0 * .06), 0, 1); amp = .5 + .5 * np.sin(S_ / px * 5 + ph[2]) ** 2; T = T - w * fall * amp * R0 * .13
        gy, gx = np.gradient(D); n = np.hypot(gx, gy) + 1e-6; ok = D > 0; X = np.tile(xs, (len(ys), 1)).astype('f4'); Y = np.tile(ys[:, None], (1, len(xs))).astype('f4'); near = ~ok & (D > -st * 1.5); X[near] += (-D * gx / n)[near]; Y[near] += (-D * gy / n)[near]; use = ok | near
        me = bpy.data.meshes.new('foil' + ch); k = 1 / (y1 - y0); idx = -np.ones(D.shape, int); V = []; F = []
        cx, cy = (x0 + x1) / 2 - x0 + P, (y1 - y0) / 2 + P
        for sg in (-1, 1):
            id_ = -np.ones(D.shape, int); jj, ii = np.nonzero(use); base = len(V)
            for q, (j, i) in enumerate(zip(jj, ii)): id_[j, i] = base + q; V.append(((X[j, i] - cx) * k, sg * (T[j, i] if ok[j, i] else 0) * k + sg * .002, -(Y[j, i] - cy) * k))
            for j in range(D.shape[0] - 1):
                for i in range(D.shape[1] - 1):
                    q = [id_[j, i], id_[j + 1, i], id_[j + 1, i + 1], id_[j, i + 1]]
                    if min(q) >= 0 and (ok[j:j + 2, i:i + 2]).any(): F.append(q if sg < 0 else q[::-1])
        me.from_pydata(V, [], F); me.validate(); me.update(); _font[key] = (me, (x1 - x0) * k)
    me, w = _font[key]; me = me.copy(); me.materials.clear(); g = empty(loc, tuple(R(a) for a in rot), parent); o = obj('foil', me, mat('foil' + color + str(rough), color, rough, metal, coat=.3), smooth=True, parent=g); o.scale = (h,) * 3; return g, w * h
def ribbon(p, L, color='#C9A45C', r=.012, seed=1, wob=.12):
    rnd = random.Random(seed); a, b = rnd.random() * 6, rnd.random() * 6; tube([(p[0] + wob * t * math.sin(5 * t + a), p[1] + wob * t * math.sin(4 * t + b) + .02, p[2] - L * t) for t in [i / 40 for i in range(41)]], r, mat('rib' + color, color, .4, .3))
def envmap(strength=1.0):
    """A soft studio around the scene, only seen in shiny things."""
    W = S.world; n, l = W.node_tree.nodes, W.node_tree.links; bg = n['Background']; tc = n.new('ShaderNodeTexCoord'); sp = n.new('ShaderNodeSeparateXYZ'); ra = n.new('ShaderNodeValToRGB'); ra.color_ramp.elements[0].position = .42; ra.color_ramp.elements[0].color = rgb('#7A5A4C'); ra.color_ramp.elements[1].position = .7; ra.color_ramp.elements[1].color = rgb('#FFF4E6')
    e = ra.color_ramp.elements.new(.5); e.color = rgb('#D9B9A6'); mp = n.new('ShaderNodeMapRange'); mp.inputs[1].default_value = -1; l.new(tc.outputs['Generated'], sp.inputs[0]); l.new(sp.outputs[2], mp.inputs[0]); l.new(mp.outputs[0], ra.inputs[0]); mix = n.new('ShaderNodeMixShader'); lp = n.new('ShaderNodeLightPath'); g2 = n.new('ShaderNodeBackground'); g2.inputs[1].default_value = strength; l.new(ra.outputs[0], g2.inputs[0]); l.new(lp.outputs['Is Glossy Ray'], mix.inputs[0]); l.new(bg.outputs[0], mix.inputs[1]); l.new(g2.outputs[0], mix.inputs[2]); l.new(mix.outputs[0], n['World Output'].inputs[0])
for k in list(SCENES): del SCENES[k]
exec(open(os.path.join(PINS, 'scenes.py')).read())
SCENES[SCENE]()
c_ = S.camera.data; c_.sensor_fit = 'HORIZONTAL'
_b = _b.replace('WPX * 3 // 4', "round(WPX * OPT.get('ar', 1.5))"); exec(compile(_b, 'render', 'exec'))
