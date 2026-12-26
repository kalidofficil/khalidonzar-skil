// <div class="scr" data-s="shelves" data-c="x0,y0,x1,y1" style="left;top;width">
window.ready=(async()=>{for(const e of document.querySelectorAll('[data-s]')){const im=new Image();im.src=(e.dataset.d||'../r/')+e.dataset.s+'.png';await im.decode();
const [a,b,c,d]=(e.dataset.c||'0,0,1,1').split(',').map(Number),bw=e.classList.contains('scr')?parseFloat(getComputedStyle(e).borderLeftWidth)*2:0,w=e.offsetWidth-bw,s=w/((c-a)*im.naturalWidth),h=(d-b)*im.naturalHeight*s;
e.style.height=(h+bw)+'px';im.style.cssText=`position:absolute;width:${im.naturalWidth*s}px;left:${-a*im.naturalWidth*s}px;top:${-b*im.naturalHeight*s}px;max-width:none`;const f=document.createElement('div');f.style.cssText=`position:relative;overflow:hidden;width:${w}px;height:${h}px`;f.append(im);e.append(f);}
const s=document.querySelector('.stars');if(s){let r=7;const R=()=>(r=r*16807%2147483647)/2147483647;for(let i=0;i<90;i++){const q=document.createElement('i'),z=2+R()*5;q.style.cssText=`left:${R()*3000}px;top:${R()*2250}px;width:${z}px;height:${z}px;opacity:${.15+R()*.5}`;s.append(q)}}
await document.fonts.ready;return 1})();
