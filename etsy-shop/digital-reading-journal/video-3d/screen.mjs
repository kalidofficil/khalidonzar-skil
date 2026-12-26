// What happens on the tablet: the real journal pages (same HTML as the PDF), tapped and written on, frame by frame.
//   node screen.mjs <film> <out-dir> [still times...]
// Writes one JPG per changed frame plus track.json (which picture belongs to which frame, and the path of the pen tip).
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { buildHtml, THEMES } from '../build.mjs';
import { HW_JS, FILL_TBR, FILL_MOOD, FILL_MONTH, FILL_CHALLENGE, FILL_BINGO, FILL_REVIEW } from '../make_photos.mjs';
import { FONTS } from '../../adhd-digital-planner-2027/make_photos.mjs';
import { shelfFill } from '../thumb-3d/shelf50.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [FILM, OUT, ...STILLS] = process.argv.slice(2); mkdirSync(OUT, { recursive: true });
const FPS = 30, T = 15;

// ---------- the journal, cut down to the pages a film visits ----------
function journalDoc(theme, keep) {
  const { html } = buildHtml(theme), parts = html.split('<section '), last = parts.length - 1, K = THEMES[theme], ink = K.dark ? '#FFE3EE' : '#33264F';
  const body = parts.slice(1).map((p, i) => { const end = p.lastIndexOf('</section>') + 10, id = p.match(/id="([^"]+)"/)[1]; return (keep.includes(id) ? '<section ' + p.slice(0, end) : '') + (i + 1 === last ? p.slice(end) : ''); }).join('');
  const style = `${FONTS}:root{--hw:${ink};--sb:${K.warm}}html,body{margin:0;overflow:hidden}.hide{display:none!important}
    .hw{font-family:Caveat;font-weight:600;font-size:25px;line-height:1;color:${ink};margin-left:10px;white-space:nowrap;display:inline-block}
    .cp.on{box-shadow:0 0 0 2.6px ${ink};transform:rotate(-2deg)}
    .sp span.hw{writing-mode:vertical-rl;transform:rotate(180deg);margin:6px 0 0;font-size:22px;max-height:74%;overflow:hidden;width:auto;height:auto;border:0;background:none;border-radius:0;display:block}
    td .hw{line-height:.8}
    .cvbox .art{width:100%;height:100%;border-radius:8px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:18px;gap:10px}
    #tap{position:absolute;width:76px;height:76px;margin:-38px 0 0 -38px;border-radius:50%;opacity:0;z-index:99;pointer-events:none;border:4px solid ${K.deskDark ? 'rgba(255,214,228,.95)' : 'rgba(178,75,121,.9)'};background:rgba(178,75,121,.22)}`;
  const defs = `<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="half"><stop offset="50%" stop-color="${K.accent}"/><stop offset="50%" stop-color="transparent"/></linearGradient></defs></svg><div id="tap"></div>`;
  return (parts[0] + body).replace('</style>', style + '</style>').replace('<body>', '<body>' + defs).replace('</body>', `<script>${HW_JS}</script></body>`);
}
// The real books on the wooden shelf keep their colour when they land on the digital one.
const REAL = { 1: '#B8336F', 2: '#F08FB2', 3: '#5E8A6E', 4: '#7A1E4E', 5: '#F2B45A', 6: '#D9577F', 7: '#F7BFD0', 10: '#8FBF9F', 14: '#4A1838' };
const FILMS = {
  shelf: { docs: [['rose', ['shelf1', 'b-1']], ['plumnight', ['shelf1']]] },
  inside: { docs: [['berry', ['cover', 'index', 'tbr', 'shelf1', 'b-1', 'mb-1', 'm-1', 'challenge', 'goals']], ['plum', ['shelf1']], ['plumnight', ['shelf1']], ['blush', ['shelf1']], ['rose', ['shelf1']], ['berry', ['shelf1']]] }
};
const F = FILMS[FILM], docs = F.docs.map(([t, k]) => journalDoc(t, k));
const J = (x) => JSON.stringify(x).replace(/<\//g, '<\\/');

const html = `<!doctype html><html><head><meta charset="utf-8"><style>*{margin:0;padding:0}body{width:1366px;height:1024px;overflow:hidden;position:relative;background:#000}
iframe{position:absolute;left:0;top:0;width:1366px;height:1024px;border:0}</style></head><body>${docs.map((_, i) => `<iframe id="f${i}"></iframe>`).join('')}
<script>
const DOCS=${J(docs)}, FILM=${J(FILM)};
const FILLS=${J({ shelf: shelfFill(FILM === 'shelf' ? REAL : {}), tbr: FILL_TBR, mood: FILL_MOOD, month: FILL_MONTH, challenge: FILL_CHALLENGE, bingo: FILL_BINGO, review: FILL_REVIEW })};
const cl=(x)=>Math.max(0,Math.min(1,x)), out=(x)=>1-Math.pow(1-cl(x),3), lerp=(a,b,u)=>a+(b-a)*u;
const back=(x)=>{x=cl(x);const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2);};
let FR,D,Wn; const SHOW=[],WRITES=[],TICKS=[],DROPS=[],TAPS=[],WAY=[],WIPES=[],CHIPS=[],FADES=[],POPS=[],SETS=[],SPINES=[],DROPIN=[];
window.init=async()=>{
  FR=[...document.querySelectorAll('iframe')];
  await Promise.all(FR.map((f,i)=>new Promise((r)=>{f.onload=r;f.srcdoc=DOCS[i];}))); for(const f of FR) await f.contentDocument.fonts.ready;
  D=FR[0].contentDocument; Wn=FR[0].contentWindow; const HW=Wn.HW;
  const show=(id,doc=D)=>doc.querySelectorAll('section.pg').forEach((s)=>s.classList.toggle('hide',s.id!==id));
  const q=(s)=>D.querySelector(s), qa=(s)=>[...D.querySelectorAll(s)];
  const pt=(el,fx=.5,fy=.5)=>{const r=el.getBoundingClientRect();return {x:r.x+r.width*fx,y:r.y+r.height*fy};};
  const NEW='.hw, svg path[stroke-width="3.2"]';
  const grab=(fn)=>{const b=new Set(qa(NEW));typeof fn==='string'?Wn.eval(fn):fn(HW);return qa(NEW).filter((e)=>!b.has(e));};
  const box=(sec,l)=>[...D.getElementById(sec).querySelectorAll('.box')].find((b)=>(b.querySelector('.bl')?.textContent||'').trim().toLowerCase()===l.toLowerCase());
  // pen path: t, page position, height above the glass (0 = writing, 1 = hovering, bigger = away)
  const way=(t,p,lift)=>WAY.push({t,x:p.x,y:p.y,lift,w:0});
  const moveTo=(t0,t1,p)=>{way(t0,WAY.length?WAY[WAY.length-1]:p,1);way(t1,p,1);};
  const tap=(t,p,to)=>{way(t-.08,p,1);way(t,p,0);way(t+.1,p,1);TAPS.push({t,p});if(to)SHOW.push([t+.1,to]);};
  const tapT=(t,p)=>{way(t-.05,p,.7);way(t,p,0);way(t+.05,p,.7);TAPS.push({t,p,s:1});};
  const write=(el,t0,t1)=>{WRITES.push({el,t0,t1});const a=pt(el,0,.62),b=pt(el,1,.62);way(t0-.04,a,.6);way(t0,a,0);WAY[WAY.length-1].w=Math.max(3,Math.round(el.textContent.length*.8));way(t1,b,0);way(t1+.08,b,.8);};
  const set=(el,t,props)=>{const orig={};for(const k in props)orig[k]='';SETS.push({el,t,props,orig});};
  const fade=(l,t,d=.05)=>l.forEach((e,i)=>FADES.push({el:e,t:t+i*d}));
  const far=(t,p,l)=>way(t,p,l), AWAY={x:1500,y:900};
  const spineT={}; const shelfIn=(ts)=>{const h=grab(FILLS.shelf);qa('#shelf1 a.sp').forEach((s)=>{const n=+s.getAttribute('href').slice(3);SPINES.push({el:s,hw:s.querySelector('.hw'),t:ts(n),c:s.style.background,bc:s.style.borderColor});});};
  const cover='<div class="art" style="background:#8E2F5E;color:#FFE9F1"><div style="font:600 30px/1.05 Fraunces">Pride &amp; Prejudice</div><div style="width:40px;height:2px;background:#FFE9F1;opacity:.6"></div><div style="font:800 12px Nunito;letter-spacing:.16em;text-transform:uppercase">Jane Austen</div></div>';

  if(FILM==='shelf'){
    // real books land on their own spine, then the rest of the shelf fills in a wave
    const LAND=window.LAND=${J({ 2: 1.25, 1: 1.47, 3: 1.69, 7: 1.91, 4: 2.13, 14: 2.35, 5: 2.57, 10: 2.79 })};
    SHOW.push([0,'shelf1']); show('shelf1');
    let k=0; shelfIn((n)=>LAND[n]??(2.72+((n-1)%25)*.047+(n>25?.12:0)+((n*7)%5)*.02));
    window.SPOT={}; for(const n in LAND){const r=q('#shelf1 a.sp[href="#b-'+n+'"]').getBoundingClientRect();SPOT[n]={x:r.x+r.width/2,y:r.y+r.height/2,h:r.height,w:r.width};}
    const sp=pt(q('#shelf1 a.sp[href="#b-1"]'),.5,.6);
    far(0,AWAY,5); far(3.75,AWAY,5); way(4.4,sp,1); tap(4.62,sp,'b-1');
    show('b-1');
    // the review, written live; the rest of the page fills in behind the pen
    const all=[]; const [tt]=grab((H)=>H.fld('#b-1','Title','Pride and Prejudice')),[au]=grab((H)=>H.fld('#b-1','Author','Jane Austen'));
    const rest=grab((H)=>{H.fld('#b-1','Genre','Classic romance');H.fld('#b-1','Pages','432');H.fld('#b-1','Series','standalone');H.fld('#b-1','Started','Jan 3');H.fld('#b-1','Finished','Jan 12');});
    const one=grab((H)=>H.ln('#b-1','In one sentence',['Witty, warm and so much better than I expected.']))[0];
    const th=grab((H)=>H.ln('#b-1','My thoughts',['','Lizzy is the best. Funny and stubborn and smart.','Mr Darcy started rude but the letter changed','everything for me. Loved the sisters too.','Slow at the start, could not put it down after','the ball at Netherfield.']));
    const tr=grab((H)=>H.ln('#b-1','Tropes & tags',['enemies to lovers, slow burn','first impressions are wrong!']));
    const fq=grab((H)=>{H.ln('#b-1','Favourite quote',['','The letter scene, p. 201']);H.ln('#b-1','Favourite character',['','Elizabeth Bennet','and Mr Bennet, so dry!']);H.ln('#b-1','Read next · similar books',['','Persuasion, Emma, North and South']);});
    q('#b-1 .cvbox').innerHTML=cover; POPS.push({el:q('#b-1 .cvbox .art'),t:4.86});
    moveTo(4.78,5.0,pt(tt,0,.62)); write(tt,5.05,5.62); moveTo(5.7,5.74,pt(au,0,.62)); write(au,5.8,6.12); fade(rest,6.1,.07);
    const st=[...box('b-1','My rating').querySelectorAll('.stars svg')];
    st.forEach((s,i)=>{const p=pt(s),t=6.5+i*.15;if(!i)moveTo(6.2,6.42,p);else way(t-.07,p,.8);tapT(t,p);DROPS.push({el:s,t,half:i===4});});
    const sc=box('b-1','Spice level').querySelectorAll('.stars svg')[0]; const sp1=pt(sc); way(7.24,sp1,.9); tapT(7.32,sp1); DROPS.push({el:sc,t:7.32});
    const cp=(l,w)=>[...box('b-1',l).querySelectorAll('.cp')].find((c)=>c.textContent===w);
    [['How I read it','My own',7.45],['The mood · circle any','Romantic',7.5],['The mood · circle any','Funny',7.56]].forEach(([l,w,t])=>CHIPS.push({el:cp(l,w),t}));
    fade(tr,7.5,.15);
    moveTo(7.42,7.78,pt(one,0,.62)); write(one,7.85,8.62);
    moveTo(8.7,8.8,pt(th[0],0,.62)); write(th[0],8.86,9.42); moveTo(9.5,9.54,pt(th[1],0,.62)); write(th[1],9.6,10.05); fade(th.slice(2),9.8,.12); fade(fq,9.7,.1);
    [['Recommend it?','Yes!',10.0],['Reread it?','Yes',10.05]].forEach(([l,w,t])=>CHIPS.push({el:cp(l,w),t}));
    // back to the shelf, and the night edition opens from the spine that was tapped
    const back_=pt(q('#b-1 .mh .mnav a[href="#shelf1"]')); moveTo(10.13,10.42,back_); tap(10.55,back_,'shelf1'); far(11.2,AWAY,5);
    show('shelf1',FR[1].contentDocument); FR[1].contentWindow.eval(FILLS.shelf);
    WIPES.push({i:1,t:11.5,d:.95,x:sp.x,y:sp.y});
  }
  if(FILM==='inside'){
    SHOW.push([0,'cover']); show('cover'); const b0=pt(q('#cover a[href="#index"]'));
    far(0,{x:1250,y:900},2.4); way(.62,b0,1); tap(.8,b0,'index');
    show('index'); const n1=pt(q('#index .nav a[href="#tbr"]')); moveTo(1.15,1.5,n1); tap(1.62,n1,'tbr');
    // TBR list
    show('tbr'); const R=[['Jane Eyre','C. Bronte','Classic','✓',''],['Little Women','L. M. Alcott','Classic','✓','✓'],['Emma','Jane Austen','Romance','',''],['Frankenstein','M. Shelley','Horror','✓',''],['Middlemarch','George Eliot','Literary','✓',''],['Villette','C. Bronte','Classic','',''],['Cranford','E. Gaskell','Cozy','✓','']];
    const tb=grab((H)=>H.td('#tbr .page.l .tbl',R)); const byRow=(k)=>tb.filter((e)=>e.closest('tr')===qa('#tbr .page.l .tbl tr')[k+1]);
    const r0=byRow(0),r1=byRow(1); moveTo(1.8,2.0,pt(r0[0],0,.62)); write(r0[0],2.05,2.4); fade(r0.slice(1),2.4,.06); moveTo(2.5,2.56,pt(r1[0],0,.62)); write(r1[0],2.62,3.0); fade(r1.slice(1),3.0,.06);
    for(let k=2;k<R.length;k++)fade(byRow(k),3.0+(k-2)*.11,.03);
    const n2=pt(q('#tbr .nav a[href="#shelf1"]')); moveTo(3.15,3.42,n2); tap(3.55,n2,'shelf1');
    show('shelf1'); grab(FILLS.shelf); const sp=pt(q('#shelf1 a.sp[href="#b-1"]'),.5,.6); moveTo(3.68,3.9,sp); tap(4.05,sp,'b-1');
    show('b-1'); grab(FILLS.review); const mb=pt(q('#b-1 .mh .mnav a[href="#mb-1"]')); moveTo(4.2,4.5,mb); tap(4.66,mb,'mb-1');
    // moodboard: photos drop in, colours, words
    show('mb-1'); grab(FILLS.mood.replace('tall + brooding','tall, broody')); const mt=qa('#mb-1 .hw').filter((e)=>!e.closest('.ph'));
    qa('#mb-1 .ph > div').forEach((e,i)=>DROPIN.push({el:e,t:4.92+i*.17,r:[-3,3,-2,2,-2,3][i]}));
    qa('#mb-1 .pal i').forEach((e,i)=>{if(e.style.background)set(e,5.75+i*.08,{background:e.style.background,borderStyle:'solid'});}); qa('#mb-1 .pal.ic span').slice(0,2).forEach((e,i)=>set(e,6.1+i*.1,{background:e.style.background,color:e.style.color}));
    const ws=['witty','romantic','cozy'].map((w)=>mt.find((e)=>e.textContent===w)); moveTo(4.85,5.6,pt(ws[0],0,.62)); write(ws[0],5.72,5.98); moveTo(6.02,6.05,pt(ws[1],0,.62)); write(ws[1],6.1,6.42); way(6.48,pt(ws[2],0,.62),.8); write(ws[2],6.54,6.78);
    fade(mt.filter((e)=>!ws.includes(e)),5.6,.075);
    const m1=pt(q('#mb-1 a[href="#m-1"]')); moveTo(6.9,7.12,m1); tap(7.25,m1,'m-1');
    // month
    show('m-1'); const mo=grab(FILLS.month.replace("'Anne Elliot!!', 'quiet, kind, perfect', 'ending made me cry'","'Anne Elliot!!', 'quiet, kind', 'I cried'")); const jan=mo.find((e)=>e.textContent==='January'&&e.closest('.h1')), days=mo.filter((e)=>e.closest('.ppd')), others=mo.filter((e)=>e!==jan&&!days.includes(e));
    moveTo(7.35,7.55,pt(jan,0,.62)); write(jan,7.6,7.95); fade(others,7.75,.03); fade(days,7.9,.06); POPS.push({el:q('#m-1 .cvbox .art'),t:8.0});
    qa('#m-1 .prog i').filter((e)=>e.style.background).forEach((e,i)=>set(e,8.15+i*.07,{background:e.style.background}));
    // challenges
    const n3=pt(q('#m-1 .nav a[href="#challenge"]')); moveTo(8.55,8.85,n3); tap(9.0,n3,'challenge'); show('challenge'); grab(FILLS.challenge); const mr=pt(q('#challenge a[href="#goals"]')); moveTo(9.12,9.3,mr); tap(9.42,mr,'goals');
    show('goals'); grab(FILLS.bingo); const sq=qa('#goals .bingo div'),diag=[0,6,12,18,24];
    qa('#goals .cnt i').filter((e)=>e.style.background).forEach((e,i)=>set(e,9.62+i*.016,{background:e.style.background,color:e.style.color}));
    sq.forEach((e,k)=>{const di=diag.indexOf(k),h=e.querySelector('.hw');if(!e.style.background&&di<0)return;const t=di>=0?9.85+di*.2:10.9+(k%5)*.05;if(e.style.background)set(e,t,{background:e.style.background});if(h)FADES.push({el:h,t:t+.03});if(di>=0){const p=pt(e,.5,.62);if(!di)moveTo(9.54,9.78,p);else way(t-.09,p,.8);tapT(t,p);POPS.push({el:e,t:t-.02,soft:1});}});
    // the five colours
    const n4=pt(q('#goals .nav a[href="#shelf1"]')); moveTo(10.8,11.08,n4); tap(11.2,n4,'shelf1'); far(11.8,AWAY,5);
    for(let i=1;i<FR.length;i++){show('shelf1',FR[i].contentDocument);FR[i].contentWindow.eval(FILLS.shelf);WIPES.push({i,t:11.55+(i-1)*.42,d:.5,x:683,y:512});}
  }
  WAY.sort((a,b)=>a.t-b.t); render(0);
  return {way:WAY,spot:window.SPOT||null,land:window.LAND||null,taps:TAPS.map((k)=>({t:k.t,x:k.p.x,y:k.p.y}))};
};
window.render=(t)=>{
  const sig=[]; const S=(k)=>sig.push(k);
  let cur=SHOW[0][1],since=-9; for(const [a,id] of SHOW)if(t>=a){cur=id;since=a;}
  D.querySelectorAll('section.pg').forEach((s)=>{s.classList.toggle('hide',s.id!==cur);}); S(cur);
  const fl=since>0?cl((t-since)/.2):1; D.body.style.filter=fl<1?'brightness('+(1+.35*(1-fl))+')':''; S(fl.toFixed(2));
  for(const w of WRITES){const u=cl((t-w.t0)/(w.t1-w.t0));w.el.style.clipPath=u>=1?'none':'inset(-12px '+((1-u)*100)+'% -12px -4px)';S(u.toFixed(3));}
  for(const d of DROPS){const u=cl((t-d.t)/.3);d.el.setAttribute('fill',t>=d.t?(d.half?'url(#half)':'var(--ac)'):'none');d.el.style.transform=t>=d.t&&u<1?'scale('+(1+.55*Math.sin(Math.PI*u))+')':'';S(t>=d.t?u.toFixed(2):'-');}
  for(const c of CHIPS){c.el.classList.toggle('on',t>=c.t);S(t>=c.t);}
  for(const f of FADES){const u=cl((t-f.t)/.22);f.el.style.opacity=u;S(u.toFixed(2));}
  for(const p of POPS){const u=cl((t-p.t)/.38);if(p.soft){p.el.style.transform=u>0&&u<1?'scale('+(1+.09*Math.sin(Math.PI*u))+')':'';p.el.style.zIndex=u>0&&u<1?5:'';p.el.style.position='relative';}else{p.el.style.opacity=cl(u*3);p.el.style.transform='scale('+(.6+.4*back(u))+')';}S(u.toFixed(2));}
  for(const p of DROPIN){const u=cl((t-p.t)/.45);p.el.style.opacity=cl(u*4);p.el.style.transform='scale('+(1.35-.35*back(u))+') rotate('+((1-out(u))*p.r*3)+'deg)';p.el.style.boxShadow=u>0&&u<1?'0 '+(30*(1-u)+4)+'px '+(40*(1-u)+6)+'px -8px rgba(60,10,40,.45)':'';p.el.parentElement.style.zIndex=u>0&&u<1?20:'';S(u.toFixed(2));}
  for(const s of SETS){const on=t>=s.t;for(const k in s.props)s.el.style[k]=on?s.props[k]:s.orig[k];S(on);}
  for(const s of SPINES){const u=cl((t-s.t)/.42),on=t>=s.t;s.el.style.background=on?s.c:'';s.el.style.borderColor=on?s.bc:'';s.hw.style.opacity=cl((t-s.t-.08)/.2);
    s.el.style.transformOrigin='50% 100%';s.el.style.transform=on&&u<1?'scale('+(1+.16*Math.sin(Math.PI*u)*(1-u))+','+(1+.13*Math.sin(Math.PI*u)*(1-u*.4))+')':'';s.el.style.filter=on&&u<1?'brightness('+(1+.16*(1-u))+')':'';S(on?u.toFixed(2):'-');}
  for(const w of WIPES){const f=FR[w.i],u=out((t-w.t)/w.d);f.style.visibility=t<w.t?'hidden':'visible';f.style.clipPath=u>=1?'none':'circle('+(u*1650)+'px at '+w.x+'px '+w.y+'px)';S(t<w.t?'-':u.toFixed(3));}
  const tp=D.getElementById('tap');tp.style.opacity=0;let ts='';for(const k of TAPS){const u=(t-k.t)/(k.s?.26:.4);if(u>=0&&u<=1){tp.style.left=k.p.x+'px';tp.style.top=k.p.y+'px';tp.style.opacity=(1-u)*(k.s?.7:1);tp.style.transform='scale('+((k.s?.3:.4)+out(u)*(k.s?.6:1))+')';ts=k.t+':'+u.toFixed(2);}} S(ts);
  return sig.join('|');
};
</script></body></html>`;

const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1366, height: 1024 }, deviceScaleFactor: 2 });
pg.on('pageerror', (e) => console.error('PAGE', e.message));
await pg.setContent(html, { waitUntil: 'load' }); const track = await pg.evaluate(() => window.init());
if (STILLS.length) for (const t of STILLS) { await pg.evaluate((x) => window.render(x), +t); await pg.screenshot({ path: `${OUT}/s-${(+t).toFixed(2)}.jpg`, type: 'jpeg', quality: 85 }); }
else {
  const idx = []; let last = null, n = -1;
  for (let i = 0; i < T * FPS; i++) { const s = await pg.evaluate((x) => window.render(x), (i + .5) / FPS); if (s !== last) { n++; last = s; await pg.screenshot({ path: `${OUT}/${n}.jpg`, type: 'jpeg', quality: 93 }); } idx.push(n); }
  writeFileSync(`${OUT}/track.json`, JSON.stringify({ ...track, idx, n: n + 1 })); console.log(FILM, 'screens', n + 1);
}
await b.close();
