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
  await p.goto(url+'?observe=1&quality=medium&view=skyrail&duty=1',{waitUntil:'domcontentloaded'});
  await knob('watch').waitFor();await speed(0);await shot('start');
  await wait('shoes',16);await shot('loaded');await op('motor1');await op('shoes');await op('cast');await op('power');
  await speed(4);await p.waitForFunction(()=>/→ Дьеп · 1[1-7]\d м/.test(document.querySelector('.focus').innerText));
  await op('hover');await speed(0);await shot('air');
  await view('skyhelm');await shot('cab');await view('skycut');await shot('cut');
  await view('skylock');await op('hover');await wait('centre');await shot('align');
  await op('centre');await speed(1);
  await p.waitForFunction(()=>/Стык · 0 см по высоте · 0 см/.test(document.querySelector('.focus').innerText));await speed(0);
  await op('up');await op('up');await op('dock');await shot('blocked');
  await knob('centre').waitFor();await op('centre');await speed(1);
  await p.waitForFunction(()=>/Стык · 0 см по высоте · 0 см/.test(document.querySelector('.focus').innerText));
  await op('dock');await wait('release');await shot('pins');await op('release');
  await op('driver');await shot('train');await speed(4);
  await p.waitForFunction(()=>/Дьеп через/.test(document.querySelector('.focus').innerText));
  await speed(0);await view('railnet');await view('skyrail');await speed(4);await p.waitForFunction(()=>/рейсов 1/i.test(document.querySelector('.focus').innerText));await speed(0);await shot('empty');
  await p.setViewportSize({width:430,height:932});await shot('phone');await op('watch');
  assert.deepEqual(errors,[]);console.log('PASS ferry on D: 39 aboard, flight, hold, helm, cut, interlock, roll off');
 }catch(e){await shot('failure').catch(()=>{});throw e}finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
