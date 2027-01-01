# 3D room for the listing photo and the video plate. python world.py <assets> home <out.png> [width] [samples] [json options]
# Uses the room tools of the first vision board kit. <assets>/b0.jpg b1.jpg b2.jpg = the three finished boards, 21.9 x 20 in. 1 unit = 10 cm.
import os
K = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../black-girl-vision-board-2027/scene3d/world.py')
MY = '''
if OPT.get('tall'): _b = _b.replace('WPX * 3 // 4', 'WPX * 5 // 4')
SCENES = {}
def home():
    g = '#27493A'
    box('wall', (60, .2, 40), mat('wall', OPT.get('wall', g), .9, bump=(1.6, .22, .05)), (0, .13, 5), .001)
    box('top', (16, 2.5, .34), mat('wood', '#5B3A24', .45, bump=(4, .18, .02), coat=.18), (0, -1.25, -.17), .03)
    w, h = 5.56, 5.08; f = mat('frame', '#3A2416', .42, bump=(5, .2, .02), coat=.2)
    z = 3.55
    for x, zz, a, b in ((0, h / 2 + .13, w + .52, .26), (0, -h / 2 - .13, w + .52, .26), (-w / 2 - .13, 0, .26, h), (w / 2 + .13, 0, .26, h)): box('frame', (a, .24, b), f, (x, -.1, z + zz), .02)
    slab('mount', w + .06, h + .06, .005, .0, .02, mat('mount', '#F7EEDF', .85), .002, empty((0, 0, z))); paper(f"b{OPT.get('b', 0)}.jpg", (0, -.03, z), w, h, (0, 0, 0), .01)
    t = books(-3.5, -1.15, 0, [(1.9, 1.35, .3, '#9C4E27'), (1.75, 1.25, .24, '#E3CFAB'), (1.6, 1.15, .28, '#1E3D2D')], 4, 6); candle(-3.5, -1.2, .3, .5, '#C99F55', t)
    olive(3.75, -1.0, 0, .72, 5, 7, '#2F1D13'); m = mat('brass', '#C99F55', .3, .9)
    lathe('bowl', [(0, 0), (.3, .02), (.62, .22), (.7, .42), (.66, .42), (.58, .25), (.28, .07), (0, .06)], m, (1.55, -1.45, 0))
    lamp(1000, 380, 260, .42, (1, .94, .86)); window_sun((-1.2, 0, 3.9), e=OPT.get('sun', 2.6)); camera(OPT.get('fw', 9.3), OPT.get('mid', 3.9), 3.9, 17, 1.0, 9); S.camera.data.sensor_fit = 'HORIZONTAL'
SCENES['home'] = home
'''
s = open(K).read().replace("exec(open(ME + '/scenes.py').read()); SCENES[SCENE]()", 'exec(MY); SCENES[SCENE]()'); __file__ = K; exec(compile(s, 'kit', 'exec'))
