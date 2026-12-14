// Etsy listing video for the QuietWins Reading Journal: 15 s, 1440 x 1080 (4:3), no sound (Etsy plays listing videos muted).
//   node make_video.mjs          the video
//   node make_video.mjs stills   a few still frames to check (listing-video/still-*.jpg)
// Output: listing-video/etsy-listing-video.mp4
//
// Like a real person using the journal in a note app: the real pages (same HTML as the PDF) run live inside a
// generic note-app screen on a tablet. A stylus taps the real links (cover -> start -> bookshelf -> a spine ->
// that book's review -> month tab) and writes sample handwriting that appears under the tip. Then the 5 colours,
// then an end card. Sample books are public-domain classics. No AI images, no logos.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildHtml, THEMES } from './build.mjs';
import { HW_JS, FILL_SHELF, FILL_MONTH } from './make_photos.mjs';
import { ic, kick, title, em, abs, blobs, confetti, FONTS, P, W, H } from '../adhd-digital-planner-2027/make_photos.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = fileURLToPath(new URL('./', import.meta.url));
const OUT = HERE + 'listing-video/';
mkdirSync(OUT, { recursive: true });
const FPS = 30, T = 15;

// ---------- the journal, cut down to the pages the video visits ----------
function journalDoc(theme, keep) {
  const { html } = buildHtml(theme);
  const parts = html.split('<section ');
  const last = parts.length - 1;
  const body = parts.slice(1).map((p, i) => {
    const end = p.lastIndexOf('</section>') + 10;
    const id = p.match(/id="([^"]+)"/)[1];
    return (keep.includes(id) ? '<section ' + p.slice(0, end) : '') + (i + 1 === last ? p.slice(end) : '');
  }).join('');
  const T = THEMES[theme], ink = T.dark ? '#FFE3EE' : '#33264F';
  const style = `${FONTS}:root{--hw:${ink}}html,body{margin:0;overflow:hidden}.hide{display:none!important}
    .hw{font-family:Caveat;font-weight:600;font-size:25px;line-height:1;color:${ink};margin-left:10px;white-space:nowrap;display:inline-block}
    .cp.on{box-shadow:0 0 0 2.6px ${ink};transform:rotate(-2deg)}
    .sp span.hw{writing-mode:vertical-rl;transform:rotate(180deg);margin:6px 0 0;font-size:22px;max-height:74%;overflow:hidden;width:auto;height:auto;border:0;background:none;border-radius:0;display:block}
    .cvbox .art{width:100%;height:100%;border-radius:8px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:18px;gap:10px}`;
  const defs = `<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="half"><stop offset="50%" stop-color="${T.accent}"/><stop offset="50%" stop-color="transparent"/></linearGradient></defs></svg>`;
  return (parts[0] + body).replace('</style>', style + '</style>').replace('<body>', '<body>' + defs).replace('</body>', `<script>${HW_JS}</script></body>`);
}
const MAIN = journalDoc('blush', ['cover', 'index', 'shelf1', 'b-1', 'm-1']);
const COLOURS = [['rose', 'Rose'], ['berry', 'Berry'], ['plum', 'Plum'], ['plumnight', 'Plum Night · dark mode']];
const OTHERS = COLOURS.map(([k]) => journalDoc(k, ['m-1']));

// ---------- the stage ----------
// Tablet space: screen 1366 x 1024 plus a bezel. Screen: status bar, app bar, then the page (scaled to fit).
const B = 44, SW = 1366, SH = 1024, TBW = SW + B * 2, TBH = SH + B * 2;
const BAR = 78, PS = (SH - BAR) / 1024, POX = (SW - 1366 * PS) / 2;
const tool = (n, on) => `<span style="width:38px;height:38px;border-radius:11px;display:grid;place-items:center;${on ? `background:${P.blush};color:${P.rose}` : 'color:#7B6B74'}">${n}</span>`;
const svg = (d, s = 20) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const APPBAR = `<div style="${abs(0, 0, `width:${SW}px;height:${BAR}px;background:#FBF8FA;border-bottom:1px solid #EADFE5;z-index:5;font-family:Nunito`)}">
  <div style="${abs(26, 6, 'font:800 13px Nunito;color:#3E2F37')}">9:41</div>
  <div style="${abs(SW - 76, 7, 'width:48px;height:13px;display:flex;gap:6px;align-items:center')}"><span style="width:24px;height:11px;border:1.6px solid #3E2F37;border-radius:3px;padding:1px"><span style="display:block;width:70%;height:100%;background:#3E2F37;border-radius:1px"></span></span></div>
  <div style="${abs(18, 28, 'display:flex;gap:6px;color:#7B6B74')}">${tool(svg('<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>'))}${tool(svg('<path d="m15 5-7 7 7 7"/>'))}${tool(svg('<path d="m9 5 7 7-7 7"/>'))}</div>
  <div style="${abs(0, 36, `width:${SW}px;text-align:center;font:800 15px Nunito;color:#3E2F37;pointer-events:none`)}">My Reading Journal</div>
  <div style="${abs(SW - 412, 28, 'display:flex;gap:6px;align-items:center')}">
    ${tool(svg('<path d="M4 20l3.5-1 11-11a2.1 2.1 0 0 0-3-3l-11 11z"/>'), true)}${tool(svg('<path d="M9 15 4 20h5l2-2M9 15l7-7 4 4-7 7z"/>'))}${tool(svg('<path d="M8 20h12M5 15l8-8 6 6-5 5H9z"/>'))}${tool(svg('<path d="M8 4a4 3 0 1 0 0 6 4 3 0 1 0 0-6M8 10v10"/>'))}
    <span style="width:1px;height:24px;background:#E3D6DC;margin:0 6px"></span>
    ${['#33264F', '#C2668D', '#7FA38E'].map((c, i) => `<span style="width:22px;height:22px;border-radius:50%;background:${c};${i ? '' : `box-shadow:0 0 0 3px #FBF8FA,0 0 0 5px ${c}`};margin:0 3px"></span>`).join('')}
  </div></div>`;
// Stylus, drawn lying along +x from its tip at (0,0); rotated so it points down-left, like it is held in a right hand.
const PEN_LEN = 560;
const penShape = (fill, stroke = 'none') => `<path d="M0 0 L44 -10 L${PEN_LEN - 16} -13 Q${PEN_LEN} -13 ${PEN_LEN} 0 Q${PEN_LEN} 13 ${PEN_LEN - 16} 13 L44 10 Z" fill="${fill}" stroke="${stroke}"/>`;
const PEN = `<svg width="${PEN_LEN + 20}" height="60" viewBox="-6 -30 ${PEN_LEN + 20} 60" style="position:absolute;left:-6px;top:-30px;overflow:visible">
  <defs><linearGradient id="pb" x1="0" y1="-13" x2="0" y2="13" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".45" stop-color="#F4F1F3"/><stop offset="1" stop-color="#C9C1C6"/></linearGradient>
  <linearGradient id="pt" x1="0" y1="-10" x2="0" y2="10" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#EDEAEC"/><stop offset="1" stop-color="#B9B1B6"/></linearGradient></defs>
  ${penShape('url(#pb)', 'rgba(0,0,0,.08)')}<path d="M0 0 L44 -10 L44 10 Z" fill="url(#pt)"/><path d="M0 0 L9 -2.2 L9 2.2 Z" fill="#5B5157"/>
  <rect x="${PEN_LEN - 150}" y="-13" width="3" height="26" fill="rgba(0,0,0,.06)"/></svg>`;
const PEN_SHADOW = `<svg width="${PEN_LEN + 20}" height="60" viewBox="-6 -30 ${PEN_LEN + 20} 60" style="position:absolute;left:-6px;top:-30px;overflow:visible">${penShape('rgba(46,15,36,.34)')}</svg>`;

const CAPS = [
  [0.35, 2.7, 'Digital reading journal', `Your ${em('reading life,')} in one place.`],
  [2.7, 3.55, '100 linked book pages', `Tap a ${em('spine')} to open its review.`],
  [3.55, 8.65, 'A review page for every book', `Stars, spice and ${em('your thoughts.')}`],
  [8.65, 10.9, '12 monthly logs · TBR · challenge', `${em('Track')} every book you read.`],
  [10.9, 13.15, 'All included', `${em('5 colours,')} with a dark mode.`],
];
const STATS = [[129, '', 'pages'], [3100, '+', 'links'], [100, '', 'book reviews'], [50, '', 'challenge prompts'], [5, '', 'colours']];
const mark = `<div style="${abs(56, 1062, `display:flex;align-items:center;gap:10px;font:800 15px Nunito;letter-spacing:.2em;text-transform:uppercase;color:${P.muted};z-index:20`)}">
  <span style="width:26px;height:26px;border-radius:8px;background:${P.rose};display:grid;place-items:center;color:#fff">${ic('book', 15)}</span>QuietWins Reading Journal</div>`;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}*{box-sizing:border-box;margin:0;padding:0}
body{width:${W}px;height:${H}px;overflow:hidden;position:relative;font-family:Nunito;${blobs(false)}}
#cam{position:absolute;inset:0;perspective:2600px;perspective-origin:50% 45%;z-index:3}
#tab{position:absolute;left:0;top:0;width:${TBW}px;height:${TBH}px;transform-origin:0 0;transform-style:preserve-3d}
#body{position:absolute;inset:0;border-radius:64px;background:linear-gradient(150deg,#5A4B54,#1E171B 26%,#130E11 64%,#4A3B44);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset}
#shadow{position:absolute;left:40px;top:60px;width:${TBW - 80}px;height:${TBH - 40}px;border-radius:70px;background:rgba(46,15,36,.42);filter:blur(38px);transform:translateZ(-1px)}
#screen{position:absolute;left:${B}px;top:${B}px;width:${SW}px;height:${SH}px;border-radius:26px;overflow:hidden;background:#EDE8EB}
.pl{position:absolute;left:${POX}px;top:${BAR}px;width:1366px;height:1024px;border:0;transform:scale(${PS});transform-origin:0 0;background:#fff}
#flash{position:absolute;left:${POX}px;top:${BAR}px;width:${1366 * PS}px;height:${1024 * PS}px;background:#fff;opacity:0;z-index:4;pointer-events:none}
#tap{position:absolute;width:70px;height:70px;margin:-35px 0 0 -35px;border-radius:50%;opacity:0;z-index:6;border:3px solid rgba(178,75,121,.75);background:rgba(178,75,121,.16)}
#pen,#pens{position:absolute;left:0;top:0;width:0;height:0;z-index:8;transform-origin:0 0}
#pens{z-index:7;filter:blur(7px)}
#cap{position:absolute;left:50%;top:38px;transform:translateX(-50%);z-index:12;text-align:center;padding:20px 40px 24px;border-radius:30px;background:rgba(255,250,252,.9);box-shadow:0 18px 40px -22px rgba(46,15,36,.45);backdrop-filter:blur(10px);white-space:nowrap}
#cap .t{font:600 50px/1.05 Fraunces;letter-spacing:-.02em;color:${P.plum};margin-top:8px}
#name{position:absolute;left:50%;bottom:96px;transform:translateX(-50%);z-index:12;opacity:0;padding:13px 26px;border-radius:999px;background:#fff;color:${P.plum};font:800 21px Nunito;box-shadow:0 12px 28px -14px rgba(46,15,36,.55)}
#end{position:absolute;inset:0;z-index:30;opacity:0;${blobs(true)};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.st{width:200px;padding:22px 10px;border-radius:24px;background:rgba(255,255,255,.08);border:1.5px solid rgba(255,255,255,.16)}
.st b{display:block;font:600 52px/1 Fraunces;color:#FFF1F6}.st span{display:block;margin-top:8px;font:800 15px Nunito;letter-spacing:.14em;text-transform:uppercase;color:#F4C9DA}
</style></head><body>${confetti(false)}
<div id="cam"><div id="tab"><div id="shadow"></div><div id="body"></div>
  <div id="screen">${APPBAR}
    <iframe class="pl" id="f0"></iframe>${OTHERS.map((_, i) => `<iframe class="pl" id="f${i + 1}" style="clip-path:circle(0px at 0 0)"></iframe>`).join('')}
    <div id="flash"></div><div id="tap"></div></div>
  <div id="pens">${PEN_SHADOW}</div><div id="pen">${PEN}</div>
</div></div>
<div id="cap"><div class="k">${kick('')}</div><div class="t"></div></div>
<div id="name"></div>
${mark}
<div id="end">
  ${kick('Digital download · instant access', '#F4C9DA')}
  ${title(`QuietWins ${em('Reading', P.pink)} Journal`, 88, '#FFF1F6')}
  <div style="margin-top:42px;display:flex;gap:16px">${STATS.map(([n, s, l], i) => `<div class="st"><b id="n${i}">0</b><span>${l}</span></div>`).join('')}</div>
  <div style="margin-top:38px;font:600 22px Nunito;color:#E9C3D3">Undated · book tracker · TBR · reading challenge · GoodNotes · Notability · Android · iPad</div>
  <div style="${abs(0, 1052, `width:${W}px;display:flex;justify-content:center;align-items:center;gap:10px;font:800 16px Nunito;letter-spacing:.2em;text-transform:uppercase;color:#F4C9DA`)}">
    <span style="width:26px;height:26px;border-radius:8px;background:${P.pink};display:grid;place-items:center;color:${P.deep}">${ic('book', 15)}</span>QuietWins Reading Journal</div>
</div>
<script>
const CAPS=${JSON.stringify(CAPS)}, STATS=${JSON.stringify(STATS)}, COLOURS=${JSON.stringify(COLOURS.map(([, n]) => n))};
const DOCS=${JSON.stringify([MAIN, ...OTHERS]).replace(/<\//g, "<\\/")}, FILL_SHELF=${JSON.stringify(FILL_SHELF('blush')).replace(/<\//g, "<\\/")}, FILL_MONTH=${JSON.stringify(FILL_MONTH).replace(/<\//g, "<\\/")};
const B=${B}, PS=${PS}, POX=${POX}, BAR=${BAR}, TBW=${TBW}, TBH=${TBH}, W=${W}, H=${H};
const cl=(x)=>Math.max(0,Math.min(1,x)), ease=(x)=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}, lerp=(a,b,u)=>a+(b-a)*u;
const out=(x)=>1-Math.pow(1-cl(x),3);
let D, F, SECS, SHOW=[], WRITES=[], TICKS=[], DROPS=[], TAPS=[], WAY=[], REVEALS=[], CHIPS=[], FADES=[];

window.init = async () => {
  F=[...document.querySelectorAll('iframe')];
  await Promise.all(F.map((f,i)=>new Promise((r)=>{f.onload=r;f.srcdoc=DOCS[i];})));
  for (const f of F) await f.contentDocument.fonts.ready;
  D=F[0].contentDocument; const HW=F[0].contentWindow.HW;
  SECS=[...D.querySelectorAll('section.pg')];
  const show=(id,doc=D)=>doc.querySelectorAll('section.pg').forEach((s)=>s.classList.toggle('hide',s.id!==id));
  // screen point (in tablet space) of an element in the planner
  const pt=(el,fx=.5,fy=.5)=>{const r=el.getBoundingClientRect();return {x:B+POX+(r.x+r.width*fx)*PS,y:B+BAR+(r.y+r.height*fy)*PS};};
  const q=(s)=>D.querySelector(s);
  // handwriting: run a fill, keep the new spans (and ticks) in order
  const grab=(fn,doc=D,win=F[0].contentWindow)=>{const before=new Set(doc.querySelectorAll('.hw, svg path[stroke-width="3.2"]'));fn(win.HW);return [...doc.querySelectorAll('.hw, svg path[stroke-width="3.2"]')].filter((e)=>!before.has(e));};
  const box=(sec,label)=>[...D.getElementById(sec).querySelectorAll('.box')].find((b)=>(b.querySelector('.bl')?.textContent||'').trim().toLowerCase()===label.toLowerCase());

  // --- timeline: [time, what] ---
  let tw=0; const at=(t)=>{tw=t;};
  const way=(t,p,lift)=>WAY.push({t,x:p.x,y:p.y,lift});
  const moveTo=(t0,t1,p)=>{way(t0,WAY.length?WAY[WAY.length-1]:p,1);way(t1,p,1);};
  const tap=(t,p,to)=>{way(t-.07,p,1);way(t,p,0);way(t+.09,p,1);TAPS.push({t,p});if(to)SHOW.push([t+.1,to]);};
  const write=(el,t0,t1)=>{const r=()=>pt(el,0,.72),r2=()=>pt(el,1,.72);WRITES.push({el,t0,t1});const a=r(),b=r2();way(t0-.05,a,1);way(t0,a,0);way(t1,b,0);way(t1+.07,b,1);el.style.clipPath='inset(-10px 100% -10px -4px)';};
  const tick=(path,t0,t1)=>{const r=path.getBoundingClientRect();const pa=pt(path,.15,.55),pb=pt(path,.95,.05);TICKS.push({path,t0,t1});path.style.strokeDasharray=30;path.style.strokeDashoffset=30;way(t0-.04,pa,1);way(t0,pa,0);way(t1,pb,0);way(t1+.07,pb,1);};

  const grabS=(code,doc=D,win=F[0].contentWindow)=>{const before=new Set(doc.querySelectorAll('.hw, svg path[stroke-width="3.2"]'));win.eval(code);return [...doc.querySelectorAll('.hw, svg path[stroke-width="3.2"]')].filter((e)=>!before.has(e));};
  SHOW.push([0,'cover']);
  F[0].contentWindow.eval(FILL_SHELF);
  show('cover'); const btn=pt(q('#cover a[href="#index"]'));
  WAY.push({t:0,x:TBW+380,y:TBH*.62,lift:2.2}); way(1.05,{x:TBW+380,y:TBH*.62},2.2);
  way(1.55,btn,1); tap(1.68,btn,'index');
  show('index'); const sh=pt(q('#index .nav a[href="#shelf1"]'));
  moveTo(1.8,2.25,sh); tap(2.36,sh,'shelf1');
  show('shelf1'); const sp=pt(q('#shelf1 a.sp[href="#b-1"]'),.5,.55);
  moveTo(2.5,3.05,sp); tap(3.18,sp,'b-1');
  // review page: write live
  show('b-1');
  const [tt]=grab((H)=>H.fld('#b-1','Title','Pride and Prejudice'));
  const [au]=grab((H)=>H.fld('#b-1','Author','Jane Austen'));
  const [ge]=grab((H)=>H.fld('#b-1','Genre','Classic romance'));
  const one=grab((H)=>H.ln('#b-1','In one sentence',['Witty, warm and so much','better than I expected.']));
  q('#b-1 .cvbox').innerHTML='<div class="art" style="background:#8E2F5E;color:#FFE9F1"><div style="font:600 30px/1.05 Fraunces">Pride &amp; Prejudice</div><div style="width:40px;height:2px;background:#FFE9F1;opacity:.6"></div><div style="font:800 12px Nunito;letter-spacing:.16em;text-transform:uppercase">Jane Austen</div></div>';
  const art=q('#b-1 .cvbox .art'); FADES.push({el:art,t:4.95});
  moveTo(3.3,3.75,pt(tt,0,.72)); write(tt,3.8,4.45);
  moveTo(4.5,4.62,pt(au,0,.72)); write(au,4.65,5.1);
  moveTo(5.15,5.27,pt(ge,0,.72)); write(ge,5.3,5.75);
  const stars=[...box('b-1','My rating').querySelectorAll('.stars svg')];
  stars.forEach((st,i)=>{const p=pt(st);if(i===0)moveTo(5.8,5.98,p);else moveTo(6.02+(i-1)*.15,6.02+i*.15-.05,p);tap(6.04+i*.15,p);DROPS.push({el:st,t:6.04+i*.15,half:i===4});});
  const chip=[...box('b-1','The mood · circle any').querySelectorAll('.cp')].find((c)=>c.textContent==='Romantic');
  const cp=pt(chip); moveTo(6.85,7.0,cp); tap(7.05,cp); CHIPS.push({el:chip,t:7.05});
  moveTo(7.15,7.35,pt(one[0],0,.72)); write(one[0],7.38,7.95); moveTo(7.98,8.05,pt(one[1],0,.72)); write(one[1],8.08,8.5);
  const focusDay={x:(pt(tt).x+pt(one[0]).x)/2,y:(pt(tt).y+pt(one[0]).y)/2+20};
  // month tab -> month log
  const tab=pt(D.getElementById('b-1').querySelector('.tabs a[href="#m-1"]'));
  moveTo(8.6,8.85,tab); tap(8.95,tab,'m-1');
  show('m-1');
  const mfill=grabS(FILL_MONTH);
  const jan=mfill[0];
  const row=grab((H)=>H.td('#m-1 .tbl',[[],[],[],[],['5','Little Women','L. M. Alcott','449','5 ★']]));
  moveTo(9.05,9.35,pt(jan,0,.72)); write(jan,9.4,9.85);
  moveTo(9.9,10.05,pt(row[1],0,.72)); write(row[1],10.08,10.5); moveTo(10.52,10.6,pt(row[2],0,.72)); write(row[2],10.62,10.95);
  row.filter((e,i)=>i!==1&&i!==2).forEach((e,i)=>FADES.push({el:e,t:10.95+i*.05}));
  way(11.4,{x:TBW+420,y:TBH*.75},2.4);
  const focusMo=pt(row[1],.5,-2);
  F.slice(1).forEach((f)=>{f.contentWindow.eval(FILL_MONTH);f.contentWindow.HW.td('#m-1 .tbl',[[],[],[],[],['5','Little Women','L. M. Alcott','449','5 ★']]);});
  REVEALS=[11.15,11.7,12.25,12.8].map((t,i)=>({t,i:i+1,o:pt(row[2],1,.72)}));
  show(null);
  window.CAMK=[ // t, zoom, focus x, focus y, tilt x, tilt y, rot z, lift y
    [0, .5, TBW/2, TBH/2, 52, 0, -8, 160],[1.25,.74,TBW/2,TBH/2+10,9,-7,-1.5,0],[3.2,.75,TBW/2,TBH/2+10,8,-6,-1.5,0],
    [3.85,1.1,focusDay.x,focusDay.y,6,-4,-1,0],[8.4,1.13,focusDay.x+10,focusDay.y+20,5,-3,-1,0],[9.0,.76,TBW/2,TBH/2+10,8,-6,-1.5,0],
    [9.7,1.0,focusMo.x,focusMo.y,7,-5,-1,0],[10.85,1.02,focusMo.x,focusMo.y,7,-5,-1,0],[11.4,.76,TBW/2,TBH/2+10,9,6,1.2,0],[13.2,.8,TBW/2,TBH/2+10,10,8,1.6,0]];
};

const camAt=(t)=>{const K=window.CAMK;let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[i],b=K[i+1];const u=ease((t-a[0])/(b[0]-a[0]));return a.map((v,j)=>lerp(v,b[j],u));};
const penAt=(t)=>{let i=0;while(i<WAY.length-2&&t>WAY[i+1].t)i++;const a=WAY[i],b=WAY[i+1];if(t<=a.t)return a;if(t>=b.t)return b;
  const lin=a.lift===0&&b.lift===0;const u=lin?(t-a.t)/(b.t-a.t):ease((t-a.t)/(b.t-a.t));
  const arc=(a.lift>=1&&b.lift>=1)?Math.sin(Math.PI*u)*.5:0;
  let x=lerp(a.x,b.x,u),y=lerp(a.y,b.y,u);
  if(lin){y+=Math.sin(u*46)*2.2;} // a little hand wobble while writing
  return {x,y,lift:lerp(a.lift,b.lift,u)+arc};};

window.render=(t)=>{
  // which page is on screen
  let cur='cover',since=0;for(const [a,id] of SHOW)if(t>=a){cur=id;since=a;}
  SECS.forEach((s)=>s.classList.toggle('hide',s.id!==cur));
  document.getElementById('flash').style.opacity=since>0?.55*(1-cl((t-since)/.16)):0;
  // handwriting
  for(const w of WRITES){const u=cl((t-w.t0)/(w.t1-w.t0));w.el.style.clipPath=u>=1?'none':'inset(-10px '+((1-u)*100)+'% -10px -4px)';}
  for(const k of TICKS)k.path.style.strokeDashoffset=30*(1-cl((t-k.t0)/(k.t1-k.t0)));
  for(const d of DROPS)d.el.setAttribute('fill',t>=d.t?(d.half?'url(#half)':'var(--ac)'):'none');
  for(const c of CHIPS)c.el.classList.toggle('on',t>=c.t);
  for(const f of FADES)f.el.style.opacity=cl((t-f.t)/.3);
  // colours
  REVEALS.forEach((r)=>{const u=out((t-r.t)/.6);const f=document.getElementById('f'+r.i);
    f.style.clipPath=t<r.t?'circle(0px at '+r.o.x+'px '+r.o.y+'px)':'circle('+(u*2300)+'px at '+((r.o.x-B-POX)/PS)+'px '+((r.o.y-B-BAR)/PS)+'px)';});
  const nm=document.getElementById('name');nm.style.opacity=0;
  REVEALS.forEach((r,i)=>{const nx=REVEALS[i+1]?REVEALS[i+1].t:13.15;if(t>=r.t+.1&&t<nx){nm.textContent=COLOURS[i];nm.style.opacity=cl((t-r.t-.1)/.15);}});
  // camera
  const [,z,fx,fy,ax,ay,az,ly]=camAt(t);
  document.getElementById('tab').style.transform='translate('+(W/2)+'px,'+(H/2+40+ly)+'px) rotateX('+ax+'deg) rotateY('+ay+'deg) rotateZ('+az+'deg) scale('+z+') translate('+(-fx)+'px,'+(-fy)+'px)';
  document.getElementById('shadow').style.opacity=cl(t/1.2);
  // stylus
  const p=penAt(t),lift=Math.max(0,p.lift),pen=document.getElementById('pen'),ps=document.getElementById('pens');
  const ang=-38-lift*3;
  pen.style.transform='translate('+(p.x+lift*4)+'px,'+(p.y-lift*16)+'px) rotate('+ang+'deg)';
  ps.style.transform='translate('+(p.x+18+lift*26)+'px,'+(p.y+12+lift*22)+'px) rotate('+ang+'deg)';
  ps.style.opacity=.75-lift*.18;
  // tap rings
  const tp=document.getElementById('tap');tp.style.opacity=0;
  for(const k of TAPS){const u=(t-k.t)/.42;if(u>=0&&u<=1){tp.style.left=(k.p.x-B)+'px';tp.style.top=(k.p.y-B)+'px';tp.style.opacity=1-u;tp.style.transform='scale('+(.4+out(u)*.9)+')';}}
  // caption
  const cap=document.getElementById('cap');let c=null;for(const k of CAPS)if(t>=k[0]&&t<k[1])c=k;
  if(c){cap.querySelector('.k div').textContent=c[2];cap.querySelector('.t').innerHTML=c[3];const u=out((t-c[0])/.35),v=c[1]>=13?cl((c[1]-t)/.3):1;
    cap.style.opacity=Math.min(u,v);cap.style.transform='translateX(-50%) translateY('+((1-u)*-14)+'px)';}else cap.style.opacity=0;
  // end card
  const E=13.15,en=document.getElementById('end');en.style.opacity=out((t-E)/.4);
  [...en.children].forEach((ch,i)=>{ch.style.transform='translateY('+((1-out((t-E-.08-i*.07)/.5))*26)+'px)';});
  STATS.forEach(([n,s],i)=>{const u=out((t-E-.25-i*.06)/.9);document.getElementById('n'+i).textContent=Math.round(n*u).toLocaleString('en-US')+(u>=1?s:'');});
};
</script></body></html>`;

const browser = await chromium.launch();
const pg = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
await pg.setContent(html, { waitUntil: 'load' });
await pg.evaluate(() => document.fonts.ready);
await pg.evaluate(() => window.init());
if (process.argv[2] === 'stills') {
  const ts = process.argv.slice(3).map(Number);
  for (const t of ts.length ? ts : [0.6, 1.7, 2.4, 3.2, 4.4, 5.9, 7.1, 8.2, 9.1, 10.3, 11.3, 12.4, 13.0, 14.6]) {
    await pg.evaluate((x) => window.render(x), t);
    await pg.screenshot({ path: `${OUT}still-${t.toFixed(2).replace('.', '_')}.jpg`, type: 'jpeg', quality: 80 });
  }
} else {
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-vf', 'scale=1440:1080:flags=lanczos,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-movflags', '+faststart', '-an', OUT + 'etsy-listing-video.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
  const N = Math.round(T * FPS);
  for (let i = 0; i < N; i++) {
    await pg.evaluate((x) => window.render(x), i / FPS);
    const buf = await pg.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  console.log('video done');
}
await browser.close();
