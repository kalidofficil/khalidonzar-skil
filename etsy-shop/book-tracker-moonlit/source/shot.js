const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:3000,height:2250}});
for(const n of process.argv.slice(2)){await p.goto('file://'+__dirname+'/slides/'+n+'.html');await p.evaluate(()=>window.ready);await p.screenshot({path:'out/'+n+'.png'})}await b.close()})()
