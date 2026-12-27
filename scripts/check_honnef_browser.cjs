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
  await p.goto(url+'?observe=1&panels=1&quality=medium&view=honnef',{waitUntil:'domcontentloaded'});
  await knob('wheel').waitFor();await speed(0);await shot('honnef');
  await op('wheel');await op('park');await speed(1);await state(/Тормоз/);await op('park');
  await view('ringcut');await shot('ring');await view('highdesk');await shot('high');
  await view('highlift');await op('elevate');await speed(16);await state(/клеть (1\d\d|2\d\d)/);await speed(0);await shot('lift');
  await require('./world_tool.cjs')(p,'#obsNight');await view('honnef');await shot('night');
  await view('electric');await shot('nord-night');await require('./world_tool.cjs')(p,'#obsNight');
  await speed(16);await p.waitForFunction(()=>/доставлено [1-9]/i.test(document.querySelector('.focus').innerText),null,{timeout:100000});
  await speed(0);await shot('return');await view('oiltrain');await shot('delivered');
  await view('electric');await view('substation');await view('windfleet');await view('honnef');
  assert.deepEqual(errors,[]);console.log('PASS tower, brake, lift, night and scheduled passenger exchange');
 }catch(e){await shot('failed').catch(()=>{});throw e}finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
