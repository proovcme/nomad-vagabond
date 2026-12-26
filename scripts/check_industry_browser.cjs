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
 const click=async s=>p.locator(s).first().click(),ops=s=>click('[data-ops="'+s+'"]'),view=s=>click('footer [data-view="'+s+'"]'),speed=n=>click('[data-rate="'+n+'"]');
 const shot=async name=>{
   await p.waitForTimeout(380);
   console.log(name,await p.locator('.focus span').innerText(),await p.locator('.purse').innerText());
   await p.screenshot({path:'artifacts/flight17/'+tag+name+'.jpg',quality:90});
 };
 const wait=(pattern,selector='.focus span')=>p.waitForFunction(([pat,key])=>new RegExp(pat).test(document.querySelector(key)?.innerText),[pattern,selector]);
 await p.goto(url+'?observe=1&quality=medium&view=railcab',{waitUntil:'domcontentloaded',timeout:85000});
 await p.waitForSelector('[data-ops=rail-power]',{timeout:155000});await speed(0);
 await p.keyboard.press('ArrowDown');await speed(4);await wait('Тормоз · 0 км');await speed(0);await shot('brake');
 await p.keyboard.press('ArrowUp');await speed(4);await wait('Тяга · [1234]\\d км');await speed(0);await shot('railcab');
 await p.keyboard.press('x');await wait('Выбег');await view('railcut');await shot('railcut');await view('rail');await shot('rail');
 await ops('rail-auto');await speed(16);await wait('разгрузка|погрузка|Сигналы');await speed(0);await shot('terminal');
 await view('glass');await view('hyperboloid');await ops('opt-fire');await speed(1);await wait('охладите');await wait('Сместите');await speed(0);
 for(const a of ['right','right','far','far','fire'])await ops('opt-'+a);
 await speed(1);await wait('Рез по окружности · [345]\\d');await speed(0);
 await shot('hyperboloid');await view('opticalseat');await shot('opticalseat');await view('opticalcut');await shot('opticalcut');await view('opticalglass');await shot('opticalglass');
 await speed(4);await ops('opt-ship');await speed(0);await shot('parcel');await view('ferry');await speed(16);await wait('на борту стекло');await speed(0);await shot('transit');await speed(16);await wait('^(?!.*на борту стекло).+');await speed(0);
 await view('glass');await view('quarry');await ops('sand-auto');await view('glasscut');
 for(let i=0;i<2;i++){
   await ops('glass-charge');await speed(16);await ops('glass-draw');await wait('остыл');await ops('glass-cut');await ops('glass-send');await speed(0);
 }
 await view('quarry');await shot('quarry');await ops('sand-step');
 await view('shovelcab');await shot('shovelcab');await view('shovelcut');await shot('shovelcut');await view('shovel');
 await speed(4);await wait('К вагонетке');await ops('sand-step');await wait('Открыть днище');await speed(0);await shot('shovel');
 await ops('sand-step');await speed(4);await wait('Тянуть к заводу');await speed(0);await view('decauville');await shot('decauville');
 await ops('sand-step');await speed(4);await wait('до упора 3\\d');await ops('sand-brake');await wait('Тормоз затянут');await speed(0);await shot('haul');
 await view('sandwinch');await shot('sandwinch');await ops('sand-brake');await speed(4);await wait('Опрокинуть');await speed(0);
 await view('sandbin');await ops('sand-step');await speed(1);await p.waitForTimeout(1100);await speed(0);await shot('sandbin');await ops('sand-auto');await speed(4);await wait('песок 4/4','.purse');await speed(0);
 await p.setViewportSize({width:390,height:844});await view('quarry');await shot('mobile-quarry');await view('glasscut');await view('hyperboloid');await shot('mobile-glass');await view('rail');await view('railcab');await shot('mobile-train');
 if(await p.locator('[data-ops=rail-repair]').count()){
   await ops('rail-repair');await wait('Бригада в пути');await speed(16);await wait('погрузка|разгрузка|Машинист');await speed(0);await shot('signals');
 }
 assert.deepEqual(errors,[]);console.log('PASS',url);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
