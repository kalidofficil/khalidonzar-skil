# The 3D rooms for the listing photos and the film plates. python world.py <assets> <scene> <out.png> [width] [samples] [json options]
# Uses the room tools of the first vision board kit, our own rooms are in rooms.py. 1 unit = 10 cm.
# <assets>: b0-b3.jpg = the finished boards, p/ = page previews, c/ = stickers (PNG), ph/ = pictures of the kit, s/ = the same, small, *.ttf = fonts
import os
MINE = os.path.dirname(os.path.abspath(__file__)); K = os.path.join(MINE, '../../black-girl-vision-board-2027/scene3d/world.py')
s = open(K).read().replace("exec(open(ME + '/scenes.py').read()); SCENES[SCENE]()", "exec(open(ME + '/scenes.py').read()); exec(open(MINE + '/rooms.py').read()); SCENES[SCENE]()"); __file__ = K; exec(compile(s, 'kit', 'exec'))
