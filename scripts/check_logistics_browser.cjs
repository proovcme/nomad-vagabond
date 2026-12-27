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
 await p.goto(url+'?observe=1&quality=medium&view=railnet&logistics=1',{waitUntil:'domcontentloaded',timeout:85000});
 await p.waitForSelector('[data-allocation]',{timeout:130000});await speed(0);
 await click('[data-allocation=timber]');await p.waitForSelector('[data-allocation=timber][aria-pressed=true]');
 const snap=async id=>p.screenshot({path:'artifacts/flight17/'+tag+id+'.jpg',quality:92});
 await snap('manifest');
 await click('[data-dispatch=train-2]');await p.waitForSelector('[data-ops=rr-hold]');
 await ops('rr-hold');await snap('freight-bill');
 await require('./world_tool.cjs')(p,'#obsBook');await click('.waybill [data-view=glass]');
 await ops('glass-charge');await speed(4);await wait('пустите валки');await ops('glass-draw');await wait('остыл');await speed(0);
 await ops('glass-cut');await ops('glass-send');await view('cart');await ops('cart-hold');await speed(1);await wait('Выезд задержан');
 await ops('cart-hold');await wait('На мол');await speed(0);await shot('cart');await view('cartseat');await shot('cartseat');
 await speed(4);await wait('принято молом 1','.purse');await speed(0);
 await require('./world_tool.cjs')(p,'#obsBook');await click('.waybill [data-view=supply]');await speed(16);
 await wait('лес на борту [12]');await speed(0);await shot('timber');
 await require('./world_tool.cjs')(p,'#obsBook');await p.setViewportSize({width:430,height:932});await click('[data-allocation=repairs]');
 await p.waitForSelector('[data-allocation=repairs][aria-pressed=true]');await snap('manifest-phone');
 await click('[data-dispatch=yard-1]');await ops('rr-auto');await speed(16);await wait('Почта принята');await speed(0);
 assert.deepEqual(errors,[]);console.log('PASS logistics, priorities, glass, timber and automatic shunting');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
