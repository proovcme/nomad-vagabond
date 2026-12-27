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
 const grid=k=>click('[data-grid="'+k+'"]:visible'),signal=k=>click('[data-watch="'+k+'"]');
 const food=k=>click('[data-food="'+k+'"]');
 await p.goto(url+'?observe=1&panels=1&quality=medium&view=power',{waitUntil:'domcontentloaded',timeout:85000});
 await p.waitForSelector('footer [data-grid=mast-yard]',{timeout:130000});
 await speed(0);await grid('mast-yard');await speed(16);
 await p.waitForSelector('[data-grid=arm-yard]');await speed(1);
 await grid('storm');await grid('arm-yard');
 await p.waitForSelector('[data-grid=release-yard]:enabled');
 await grid('release-yard');await speed(0);await wait('В сеть до');await shot('strike');
 await require('./world_tool.cjs')(p,'#obsPower');await grid('pick-rail');await grid('isolate-rail');
 await shot('switched');await grid('reset');await require('./world_tool.cjs')(p,'#obsPower');
 await view('harvest');await food('stop');await wait('остановлена');await food('stop');
 await view('brewery');await food('bread');await food('normal');await view('maltCut');await shot('ale');
 await view('fish');await speed(4);await wait('Косяк под килем');await speed(0);
 await view('shoal');await speed(1);await wait('сеть [1-9][0-9] м');await speed(0);await food('deeper');await shot('shoal');await food('fleet');
 await view('fishCab');await view('fishCut');await view('vines');await food('crush');
 await wait('Пресс остановлен');await food('crush');await shot('terrace');
 await view('pressCut');await view('wineDesk');await view('canteen');
 await view('meridian');await speed(4);await wait('·——·');await speed(1);
 await view('receiver');await shot('receiver');
 for(const k of ['dot','dash','dash','dot'])await signal(k);
 for(let i=0;i<4;i++){
   await wait('В створе');await signal('fire');
   await p.waitForTimeout(2400);
   if(await p.locator('[data-watch=slow]').count())break;
 }
 await signal('slow');await speed(4);await p.waitForSelector('[data-watch=press]');
 await speed(0);await signal('press');await signal('paper');console.log('Newspaper opened');
 await wait('Газета, которую уже прочли','#newsPanel');await require('./world_tool.cjs')(p,'#obsPaper');
 await view('harvest');await view('vines');await speed(16);
 await p.waitForFunction(()=>/кафе [1-9]/.test(document.querySelector('.purse')?.innerText),null,{timeout:150000});
 await speed(0);await shot('shipment');await view('pressCut');await shot('stock');await view('canteen');await food('bottle');await food('tap');await shot('dinner');
 await p.setViewportSize({width:430,height:932});await require('./world_tool.cjs')(p,'#obsPower');await shot('board-mobile');
 assert.ok(await p.locator('[data-grid=pick-yard]').isVisible());
 assert.deepEqual(errors,[]);console.log('PASS grid, building, storm, provision, fishing, vineyard, radio and letter');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
