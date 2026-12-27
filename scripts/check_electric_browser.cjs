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
  await p.goto(url+'?observe=1&panels=1&quality=medium&view=electric',{waitUntil:'domcontentloaded'});
  await knob('wire').waitFor();await speed(0);await shot('start');
  await view('emucab');await shot('cab');await view('emucut');await shot('cut');
  await view('pantograph');await op('wire');await speed(1);await state(/опущен/);
  await p.waitForTimeout(1050);await speed(0);await shot('down');
  await op('wire');await speed(1);await state(/Включите главный/);await op('main');await op('power');await state(/Тяга/);
  await speed(0);await shot('up');await view('substation');await shot('station');
  await view('subcut');await shot('inside');await view('subdesk');await shot('desk');
  await op('west');await speed(1);await state(/отключён/);await op('tie');await speed(0);
  await view('electric');await shot('reserve');
  await view('oiltrain');await shot('oil');await op('hold');await view('pour');await shot('pump');await op('hold');
  await view('oilcab');await shot('oilcab');await view('substation');await view('windfleet');await shot('wind');
  await op('windbrake');await speed(1);await state(/Тормоз/);await op('windbrake');
  await op('backwind');await shot('tower');
  await require('./world_tool.cjs')(p,'#obsPower');await p.click('[data-grid="readings"]');await p.click('[data-grid="pick-rail"]');await shot('grid');
  const key=k=>p.locator('.switchboard [data-grid="'+k+'"]');
  await key('consumers').click();await key('pick-yard').click();
  await key('night').click();await key('feed-yard-works').click();
  assert.equal(await key('feed-yard-works').getAttribute('aria-pressed'),'false');
  await key('actadis-off').click();await shot('loads');
  await key('actadis-on').click();await key('feed-yard-works').click();
  assert.equal(await key('feed-yard-works').getAttribute('aria-pressed'),'true');
  await p.setViewportSize({width:430,height:932});await shot('phone');
  assert.deepEqual(errors,[]);console.log('PASS EMU, pickup, feeder, bowser and wind controls');
 }catch(e){await shot('failed').catch(()=>{});throw e}finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
