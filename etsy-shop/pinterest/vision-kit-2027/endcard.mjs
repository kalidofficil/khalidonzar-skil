// The band at the end of the video pins, transparent PNG: node endcard.mjs out.png
import fs from 'fs';
import { open } from '../../black-girl-vision-board-2027/build.mjs';
import { C, css } from './paper.mjs';
const b = await open(), pg = await b.newPage({ viewport: { width: 1080, height: 1620 } }), f = '/tmp/endcard.html';
fs.writeFileSync(f, `<!doctype html><meta charset=utf8><style>${css()}html,body{margin:0;background:transparent}</style><div style="position:absolute;left:0;right:0;bottom:120px;height:420px;background:${C.wine};box-shadow:0 0 60px rgba(40,5,10,.5)"></div><div style="position:absolute;left:0;right:0;bottom:138px;height:384px;box-sizing:border-box;border-top:3px solid ${C.champ};border-bottom:3px solid ${C.champ};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center"><div style="font:900 118px/.98 Bodoni;color:${C.cream};letter-spacing:-.02em">Black Girl</div><div style="font:900 86px/1.05 Bodoni;color:#E8C67E;letter-spacing:-.015em">Vision Board Kit 2027</div><div style="font:500 38px/1.2 Jost;color:${C.pink};margin-top:24px">216 pictures, 657 stickers, 1,510 words &amp; affirmations</div></div>`);
await pg.goto('file://' + f); await pg.evaluate(() => Promise.all([...document.fonts].map((x) => x.load()))); await pg.screenshot({ path: process.argv[2], omitBackground: true }); await b.close();
