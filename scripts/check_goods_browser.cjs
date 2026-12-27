const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
 try{
  const p=await browser.newPage({viewport:{width:1440,height:900}});
  p.setDefaultTimeout(75000);
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
  const url=process.env.NOMAD_URL||'http://127.0.0.1:5188/';
  const tag=process.env.NOMAD_URL?'public-':'test-';
  fs.mkdirSync('artifacts/goods',{recursive:true});
  const knob=k=>p.locator('[data-ops="rr-'+k+'"]');
  const op=k=>knob(k).click(),view=k=>require('./observer_view.cjs')(p,k);
  const speed=n=>p.click('[data-rate="'+n+'"]');
  const expectText=pattern=>p.waitForFunction(s=>new RegExp(s,'i').test(document.querySelector('.focus').innerText),pattern,{timeout:180000});
  const shot=async n=>{
    await p.waitForTimeout(330);
    console.log(n,(await p.locator('.focus').innerText()).split('\n').slice(0,3));
    await p.screenshot({path:'artifacts/goods/'+tag+n+'.jpg',quality:90});
  };
  await p.goto(url+'?observe=1&panels=1&quality=medium&view=goods&marshal=1',{waitUntil:'domcontentloaded'});
  await knob('join').waitFor();await speed(0);await shot('start');
  await view('goodsdeck');await op('join');await speed(4);await expectText('вагонов 1');await speed(0);await shot('couple');
  await op('load');await speed(4);await expectText('65 т');await speed(0);await op('test');await speed(4);
  await expectText('тормоза проверены');await speed(0);await shot('loaded');
  await view('goodsbook');await expectText('701 лес');await shot('waybill');
  await op('times');await op('later');await shot('timetable');await op('earlier');await op('connections');await shot('connections');await op('events');await shot('events');
  await view('goods');await op('crew');await speed(16);await expectText('Барфлёр через');await speed(0);
  await shot('running');await view('goodscab');await shot('cab');await view('goodscut');await shot('cut');
  await view('goods');await speed(16);await expectText('вагонов 2');await speed(0);await shot('barfleur');
  await speed(16);await expectText('вагонов 3');await expectText('вагонов 4 · тормоза проверены');await speed(0);await shot('dieppe');await view('goodsbook');await op('sheet');await expectText('704 руда');await shot('four');
  await view('goods');await speed(16);await expectText('Товарный № 72');await speed(0);await shot('boulogne');
  await view('goodsbook');await speed(16);await expectText('Дьеп через');await speed(0);await op('events');await expectText('702 пайки');await shot('signed');
  await p.setViewportSize({width:430,height:932});await op('sheet');await shot('mobile');
  assert.deepEqual(errors,[]);console.log('PASS goods assembly, four stations, cargo ledger, timetable, cab and return');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
