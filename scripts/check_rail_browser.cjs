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
 const click=async s=>p.locator(s).first().click(),ops=s=>click('[data-ops="'+s+'"]'),view=s=>require('./observer_view.cjs')(p,s),speed=n=>click('[data-rate="'+n+'"]');
 const shot=async name=>{
   await p.waitForTimeout(380);
   console.log(name,await p.locator('.focus span').innerText(),await p.locator('.purse').innerText());
   await p.screenshot({path:'artifacts/flight17/'+tag+name+'.jpg',quality:90});
 };
 const wait=(pattern,selector='.focus span')=>p.waitForFunction(([pat,key])=>new RegExp(pat).test(document.querySelector(key)?.innerText),[pattern,selector]);
 await p.goto(url+'?observe=1&panels=1&quality=medium&view=fort&post=4&yard=manual',{waitUntil:'domcontentloaded',timeout:85000});
 await p.waitForSelector('[data-ops=rr-signal]',{timeout:155000});
 await speed(0);
 const order=k=>ops('rr-'+k);
 await order('signal');await order('moor');await order('lamp');await shot('redoubt');
 await speed(16);await wait('Трап опущен');await speed(0);await order('lamp');
 await view('fortdesk');await shot('dock');
 await view('express');await wait('Семафор закрыт');await shot('block');
 await order('power');await wait('Красный');await order('fort-3');await order('signal');await order('moor');
 await view('express');await view('expresscab');await p.keyboard.press('ArrowUp');await speed(4);await wait('Тяга · [1234]\\d км');await speed(0);
 await shot('running');await order('doors');await wait('Двери заперты');
 await order('auto');await view('railnet');await order('yard-0');await order('power');await speed(16);await wait('Буфера');await speed(0);
 await order('join');await order('join');await view('coupler');await shot('attached');
 await order('points');await wait('Стрелка занята');await order('reverse');await speed(16);await wait('Стрелка свободна');await speed(0);
 await order('points');await view('points');await shot('turnout');
 await order('power');await speed(16);await wait('Путь II');await speed(0);
 await order('splitAll');await wait('Почта принята');await shot('postoffice');
 await view('railnet');await order('yard-1');await wait('Подайте локомотив');
 for(let i=0;i<7;i++){
   await view('railnet');await click('.branch-list summary');await order('train-'+i);await order('brake');
   await view('localcab');await p.waitForSelector('[data-ops=rr-auto]');await view('localcut');
   assert.equal(await p.locator('[data-ops=rr-auto]').textContent(),'Сдать смену');
   await order('auto');
 }
 await view('railnet');await view('rail');await ops('rail-hold');await ops('rail-hold');
 await view('fort');await order('fort-5');await shot('caisson');
 await p.setViewportSize({width:430,height:932});await view('fortcut');await shot('phone-fort');
 await view('railnet');await view('express');await shot('phone-express');
 await click('#obsPark');await click('[data-park=fort]');await p.waitForSelector('[data-ops=rr-signal]');
 assert.deepEqual(errors,[]);
 console.log('PASS forts, signals, handover, mail, sidings, controls and park links');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
