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
 const click=async s=>p.locator(s).first().click(),view=s=>click('footer [data-view="'+s+'"]'),speed=n=>click('[data-rate="'+n+'"]');
 const shot=async name=>{
   await p.waitForTimeout(380);
   console.log(name,await p.locator('.focus span').innerText(),await p.locator('.purse').innerText());
   await p.screenshot({path:'artifacts/flight17/'+tag+name+'.jpg',quality:90});
 };
 const wait=(pattern,selector='.focus span')=>p.waitForFunction(([pat,key])=>new RegExp(pat,'i').test(document.querySelector(key)?.innerText),[pattern,selector]);
 const cmd=k=>click('[data-grid="'+k+'"]');
 const direct=process.argv.includes('--heat');
 await p.goto(url+'?observe=1&quality=medium&view='+(direct?'heat':'generation'),{waitUntil:'domcontentloaded',timeout:85000});
 if(!direct){
 await p.waitForSelector('[data-grid=rotor-yard]',{timeout:130000});
 await speed(0);await shot('generator');
 await cmd('rotor-yard');await wait('ВЭС 0 кВт');
 await cmd('rotor-yard');await view('generatorCut');await shot('cut');
 await view('generatorDesk');await shot('desk');
 await cmd('pick-boulogne');await view('generatorCut');
 if(await p.locator('[data-grid=start]').isEnabled())await cmd('start');
 await wait('дизель 49 кВт');await shot('diesel');
 await view('pylon');await shot('pylon');await view('span');await shot('span');
 await cmd('line-4');await wait('открыты');await cmd('line-4');
 await cmd('nextLine');await cmd('drill');await wait('Обрыв');await shot('fault');
 await cmd(await p.locator('[data-grid=spare-5]').count()?'spare-5':'mend-5');await wait('восстановления 13 с');await view('cradle');await shot('service');
 await speed(4);await wait('Передача|перетока нет');await speed(0);
 await view('span');await shot('fixed');
 for(let i=0;i<8;i++){
   await cmd('nextLine');await p.waitForTimeout(130);
   assert.match(await p.locator('.focus h2').innerText(),new RegExp('№ '+((i+6)%8+1)));
 }
 await view('pylon');await cmd('across');await shot('other');
 await cmd('across');await view('heat');
 }else{
   await p.waitForSelector('[data-grid=pump-yard]',{timeout:130000});
   await speed(0);
 }
 await shot('boiler');
 await view('heatCut');await shot('tubes');await view('stoker');await shot('stoker');
 // A single repaired feeder may be below the local load until ice clears.
 if(!direct){
   await speed(16);await wait('· Циркуляция','.focus h2');await speed(0);
 }
 if(await p.locator('[data-grid=oil-yard]').isEnabled())await cmd('oil-yard');
 await cmd('pump-yard');await wait('Нет циркуляции|Без тока','.focus h2');await cmd('frost');
 await speed(4);await wait('цех [0-8][.][0-9]°');await speed(0);await shot('cold');
 await cmd('frost');await cmd('pump-yard');await cmd('heatmode-yard');await cmd('heatmode-yard');
 await speed(4);await wait('· Циркуляция','.focus h2');await speed(0);
 await view('heatMain');await shot('mains');
 await p.setViewportSize({width:430,height:932});await view('heatCut');await shot('heatMobile');
 assert.deepEqual(errors,[]);console.log('PASS',direct?'heating':'generator brake, diesel, eight lines, fault, cradle and heating');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
