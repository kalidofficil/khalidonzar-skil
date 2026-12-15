/*
 * make_video.js: 13 s listing video per set (1440 x 1080, 30 fps, H.264), real cards rendered live.
 *   node make_video.js [critters|bloom|treats] [still]   → listing-videos/<set>.mp4
 * Scenes: hook → pencil colours a real card while the total counts up → 12 months fan in → 4 levels → end card.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const { SETS, cards } = require('./build.js');
const { CSS, place, bgFor, titleFont } = require('./make_photos.js');
const A = require('./art.js');
const OL = A.OL, VW = 1440, VH = 1080, FPS = 30, DUR = 13;

const pencilSvg = (len, col) => `<svg width="${len}" height="34" viewBox="0 0 ${len} 34" style="position:absolute;left:${-len}px;top:-17px;filter:drop-shadow(0 10px 12px rgba(50,25,15,.3))">
  <defs><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient></defs>
  <rect x="0" y="5" width="${len - 80}" height="24" rx="3" fill="${col}"/><rect x="0" y="5" width="${len - 80}" height="24" rx="3" fill="url(#pg)"/>
  <rect x="0" y="5" width="26" height="24" rx="3" fill="#E9C9B0"/><rect x="26" y="5" width="16" height="24" fill="#C9CDD3"/>
  <path d="M${len - 80} 5 L${len - 8} 15 L${len - 8} 19 L${len - 80} 29Z" fill="#F2D3A8"/><path d="M${len - 30} 12 L${len} 17 L${len - 30} 22Z" fill="${col}"/></svg>`;
const chip = (t, bg, size = 30) => `<span style="display:inline-block;background:${bg};color:#fff;font:600 ${size}px Fredoka;padding:${size * 0.4}px ${size * 0.9}px;border-radius:${size * 2}px;border:${size * 0.18}px solid #fff;box-shadow:0 10px 22px rgba(60,20,40,.22);margin:8px">${t}</span>`;

function page(k) {
  const C = cards(k), S = SETS[k], M = S.months, d = M[1][3], m2 = M[6][3], m3 = M[9][3];
  const art = (i) => { const [kind, , , , col] = M[i]; return k === 'critters' ? A.critter(kind, col) : k === 'bloom' ? A.flower(kind, col) : A.treat(kind, col); };
  const tf = titleFont(k), big = tf.replace(/\d+px/, (m) => Math.round(parseInt(m) * 1.25) + 'px');
  const sub = { critters: 'a cute critter every month', bloom: 'a birth flower every month', treats: 'a sweet treat every month' }[k];
  const fan = Array.from({ length: 12 }, (_, m) => { const a = -55 + m * 10, r = 760; return { x: 720 + Math.sin(a * Math.PI / 180) * r * 0.82 - 130, y: 1190 - Math.cos(a * Math.PI / 180) * r * 0.95 - 250, a: a * 0.9 }; });
  const lv = [[C[27 + 4], '$100 / month'], [C[15 + 4], '$250 / month'], [C[3 + 4], '$500 / month'], [C[39 + 4], 'Blank']];
  const html = `<div id="bg" style="position:absolute;inset:0">${bgFor(k).replace('width:', 'width:')}</div>
  <div id="hook" class="L" style="position:absolute;inset:0">
    ${[0, 4, 8].map((i, j) => `<div class="pop" data-t="${0.35 + j * 0.18}" style="position:absolute;left:${[270, 610, 950][j]}px;top:560px;width:220px;height:220px">${art(i)}</div>`).join('')}
    <div class="pop" data-t="0.05" style="position:absolute;left:0;right:0;top:230px;text-align:center"><div style="font:${big};color:${d};line-height:1.05">Saving money,<br>but make it cute</div></div>
    <div class="pop" data-t="0.7" style="position:absolute;left:0;right:0;top:860px;text-align:center;font:600 40px Fredoka;color:${OL}">12 Month Savings Challenge · ${sub}</div></div>
  <div id="s2" class="L" style="position:absolute;inset:0">
    <div style="position:absolute;left:0;right:0;top:34px;text-align:center;font:${tf};color:${d}">Save, then colour</div>
    <div id="card">${place(C[3 + 5], 300, 190, 580, { z: 5 })}</div>
    <div style="position:absolute;left:960px;top:380px;width:400px;text-align:center;z-index:20">
      <div style="font:600 34px Fredoka;color:${OL}">SAVED SO FAR</div>
      <div id="cnt" style="font:700 120px Fredoka;color:${d};line-height:1.1">$0</div>
      <div style="height:22px;border-radius:11px;background:#fff;box-shadow:inset 0 2px 4px rgba(0,0,0,.12);margin:14px 30px;overflow:hidden"><div id="bar" style="height:100%;width:0;background:${d};border-radius:11px"></div></div>
      <div style="font:600 28px Fredoka;color:${OL}aa">goal $500</div></div>
    <div id="pen" style="position:absolute;left:0;top:0;z-index:50">${pencilSvg(520, m2)}</div></div>
  <div id="s3" class="L" style="position:absolute;inset:0">
    <div class="pop" data-t="7.1" style="position:absolute;left:0;right:0;top:40px;text-align:center;font:${tf};color:${d}">12 months, 12 designs</div>
    ${fan.map((p, m) => `<div class="fly" data-m="${m}" data-x="${p.x}" data-y="${p.y}" data-a="${p.a}" style="position:absolute;left:0;top:0;width:260px;z-index:${10 + m}">${place(C[3 + m], 0, 0, 260, {})}</div>`).join('')}</div>
  <div id="s4" class="L" style="position:absolute;inset:0">
    <div class="pop" data-t="9.4" style="position:absolute;left:0;right:0;top:60px;text-align:center;font:${tf};color:${d}">Pick your level</div>
    ${lv.map(([c, t], i) => `<div class="pop" data-t="${9.6 + i * 0.16}" style="position:absolute;left:${110 + i * 312}px;top:260px;width:290px">${place(c, 0, 0, 290, {})}<div style="position:absolute;top:430px;left:0;right:0;text-align:center;font:600 34px Fredoka;color:${d}">${t}</div></div>`).join('')}
    <div class="pop" data-t="10.4" style="position:absolute;left:0;right:0;top:810px;text-align:center;font:600 32px Fredoka;color:${OL}">low income friendly · any currency</div></div>
  <div id="s5" class="L" style="position:absolute;inset:0">
    <div class="pop" data-t="11.15" style="position:absolute;left:150px;top:180px;width:460px;transform-origin:50% 50%">${place(C[0], 0, 0, 460, { rot: -4 })}</div>
    <div style="position:absolute;left:690px;top:230px;width:680px;text-align:center">
      <div class="pop" data-t="11.3" style="font:${big};color:${d};line-height:1.05">${S.name.replace('Bloom', 'Bloom')}</div>
      <div class="pop" data-t="11.45" style="font:600 40px Fredoka;color:${OL};margin:10px 0 24px">12 Month Savings Challenge</div>
      <div class="pop" data-t="11.6">${chip('51 cards', d)}${chip('$100 · $250 · $500 · blank', m3)}</div>
      <div class="pop" data-t="11.75">${chip('A6 · A4 · US Letter', m2)}${chip('Instant download', OL)}</div>
      <div class="pop" data-t="12" style="font:600 26px Fredoka;letter-spacing:.3em;color:${OL}88;margin-top:40px">QUIETWINS MONEY</div></div></div>`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}.L{opacity:0}</style></head><body>${html}<script>
  const ease=(x)=>x<0?0:x>1?1:1-Math.pow(1-x,3), back=(x)=>{if(x<=0)return 0;if(x>=1)return 1;const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
  const win=(t,a,b,f=.35)=>Math.min(ease((t-a)/f),1-ease((t-b+f)/f));
  const SC={hook:[0,2.3],s2:[2.2,7.1],s3:[7.0,9.35],s4:[9.25,11.1],s5:[11.0,99]};
  const cells=[...document.querySelectorAll('#card div[style*="display:grid"] > div')].map(c=>({svg:c.querySelector('svg'),v:+(c.querySelector('b').textContent.replace('$','')||0)}));
  const order=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29].filter(i=>i<cells.length);
  const N=Math.min(cells.length,18), T0=2.9, DT=0.22;
  window.render=(t)=>{
    for(const [id,[a,b]] of Object.entries(SC)){const el=document.getElementById(id),o=win(t,a,b);el.style.opacity=o;el.style.transform='scale('+(1.04-0.04*o)+')';}
    document.querySelectorAll('.pop').forEach(e=>{const p=back((t-+e.dataset.t)/0.45);e.style.opacity=Math.min(1,Math.max(0,(t-+e.dataset.t)/0.2));e.style.transform=(e.style.transform.replace(/scale\\([^)]*\\)/,'')+' scale('+(0.6+0.4*p)+')').trim();});
    // s2: pencil + fills
    let sum=0;const tot=cells.reduce((s,c)=>s+c.v,0);
    const pts=cells.slice(0,N).map(c=>{const r=c.svg.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];});
    cells.forEach((c,i)=>{const st=T0+i*DT;const f=i<N?ease((t-st-0.12)/0.18):0;c.svg.setAttribute('fill-opacity',(f*0.8).toFixed(3));if(f>0){c.svg.setAttribute('fill',c.svg.getAttribute('stroke'));}if(f>=1)sum+=c.v;c.svg.parentNode.style.transform='scale('+(1+0.18*Math.sin(Math.PI*Math.min(1,Math.max(0,f))))+')';});
    document.getElementById('cnt').textContent='$'+sum;document.getElementById('bar').style.width=(100*sum/tot).toFixed(1)+'%';
    const k=Math.max(0,Math.min(N-1,(t-T0)/DT)),i0=Math.floor(k),fr=k-i0,p0=pts[i0],p1=pts[Math.min(N-1,i0+1)];
    const mv=ease(Math.max(0,(fr-0.62)/0.38));let x=p0[0]+(p1[0]-p0[0])*mv,y=p0[1]+(p1[1]-p0[1])*mv;
    if(fr<0.62&&t>T0){x+=Math.sin(fr*40)*9;y+=Math.cos(fr*33)*7;}
    const enter=ease((t-2.35)/0.5),leave=ease((t-T0-N*DT-0.2)/0.5);x+=(1-enter)*500+leave*600;y+=(1-enter)*400+leave*500;
    const pen=document.getElementById('pen');pen.style.transform='translate('+x+'px,'+y+'px) rotate('+(-135+Math.sin(t*3)*3)+'deg)';
    // s3: fly-in fan
    document.querySelectorAll('.fly').forEach(e=>{const p=back((t-7.2-+e.dataset.m*0.1)/0.5),x=+e.dataset.x,y=+e.dataset.y,a=+e.dataset.a;e.style.transform='translate('+(560+(x-560)*p)+'px,'+(1150+(y-1150)*p)+'px) rotate('+(a*p)+'deg)';e.style.opacity=p>0?1:0;});
  };
  </script></body></html>`;
}

async function main() {
  const args = process.argv.slice(2), only = args.filter((a) => SETS[a]), still = args.includes('still');
  const out = path.join(__dirname, 'listing-videos'); fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 1 });
  for (const k of Object.keys(SETS)) {
    if (only.length && !only.includes(k)) continue;
    const pg = await ctx.newPage(); pg.on('pageerror', (e) => console.log('PAGEERR', e.message));
    // bgFor is drawn for 1500 x 1125; scale the side art in by laying the page at 1440 wide (it simply crops a few px)
    await pg.setContent(page(k)); await pg.evaluate(() => document.fonts.ready);
    if (still) { for (const t of [1.5, 4.2, 6.8, 9.0, 10.8, 12.8]) { await pg.evaluate((t) => window.render(t), t); await pg.screenshot({ path: path.join(out, `${k}-still-${t}.jpg`), type: 'jpeg', quality: 80 }); } continue; }
    const file = path.join(out, `${k}.mp4`);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'medium', '-movflags', '+faststart', file]);
    for (let f = 0; f < DUR * FPS; f++) {
      await pg.evaluate((t) => window.render(t), f / FPS);
      const buf = await pg.screenshot({ type: 'jpeg', quality: 92 });
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    }
    ff.stdin.end(); await new Promise((r) => ff.on('close', r));
    console.log('  ', k, (fs.statSync(file).size / 1e6).toFixed(2), 'MB'); await pg.close();
  }
  await browser.close();
}
main().catch((e) => { console.error(e); process.exit(1); });
