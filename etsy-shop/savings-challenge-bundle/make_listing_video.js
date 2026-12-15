/*
 * make_listing_video.js: 15 s Etsy listing video (1440 x 1080, no sound) for the Savings Challenge Bundle.
 *   node make_listing_video.js            -> listing-videos/etsy-listing-video.mp4
 *   node make_listing_video.js stills     -> listing-videos/still-*.jpg (quick check)
 *
 * The tablet shows the REAL pages of the bundle (rendered live from build_bundle.js), so the buyer sees
 * them being used: a stylus picks a marker colour, writes the start date, colours cells in with marker
 * strokes, the progress pills fill, the total is written by hand, and the goal is reached with confetti.
 * Scenes: 0 hook (rainbow wave) · 2.2 colouring · 8 swipe through 70 challenges · 10.6 goal reached · 13.2 end.
 * Needs shots/U-NN.png for the swipe scene (see README).
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const B = require('./build_bundle.js');
const { P, PAL, SHAPES, RAINBOW, CH, SIZES } = B;

const OUT = path.join(__dirname, 'listing-videos');
const W = 1440, H = 1080, FPS = 30, T = 15;
// tablet (portrait). Screen = toolbar + one Letter page at fit width.
const TW = 743, TH = 1000, BZ = 22, SW = TW - 2 * BZ, SH = TH - 2 * BZ, TB = 52, PS = SW / 816;
const TX = (W - TW) / 2, TY = 40;
const MARK = ['#EE7FA8', '#F6A57E', '#F2C14E', '#5CC9A0', '#6CB8F0', '#A68BEA'];
const pad = (n) => String(n).padStart(2, '0');
const idx = (t) => CH.findIndex((c) => c.title === t);
const VAC = 'Summer Fund';
const pageOf = (t) => B.challengePage(CH[idx(t)], SIZES.Letter, idx(t) + 5);

function confettiBits(seed, n, x0, y0) { // burst particles (deterministic)
  let s = seed; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const keys = ['heart', 'star', 'circle', 'hex', 'flower', 'coin'];
  return Array.from({ length: n }, (_, i) => {
    const a = -Math.PI / 2 + (r() - 0.5) * 2.6, v = 600 + r() * 900;
    return { x0, y0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, rot: r() * 360, vr: (r() - 0.5) * 900, sz: 22 + r() * 26, c: MARK[i % 6], k: keys[i % keys.length] };
  });
}

function shell() {
  const tool = `<div id="tool" style="position:absolute;left:0;top:0;width:${SW}px;height:${TB}px;z-index:5;background:rgba(255,255,255,.97);border-bottom:1px solid #F1D9E3;display:flex;align-items:center;gap:13px;padding:0 16px;font:600 14px Inter;color:${P.plum}">
    <span style="font-size:22px;color:${P.berry}">‹</span><span style="flex:1;white-space:nowrap">Savings Challenge Bundle 2027</span>
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="${P.plum}" stroke-width="2"><path d="M4 20l4-1 11-11-3-3L5 16z"/></svg>
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="${P.plum}" stroke-width="2" opacity=".45"><path d="M3 21h18M7 17l10-10"/></svg>
    ${MARK.map((c, i) => `<i class="dot" style="display:block;width:24px;height:24px;border-radius:50%;background:${c};box-shadow:0 0 0 2px #fff"></i>`).join('')}</div>`;
  const shots = [8, 10, 44, 53, 59, 12, 7, 15, 25, 33].map((n) => `<img src="file://${path.join(__dirname, 'shots', `U-${pad(n)}.png`)}" style="position:absolute;top:0;width:${SW}px;height:${SH - TB}px">`).join('');
  const layer = (name, inner) => `<div class="layer" data-name="${name}" style="position:absolute;left:0;top:0;width:816px;height:1056px;transform-origin:0 0;opacity:0">${inner}</div>`;
  return `<div id="tab" style="position:absolute;left:${TX}px;top:${TY}px;width:${TW}px;height:${TH}px;z-index:10;transform-origin:50% 50%">
    <div style="position:absolute;inset:0;border-radius:46px;background:linear-gradient(145deg,#3a3036,#17131a);box-shadow:0 50px 90px rgba(60,10,40,.45),inset 0 0 0 2px #5b4f56"></div>
    <div id="scr" style="position:absolute;left:${BZ}px;top:${BZ}px;width:${SW}px;height:${SH}px;border-radius:26px;overflow:hidden;background:#fff">
      ${tool}
      ${layer('hook', pageOf('$10,000 Challenge'))}
      ${layer('vac', pageOf(VAC))}
      ${layer('mini', pageOf('Mini $100 Challenge'))}
      <div class="layer" data-name="swipe" style="position:absolute;left:0;top:${TB}px;width:${SW}px;height:${SH - TB}px;opacity:0;overflow:hidden"><div id="strip" style="position:absolute;inset:0">${shots}</div></div>
      <div id="stamp" style="position:absolute;left:50%;top:50%;z-index:6;opacity:0;transform:translate(-50%,-50%);background:${P.berry};color:#fff;border:6px solid #fff;border-radius:22px;padding:18px 34px;text-align:center;box-shadow:0 20px 40px rgba(90,31,67,.35);white-space:nowrap">
        <div style="font:800 20px Inter;letter-spacing:.28em">GOAL REACHED</div><div style="font:400 74px Script;line-height:1.1">$100 saved!</div></div>
    </div></div>`;
}

const cap = (cls, t0, t1, inner, y) => `<div class="cap ${cls}" data-t0="${t0}" data-t1="${t1}" style="position:absolute;left:70px;top:${y}px;width:520px;z-index:20;opacity:0">${inner}</div>`;
const step = (n, a, b) => `<div style="display:flex;gap:18px;align-items:center"><b style="flex:none;width:64px;height:64px;border-radius:50%;background:${P.berry};color:#fff;font:800 32px Inter;display:flex;align-items:center;justify-content:center;box-shadow:0 10px 20px rgba(178,75,121,.35)">${n}</b>
  <div><div style="font:400 70px Script;color:${P.plum};line-height:1.05">${a}</div><div style="font:600 30px Fraunces;color:${P.plum}">${b}</div></div></div>`;
const chip = (txt, bgc) => `<span class="chip" style="display:inline-block;margin:0 10px 12px 0;background:${bgc};color:#fff;font:800 20px Inter;padding:10px 20px;border-radius:30px;border:4px solid #fff;box-shadow:0 8px 18px rgba(90,31,67,.2)">${txt}</span>`;

function body() {
  let s = 7; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const keys = Object.keys(SHAPES);
  const deco = Array.from({ length: 14 }, (_, i) => { const x = r() < 0.45 ? r() * 40 : 1350 + r() * 60, y = 40 + r() * 1000, p = PAL[RAINBOW[i % 6]];
    return `<svg viewBox="0 0 100 100" style="position:absolute;left:${x}px;top:${y}px;width:${30 + r() * 30}px;transform:rotate(${Math.round(r() * 60 - 30)}deg);opacity:.6" fill="${p[2]}" stroke="${p[1]}" stroke-width="5">${SHAPES[keys[(i * 5) % keys.length]]}</svg>`; }).join('');
  return `
  <div id="bgL" style="position:absolute;inset:0;background:linear-gradient(160deg,#FDE3EC,#FBEFF3)"><div style="position:absolute;inset:0;background-image:radial-gradient(rgba(178,75,121,.14) 1.6px,transparent 1.8px);background-size:28px 28px"></div>${deco}</div>
  <div id="bgD" style="position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,#8E2F63,#4A1336 70%)"><div style="position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.08) 1.6px,transparent 1.8px);background-size:28px 28px"></div></div>
  <div id="hookL" style="position:absolute;left:30px;top:360px;width:340px;z-index:20;text-align:right;color:#fff">
    <div class="w" style="font:600 78px Fraunces;line-height:1.02;letter-spacing:-.02em">Saving</div><div class="w" style="font:600 78px Fraunces;line-height:1.02;letter-spacing:-.02em">money,</div></div>
  <div id="hookR" style="position:absolute;left:1075px;top:320px;width:350px;z-index:20;color:#fff">
    <div class="w" style="font:600 50px Fraunces;line-height:1.1">but make it</div><div class="w" style="font:400 160px Script;line-height:1;color:#FFD3E4">fun</div>
    <div class="w" style="font:800 19px Inter;letter-spacing:.22em;color:#F2C14E;margin-top:8px">COLOUR · SAVE · REPEAT</div></div>
  ${shell()}
  <svg id="pen" width="120" height="300" viewBox="-60 0 120 300" style="position:absolute;left:0;top:0;z-index:40;opacity:0;overflow:visible;filter:drop-shadow(14px 16px 10px rgba(60,10,40,.28))">
    <g transform="rotate(24 0 296)"><rect x="-10" y="10" width="20" height="236" rx="10" fill="#FBFAFB" stroke="#D9D0D6" stroke-width="1.5"/><rect x="-10" y="10" width="20" height="30" rx="10" fill="#EDE7EB"/>
    <path d="M-10 244 L10 244 L2 292 L-2 292 Z" fill="#F4EFF2" stroke="#D9D0D6" stroke-width="1.5"/><path id="tip" d="M-3 282 L3 282 L0 297 Z" fill="#EE7FA8"/></g></svg>
  <div id="ring" style="position:absolute;width:60px;height:60px;margin:-30px 0 0 -30px;border-radius:50%;border:3px solid ${P.berry};z-index:39;opacity:0"></div>
  ${cap('c1', 2.35, 3.4, step(1, 'Pick', 'a challenge you love'), 200)}
  ${cap('c2', 3.4, 6.2, step(2, 'Save,', 'then colour a cell'), 200)}
  ${cap('c3', 6.2, 8.0, step(3, 'Watch it', 'fill up, cell by cell'), 200)}
  <div id="card" style="position:absolute;left:70px;top:440px;width:470px;z-index:20;opacity:0;background:#fff;border-radius:26px;padding:26px 30px;box-shadow:0 24px 50px rgba(90,31,67,.18)">
    <div style="font:800 15px Inter;letter-spacing:.26em;color:${P.berry}">SAVED SO FAR</div>
    <div style="display:flex;align-items:baseline;gap:12px"><b id="sv" style="font:600 96px Fraunces;color:${P.plum};letter-spacing:-.03em">$0</b><span id="goal" style="font:600 24px Inter;color:${P.muted}">of $1,000</span></div>
    <div style="height:18px;border-radius:9px;background:#FBE3EC;overflow:hidden;margin-top:8px"><i id="bar" style="display:block;height:100%;width:0;border-radius:9px;background:linear-gradient(90deg,${MARK.join(',')})"></i></div>
    <div id="plus" style="position:absolute;right:30px;top:22px;font:800 32px Inter;color:#2F8F6F;opacity:0">+$0</div></div>
  ${cap('c4', 8.0, 10.6, `<div style="font:800 18px Inter;letter-spacing:.28em;color:${P.berry}">ALL IN ONE BUNDLE</div><div style="display:flex;align-items:baseline;gap:14px"><b id="cnt" style="font:600 170px Fraunces;color:${P.plum};letter-spacing:-.04em;line-height:1">0</b><span style="font:400 70px Script;color:${P.berry}">challenges</span></div>
     <div style="margin-top:26px">${chip('$50 → $50,000', P.berry)}${chip('100 Envelope', '#E9774A')}${chip('52 Week · 2027 dates', P.goldDeep)}${chip('Low income', P.mint)}${chip('A6 cash binder', '#4F8FCB')}${chip('Trackers', '#8B6CD6')}</div>`, 250)}
  ${cap('c5', 10.6, 13.2, `<div style="font:400 96px Script;color:${P.plum};line-height:1.05">Goal reached!</div><div style="font:600 34px Fraunces;color:${P.plum};margin-top:8px">Every cell is one small win.</div>`, 200)}
  ${cap('c6', 13.2, 99, `<div style="font:800 18px Inter;letter-spacing:.28em;color:${P.berry}">QUIETWINS MONEY</div><div style="font:400 88px Script;color:${P.plum};line-height:1.05;margin-top:10px">Savings Challenge</div><div style="font:600 56px Fraunces;color:${P.plum}">Bundle 2027</div>
     <div style="margin-top:26px">${chip('70 challenges', P.berry)}${chip('Letter · A4 · A6', P.goldDeep)}${chip('Instant download', P.mint)}</div>
     <div style="font:600 25px Fraunces;color:${P.muted};margin-top:12px">Print it. Colour it. Watch your savings grow.</div>`, 250)}
  <div id="boom" style="position:absolute;inset:0;z-index:45;pointer-events:none"></div>
  <div id="flash" style="position:absolute;inset:0;z-index:60;background:#fff;opacity:0"></div>`;
}

const SCRIPT = (DATA) => `
const D=${JSON.stringify(DATA)};
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const cl=(x)=>x<0?0:x>1?1:x, ease=(x)=>1-Math.pow(1-cl(x),3), io=(x)=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}, back=(x)=>{x=cl(x);const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const lerp=(a,b,k)=>a+(b-a)*k;
function kf(F,t){if(t<=F[0][0])return F[0].slice(1);for(let i=0;i<F.length-1;i++){const a=F[i],b=F[i+1];if(t<=b[0]){const k=io((t-a[0])/(b[0]-a[0]));return a.slice(1).map((v,j)=>lerp(v,b[j+1],k));}}return F[F.length-1].slice(1);}
const L={};$$('.layer').forEach(l=>L[l.dataset.name]=l);
// zigzag marker stroke inside a 100x100 cell
let zz='M2 4';for(let y=4,i=0;y<100;i++){y+=7;zz+=' L'+(i%2?2:98)+' '+y;}
let uid=0;
function prep(layer){return $$('.cell',layer).map(c=>{const base=c.querySelector('svg');const id='k'+(uid++);
  const o=document.createElementNS('http://www.w3.org/2000/svg','svg');o.setAttribute('viewBox','0 0 100 100');o.style.cssText='position:absolute;inset:0;width:100%;height:100%;overflow:visible';
  o.innerHTML='<defs><clipPath id="'+id+'">'+base.innerHTML+'</clipPath></defs><g clip-path="url(#'+id+')"><rect class="solid" x="0" y="0" width="100" height="100" opacity="0"/><path class="scr" d="'+zz+'" fill="none" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" stroke-opacity=".92"/></g><g fill="none" stroke="'+base.getAttribute('stroke')+'" stroke-width="4" stroke-linejoin="round">'+base.innerHTML+'</g>';
  base.after(o);const p=o.querySelector('.scr'),len=p.getTotalLength();p.style.strokeDasharray=len;p.style.strokeDashoffset=len;
  const txt=c.querySelector('b').textContent;return {c,o,p,len,solid:o.querySelector('.solid'),stroke:base.getAttribute('stroke'),val:parseFloat(txt.replace(/[$,]/g,''))||0};});}
const CELLS={hook:prep(L.hook),vac:prep(L.vac),mini:prep(L.mini)};
const PILLS={vac:$$('.in > div:last-child > div > i',L.vac),mini:$$('.in > div:last-child > div > i',L.mini)};
function hwSlot(layer,which){const ln=$$('.line',layer);const el=which==='start'?ln[0]:ln[ln.length-1];el.style.position='relative';
  const s=document.createElement('span');s.style.cssText='position:absolute;left:.2em;bottom:-.15em;font:400 2.2em Hand;color:#B24B79;white-space:nowrap';el.appendChild(s);return s;}
const rows=(cells)=>{const tops=[...new Set(cells.map(x=>Math.round(x.c.offsetTop)))].sort((a,b)=>a-b);return tops.map(t=>cells.filter(x=>Math.round(x.c.offsetTop)===t));};
// ---------- timeline: pen actions ----------
const A=[];
const dots=$$('.dot');
const vr=rows(CELLS.vac);
const pick=[[0,1],[1,2],[0,3],[1,0],[1,4],[0,5],[2,1],[0,6],[2,3],[1,6],[2,5],[2,0]].map(([r,c])=>vr[r][Math.min(c,vr[r].length-1)]);
const startSlot=hwSlot(L.vac,'start'), savedSlot=hwSlot(L.vac,'saved'), miniSaved=hwSlot(L.mini,'saved');
A.push({k:'write',t0:2.8,t1:3.3,el:startSlot,txt:'Jan 1st'});
A.push({k:'tap',t0:3.65,t1:3.77,dot:0});
let t=4.1;pick.slice(0,4).forEach((x)=>{A.push({k:'fill',t0:t,t1:t+0.42,cell:x,col:0,layer:'vac'});t+=0.6;});
A.push({k:'tap',t0:t+0.05,t1:t+0.17,dot:5});t+=0.45;
pick.slice(4).forEach((x,i)=>{A.push({k:'fill',t0:t,t1:t+0.15,cell:x,col:[5,3,2,4,1,0,5,3][i],layer:'vac'});t+=0.22;});
A.push({k:'write',t0:7.5,t1:7.85,el:savedSlot,txt:'$'+D.sumVac.toLocaleString('en-US')});
const mc=CELLS.mini, last=[mc[6],mc[12],mc[18],mc[23]];
mc.forEach((x,i)=>{if(!last.includes(x)){x.pre=true;x.col=(i*5)%6;}});
let t2=11.0;last.forEach((x,i)=>{A.push({k:'fill',t0:t2,t1:t2+0.2,cell:x,col:[0,2,3,5][i],layer:'mini'});t2+=0.3;});
A.push({k:'write',t0:12.3,t1:12.65,el:miniSaved,txt:'$100 ✓'});
// ---------- cameras ----------
function pageRect(el,layer){let x=0,y=0,e=el;while(e&&e!==layer){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent;}return {x,y,w:el.offsetWidth,h:el.offsetHeight};}
function fit(cells,m){const pr=cells.map(x=>pageRect(x.c,L.vac));const x0=Math.min(...pr.map(r=>r.x)),y0=Math.min(...pr.map(r=>r.y)),x1=Math.max(...pr.map(r=>r.x+r.w)),y1=Math.max(...pr.map(r=>r.y+r.h));
  return [(x0+x1)/2,(y0+y1)/2,Math.min(${SW}*m/((x1-x0)*${PS}),${SH - TB}*0.8/((y1-y0)*${PS}),2.6)];}
const zs=fit(pick.slice(0,4),0.8), [bxc,byc,zc]=fit(pick,0.92);
const sr=pageRect(startSlot.parentNode,L.vac);
const cx=bxc, cy=byc;
const CAM={
 hook:[[0,408,528,1]],
 vac:[[2.55,408,528,1],[2.85,sr.x+170,sr.y+150,1.75],[3.4,sr.x+170,sr.y+150,1.75],[3.95,zs[0],zs[1],zs[2]],[6.15,zs[0],zs[1],zs[2]],[6.6,cx,cy,zc],[7.25,cx,cy,zc],[7.6,408,528,1]],
 mini:[[10.6,408,528,1],[10.85,408,600,1.1],[12.1,408,600,1.1],[12.35,408,528,1]]};
const TAB=[[0,0,90,1.32,0],[0.35,0,50,0.86,-5],[2.0,0,40,0.88,-3],[2.45,290,0,1,0],[12.9,290,0,1,0],[13.4,300,10,0.94,3]];
const SHOW={hook:[-1,2.2],vac:[2.1,8.05],swipe:[7.95,10.65],mini:[10.55,99]};
// ---------- pen geometry ----------
function cellPt(x,k){const b=x.o.getBoundingClientRect();const p=x.p.getPointAtLength(cl(k)*x.len);return [b.left+p.x/100*b.width,b.top+p.y/100*b.height];}
function startPt(a){if(a.k==='tap'){const b=dots[a.dot].getBoundingClientRect();return [b.left+12,b.top+12];}if(a.k==='fill')return cellPt(a.cell,0);const b=a.el.parentNode.getBoundingClientRect();return [b.left+8,b.bottom-6];}
function endPt(a){if(a.k==='tap')return startPt(a);if(a.k==='fill')return cellPt(a.cell,1);const b=a.el.getBoundingClientRect();return [Math.max(b.right,b.left+8)+2,b.bottom-8];}
function penAt(t){
 for(const a of A)if(t>=a.t0&&t<=a.t1){const k=(t-a.t0)/(a.t1-a.t0);if(a.k==='fill')return {p:cellPt(a.cell,k),v:1,d:1};if(a.k==='tap')return {p:startPt(a),v:1,d:1};const s=startPt(a),e=endPt(a);return {p:[e[0],e[1]+Math.sin(t*70)*2],v:1,d:1};}
 let prev=null,next=null;for(const a of A){if(a.t1<t)prev=a;else if(a.t0>t&&!next)next=a;}
 const near=prev&&next&&next.t0-prev.t1<1.2;
 if(near){const tr=Math.min(0.42,next.t0-prev.t1),ts=next.t0-tr;if(t<ts)return {p:endPt(prev),v:1,d:0};const k=io((t-ts)/tr),a=endPt(prev),b=startPt(next);return {p:[lerp(a[0],b[0],k),lerp(a[1],b[1],k)-Math.sin(k*Math.PI)*25],v:1,d:0};}
 if(next&&next.t0-t<0.5){const k=io(1-(next.t0-t)/0.5),b=startPt(next);return {p:[b[0]+180*(1-k),b[1]+160*(1-k)],v:k,d:0};}
 if(prev&&t-prev.t1<0.5){const k=io((t-prev.t1)/0.5),a=endPt(prev);return {p:[a[0]+180*k,a[1]+160*k],v:1-k,d:0};}
 return null;}
window.frame=(t)=>{
 // write the handwriting first (pen follows the text)
 for(const a of A)if(a.k==='write'){const n=Math.round(a.txt.length*cl((t-a.t0)/(a.t1-a.t0)));a.el.textContent=t<a.t0?'':a.txt.slice(0,n);}
 // backgrounds + hook words
 $('#bgD').style.opacity=1-cl((t-2.0)/0.4);
 $$('#hookL .w, #hookR .w').forEach((w,i)=>{const t0=[0.35,0.5,0.75,1.0,1.3][i];const k=back((t-t0)/0.4);w.style.opacity=cl((t-t0)/0.15)*(1-cl((t-1.95)/0.25));w.style.transform='translateY('+(1-k)*40+'px) scale('+(0.7+0.3*k)+')';});
 $('#flash').style.opacity=t<0.25?0.9*(1-t/0.25):0;
 const [dx,dy,s,r]=kf(TAB,t);$('#tab').style.transform='translate('+dx+'px,'+dy+'px) scale('+s+') rotate('+r+'deg)';
 for(const [n,[a,b]] of Object.entries(SHOW)){L[n].style.opacity=a<0?1-cl((t-b+0.15)/0.15):Math.min(cl((t-a)/0.15),1-cl((t-b+0.15)/0.15));}
 for(const n of ['hook','vac','mini']){const [fx,fy,z]=kf(CAM[n],t);const sc=${PS}*z;L[n].style.transform='translate('+(${SW / 2}-fx*sc)+'px,'+(${TB + (SH - TB) / 2}-fy*sc)+'px) scale('+sc+')';}
 // hook: rainbow wave across the $10,000 page
 CELLS.hook.forEach((x,i)=>{const col=i%10,row=Math.floor(i/10),d=(col+row)/18,t0=0.45+d*0.95;const k=ease((t-t0)/0.22)*(1-ease((t-1.75)/0.3));x.solid.setAttribute('fill',x.stroke);x.solid.setAttribute('opacity',k*0.95);x.c.style.transform='scale('+(1+0.22*Math.sin(cl((t-t0)/0.3)*Math.PI))+')';});
 // marker fills
 let sumVac=0,sumMini=0,lastDone=null;
 for(const a of A)if(a.k==='fill'){const k=cl((t-a.t0)/(a.t1-a.t0));a.cell.p.setAttribute('stroke',D.mark[a.col]);a.cell.p.style.strokeDashoffset=a.cell.len*(1-k);
   a.cell.c.style.transform='scale('+(1+0.14*Math.sin(cl((t-a.t1)/0.3)*Math.PI))+')';
   if(t>=a.t1){if(a.layer==='vac')sumVac+=a.cell.val;else sumMini+=a.cell.val;lastDone=a;}}
 CELLS.mini.forEach(x=>{if(x.pre){x.p.setAttribute('stroke',D.mark[x.col]);x.p.style.strokeDashoffset=0;sumMini+=x.val;}});
 let sel=-1;for(const a of A)if(a.k==='tap'&&t>=a.t0)sel=a.dot;
 dots.forEach((d,i)=>{d.style.boxShadow=i===sel?'0 0 0 3px #fff,0 0 0 5px '+D.mark[i]:'0 0 0 2px #fff';d.style.transform=i===sel?'scale(1.15)':'';});
 let tipCol=sel<0?0:sel;for(const a of A)if(a.k==='fill'&&t>=a.t0-0.3)tipCol=a.col;$('#tip').setAttribute('fill',D.mark[tipCol]);
 const pill=(arr,frac)=>arr.forEach((p,i)=>{p.style.background=frac*10>=i+0.5?D.mark[i%6]:'';});
 pill(PILLS.vac,sumVac/D.goalVac);pill(PILLS.mini,t>=12.15?1:Math.min(sumMini/100,0.9));
 // pen
 const pen=$('#pen'),q=penAt(t);if(q){pen.style.opacity=q.v;pen.style.transform='translate('+(q.p[0]-60)+'px,'+(q.p[1]-297+(q.d?2:-6))+'px)';}else pen.style.opacity=0;
 let ring=0,rp=[0,0];for(const a of A)if(a.k==='tap'&&t>=a.t0&&t<a.t0+0.45){ring=(t-a.t0)/0.45;rp=startPt(a);}
 const rg=$('#ring');rg.style.opacity=ring?1-ring:0;rg.style.left=rp[0]+'px';rg.style.top=rp[1]+'px';rg.style.transform='scale('+(0.4+ring*1.3)+')';
 // captions + chips
 $$('.cap').forEach(c=>{const a=+c.dataset.t0,b=+c.dataset.t1;const k=ease((t-a)/0.4);c.style.opacity=b>=99?cl((t-a)/0.3):Math.min(cl((t-a)/0.25),1-cl((t-b+0.2)/0.2));c.style.transform='translateX('+(1-k)*-60+'px)';});
 $$('.chip').forEach((c,i)=>{const a=+c.closest('.cap').dataset.t0+0.45+(i%6)*0.16;c.style.transform='scale('+(t<a?0:back((t-a)/0.35))+') rotate('+(i%2?3:-3)+'deg)';});
 // saved card
 const inVac=t<10.4,goal=inVac?D.goalVac:100;let shown=0;
 for(const a of A)if(a.k==='fill'&&(a.layer==='vac')===inVac)shown+=a.cell.val*ease((t-a.t1)/0.3);
 if(!inVac)CELLS.mini.forEach(x=>{if(x.pre)shown+=x.val;});
 $('#sv').textContent='$'+Math.round(shown).toLocaleString('en-US');$('#goal').textContent='of $'+goal.toLocaleString('en-US');$('#bar').style.width=(100*Math.min(1,shown/goal))+'%';
 $('#card').style.opacity=Math.min(cl((t-3.5)/0.3),1-cl((t-7.85)/0.2))+(t>10.7&&t<13.2?Math.min(cl((t-10.7)/0.3),1-cl((t-12.95)/0.2)):0);$('#card').style.top=(t>10?580:440)+'px';
 const pl=$('#plus');if(lastDone&&t-lastDone.t1<0.6){const k=(t-lastDone.t1)/0.6;pl.textContent='+$'+lastDone.cell.val;pl.style.opacity=1-k;pl.style.transform='translateY('+(-30*k)+'px)';}else pl.style.opacity=0;
 // swipe through the bundle
 const im=$$('#strip img'),sp=(t-8.2)/0.24,f=Math.floor(sp),k=io((sp-f)/0.55),fc=Math.max(0,Math.min(f,im.length-1));
 im.forEach((m,i)=>{m.style.left=((i-fc-(f>=0&&f<im.length-1?k:0))*${SW})+'px';});
 $('#cnt').textContent=Math.round(70*io((t-8.3)/1.8));
 // goal reached
 const sk=t-12.2,st=$('#stamp');st.style.opacity=sk<0?0:cl(sk/0.08);st.style.transform='translate(-50%,-50%) rotate(-10deg) scale('+(sk<0?2:2-back(sk/0.35))+')';
 $('#boom').innerHTML=sk<0||sk>2.6?'':D.bits.map(b=>{const x=b.x0+b.vx*sk,y=b.y0+b.vy*sk+750*sk*sk;return '<svg viewBox="0 0 100 100" style="position:absolute;left:'+x+'px;top:'+y+'px;width:'+b.sz+'px;transform:rotate('+(b.rot+b.vr*sk)+'deg)" fill="'+b.c+'" stroke="#fff" stroke-width="6">'+D.shapes[b.k]+'</svg>';}).join('');
};`;

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const stills = process.argv.includes('stills');
  const DATA = { mark: MARK, shapes: SHAPES, bits: confettiBits(11, 70, TX + 290 + TW / 2, TY + TH * 0.5), sumVac: 0, goalVac: CH[idx(VAC)].total };
  const browser = await chromium.launch();
  const pg = await (await browser.newContext({ viewport: { width: W, height: H } })).newPage();
  pg.on('pageerror', (e) => console.log('PAGEERR', e.message));
  const tmp = path.join(__dirname, '.video.html');
  const load = async () => {
    fs.writeFileSync(tmp, `<!doctype html><html><head><meta charset="utf-8"><style>${B.css(SIZES.Letter)}
      body{width:${W}px;height:${H}px;overflow:hidden;position:relative;font-family:Inter}</style></head>
      <body>${body()}<script>${SCRIPT(DATA)}</script></body></html>`);
    await pg.goto('file://' + tmp); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(300);
  };
  await load(); // pass 1: the sum the pen colours on the Vacation page, written by hand at the end of scene 2
  DATA.sumVac = await pg.evaluate(() => { window.frame(7.95); return parseInt(document.querySelector('#sv').textContent.replace(/[$,]/g, ''), 10); });
  await load();
  if (stills) {
    for (const t of [0.2, 1.2, 3.1, 4.5, 6.9, 7.95, 8.9, 11.5, 12.6, 14.6]) { await pg.evaluate((t) => window.frame(t), t); await pg.screenshot({ path: path.join(OUT, `still-${t}.jpg`), type: 'jpeg', quality: 80 }); }
  } else {
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
      '-vf', 'format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-movflags', '+faststart', path.join(OUT, 'etsy-listing-video.mp4')]);
    for (let f = 0; f < FPS * T; f++) {
      await pg.evaluate((t) => window.frame(t), f / FPS);
      const buf = await pg.screenshot({ type: 'jpeg', quality: 94 });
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
