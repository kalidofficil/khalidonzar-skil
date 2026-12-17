/*
 * videos-v2/engine.js: "in use" listing videos. A tablet (or laptop) on a desk, a stylus that writes,
 * taps tabs and swaps pages, short caption pills, slow camera moves. 1440 x 1080, 30 fps, no sound.
 * Writing is real: a blank page from the product PDF, and a filled copy of the same page revealed
 * line by line under the stylus tip (or Caveat text typed on top). No AI images.
 *
 * A video is a config: { pages:{id:file}, screen:{w,h}, events:[...], dur }
 * Event types (t = start second):
 *   { t, page:'id', fade:.3 }                     show a page (cross-fade)
 *   { t, d, write:{ src:'filledId', box:[x,y,w,h] } }   reveal part of a filled page, left to right
 *   { t, d, text:'words', at:[x,y], size:22 }      hand-write text on the page
 *   { t, check:[x,y] }                             draw a tick
 *   { t, tap:[x,y] }                               stylus taps, ripple
 *   { t, cap:'caption' } / { t, cap:null }         caption pill
 *   { t, cam:[zoom, cx, cy], d }                   camera move (screen coords of the centre)
 *   { t, end:{ title, sub, small } }               end card
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const SHOP = path.join(__dirname, '..');
const M12 = require(path.join(SHOP, '12-month-savings/make_photos.js'));

const VW = 1440, VH = 1080, FPS = 30;
const b64 = (f) => fs.readFileSync(f).toString('base64');
const uri = (f) => `data:image/${f.endsWith('.png') ? 'png' : 'jpeg'};base64,${b64(f)}`;

function html(cfg) {
  const { w: SW, h: SH } = cfg.screen;
  const pages = Object.fromEntries(Object.entries(cfg.pages).map(([k, f]) => [k, uri(f)]));
  const th = cfg.theme || {};
  return `<!doctype html><html><head><meta charset="utf-8"><style>${M12.CSS}
body{width:${VW}px;height:${VH}px;overflow:hidden;background:${th.wall || 'linear-gradient(180deg,#E9A9B8 0%,#E39BAD 100%)'}}
#cam{position:absolute;left:0;top:0;width:${VW}px;height:${VH}px;transform-origin:0 0}
.mat{position:absolute;left:${VW / 2 - 760}px;top:${VH - 470}px;width:1520px;height:900px;border-radius:50%;
 background:repeating-radial-gradient(ellipse at 50% 50%,${th.mat1 || '#C9607D'} 0 6px,${th.mat2 || '#B9506E'} 6px 9px,${th.mat1 || '#C9607D'} 9px 15px);box-shadow:0 -10px 40px rgba(90,20,40,.25) inset}
#dev{position:absolute;left:${(VW - cfg.devW) / 2}px;top:${cfg.devY}px;width:${cfg.devW}px;height:${cfg.devW * SH / SW + cfg.bez * 2}px;
 border-radius:${cfg.devW * .045}px;background:linear-gradient(150deg,#ECE8EA,#C9C2C7 40%,#F4F1F2);padding:${cfg.bez}px;
 box-shadow:0 2px 0 #fff inset,0 60px 80px -40px rgba(70,10,30,.55),0 20px 30px -10px rgba(70,10,30,.35)}
${cfg.device === 'laptop' ? `#dev{border-radius:22px 22px 6px 6px;background:linear-gradient(160deg,#3A353C,#141216)!important;box-shadow:0 0 0 2px rgba(255,255,255,.25) inset,0 60px 80px -40px rgba(0,0,0,.5)!important}
#base{position:absolute;left:${(VW - cfg.devW * 1.14) / 2}px;width:${cfg.devW * 1.14}px;height:${cfg.devW * .034}px;border-radius:0 0 ${cfg.devW * .04}px ${cfg.devW * .04}px;background:linear-gradient(180deg,#F2EFF1,#D0CACE 55%,#9D969B);box-shadow:0 30px 40px -20px rgba(0,0,0,.45)}
#pen .b,#pen .t,#pen .n,#pensh{display:none}#pen svg{display:block}` : '#pen svg{display:none}'}
${cfg.device === 'paper' ? `#dev{border-radius:6px!important;padding:0!important;background:#fff!important;transform:rotate(${cfg.tilt ?? -1}deg);box-shadow:0 1px 0 #fff inset,0 40px 60px -30px rgba(70,40,20,.45),0 12px 20px -8px rgba(70,40,20,.25)!important}#scr{border-radius:4px!important;background:#fff!important}#shine{display:none}
#pen .b{background:${cfg.penBody || 'linear-gradient(90deg,#E86E98,#F7A3C0 40%,#EE85AA 70%,#C9547E)'}!important}#pen .t{border-bottom-color:${cfg.penTip || '#3B2A33'}!important}` : ''}
#scr{position:relative;width:${cfg.devW - cfg.bez * 2}px;height:${(cfg.devW - cfg.bez * 2) * SH / SW}px;border-radius:${cfg.devW * .018}px;overflow:hidden;background:#111}
#plane{position:absolute;left:0;top:0;width:${SW}px;height:${SH}px;transform-origin:0 0;transform:scale(${(cfg.devW - cfg.bez * 2) / SW})}
.pg{position:absolute;inset:0;width:${SW}px;height:${SH}px;opacity:0;object-fit:cover;object-position:${cfg.posX || '50%'} 0%}
.ov{position:absolute;inset:0;opacity:0;pointer-events:none}
.wr{position:absolute;overflow:hidden;width:0}
.wr img{position:absolute;width:${SW}px;height:${SH}px}
.tx{position:absolute;font:${cfg.textFont || '600 22px Hand'};color:${th.ink || '#4A2236'};white-space:nowrap;overflow:hidden;width:0;line-height:1.15}
.rip{position:absolute;border-radius:50%;border:4px solid ${th.rip || 'rgba(255,255,255,.95)'};background:rgba(255,255,255,.35);opacity:0}
#pen{position:absolute;left:0;top:0;width:24px;height:760px;transform-origin:12px 0;z-index:50;pointer-events:none}
#pen .b{position:absolute;left:0;top:34px;width:24px;height:726px;border-radius:4px 4px 12px 12px;background:linear-gradient(90deg,#DCD6DA,#FFFFFF 40%,#E8E3E6 70%,#BDB6BB)}
#pen .t{position:absolute;left:0;top:0;width:0;height:0;border-left:12px solid transparent;border-right:12px solid transparent;border-bottom:34px solid #E9E4E7}
#pen .n{position:absolute;left:9px;top:0;width:6px;height:9px;border-radius:3px 3px 0 0;background:#9E979C}
#pensh{position:absolute;left:0;top:0;width:24px;height:760px;transform-origin:12px 0;border-radius:12px;background:rgba(40,0,20,.28);filter:blur(7px);z-index:49}
#shine{position:absolute;inset:0;background:linear-gradient(118deg,rgba(255,255,255,.16),transparent 30%);pointer-events:none;z-index:60}
#cap{position:absolute;left:0;top:64px;width:${VW}px;text-align:center;z-index:80}
#cap span{display:inline-block;padding:16px 34px 18px;border-radius:22px;background:rgba(40,28,36,.86);color:#fff;font:600 44px/1 Fredoka;letter-spacing:.01em;box-shadow:0 14px 30px -12px rgba(0,0,0,.5)}
#end{position:absolute;inset:0;z-index:90;display:grid;place-items:center;opacity:0;background:${th.endBg || 'rgba(251,233,239,.82)'};backdrop-filter:blur(14px)}
</style></head><body>
<div id="cam"><div class="mat"></div>${cfg.props || ''}
 <div id="dev"><div id="scr"><div id="plane">
  ${Object.entries(pages).map(([k, s]) => `<img class="pg" id="p-${k}" src="${s}">${cfg.overlays && cfg.overlays[k] ? `<div class="ov" id="o-${k}">${cfg.overlays[k]}</div>` : ''}`).join('')}
  <div id="ink"></div><div id="rips"></div><div id="pensh"></div><div id="pen"><div class="b"></div><div class="t"></div><div class="n"></div><svg width="${cfg.cursor || 34}" height="${(cfg.cursor || 34) * 1.4}" viewBox="0 0 20 28" style="position:absolute;left:12px;top:0;filter:drop-shadow(0 4px 6px rgba(0,0,0,.35))"><path d="M1 1 1 22 6.5 17 10.5 26.5 14 25 10 15.8 17.5 15.8Z" fill="#fff" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/></svg></div>
 </div><div id="shine"></div></div></div>${cfg.device === 'laptop' ? `<div id="base" style="top:${cfg.devY + (cfg.devW - cfg.bez * 2) * SH / SW + cfg.bez * 2}px"></div>` : ''}</div>
<div id="cap"></div><div id="end"></div>
<script>
const SW=${SW},SH=${SH},CFG=${JSON.stringify({ events: cfg.events, dur: cfg.dur, rest: cfg.penRest || [SW * .82, SH * .78], pages: Object.keys(pages), first: cfg.first })};
const PG=${JSON.stringify(pages)};
const ease=(x)=>x<0?0:x>1?1:x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2, clamp=(x)=>Math.max(0,Math.min(1,x));
const E=CFG.events;
// build ink layers once
const ink=document.getElementById('ink'), rips=document.getElementById('rips');
E.forEach((e,i)=>{
  if(e.write){const [x,y,w,h]=e.write.box;e.el=Object.assign(document.createElement('div'),{className:'wr'});e.el.style.cssText+='left:'+x+'px;top:'+y+'px;height:'+h+'px';
    const im=document.createElement('img');im.src=PG[e.write.src];im.style.left=-x+'px';im.style.top=-y+'px';e.el.appendChild(im);ink.appendChild(e.el);e.pg=e.write.on||null}
  if(e.text){e.el=Object.assign(document.createElement('div'),{className:'tx',textContent:e.text});e.el.style.cssText+='left:'+e.at[0]+'px;top:'+(e.at[1]-(e.size||22)*1.05)+'px;font-size:'+(e.size||22)+'px'+(e.color?';color:'+e.color:'');ink.appendChild(e.el);
}
  if(e.check){e.el=document.createElementNS('http://www.w3.org/2000/svg','svg');e.el.setAttribute('viewBox','0 0 24 24');e.el.setAttribute('width',e.size||22);e.el.setAttribute('height',e.size||22);
    e.el.style.cssText='position:absolute;left:'+(e.check[0]-(e.size||22)/2)+'px;top:'+(e.check[1]-(e.size||22)/2)+'px;overflow:visible';
    e.el.innerHTML='<path d="M3 13 9 19 21 5" fill="none" stroke="'+(e.color||'#4A2236')+'" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>';ink.appendChild(e.el)}
  if(e.tap){e.el=Object.assign(document.createElement('div'),{className:'rip'});rips.appendChild(e.el)}
  if(e.d==null)e.d=e.write||e.text?.6:e.check?.3:e.cam?1:0;
});
// text widths are measured once the web fonts are loaded (window.remeasure, called by renderVideo)
function measure(){E.forEach(e=>{if(!e.text)return;const m=document.createElement('span');m.style.cssText='font:'+getComputedStyle(e.el).font+';position:absolute;visibility:hidden;white-space:nowrap';m.textContent=e.text;document.body.appendChild(m);e.tw=m.offsetWidth+4;m.remove()})}
// stylus path: a list of [t, x, y, down]
const P=[];const R=CFG.rest;
function buildP(){P.length=0;P.push([0,R[0],R[1],0]);
E.forEach(e=>{
  if(e.write){const [x,y,w,h]=e.write.box,by=y+h*.78;P.push([e.t-.22,x,by,0]);P.push([e.t,x,by,1]);P.push([e.t+e.d,x+w,by,1]);P.push([e.t+e.d+.12,x+w+6,by-8,0])}
  if(e.text){const by=e.at[1]-4;P.push([e.t-.22,e.at[0],by,0]);P.push([e.t,e.at[0],by,1]);P.push([e.t+e.d,e.at[0]+e.tw,by,1]);P.push([e.t+e.d+.12,e.at[0]+e.tw+6,by-8,0])}
  if(e.check){const s=e.size||22;P.push([e.t-.2,e.check[0]-s*.4,e.check[1],0]);P.push([e.t,e.check[0]-s*.4,e.check[1],1]);P.push([e.t+e.d,e.check[0]+s*.4,e.check[1]-s*.3,1]);P.push([e.t+e.d+.1,e.check[0]+s*.45,e.check[1]-s*.4,0])}
  if(e.tap){P.push([e.t-.35,e.tap[0]+10,e.tap[1]+10,0]);P.push([e.t,e.tap[0],e.tap[1],1]);P.push([e.t+.14,e.tap[0]+6,e.tap[1]+6,0])}
  if(e.penRest){P.push([e.t,e.penRest[0],e.penRest[1],0])}
});
P.sort((a,b)=>a[0]-b[0]);}
measure();buildP();window.remeasure=()=>{measure();buildP()};
function penAt(t){let i=0;while(i<P.length-1&&P[i+1][0]<=t)i++;const a=P[i],b=P[Math.min(i+1,P.length-1)];if(a===b||t<=a[0])return a.slice(1);
  const k=(t-a[0])/(b[0]-a[0]);const lin=a[3]&&b[3];const f=lin?k:ease(k);
  // gentle handwriting wobble while down
  const wob=lin?Math.sin(t*38)*2.2:0;return [a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f+wob,a[3]&&b[3]?1:(a[3]?1-f:b[3]?f:0)]}
// camera
const CAM=[[0,1,SW/2,SH/2,0]];E.forEach(e=>{if(e.cam)CAM.push([e.t,...e.cam,e.d])});
function camAt(t){let c=CAM[0];let prev=CAM[0];for(const k of CAM){if(k[0]<=t){prev=c;c=k}}
  // c is the latest started move; interpolate from state at its start
  const st=(k,tt)=>{let s=[1,SW/2,SH/2];for(const m of CAM){if(m[0]>tt)break;const f=ease((tt-m[0])/(m[4]||1e-6));s=[s[0]+(m[1]-s[0])*f,s[1]+(m[2]-s[1])*f,s[2]+(m[3]-s[2])*f]}return s};
  return st(c,t)}
const dev=document.getElementById('dev'),scr=document.getElementById('scr'),camEl=document.getElementById('cam');
const K=${(cfg.devW - cfg.bez * 2) / SW}, DX=${(VW - cfg.devW) / 2 + cfg.bez}, DY=${cfg.devY + cfg.bez};
window.render=function(t){
  // pages: last page event before t, cross-fade
  const pe=E.filter(e=>e.page&&e.t<=t);const cur=pe.length?pe[pe.length-1]:null;const prev=pe.length>1?pe[pe.length-2]:null;
  for(const k of CFG.pages){const el=document.getElementById('p-'+k);el.style.opacity=0;el.style.zIndex=1}
  if(prev){const el=document.getElementById('p-'+prev.page);el.style.opacity=1;el.style.zIndex=1}
  if(cur){const el=document.getElementById('p-'+cur.page);el.style.opacity=ease((t-cur.t)/(cur.fade||.3));el.style.zIndex=2}
  for(const k of CFG.pages){const o=document.getElementById('o-'+k);if(o){const p=document.getElementById('p-'+k);o.style.opacity=p.style.opacity;o.style.zIndex=p.style.zIndex}}
  const curPage=cur?cur.page:null;
  for(const k of CFG.pages){let y=0;for(const e of E){if(e.scroll===k&&t>=e.t){y=y+(e.to-y)*ease((t-e.t)/(e.d||1))}}document.getElementById('p-'+k).style.objectPosition='${cfg.posX || '50%'} '+y+'%'}
  E.forEach(e=>{
    const k=clamp((t-e.t)/(e.d||1e-6));
    // ink belongs to the page that was showing when it was written
    if(e.el&&(e.write||e.text||e.check)){if(e.on===undefined){const pp=E.filter(x=>x.page&&x.t<=e.t);e.on=pp.length?pp[pp.length-1].page:null}
      const vis=e.on===curPage?1:0;e.el.style.opacity=t<e.t?0:vis;e.el.style.zIndex=3}
    if(e.write)e.el.style.width=(e.write.box[2]*k)+'px';
    if(e.text)e.el.style.width=(e.tw*k)+'px';
    if(e.check)e.el.querySelector('path').setAttribute('stroke-dashoffset',1-k);
    if(e.tap){const q=clamp((t-e.t)/.45);e.el.style.cssText='left:'+(e.tap[0]-10-q*40)+'px;top:'+(e.tap[1]-10-q*40)+'px;width:'+(20+q*80)+'px;height:'+(20+q*80)+'px;opacity:'+(t<e.t?0:(1-q))}
  });
  // pen
  const [px,py,down]=penAt(t),lift=(1-down)*26,pen=document.getElementById('pen'),sh=document.getElementById('pensh');
  pen.style.transform=${cfg.device === 'laptop' ? `'translate('+(px-12)+'px,'+py+'px)'` : `'translate('+(px-12)+'px,'+(py-lift)+'px) rotate(-38deg) scale(${cfg.penScale || 1})'`};
  sh.style.transform='translate('+(px-12+18+lift*.9)+'px,'+(py+16+lift*.4)+'px) rotate(-38deg) scale(${cfg.penScale || 1})';sh.style.opacity=.55-lift/90;
  // camera: zoom around a screen point
  const [z,cx,cy]=camAt(t);const sx=DX+cx*K,sy=DY+cy*K;
  camEl.style.transform='translate('+(${VW / 2}-sx*z)+'px,'+(${VH / 2 + (cfg.camY || 40)}-sy*z)+'px) scale('+z+')';
  if(z<=1.0001)camEl.style.transform='translate('+((1-z)*${VW / 2})+'px,'+((1-z)*${VH / 2})+'px) scale('+z+')';
  // caption
  const ce=E.filter(e=>e.cap!==undefined&&e.t<=t);const c=ce.length?ce[ce.length-1]:null;const capEl=document.getElementById('cap');
  if(c&&c.cap){const q=ease((t-c.t)/.28);capEl.innerHTML='<span style="transform:scale('+(.86+.14*q)+');opacity:'+q+'">'+c.cap+'</span>'}else capEl.innerHTML='';
  // end card
  const en=E.find(e=>e.end);const endEl=document.getElementById('end');
  if(en&&t>=en.t){const q=ease((t-en.t)/.5);endEl.style.opacity=q;if(!endEl.innerHTML)endEl.innerHTML=en.end;endEl.firstElementChild.style.transform='translateY('+(30*(1-q))+'px)'}else endEl.style.opacity=0;
};
</script></body></html>`;
}

async function renderVideo(cfg, out, { still } = {}) {
  const browser = await chromium.launch();
  const pg = await (await browser.newContext({ viewport: { width: VW, height: VH } })).newPage();
  pg.on('pageerror', (e) => console.log('PAGEERR', e.message));
  await pg.setContent(html(cfg), { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.evaluate(() => window.remeasure());
  if (still) {
    for (const t of still) { await pg.evaluate((tt) => window.render(tt), t); await pg.screenshot({ path: out.replace(/\.mp4$/, `-t${t}.jpg`), type: 'jpeg', quality: 85 }); }
    await browser.close(); return;
  }
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-r', String(FPS), '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'medium', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round(cfg.dur * FPS);
  for (let i = 0; i < n; i++) {
    await pg.evaluate((tt) => window.render(tt), i / FPS);
    const buf = await pg.screenshot({ type: 'jpeg', quality: 90 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  await browser.close();
}

// end card in the shop style
const endCard = ({ title, sub, small, ink = '#4A1631', accent = '#B03F78' }) => `<div style="text-align:center">
  <div style="font:800 20px Nunito,Inter;letter-spacing:.3em;text-transform:uppercase;color:${accent}">${small}</div>
  <div style="font:600 96px/1 Fraunces;letter-spacing:-.03em;color:${ink};margin-top:18px">${title}</div>
  <div style="font:600 34px Inter;color:${ink};opacity:.8;margin-top:22px">${sub}</div>
  <div style="font:600 30px Fraunces;color:${accent};margin-top:46px">QuietWins<em>Money</em></div></div>`;

module.exports = { renderVideo, endCard, VW, VH };
