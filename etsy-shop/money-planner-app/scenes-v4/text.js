// Adds the headline layer (luxury stationery style) on the composited scenes. Text only; screens untouched.
'use strict';
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const D = __dirname;
const F = (n) => 'file://' + path.join(D, 'fonts', n + '.woff2');
const W = 2000, H = 1500;
const WINE = '#7a1f3d', NAVY = '#1f2440', GOLD = '#c9a66b';
const I = { // simple line icons
  cal: '<rect x="4" y="6" width="24" height="22" rx="4"/><path d="M4 13h24M11 3v6M21 3v6"/>',
  bill: '<path d="M8 3h16v26l-4-3-4 3-4-3-4 3z"/><path d="M12 10h8M12 15h8M12 20h5"/>',
  pay: '<rect x="3" y="8" width="26" height="17" rx="3"/><circle cx="16" cy="16.5" r="4"/><path d="M7 12v9M25 12v9"/>',
  pig: '<path d="M6 17a10 8 0 1 0 20 0a10 8 0 1 0-20 0"/><path d="M12 9l-2-4 5 2M22 25v3M11 25v3M27 15h3"/><circle cx="21" cy="15" r="1"/>',
  debt: '<path d="M4 26h24"/><path d="M7 22V12M13 22V8M19 22v-6M25 22v-3"/>',
  goal: '<circle cx="16" cy="16" r="12"/><circle cx="16" cy="16" r="7"/><circle cx="16" cy="16" r="2"/>',
  phone: '<rect x="9" y="3" width="14" height="26" rx="3"/><path d="M14 25h4"/>',
  off: '<path d="M4 12a17 17 0 0 1 24 0M8 17a11 11 0 0 1 16 0M12.5 22a5 5 0 0 1 7 0"/><path d="M5 4l22 24"/>',
  lock: '<rect x="6" y="14" width="20" height="14" rx="3"/><path d="M10 14v-4a6 6 0 0 1 12 0v4"/>',
  chart: '<path d="M4 28h24M8 24v-8M14 24V10M20 24v-5M26 24V6"/>',
  heart: '<path d="M16 27S4 19.5 4 11.5A6 6 0 0 1 16 9a6 6 0 0 1 12 2.5C28 19.5 16 27 16 27z"/>',
  palette: '<path d="M16 4a12 12 0 1 0 0 24c2 0 2-2 1-3s-1-3 1-3h4a6 6 0 0 0 6-6C28 9 23 4 16 4z"/><circle cx="10" cy="15" r="1.5"/><circle cx="14" cy="10" r="1.5"/><circle cx="20" cy="10" r="1.5"/>',
  cloud: '<path d="M9 24h15a5 5 0 0 0 0-10 8 8 0 0 0-15-1 5.5 5.5 0 0 0 0 11z"/>',
  report: '<rect x="5" y="4" width="22" height="24" rx="3"/><path d="M10 22v-5M16 22v-9M22 22v-3"/>'
};
const icon = (k, c) => `<svg viewBox="0 0 32 32" width="40" height="40" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${I[k]}</svg>`;

function page(s) {
  const dark = s.dark, ink = dark ? '#fbf3ee' : WINE, soft = dark ? 'rgba(31,36,64,.0)' : 'rgba(250,240,240,0)';
  const fade = dark ? 'rgba(24,27,48,.92)' : 'rgba(252,244,242,.93)';
  const pills = (s.pills || []).map(p => `<div class="pill"><span class="ic">${icon(p[0], dark ? GOLD : WINE)}</span><span>${p[1]}</span></div>`).join('');
  return `<!doctype html><html><head><style>
  @font-face{font-family:Corm;src:url(${F('cormorant-garamond-latin-700-normal')})}
  @font-face{font-family:CormI;src:url(${F('cormorant-garamond-latin-600-italic')})}
  @font-face{font-family:Pinyon;src:url(${F('pinyon-script-latin-400-normal')})}
  @font-face{font-family:Allura;src:url(${F('allura-latin-400-normal')})}
  @font-face{font-family:Jost;src:url(${F('jost-latin-500-normal')})}
  @font-face{font-family:JostB;src:url(${F('jost-latin-600-normal')})}
  *{margin:0;box-sizing:border-box}
  body{width:${W}px;height:${H}px;position:relative;overflow:hidden;font-family:Jost}
  .bgb{position:absolute;inset:-40px;background:url(${'file://' + path.join(D, 'out', s.scene)}) center/cover;filter:blur(28px) brightness(1.02)}
  .bg{position:absolute;inset:0;background:url(${'file://' + path.join(D, 'out', s.scene)}) center/cover;${s.scale ? `transform:scale(${s.scale});transform-origin:50% 100%;-webkit-mask-image:linear-gradient(to right, transparent 0, #000 9%, #000 91%, transparent 100%), linear-gradient(transparent 0, #000 12%);-webkit-mask-composite:source-in;` : ''}}
  .fade{position:absolute;left:0;right:0;top:0;height:${s.fade || 560}px;background:linear-gradient(${fade} 0%, ${fade} 45%, ${soft} 100%)}
  .top{position:absolute;left:0;right:0;top:${s.top || 48}px;text-align:center;color:${ink}}
  .kick{font-family:JostB;font-size:27px;letter-spacing:.32em;display:flex;align-items:center;justify-content:center;gap:28px}
  .kick:before,.kick:after{content:"";width:120px;height:2px;background:${ink};opacity:.55}
  .caps{font-family:Corm;font-size:${s.capsSize || 150}px;line-height:.92;letter-spacing:.02em;margin-top:14px}
  .script{font-family:Pinyon;font-size:${s.scriptSize || 128}px;line-height:.9;margin-top:-6px;color:${dark ? '#f2d9c2' : '#2b1a24'}}
  .sub{display:inline-block;margin-top:18px;font-family:CormI;font-size:40px;padding:8px 40px;border-radius:40px;background:${dark ? 'rgba(201,166,107,.22)' : 'rgba(232,180,190,.55)'};color:${dark ? '#fbf3ee' : '#4a1428'}}
  .pills{position:absolute;${s.side || 'right'}:44px;top:${s.pillsTop || 560}px;display:flex;flex-direction:column;gap:22px}
  .pill{display:flex;align-items:center;gap:18px;background:${dark ? 'rgba(24,27,48,.86)' : 'rgba(255,248,247,.93)'};border:2px solid ${dark ? 'rgba(201,166,107,.6)' : 'rgba(122,31,61,.18)'};border-radius:60px;padding:12px 34px 12px 12px;box-shadow:0 10px 30px rgba(60,20,30,.16);font-family:CormI;font-size:38px;color:${dark ? '#fbf3ee' : '#3a1222'};width:${s.pillW || 430}px}
  .ic{width:74px;height:74px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:${dark ? 'rgba(201,166,107,.18)' : '#f6dde2'};flex:none}
  .badge{position:absolute;${s.badgePos || 'left:60px;bottom:110px'};width:300px;height:300px;border-radius:50%;background:${dark ? GOLD : WINE};color:${dark ? NAVY : '#fff'};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;box-shadow:0 14px 40px rgba(60,20,30,.3);outline:3px dashed rgba(255,255,255,.55);outline-offset:-16px}
  .badge b{font-family:Corm;font-size:62px;line-height:.95}
  .badge i{font-family:Allura;font-style:normal;font-size:52px;line-height:1}
  .note{position:absolute;${s.notePos || 'right:70px;bottom:120px'};font-family:Allura;font-size:72px;color:${dark ? '#f2d9c2' : WINE};transform:rotate(-6deg);text-align:center;line-height:.95;text-shadow:0 2px 14px rgba(255,255,255,.8)}
  .foot{position:absolute;left:0;right:0;bottom:30px;text-align:center;font-family:JostB;font-size:24px;letter-spacing:.42em;color:${dark ? '#f2d9c2' : WINE};display:flex;justify-content:center;gap:28px;align-items:center}
  .foot:before,.foot:after{content:"";width:150px;height:2px;background:currentColor;opacity:.5}
  .footbg{position:absolute;left:0;right:0;bottom:0;height:120px;background:linear-gradient(transparent, ${dark ? 'rgba(24,27,48,.85)' : 'rgba(252,244,242,.85)'})}
  </style></head><body><div class="bgb"></div><div class="bg"></div><div class="fade"></div>
  <div class="top"><div class="kick">${s.kick}</div><div class="caps">${s.caps}</div>${s.script ? `<div class="script">${s.script}</div>` : ''}${s.sub ? `<div class="sub">${s.sub}</div>` : ''}</div>
  ${pills ? `<div class="pills">${pills}</div>` : ''}
  ${s.badge ? `<div class="badge"><b>${s.badge[0]}</b><i>${s.badge[1]}</i></div>` : ''}
  ${s.note ? `<div class="note">${s.note}</div>` : ''}
  <div class="footbg"></div><div class="foot">THE QUIETWINS STUDIO</div></body></html>`;
}

const S = JSON.parse(fs.readFileSync(path.join(D, 'slides.json'), 'utf8'));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: W, height: H } });
  for (const s of S) {
    if (process.argv[2] && !s.out.startsWith(process.argv[2])) continue;
    const f = path.join(D, '_tmp.html'); fs.writeFileSync(f, page(s));
    await p.goto('file://' + f); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200);
    await p.screenshot({ path: path.join(D, 'final', s.out), type: 'jpeg', quality: 93 });
    fs.unlinkSync(f);
  }
  await b.close();
})();
