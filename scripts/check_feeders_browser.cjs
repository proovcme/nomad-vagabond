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
 fs.mkdirSync('artifacts/feeders',{recursive:true});
 const view=k=>require("./observer_view.cjs")(p,k);
 const speed=n=>p.click('[data-rate="'+n+'"]');
 const state=re=>p.waitForFunction(s=>new RegExp(s,'i').test(document.querySelector('.focus').innerText),re.source,{timeout:16000});
 const shot=async n=>{
   await p.waitForTimeout(380);
   console.log(n,(await p.locator('.focus').innerText()).split('\n').slice(0,3));
   await p.screenshot({path:'artifacts/feeders/'+tag+n+'.jpg',quality:92});
 };
 try{
  const start=Date.now();
  await p.goto(url+'?observe=1&quality=medium&view=quarter&night=1',{waitUntil:'domcontentloaded'});
  const press=k=>p.click('.watch [data-grid="local-'+k+'"]');
  const select=p.locator('.watch [data-feeder]');
  await select.waitFor();await speed(0);
  console.log('Управление, мс',Date.now()-start);
  // Port GLBs stream after observer entry and can arrive separately.
  await p.waitForFunction(()=>document.querySelectorAll('#doorList optgroup').length===2,null,
    {timeout:process.env.NOMAD_URL?200000:75000});
  console.log('Оба порта, мс',Date.now()-start);
  assert.equal(await p.locator('#doorList option').count(),114);
  await state(/без тока 0 из 4/);await shot('street');
  await view('powerDesk');await shot('count');
  await p.mouse.click(351,312);
  await p.waitForTimeout(540);
  assert.notEqual(await select.inputValue(),'1','pick Dover on the mimic board');
  await select.selectOption('1');await view('quarter');
  await press('trip-fault');await state(/без тока 4 из 4/);await shot('blackout');
  await select.selectOption('2');await state(/без тока 0 из 5/);
  await view('powerDesk');await press('alarm');await state(/отключён квартал/);await shot('desk');
  await press('trip-switch');await press('trip-repair');await press('trip-switch');
  await state(/Под током/);await view('lowStation');await shot('transformer');await view('serviceBox');await shot('box');
  await press('house-fault');await state(/Перегорела/);await shot('fuse');await view('quarter');await shot('dark');
  await state(/без тока 1 из 4/);
  await p.selectOption('#doorList','post');
  await p.waitForFunction(()=>document.querySelector('#inside [data-op=power]')?.innerText.includes('ТП 1'));
  await p.click('#inside [data-op=exit]');
  const options=await select.locator('option').allTextContents();
  console.log('ТП',options.length,'адресов',(await p.locator('#doorList option').count())-1);
  const port=options.find(t=>t.includes('Marine Parade'));
  assert.ok(port);await select.selectOption({label:port});await shot('port');
  await view('serviceBox');await press('house-fault');await state(/Перегорела/);await view('quarter');await state(/без тока 1 из/);
  await view('powerDesk');await p.setViewportSize({width:390,height:844});await shot('mobile');
  await p.setViewportSize({width:1440,height:900});
  await view('honnef');await view('rockbase');await shot('rock');
  await require('./world_tool.cjs')(p,'#obsNight');await shot('rockday');
  assert.deepEqual(errors,[]);
 }catch(e){await shot('failed').catch(()=>{});throw e}finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
