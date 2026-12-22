// Luxury listing photos: Higgsfield AI backgrounds (bg/lux-*.jpg, empty scenes, no books) + the REAL journal pages placed on top.
//   SAMPLE=1 node build.mjs ivory letter && SAMPLE=1 node build.mjs noir letter && node build.mjs
//   node make_lux_photos.mjs   -> listing-photos/L*.jpg (3000 x 2250)
// The backgrounds are AI-generated: keep the AI disclosure in the listing.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = fileURLToPath(new URL('./', import.meta.url));
const SHOTS = HERE + 'shots/', OUT = HERE + 'listing-photos/';
mkdirSync(SHOTS, { recursive: true });
const W = 1500, H = 1125;
const FD = HERE + '../adhd-budget-app/src/fonts/';
const woff = (f) => `url(data:font/woff2;base64,${readFileSync(FD + f).toString('base64')}) format('woff2')`;
const PDF = { em: 'samples/QuietWins-Book-Review-Journal-Luxury-Emerald-Gold-US-Letter.pdf', iv: 'samples/QuietWins-Book-Review-Journal-Luxury-Emerald-Gold-US-Letter.pdf', no: 'samples/QuietWins-Book-Review-Journal-Luxury-Navy-Gold-US-Letter.pdf',
  ivb: 'dist/QuietWins-Book-Review-Journal-Luxury-Emerald-Gold-US-Letter.pdf' };
const img = (k, p) => {
  const f = `${SHOTS}${k}-${p}.png`;
  if (!existsSync(f)) execFileSync('pdftoppm', ['-r', '160', '-png', '-singlefile', '-f', String(p), '-l', String(p), HERE + PDF[k], f.slice(0, -4)]);
  return `data:image/png;base64,${readFileSync(f).toString('base64')}`;
};
const bg = (n) => `data:image/jpeg;base64,${readFileSync(`${HERE}bg/lux-${n}.jpg`).toString('base64')}`;

const CSS = `
@font-face{font-family:Fraunces;font-weight:600;src:${woff('fraunces-latin-600-normal.woff2')}}
@font-face{font-family:Fraunces;font-style:italic;font-weight:600;src:url(data:font/woff2;base64,${readFileSync(HERE + 'fonts/fraunces-latin-600-italic.woff2').toString('base64')}) format('woff2')}
@font-face{font-family:Nunito;font-weight:800;src:${woff('nunito-latin-800-normal.woff2')}}
*{box-sizing:border-box;margin:0;padding:0}
body{width:${W}px;height:${H}px;overflow:hidden;position:relative;font-family:Nunito,sans-serif}
.bg{position:absolute;inset:0;background-size:cover;background-position:center}
.sheet{position:absolute;box-shadow:0 1px 2px rgba(0,0,0,.18),0 14px 22px -8px rgba(40,25,10,.35),0 40px 70px -30px rgba(40,25,10,.45)}
.sheet img{display:block;width:100%;height:100%}
.sheet:after{content:'';position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.10),transparent 40%,rgba(0,0,0,.05))}
.tag{position:absolute;z-index:30;text-align:center;padding:16px 34px;background:rgba(255,253,248,.88);border:1.2px solid #B8955C;outline:1px solid rgba(184,149,92,.5);outline-offset:4px}
.tag small{display:block;font-size:13px;font-weight:800;letter-spacing:5px;text-transform:uppercase;color:#9A7A45}
.tag b{display:block;font-family:Fraunces,serif;font-weight:600;font-size:40px;color:#221C16;margin-top:4px}
.tag b i{color:#A9824A}
.tag.dark{background:rgba(18,16,14,.82);border-color:#CDA968}.tag.dark b{color:#F2E9DA}.tag.dark b i{color:#CDA968}.tag.dark small{color:#CDA968}

.seal{position:absolute;z-index:40;width:190px;height:190px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;
  background:radial-gradient(circle at 35% 30%,#F6E3AE,#D2AE68 45%,#9C7633 100%);box-shadow:0 10px 24px rgba(0,0,0,.45),inset 0 0 0 6px rgba(255,255,255,.18),inset 0 0 0 9px rgba(120,90,40,.5)}
.seal b{font-family:Fraunces,serif;font-weight:600;font-size:74px;line-height:.9;color:#2A2010}
.seal small{font-size:17px;font-weight:800;letter-spacing:4px;text-transform:uppercase;color:#2A2010;margin-top:4px}
.plaque{position:absolute;z-index:40;text-align:center;padding:22px 54px 24px;background:linear-gradient(180deg,rgba(14,12,10,.86),rgba(14,12,10,.80));border:1.5px solid #CDA968;outline:1px solid rgba(205,169,104,.55);outline-offset:6px}
.plaque small{display:block;font-size:17px;font-weight:800;letter-spacing:7px;text-transform:uppercase;color:#CDA968}
.plaque b{display:block;font-family:Fraunces,serif;font-weight:600;font-size:62px;line-height:1.05;color:#F4ECD8;margin:6px 0 4px}
.plaque b i{color:#D8B46E}
.plaque span{display:block;font-size:16px;font-weight:800;letter-spacing:3px;text-transform:uppercase;color:#E9DFC9;opacity:.85}
.plaque.light{background:rgba(255,252,245,.9);border-color:#A9824A}.plaque.light b{color:#1C1712}.plaque.light b i{color:#A57C3F}.plaque.light span{color:#4A3F33}.plaque.light small{color:#9A7A45}
`;
const sheet = (src, x, y, w, rot = 0, z = 5, extra = '') => `<div class="sheet" style="left:${x}px;top:${y}px;width:${w}px;height:${w * 1.294}px;transform:${extra}rotate(${rot}deg);z-index:${z}"><img src="${src}"></div>`;
const tag = (x, y, small, big, dark = '') => `<div class="tag ${dark}" style="left:${x}px;top:${y}px">${small ? `<small>${small}</small>` : ''}<b>${big}</b></div>`;

const seal = (x, y) => `<div class="seal" style="left:${x}px;top:${y}px"><b>93</b><small>pages</small></div>`;
const plaque = (x, y, w, big, line, light = '') => `<div class="plaque ${light}" style="left:${x}px;top:${y}px;width:${w}px"><small>Luxury edition</small><b>${big}</b><span>${line}</span></div>`;
const PHOTOS = [
  ['T1-thumb-velvet', 4, () => `<div class="bg" style="background-image:url(${bg(4)})"></div>` +
    sheet(img('em', 24), 700, 120, 470, 7, 4) + sheet(img('em', 9), 260, 140, 450, -8, 5) + sheet(img('ivb', 1), 470, 70, 560, 0, 7) +
    seal(1120, 70) + plaque(330, 845, 840, 'Book Review <i>Journal</i>', 'Printable &amp; digital · A4 · A5 · US Letter')],
  ['T2-thumb-library', 5, () => `<div class="bg" style="background-image:url(${bg(5)})"></div>` +
    `<div style="position:absolute;inset:0;perspective:1800px">` +
    sheet(img('no', 1), 430, 470, 380, -10, 6, 'rotateX(48deg) ') + sheet(img('em', 1), 800, 480, 380, 6, 6, 'rotateX(48deg) ') + `</div>` +
    plaque(90, 70, 700, 'Book Review <i>Journal</i>', 'Emerald &amp; gold · Navy &amp; gold') + seal(1230, 440)],
  ['T3-thumb-marble', 6, () => `<div class="bg" style="background-image:url(${bg(6)})"></div>` +
    sheet(img('no', 1), 330, 150, 470, -7, 5) + sheet(img('ivb', 1), 700, 140, 470, 6, 6) +
    seal(1080, 90) + plaque(290, 860, 920, 'Two colours of <i>gold</i>', 'Emerald &amp; gold · Navy &amp; gold · 93 pages each')],
  ['T4-thumb-leather', 7, () => `<div class="bg" style="background-image:url(${bg(7)})"></div>` +
    sheet(img('em', 5), 300, 300, 420, -6, 4) + sheet(img('em', 24), 900, 300, 420, 6, 4) + sheet(img('ivb', 1), 565, 265, 460, 0, 7) +
    plaque(370, 22, 760, 'Book Review <i>Journal</i>', '30 reviews · challenges · bingo · 12 monthly logs', 'light')],

  ['L1-luxury-marble', 0, () => `<div class="bg" style="background-image:url(${bg(0)})"></div>` +
    sheet(img('iv', 1), 300, 150, 450, -5, 5) + sheet(img('iv', 24), 800, 200, 440, 5, 6) +
    tag(330, 965, 'Luxury edition included', 'Emerald &amp; <i>Gold</i>')],
  ['L2-luxury-noir', 1, () => `<div class="bg" style="background-image:url(${bg(1)})"></div>` +
    sheet(img('no', 1), 150, 250, 410, -5, 5) + sheet(img('no', 9), 610, 265, 410, 4, 6) +
    tag(170, 70, 'Luxury edition included', 'Navy &amp; <i>Gold</i>', 'dark')],
  ['L3-luxury-linen', 2, () => `<div class="bg" style="background-image:url(${bg(2)})"></div>` +
    sheet(img('iv', 5), 300, 290, 460, -3, 5) + sheet(img('iv', 12), 745, 285, 460, 2, 6) + tag(590, 110, '', 'Reading <i>challenges</i>')],
  ['L4-luxury-nook', 3, () => `<div class="bg" style="background-image:url(${bg(3)})"></div>` +
    `<div style="position:absolute;inset:0;perspective:1600px">` +
    sheet(img('iv', 1), 470, 470, 290, -14, 5, 'rotateX(56deg) ') + sheet(img('iv', 24), 760, 470, 310, -6, 6, 'rotateX(56deg) ') + `</div>`],
];
const only = process.argv.slice(2);
const browser = await chromium.launch();
const pg = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
for (const [name, bgi, fn] of PHOTOS) {
  if (only.length && !only.some((o) => name.startsWith(o))) continue;
  if (!existsSync(`${HERE}bg/lux-${bgi}.jpg`)) { console.log('  skip', name, '(no background yet)'); continue; }
  const tmp = OUT + '_tmp.html';
  writeFileSync(tmp, `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${fn()}</body></html>`);
  await pg.goto('file://' + tmp); await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: OUT + name + '.jpg', type: 'jpeg', quality: 92 });
  console.log('  ', name);
}
rmSync(OUT + '_tmp.html', { force: true });
await browser.close();
