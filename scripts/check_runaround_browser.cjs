const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
 const p=await browser.newPage({viewport:{width:1440,height:900}});
 p.setDefaultTimeout(75000);
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,480))});
 const url=process.env.NOMAD_URL||'http://127.0.0.1:5188/';
 const tag=process.env.NOMAD_URL?'public-':'test-';
 fs.mkdirSync('artifacts/bac',{recursive:true});
 const knob=k=>p.locator('[data-ops="rr-'+k+'"]');
 const op=k=>knob(k).click(),view=k=>require('./observer_view.cjs')(p,k);
 const speed=n=>p.click('[data-rate="'+n+'"]');
 const wait=async (k,n=4)=>{await speed(n);await knob(k).waitFor();await speed(0)};
 const shot=async n=>{
   await p.waitForTimeout(360);
   console.log(n,(await p.locator('.focus').innerText()).split('\n').slice(0,3));
   assert.ok(await p.evaluate(()=>BABYLON.EngineStore.LastCreatedScene.activeCamera.getViewMatrix().m.every(Number.isFinite)));
   await p.screenshot({path:'artifacts/bac/'+tag+n+'.jpg',quality:92});
 };
 try{
  await p.goto(url+'?observe=1&quality=medium&view=goods&freight=74',{waitUntil:'domcontentloaded'});
  await knob('takeTurn').waitFor();await speed(0);await op('takeTurn');await shot('arm');
  await speed(16);await p.waitForFunction(()=>/Обгон · Поставить/.test(document.querySelector('.focus').innerText),null,{timeout:210000});
  await speed(0);await view('goodsdeck');await shot('shackle');
  for(const k of ['chock','isolate','part','unhook'])await op(k);
  await view('goodscab');await op('power');await wait('diverge');await shot('toe');
  await op('diverge');await op('power');await speed(1);
  await p.waitForFunction(()=>/По обгонному пути · 1[01]\d м/.test(document.querySelector('.focus').innerText));
  await op('brake');await p.waitForFunction(()=>/0.0 км/.test(document.querySelector('.focus').innerText));
  await speed(0);await shot('stop');await op('power');await wait('straight',4);
  await op('straight');await op('power');await wait('hook');await view('goodsdeck');await shot('tail');
  for(const k of ['hook','tighten','connect','open','free'])await op(k);
  await op('hold');await op('car-708');await op('packing');await op('test');await speed(4);
  await p.waitForFunction(()=>/Проба сорвана/.test(document.querySelector('.focus').innerText));await speed(0);await shot('leak');
  await op('packing');await op('test');await speed(1);
  await p.waitForFunction(()=>/тормоза проверены/i.test(document.querySelector('.focus').innerText));await speed(0);await shot('fixed');
  assert.deepEqual(errors,[]);console.log('PASS manual runaround, coupling, leak and repair');
 }catch(e){await shot('failure-turn').catch(()=>{});throw e}finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
