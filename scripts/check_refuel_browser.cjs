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
 fs.mkdirSync('artifacts/fuelling',{recursive:true});
 const knob=k=>p.locator('[data-ops="rr-'+k+'"]');
 const op=k=>knob(k).click(),view=k=>require('./observer_view.cjs')(p,k);
 const speed=n=>p.click('[data-rate="'+n+'"]');
 const state=re=>p.waitForFunction(s=>new RegExp(s,'i').test(document.querySelector('.focus').innerText),re.source,{timeout:26000});
 const shot=async n=>{
   await p.waitForTimeout(360);
   console.log(n,(await p.locator('.focus').innerText()).split('\n').slice(0,3));
   await p.screenshot({path:'artifacts/fuelling/'+tag+n+'.jpg',quality:92});
 };
 try{
  await p.goto(url+'?observe=1&quality=medium&view=express',{waitUntil:'domcontentloaded'});
  await knob('supply').waitFor();await speed(0);
  await op('supply');await state(/Солярка/);await op('fill-diesel');
  await speed(1);await state(/осталось/);await speed(0);await shot('pump');
  assert.ok(await p.evaluate(()=>BABYLON.EngineStore.LastCreatedScene.getTransformNodeByName('Экипировочная тележка')?.isEnabled()));
  await speed(4);await knob('fill-diesel').waitFor();await speed(0);await shot('full');
  await state(/2(09|10)\.\d . 210/);
  await op('supply');await view('railnet');await view('rail');await op('supply');
  await knob('fill-water').waitFor();await knob('fill-coal').waitFor();await shot('tender');
  await op('fill-water');
  if(await knob('fill-water').isVisible()){
    await state(/Остановитесь/);await op('brake');await speed(4);
    await state(/Стоянка на перегоне|У колонки/);await speed(0);await op('fill-water');
  }
  await speed(4);await state(/осталось/);await speed(0);await shot('water');
  await speed(4);await knob('fill-water').waitFor();await speed(0);
  await op('supply');await view('railnet');await view('micheline');await op('supply');await state(/Бензин/);await shot('can');
  await op('supply');await view('railnet');await view('kemper');
  assert.equal(await knob('supply').count(),0);
  assert.deepEqual(errors,[]);console.log('PASS express pump, steam replenishment, petrol and overhead line');
 }catch(e){await shot('failed').catch(()=>{});throw e}finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
