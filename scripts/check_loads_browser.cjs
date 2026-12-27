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
 fs.mkdirSync('artifacts/electric',{recursive:true});
 const knob=k=>p.locator('[data-ops="rr-'+k+'"]');
 const op=k=>knob(k).click(),view=k=>require('./observer_view.cjs')(p,k);
 const speed=n=>p.click('[data-rate="'+n+'"]');
 const state=re=>p.waitForFunction(s=>new RegExp(s,'i').test(document.querySelector('.focus').innerText),re.source,{timeout:16000});
 const shot=async n=>{
   await p.waitForTimeout(380);
   console.log(n,(await p.locator('.focus').innerText()).split('\n').slice(0,3));
   await p.screenshot({path:'artifacts/electric/'+tag+n+'.jpg',quality:92});
 };
 try{
  await p.goto(url+'?observe=1&quality=medium&view=glasscut',{waitUntil:'domcontentloaded'});
  const flip=async()=>{
    await require('./world_tool.cjs')(p,'#obsPower');
    const key=k=>p.locator('.switchboard [data-grid="'+k+'"]');
    if(!await key('feed-yard-works').isVisible())await key('consumers').click();
    await key('pick-yard').click();await key('feed-yard-works').click();await require('./world_tool.cjs')(p,'#obsPower');
  };
  await p.click('[data-ops=glass-charge]');await speed(1);await state(/Варка/);
  await speed(0);await flip();await speed(4);await state(/Нет тока/);
  await p.waitForTimeout(3400);await speed(0);await shot('power-off');
  await flip();await speed(1);await state(/Варка/);
  await speed(4);await state(/пустите валки/);await speed(0);await shot('restart');
  assert.deepEqual(errors,[]);console.log('PASS glass furnace interlock and restart after selective outage');
 }catch(e){await shot('failed').catch(()=>{});throw e}finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
