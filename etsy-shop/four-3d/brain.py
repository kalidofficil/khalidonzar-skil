# A round pink brain for the ADHD planner: a sphere with soft winding folds, a gap in the middle and a smooth spot for the face.   python brain.py <assets>
import sys, math, numpy as np, bpy, bmesh
from mathutils import noise, Vector
A = sys.argv[1]; bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=7, radius=1); P = np.array([v.co[:] for v in bm.verts]); F = np.array([[v.index for v in f.verts] for f in bm.faces], 'i4')
def sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
N = np.empty(len(P)); W = np.empty(len(P))
for i, (x, y, z) in enumerate(P):
    ax = abs(x); w = noise.noise(Vector((ax * 1.6 + 7, y * 1.6, z * 1.6))) * .55; q = Vector((ax * 2.5 + w + 3, y * 2.5 - w, z * 2.5 + w * .6)); N[i] = noise.noise(q); W[i] = noise.noise(q * 2 + Vector((9, 1, 4)))
x, y, z = P.T; g = np.exp(-(N / .055) ** 2) * .075; bulge = np.minimum(np.abs(N), .35) * .16                       # the folds run where the noise crosses zero
face = sm(.62, .30, np.hypot(x / 1.15, (z + .10) / .72)) * (y < 0)                                                     # smooth here
fis = np.exp(-(x / .055) ** 2) * .13 * (1 - face) * sm(-.75, -.2, z)                                                   # the gap between the two halves
r = 1 - (g * (1 - .96 * face)) + bulge * (1 - face) + .05 * face - fis
V = P * r[:, None]; V[:, 0] *= 1.12; V[:, 1] *= .98; low = V[:, 2] < 0; V[low, 2] *= .74; V[:, 2] *= .92; V[:, 0] *= 1 - .06 * sm(0, -.8, V[:, 2])
V *= .5; V[:, 2] -= V[:, 2].min(); print(V.min(0), V.max(0), len(V)); np.savez_compressed(f'{A}/bal/brain.npz', v=V.astype('f4'), f=F)
