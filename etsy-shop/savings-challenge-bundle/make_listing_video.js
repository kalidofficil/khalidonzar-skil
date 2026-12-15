/*
 * make_listing_video.js: 15 s listing video (1440 x 1080, no sound) for the Savings Challenge Bundle.
 *   node make_listing_video.js [stills]
 * Real pages from shots/ + one live challenge (Bubble Tea Fund, real amounts from build_bundle.js)
 * where a pencil colours the cells in one by one and the "saved" total counts up, like a real user.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const B = require('./build_bundle.js');
const L = require('./make_listing_photos.js');
const { P, PAL, SHAPES, FONTS, CH } = B;
const { page, binder, sticker, seal, confetti, bg, banner, title, num, W, H } = L;

const OUT = path.join(__dirname, 'listing-videos');
const FPS = 30, T = 15;
const A = (t0, t1, html, fx = 'fade', z = 5) => `<div class="a" data-t0="${t0}" data-t1="${t1}" data-fx="${fx}" style="position:absolute;inset:0;z-index:${z};opacity:0">${html}</div>`;

// live challenge card
function liveCard(x, y, w, c, t0, t1) {
  const n = c.vals.length, cols = 6, cs = (w - 80) / cols, p = PAL[c.pal];
  const order = c.vals.map((_, i) => i).sort((a, b) => ((a * 37) % n) - ((b * 37) % n)).slice(0, 22); // the cells she colours
  const at = {}; order.forEach((i, k) => { at[i] = t0 + (k * (t1 - t0)) / order.length; });
  const cells = c.vals.map((v, i) => `<div style="position:absolute;left:${40 + (i % cols) * cs}px;top:${150 + Math.floor(i / cols) * cs}px;width:${cs * 0.92}px;height:${cs * 0.92}px">
    <svg viewBox="0 0 100 100" style="position:absolute;inset:0;width:100%;height:100%" stroke="${p[1]}" stroke-width="4" stroke-linejoin="round"><g class="fill" data-at="${at[i] ?? ''}" fill="#fff">${SHAPES[c.shape]}</g></svg>
    <b style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:800 ${cs * 0.27}px Inter;color:${p[0]}">$${v}</b></div>`).join('');
  const path_ = order.map((i) => [at[i], x + 40 + (i % cols) * cs + cs * 0.55, y + 150 + Math.floor(i / cols) * cs + cs * 0.5]);
  const sums = order.map((i, k) => [at[i], order.slice(0, k + 1).reduce((a, j) => a + c.vals[j], 0)]);
  const rows = Math.ceil(n / cols);
  return `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${190 + rows * cs + 70}px;background:#fff;border-radius:18px;box-shadow:0 24px 60px rgba(90,31,67,.25)">
    <div style="position:absolute;left:40px;top:30px;font:700 13px Inter;letter-spacing:.28em;color:${p[0]}">THEMED FUNDS · 2027</div>
    <div style="position:absolute;left:40px;top:52px;font:400 64px Script;color:${P.plum}">${c.title}</div>
    <div style="position:absolute;right:36px;top:34px;width:76px;height:76px;border-radius:50%;background:${p[2]};border:2px dashed ${p[1]};display:flex;align-items:center;justify-content:center;font-size:40px;font-family:'Noto Color Emoji'">${c.emoji}</div>
    ${cells}
    <div style="position:absolute;left:40px;right:40px;bottom:26px;display:flex;align-items:center;gap:14px;font:700 18px Inter;color:${P.muted}">Saved
      <div style="flex:1;height:16px;border-radius:8px;border:2px solid ${p[1]};overflow:hidden"><i class="bar" style="display:block;height:100%;width:0;background:${p[1]}"></i></div>
      <b class="saved" data-sums='${JSON.stringify(sums)}' data-total="${c.total}" style="font:600 30px Fraunces;color:${p[0]};min-width:150px;text-align:right">$0</b></div></div>
    <svg class="pencil" data-path='${JSON.stringify(path_)}' width="70" height="70" viewBox="0 0 64 64" style="position:absolute;left:0;top:0;z-index:30;opacity:0;filter:drop-shadow(0 6px 8px rgba(0,0,0,.25))">
      <path d="M8 56l6-18L44 8l12 12-30 30z" fill="${p[1]}" stroke="${P.plum}" stroke-width="2.5" stroke-linejoin="round"/><path d="M8 56l6-18 12 12z" fill="#F6D7B8" stroke="${P.plum}" stroke-width="2.5" stroke-linejoin="round"/><path d="M8 56l3-8 5 5z" fill="${P.plum}"/></svg>`;
}

const SCRIPT = `
const ease=(x)=>x<0?0:x>1?1:1-Math.pow(1-x,3), back=(x)=>{x=Math.max(0,Math.min(1,x));const c=1.70158;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
window.frame=(t)=>{
 for(const el of document.querySelectorAll('.a')){const t0=+el.dataset.t0,t1=+el.dataset.t1,fx=el.dataset.fx,i=(t-t0)/.45,o=(t1-t)/.35;
  el.style.opacity=t<t0||t>t1?0:Math.min(ease(i),t1>=99?1:ease(o));
  el.style.transform=fx==='up'?'translateY('+(1-ease(i))*70+'px)':fx==='pop'?'scale('+(0.4+0.6*back(i*.9))+')':fx==='zoom'?'scale('+(1.06-0.06*ease(i))+')':fx==='left'?'translateX('+(1-ease(i))*-160+'px)':fx==='right'?'translateX('+(1-ease(i))*160+'px)':'';}
 for(const g of document.querySelectorAll('g.fill')){const a=g.dataset.at;if(a==='')continue;const k=ease((t-a)/.35);
  const col=getComputedStyle(g.closest('svg')).stroke; g.setAttribute('fill',k>0?col:'#fff'); g.style.opacity=k>0?(0.35+0.65*k):1;}
 for(const s of document.querySelectorAll('.saved')){const sums=JSON.parse(s.dataset.sums);let v=0;for(const [a,x] of sums) if(t>=a+.15) v=x; s.textContent='$'+v; s.parentNode.querySelector('.bar').style.width=(100*v/s.dataset.total)+'%';}
 for(const p of document.querySelectorAll('svg.pencil')){const pth=JSON.parse(p.dataset.path);const first=pth[0][0];if(t<first-.6||t>pth[pth.length-1][0]+.8){p.style.opacity=0;continue;}
  let i=0;while(i<pth.length-1&&t>=pth[i+1][0])i++;const [ta,xa,ya]=pth[i],nx=pth[Math.min(i+1,pth.length-1)];
  const k=nx[0]>ta?ease((t-ta)/Math.min(.3,nx[0]-ta)):1, wig=Math.sin(t*40)*3*(t-ta<.3?1:0);
  p.style.opacity=1;p.style.left=(xa+(nx[1]-xa)*k-6+wig)+'px';p.style.top=(ya+(nx[2]-ya)*k-60)+'px';}
};`;

function body() {
  const bt = CH.find((c) => c.title === 'Bubble Tea Fund');
  return bg(0) + confetti(5, 18, [30, 60, 1440, 1020], [150, 40, 1200, 1020]) + banner('✦ INSTANT DOWNLOAD · PRINTABLE PDF · LETTER · A4 · A6 ✦') +
    // 0-2.6 title + fan of pages
    A(0, 2.6, title(70, 'Savings Challenge', 'Bundle 2027', '', { size: 104 }), 'up', 20) +
    A(0.2, 2.6, page(num('Vacation Fund'), 260, 360, 320, { rot: -9, used: true }) + page(num('100 Envelope Challenge'), 590, 330, 330, { used: true, z: 7 }) + page(num('$5,000 Challenge'), 920, 360, 320, { rot: 8, used: true }), 'up', 6) +
    A(0.7, 2.6, seal(1100, 175, 160, 'INSTANT', 'Download'), 'pop', 22) +
    A(1.0, 2.6, sticker(215, 260, '70 challenges', { emoji: '🎯', size: 26, rot: -6 }), 'pop', 22) +
    // 2.6-8.6 live colouring
    A(2.6, 8.6, title(60, 'Save, then', 'colour a cell', '', { size: 84 }), 'fade', 20) +
    A(2.6, 8.6, liveCard(470, 250, 560, bt, 3.3, 7.9), 'zoom', 8) +
    A(3.4, 8.6, sticker(215, 420, 'Every $ counts', { emoji: '🧋', bg: P.berry, rot: -6 }), 'pop', 22) +
    A(6.2, 8.6, sticker(1060, 760, 'Halfway there!', { emoji: '🎉', bg: P.mint, rot: 5, size: 24 }), 'pop', 22) +
    // 8.6-11.2 themes
    A(8.6, 11.2, title(64, '28 themed funds', '+ 100 envelope + 52 week', '', { size: 80 }), 'fade', 20) +
    A(8.7, 11.2, [['House Deposit', -10], ['Wedding Fund', -5], ['52 Week Challenge 2027', 0], ['Pet Fund', 5], ['Christmas Fund', 10]].map(([t, r], i) => page(num(t), 215 + i * 200, 360 + Math.abs(i - 2) * 30, 280, { rot: r, used: i % 2 === 0, z: 5 + (i === 2 ? 3 : 0) })).join(''), 'up', 6) +
    A(9.2, 11.2, sticker(230, 880, 'Real 2027 dates', { emoji: '📆', bg: P.goldDeep, rot: -4 }) + sticker(1000, 880, '$50 to $50,000', { emoji: '💰', bg: P.mint, rot: 4 }), 'pop', 22) +
    // 11.2-13.2 binder
    A(11.2, 13.2, title(64, 'A6 cash binder', 'size included', '', { size: 84 }), 'fade', 20) +
    A(11.3, 13.2, binder(370, 380, 760, num('Coffee Fund'), { rot: -2 }), 'zoom', 8) +
    A(11.7, 13.2, sticker(1000, 860, 'Letter · A4 · A6', { emoji: '🖨️', bg: P.berry, rot: -4 }), 'pop', 22) +
    // 13.2-15 end
    A(13.2, 99, `<div style="position:absolute;inset:0;background:${P.blush}"></div>` + confetti(9, 30, [30, 60, 1440, 1020], [250, 250, 1000, 600]), 'fade', 30) +
    A(13.3, 99, title(330, 'Save · colour in', 'celebrate', '', { size: 110 }), 'up', 32) +
    A(13.6, 99, `<div style="position:absolute;left:0;top:640px;width:${W}px;text-align:center;z-index:33"><div style="font:600 46px Fraunces;color:${P.plum}">QuietWins<em style="color:${P.berry}">Money</em></div>
      <div style="font:800 17px Inter;letter-spacing:.3em;color:${P.goldDeep};margin-top:12px">INSTANT DOWNLOAD · 70 CHALLENGES · 3 SIZES</div></div>`, 'up', 33);
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const stills = process.argv.includes('stills');
  const browser = await chromium.launch();
  const pg = await (await browser.newContext({ viewport: { width: W, height: H } })).newPage();
  pg.on('pageerror', (e) => console.log('PAGEERR', e.message));
  const tmp = path.join(__dirname, '.video.html');
  fs.writeFileSync(tmp, `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}*{margin:0;padding:0;box-sizing:border-box}body{width:${W}px;height:${H}px;overflow:hidden;position:relative;font-family:Inter}</style></head><body>${body()}<script>${SCRIPT}</script></body></html>`);
  await pg.goto('file://' + tmp);
  await pg.evaluate(() => document.fonts.ready);
  await pg.waitForTimeout(500);
  if (stills) {
    for (const t of [1.8, 4.0, 6.5, 8.3, 10.2, 12.4, 14.6]) { await pg.evaluate((t) => window.frame(t), t); await pg.screenshot({ path: path.join(OUT, `still-${t}.jpg`), type: 'jpeg', quality: 80 }); }
  } else {
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
      '-vf', 'scale=1440:1080:flags=lanczos,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-movflags', '+faststart', path.join(OUT, 'etsy-listing-video.mp4')]);
    for (let f = 0; f < FPS * T; f++) {
      await pg.evaluate((t) => window.frame(t), f / FPS);
      const buf = await pg.screenshot({ type: 'jpeg', quality: 95 });
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    }
    ff.stdin.end();
    await new Promise((r, j) => ff.on('close', (c) => (c ? j(new Error('ffmpeg ' + c)) : r())));
    console.log('   etsy-listing-video.mp4');
  }
  fs.unlinkSync(tmp);
  await browser.close();
}
main().catch((e) => { console.error(e); process.exit(1); });
