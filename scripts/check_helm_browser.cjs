const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const {airNames,seaNames}=await import('../src/park/aviation.js');
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=metal']});
 try{
 const p=await browser.newPage({viewport:{width:1440,height:900}});
 p.setDefaultTimeout(20000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 const url=process.env.NOMAD_URL||'http://127.0.0.1:5188/';
 const tag=process.env.NOMAD_URL?'public-':'test-';
 const click=async s=>p.locator(s).first().click(),view=s=>require('./observer_view.cjs')(p,s),speed=n=>click('[data-rate="'+n+'"]');
 const shot=async name=>p.screenshot({path:'artifacts/flight17/'+tag+name+'.jpg',quality:90});
 const cmd=k=>click('[data-helm="'+k+'"]');
 await p.goto(url+'?observe=1&quality=medium&view=akron',{waitUntil:'domcontentloaded',timeout:85000});
 await p.waitForSelector('[data-helm=take]',{state:'attached',timeout:140000});
 if(!await p.locator('[data-rate="1"]').first().isVisible())await click('#unfoldWatch');
 await speed(1);
 const keys=process.argv.includes('--all')?[...Object.keys(airNames).filter(x=>x!=='akron'),'akron',...Object.keys(seaNames).filter(x=>x!=='supply'),'supply']:['g38','stipa','akron','surcouf','tanker','supply'];
 for(const key of keys){
   if(key==='surcouf')await require('./observer_view.cjs')(p,key,true);else await view(key);
   if(!await p.locator('[data-helm=take]').isVisible()&&await p.locator('#inHand').isVisible())await click('#inHand');
   await cmd('take');await cmd('right');await p.keyboard.press('w');
   await p.waitForFunction(()=>document.querySelector('.purse').innerText.includes('80 %'));
   assert.ok((await p.locator('.focus span').innerText()).includes('Ходовая проба'));
   if(key==='g38'){await click('[data-seat]');await p.waitForTimeout(800);await shot('pilotHelm');await click('[data-seat]')}
   if(['tanker','supply','akron','g38'].includes(key))await shot('helm-'+key);
   await cmd('pilot');await cmd('up');await cmd('right');
   await p.waitForFunction(()=>document.querySelector('.focus span').innerText.includes('Автомат'));
   console.log(key,await p.locator('.focus span').innerText());await cmd('pilot');await cmd('leave');
 }
 assert.deepEqual(errors,[]);console.log('PASS helm',keys.length);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
