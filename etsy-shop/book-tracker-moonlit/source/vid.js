// node vid.js <v> <workers> [t1,t2..]  -> vf<v>/ frames
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');
const [v,W,list]=[process.argv[2],+process.argv[3],process.argv[4]];const D=14.9,F=30;
const T={'.html':'text/html','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{const f=path.join(__dirname,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':T[path.extname(f)]||'text/plain'});r.end(d)})}).listen(0,async()=>{
const out=(list?'vt':'vf')+v;fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out);
const js=list?list.split(',').map(Number):[...Array(Math.round(D*F))].map((_,i)=>i/F);
await Promise.all([...Array(W)].map(async(_,w)=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1440}});p.on('pageerror',e=>console.log(e.message));
 await p.goto(`http://localhost:${srv.address().port}/vid.html?v=${v}`);await p.evaluate(()=>window.ready);
 for(let i=w;i<js.length;i+=W){const u=await p.evaluate(t=>{seek(t);return c.toDataURL('image/jpeg',.96)},js[i]);fs.writeFileSync(`${out}/${String(i).padStart(4,'0')}.jpg`,Buffer.from(u.split(',')[1],'base64'))}await b.close()}));srv.close()});
