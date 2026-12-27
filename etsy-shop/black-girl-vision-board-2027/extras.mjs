// node extras.mjs -> dist/extras: sticker PNGs (378 drawn, all photo stickers) and 12 phone wallpapers (1290 x 2796), then dist/extras.zip with the ink-saver PDF.
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { C, css, photo, key, arch, tones, has, HERE } from './design.mjs';
import { NAMES, sticker } from './art.mjs';
import { ROOMS } from './rooms.mjs';
import { open } from './build.mjs';
const out = path.join(HERE, 'dist/extras-v3'); ['stickers-png/drawn', 'stickers-png/photo', 'phone-wallpapers'].forEach((d) => fs.mkdirSync(path.join(out, d), { recursive: true }));
const b = await open(), page = async (html, w, h, scale = 1) => { const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale }); const f = path.join(HERE, `dist/.x${Math.random().toString(36).slice(2)}.html`); fs.writeFileSync(f, `<!doctype html><meta charset="utf-8"><style>${css()}html,body{background:transparent!important;margin:0}</style>${html}`); await p.goto('file://' + f); fs.unlinkSync(f); await p.evaluate(() => document.fonts.ready); return p; };
await Promise.all(['wine', 'caramel', 'cocoa'].map(async (w) => { const p = await page(`<div style="display:grid;grid-template-columns:repeat(6,200px)">${NAMES.map((n) => `<div class="s" style="width:200px;height:200px;display:flex;align-items:center;justify-content:center">${sticker(n, w, 190)}</div>`).join('')}</div>`, 1200, 200 * Math.ceil(NAMES.length / 6), 2.5); const e = await p.$$('.s'); for (let i = 0; i < e.length; i++) await e[i].screenshot({ path: path.join(out, 'stickers-png/drawn', `${w}-${NAMES[i]}.png`), omitBackground: true }); await p.close(); }));
const no = (i) => String(i + 1).padStart(2, '0'), ready = ROOMS.filter((_, i) => has(`${no(i)}-1`)).length;
// the clock of a lock screen sits in the top third, so that part stays plain
await Promise.all(ROOMS.map(async (o, i) => { const [bg, fg] = tones(o.bg)[0], T = tones(o.bg), line = [C.wine, C.cocoa, C.caramel, C.olive, C.rose].includes(bg) ? C.champ : C.gold; const p = await page(`<div style="width:430px;height:932px;background:${bg};color:${fg};position:relative;text-align:center"><div style="position:absolute;left:42px;top:262px">${arch(3.6, 4.9, photo(`${no(i)}-1`, 'The door', [T[2][0], T[3][0], T[2][1]]), line)}</div><div style="position:absolute;left:0;right:0;top:772px;font:900 ${o.room.length > 15 ? 32 : 38}px/1 Bodoni">${o.room}</div><div style="position:absolute;left:0;right:0;top:816px;font:italic 500 17px Bodoni">${o.m} 2027</div></div>`, 430, 932, 3); await p.screenshot({ path: path.join(out, 'phone-wallpapers', `${no(i)}-${o.m.toLowerCase()}.jpg`), type: 'jpeg', quality: 76 }); await p.close(); }));
await b.close();
// 56 colours are plenty for flat stickers, and the files become five times smaller. PY = a python with Pillow and oxipng (oxipng takes another tenth away)
execFileSync(process.env.PY || 'python3', ['-c', `import sys,glob
from PIL import Image
try: import oxipng
except ImportError: oxipng=None
for f in glob.glob(sys.argv[1]+'/*.png'):
  Image.open(f).convert('RGBA').quantize(56,method=Image.Quantize.FASTOCTREE,dither=0).save(f,optimize=True)
  if oxipng: oxipng.optimize(f,f,level=2,strip=oxipng.StripChunks.safe())`, path.join(out, 'stickers-png/drawn')]);
// photo stickers: one folder per theme
for (const s of JSON.parse(fs.readFileSync(path.join(HERE, 'stickers/list.json'), 'utf8'))) { const d = path.join(out, 'stickers-png/photo', s.group === 'gold' ? 'Gold keys and words' : s.theme); fs.mkdirSync(d, { recursive: true }); fs.copyFileSync(path.join(HERE, 'stickers/png', s.file + '.png'), path.join(d, s.file + '.png')); }
execFileSync('python3', ['-c', `import zipfile,os,sys
d=sys.argv[1]; z=zipfile.ZipFile(os.path.join(d,'extras.zip'),'w',zipfile.ZIP_DEFLATED,compresslevel=6)
for f in ('extra-ink-saver-words-and-cards.pdf',): z.write(os.path.join(d,f),f[6:])
for r,_,fs in os.walk(os.path.join(d,'extras-v3')):
  for f in sorted(fs): z.write(os.path.join(r,f),os.path.relpath(os.path.join(r,f),os.path.join(d,'extras-v3')))
z.close(); print(len(z.namelist()),'files',round(os.path.getsize(os.path.join(d,'extras.zip'))/1e6,1),'MB')`, path.join(HERE, 'dist')], { stdio: 'inherit' });
console.log('door pictures ready', ready, 'of 12');
