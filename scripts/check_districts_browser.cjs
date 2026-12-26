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
 const click=async s=>p.locator(s).first().click(),view=s=>click('footer [data-view="'+s+'"]'),speed=n=>click('[data-rate="'+n+'"]');
 const shot=async name=>{
   await p.waitForTimeout(380);
   console.log(name,await p.locator('.focus span').innerText(),await p.locator('.purse').innerText());
   await p.screenshot({path:'artifacts/flight17/'+tag+name+'.jpg',quality:90});
 };
 const wait=(pattern,selector='.focus span')=>p.waitForFunction(([pat,key])=>new RegExp(pat,'i').test(document.querySelector(key)?.innerText),[pattern,selector]);
 const cmd=k=>click('[data-fair="'+k+'"]');
 const cmd2=k=>click('[data-district="'+k+'"]');
 await p.goto(url+'?observe=1&quality=medium&view=sectors',{waitUntil:'domcontentloaded',timeout:85000});
 await p.waitForSelector('[data-district=wave]',{timeout:120000});
 await speed(0);await shot('sectors');
 await cmd2('wave');await speed(4);await wait('до цели 5');await speed(0);await shot('wave');
 for(const k of ['bastion','flak','gunSeat','lamp','kite','drum','attackers','sectorCut','orders','millCut','millCab']){
   await view(k);await shot(k);
 }
 await view('orders');await cmd2('pick-1');await cmd2('power');await wait('Отключён');await cmd2('power');
 await view('nightTrain');await shot('express');await cmd2('route');await speed(4);await p.waitForTimeout(2600);await speed(0);
 await view('trainCab');await shot('trainCab');await view('trainCut');await shot('trainCut');
 await speed(16);await wait('В сети');await speed(0);await shot('arrival');
 await view('sectors');await cmd2('pick-0');await shot('after');
 await p.setViewportSize({width:430,height:932});await shot('sectorsMobile');
 assert.deepEqual(errors,[]);console.log('PASS multiple sectors, works and power train');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
