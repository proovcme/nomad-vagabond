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
 const dark=process.env.MOORING==='dark';
 const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('nomad.cruise.v1')));
 const go=async k=>{await down('w');await btn(k).waitFor();await up('w')};
 try{
 await p.goto((process.env.NOMAD_URL||'http://127.0.0.1:5199/')+'?refit=cruise&course=wrecks&quality=medium',{waitUntil:'domcontentloaded'});
 await btn('pilot').waitFor();await click('pilot');await click('view');await shot('flotilla');
 await btn('moor').waitFor();await shot('anchorage');await click('view');await click('moor');await btn('depart').waitFor();
 await down('g');await p.locator('[data-land=shore]').waitFor();await up('g');await shot('street');
 await go('mail');await click('mail');await shot('housing');
 await go('stamp');await click('stamp');await shot('stamp');
 await go('light');await shot('decision');await click(dark?'dark':'light');await shot(dark?'dark':'lit');
 assert.equal((await saved()).signal,dark?'dark':'light');
 await down('g');await btn('depart').waitFor();await up('g');await click('book');await shot('archive');
 assert.match(await p.locator('.log-chart').innerText(),dark?/сорок семей/:/Почтовый катер/);
 assert.deepEqual(errors,[]);
 console.log('PASS wrecks → moor → walk three decks → archive',dark?'dark':'light');
 }catch(e){process.exitCode=1;console.error(e.message.slice(0,291));await p.screenshot({path:'artifacts/cruise/bad.jpg'});console.log((await p.locator('body').innerText()).slice(-510))}
 finally{await browser.close()}
})()
