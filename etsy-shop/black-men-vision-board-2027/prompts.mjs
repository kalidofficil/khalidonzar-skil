// Writes PROMPTS.html: 16 prompts with copy buttons and ticks, for generating on the Higgsfield website.
import fs from 'fs';
import { SHEETS } from './images.mjs';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const page = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Black Men Kit prompts</title><meta name="claude:search" content="Sixteen image prompts for a printable vision board kit for Black men. Copy a prompt, paste it in an image generator, tick it when it is done. Dark green page with a 4 by 4 progress board and one card per picture sheet. Also: prompt list, shot list.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bitter:wght@700;800&family=Figtree:wght@400;600&display=swap">
<style>
body{color-scheme:dark;margin:0;background:#14231b;color:#f3ead9;font:16px/1.55 Figtree,system-ui,sans-serif;overflow-x:clip}
*{box-sizing:border-box;min-width:0}html{scroll-padding-top:16px}
main,.top{max-width:1180px;margin:0 auto;padding:0 18px}
.band{background:#2b1a12}.top{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:32px;align-items:center;padding-top:34px;padding-bottom:34px}
h1,h2{font-family:Bitter,Georgia,serif;line-height:1.08;margin:0}h1{font-size:clamp(32px,5vw,50px);font-weight:800}
ol{padding-left:22px;margin:18px 0 0;max-width:60ch}li{margin:7px 0}
#board{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
#board a{display:flex;flex-direction:column;justify-content:space-between;min-height:74px;padding:9px 10px;border-radius:6px;background:#3d271b;color:#f3ead9;text-decoration:none;font-size:13px;line-height:1.2}
#board b{font:800 19px/1 Bitter,Georgia,serif;color:#dcb277}#board a.ok{background:#dcb277;color:#22140d}#board a.ok b{color:#22140d}
#n{margin:0 0 10px;font-weight:600}
main{padding-top:28px;padding-bottom:80px;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));gap:16px}
article{background:#1e3328;border-radius:10px;padding:18px;display:flex;flex-direction:column;gap:12px}article.ok{background:#1a2a21;color:#b9c4b8}
h2{font-size:24px}h2 span{color:#dcb277}article p{margin:4px 0 0;color:#b9c9bb;font-size:15px}
pre{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;font:14px/1.5 Figtree,system-ui,sans-serif;color:#d5dccf;height:150px;overflow:auto;background:#14231b;border-radius:6px;padding:12px}
footer{display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center}
button{font:600 16px/1 Figtree,system-ui,sans-serif;min-height:46px;padding:0 20px;border:0;border-radius:7px;background:#dcb277;color:#22140d;cursor:pointer}
label{display:flex;gap:9px;align-items:center;min-height:46px;cursor:pointer}input{width:22px;height:22px;accent-color:#dcb277}
:focus-visible{outline:3px solid #fff;outline-offset:2px}
@media(max-width:760px){.top{grid-template-columns:minmax(0,1fr)}#board a{min-height:62px}}
</style></head><body>
<div class="band"><div class="top"><div><h1>Black Men Kit: 16 prompts, 144 tswira</h1>
<ol><li>F Higgsfield: <b>Nano Banana 3</b>, ratio <b>4:3</b>, b7al li derti f l-kit lewla.</li><li>Chouf l-button dyal Generate: khasso ykoun <b>fabor</b> qbel ma tcliqui.</li><li>Copy prompt, Paste, Generate. Result wa7ed l koul prompt kafi.</li><li>Ma t7tajch t-downloadi. Mni tsali, goul lia "salit" o ana nakhodhom.</li></ol></div>
<div><p id="n"></p><div id="board">${SHEETS.map((s) => `<a href="#p${s.id}" data-k="${s.id}"><b>${s.id}</b>${esc(s.title)}</a>`).join('')}</div></div></div></div>
<main>${SHEETS.map((s) => `<article id="p${s.id}" data-k="${s.id}"><div><h2><span>${s.id}</span> ${esc(s.title)}</h2><p>${esc(s.theme)}, 9 pictures</p></div><pre tabindex="0">${esc(s.prompt)}</pre><footer><button id="c${s.id}">Copy prompt</button><label><input type="checkbox" id="t${s.id}"> Generated</label></footer></article>`).join('\n')}</main>
<script>{
const key='bmk-prompts',cards=[...document.querySelectorAll('article')],links=[...document.querySelectorAll('#board a')];
let saved={};try{saved=JSON.parse(localStorage.getItem(key)||'{}')}catch(e){}
const draw=()=>{let n=0;cards.forEach((a,i)=>{const on=!!saved[a.dataset.k];n+=on;a.classList.toggle('ok',on);links[i].classList.toggle('ok',on);a.querySelector('input').checked=on});document.getElementById('n').textContent=n+' mn '+cards.length+' salaw'};
for(const a of cards){const b=a.querySelector('button'),c=a.querySelector('input');
c.onchange=()=>{saved[a.dataset.k]=c.checked;try{localStorage.setItem(key,JSON.stringify(saved))}catch(e){}draw()};
b.onclick=async()=>{const t=a.querySelector('pre');let ok=false;try{await navigator.clipboard.writeText(t.textContent);ok=true}catch(e){const r=document.createRange();r.selectNodeContents(t);const s=getSelection();s.removeAllRanges();s.addRange(r);try{ok=document.execCommand('copy')}catch(_){}}b.textContent=ok?'Copied':'Press Ctrl+C';setTimeout(()=>{b.textContent='Copy prompt'},1600)}}
draw();
}</script></body></html>`;
fs.writeFileSync(new URL('./PROMPTS.html', import.meta.url), page);
