const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=metal']});
 const p=await browser.newPage({viewport:{width:1250,height:800}});
 p.setDefaultTimeout(100000);require('node:fs').mkdirSync('artifacts/cruise',{recursive:true});
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);if(errors.length<3)console.log(e.message,e.stack?.slice(0,320))});
 const btn=k=>p.locator('[data-refit="'+k+'"]:visible').last();
 const click=async k=>{await btn(k).click();await p.waitForTimeout(340)};
 const shot=async n=>{await p.waitForTimeout(360);console.log(n,(await p.locator('#refit article').innerText()).slice(0,149));await p.screenshot({path:'artifacts/cruise/'+n+'.jpg',quality:94})};
 const down=k=>p.keyboard.down(k),up=k=>p.keyboard.up(k);
 try{
 await p.goto((process.env.NOMAD_URL||'http://127.0.0.1:5199/')+'?refit=cruise&quality=medium',{waitUntil:'domcontentloaded'});
 await btn('pilot').waitFor();await shot('start');await click('book');await shot('chart');await click('course0');
 await click('pilot');await click('view');await p.waitForTimeout(4200);await shot('smoke');await click('view');
 await btn('moor').waitFor();await shot('dock');await click('moor');await btn('depart').waitFor();await shot('moored');
 await down('g');await p.locator('[data-land=pier]').waitFor();await shot('ramp');await p.locator('[data-land=shore]').waitFor();await up('g');await shot('shore');
 await down('a');await p.waitForFunction(()=>Number(document.querySelector('#refit').dataset.x)>24);await up('a');
 await down('w');await btn('mail').waitFor({timeout:38000});await up('w');await click('mail');await shot('mail');
 await click('book');await click('course1');
 await down('g');await btn('depart').waitFor();await up('g');await shot('back');await click('depart');await shot('off');
 assert.deepEqual(errors,[]);
 const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('nomad.cruise.v1')));
 assert.equal(saved.target,'Дувр');assert(saved.stamps.includes('Булонь-сюр-Мер'));assert(!saved.port);
 console.log('PASS helm → shore → mail → change destination → departure')
 }catch(e){process.exitCode=1;console.error(e.message.slice(0,291));await p.screenshot({path:'artifacts/cruise/bad.jpg'});console.log((await p.locator('body').innerText()).slice(-510))}
 finally{await browser.close()}
})()
