const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=metal']});
 try{
 const p=await browser.newPage({viewport:{width:1440,height:900}});
 p.setDefaultTimeout(45000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 const url=process.env.NOMAD_URL||'http://127.0.0.1:5188/';
 const tag=process.env.NOMAD_URL?'public-':'test-';
 const click=async s=>p.locator(s).first().click(),view=s=>require('./observer_view.cjs')(p,s),speed=n=>click('[data-rate="'+n+'"]');
 const shot=async name=>{
   await p.waitForTimeout(380);
   console.log(name,await p.locator('.focus span').innerText(),await p.locator('.purse').innerText());
   await p.screenshot({path:'artifacts/flight17/'+tag+name+'.jpg',quality:90});
 };
 const wait=(pattern,selector='.focus span')=>p.waitForFunction(([pat,key])=>new RegExp(pat,'i').test(document.querySelector(key)?.innerText),[pattern,selector]);
 const cmd=k=>click('[data-fair="'+k+'"]');
 const cmd2=k=>click('[data-district="'+k+'"]');
 await p.goto(url+'?observe=1&quality=medium&view=lights',{waitUntil:'domcontentloaded',timeout:85000});
 await p.waitForSelector('[data-district=lux-night]',{timeout:140000});await speed(0);
 await cmd2('lux-night');await shot('night');await cmd2('lux-shade');await shot('masked');await cmd2('lux-shade');
 await cmd2('sun-city');await speed(4);await wait('отражение');await speed(0);await shot('sun');
 await view('mirror');await shot('mirror');await view('goldIsland');await cmd2('sun-contract');await cmd2('sun-gold');await cmd2('sun-motor');
 await speed(4);await wait('Шельга');await speed(0);await shot('gold');
 await view('goldCut');await shot('goldCut');await view('goldCab');await shot('goldCab');
 await speed(4);await wait('Роллинг даёт');await speed(0);await cmd2('sun-zoe');await require('./world_tool.cjs')(p,'#obsPaper');
 assert.match(await p.locator('#newsPanel article').innerText(),/Аризона/);await shot('goldPaper');await require('./world_tool.cjs')(p,'#obsPaper');
 await require('./world_tool.cjs')(p,'#obsPower');await shot('gridNight');
 assert.deepEqual(errors,[]);console.log('PASS night, mirror, gold, newspaper');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
