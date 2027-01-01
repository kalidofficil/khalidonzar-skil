// Writes LUXURY-PROMPTS.html: copy buttons and ticks for the luxury set (12 heroes + 24 sheets of 4).
import fs from 'fs';
import { HEROES, SHEETS, ALL, PICTURES } from './images-luxury.mjs';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const tile = (s) => `<a href="#${s.id}" data-k="${s.id}"><b>${s.id}</b>${esc(s.title)}</a>`;
const card = (s) => `<article id="${s.id}" data-k="${s.id}"><div><h3><span>${s.id}</span> ${esc(s.title)}</h3><p>${esc(s.theme)}<br><b class="${s.model === 'Soul 2' ? 'soul' : 'nb'}">${s.model}</b>, 3:4, 2K</p></div><pre tabindex="0">${esc(s.prompt)}</pre><footer><button>Copy prompt</button><label><input type="checkbox"> Generated</label></footer></article>`;
const page = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Black Men Kit: luxury prompts</title><meta name="claude:search" content="Thirty-six luxury photo prompts for a printable vision board kit for Black men: cars, watches, money, private jet, yacht, villa, suits. Copy a prompt, paste it in an image generator, tick it when done. Near-black page with a progress board and one card per prompt. Also: prompt list, shot list.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bitter:wght@700;800&family=Figtree:wght@400;600&display=swap">
<style>
body{color-scheme:dark;margin:0;background:#101512;color:#f1e8d8;font:16px/1.55 Figtree,system-ui,sans-serif;overflow-x:clip}
*{box-sizing:border-box;min-width:0}html{scroll-padding-top:16px}
main,.top{max-width:1180px;margin:0 auto;padding:0 18px}
.band{background:#1d2b22}.top{padding-top:36px;padding-bottom:34px}
.intro{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:36px;align-items:start}
h1,h2,h3{font-family:Bitter,Georgia,serif;line-height:1.08;margin:0}h1{font-size:clamp(32px,5vw,52px);font-weight:800;text-wrap:balance}
ol{padding-left:22px;margin:0;max-width:60ch}li{margin:0 0 9px}
#n{margin:30px 0 12px;font-weight:600}
.board{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:7px;margin-bottom:14px}
.board a{display:flex;flex-direction:column;justify-content:space-between;gap:8px;min-height:66px;padding:9px 10px;border-radius:5px;background:#2c3f33;color:#f1e8d8;text-decoration:none;font-size:13px;line-height:1.2}
.board.h a{background:#3c271a}.board b{font:800 17px/1 Bitter,Georgia,serif;color:#dcb277}
.board a.ok{background:#dcb277;color:#22140d}.board a.ok b{color:#22140d}
main{padding-bottom:80px}h2{font-size:30px;margin:44px 0 6px}h2+p{margin:0 0 18px;color:#c0c8bb;max-width:65ch}
.list{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));gap:16px}
article{background:#1a231d;border-radius:9px;padding:18px;display:flex;flex-direction:column;gap:12px}article.ok{background:#151b17;color:#aeb8ab}
h3{font-size:23px}h3 span{color:#dcb277}article p{margin:4px 0 0;color:#b9c4b8;font-size:15px}.nb{color:#f1e8d8}.soul{background:#dcb277;color:#22140d;padding:1px 8px;border-radius:4px}
pre{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;font:14px/1.5 Figtree,system-ui,sans-serif;color:#d5dccf;height:160px;overflow:auto;background:#101512;border-radius:5px;padding:12px}
footer{display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center}
button{font:600 16px/1 Figtree,system-ui,sans-serif;min-height:46px;padding:0 20px;border:0;border-radius:6px;background:#dcb277;color:#22140d;cursor:pointer}
label{display:flex;gap:9px;align-items:center;min-height:46px;cursor:pointer}input{width:22px;height:22px;accent-color:#dcb277}
:focus-visible{outline:3px solid #fff;outline-offset:2px}
@media(max-width:800px){.intro{grid-template-columns:minmax(0,1fr);gap:20px}.board{grid-template-columns:repeat(3,minmax(0,1fr))}}
</style></head><body>
<div class="band"><div class="top"><div class="intro"><h1>Luxury set: ${ALL.length} prompts, ${PICTURES} tswira</h1>
<ol><li>L-model mektoub f kol card: <b>Soul 2</b> l 4 dyal l-wjah (H01, H02, H08, H11), <b>Nano Banana 3</b> l l-ba9i. Dima ratio <b>3:4</b>, <b>2K</b>.</li><li>Chouf l-button dyal Generate: khasso ykoun <b>fabor</b> qbel ma tcliqui.</li><li>Bda b <b>H01, H03, L01</b> o goul lia, n-checki l-jawda 9bel ma tkemmel l-ba9i.</li><li>Copy prompt, Paste, Generate. Result wa7ed l koul prompt kafi, ma t7tajch t-downloadi.</li></ol></div>
<p id="n"></p><div class="board h">${HEROES.map(tile).join('')}</div><div class="board">${SHEETS.map(tile).join('')}</div></div></div>
<main><h2>Hero, tswira wa7da f kol prompt</h2><p>Hadou homa l-kbar: l-thumbnail, l-boards o l-video.</p><div class="list">${HEROES.map(card).join('\n')}</div>
<h2>Sheets, 4 tsawer f kol prompt</h2><p>Kay-khrjo f sheet wa7ed b khtout byed, ana li kan-9ess-hom.</p><div class="list">${SHEETS.map(card).join('\n')}</div></main>
<script>{
const key='bmk-luxury',cards=[...document.querySelectorAll('article')],links=[...document.querySelectorAll('.board a')];
let saved={};try{saved=JSON.parse(localStorage.getItem(key)||'{}')}catch(e){}
const draw=()=>{let n=0;cards.forEach((a,i)=>{const on=!!saved[a.dataset.k];n+=on;a.classList.toggle('ok',on);links[i].classList.toggle('ok',on);a.querySelector('input').checked=on});document.getElementById('n').textContent=n+' mn '+cards.length+' salaw'};
for(const a of cards){const b=a.querySelector('button'),c=a.querySelector('input');
c.onchange=()=>{saved[a.dataset.k]=c.checked;try{localStorage.setItem(key,JSON.stringify(saved))}catch(e){}draw()};
b.onclick=async()=>{const t=a.querySelector('pre');let ok=false;try{await navigator.clipboard.writeText(t.textContent);ok=true}catch(e){const r=document.createRange();r.selectNodeContents(t);const s=getSelection();s.removeAllRanges();s.addRange(r);try{ok=document.execCommand('copy')}catch(_){}}b.textContent=ok?'Copied':'Press Ctrl+C';setTimeout(()=>{b.textContent='Copy prompt'},1600)}}
draw();
}</script></body></html>`;
fs.writeFileSync(new URL('./LUXURY-PROMPTS.html', import.meta.url), page);
