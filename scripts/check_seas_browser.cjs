const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=metal']});
 const p=await browser.newPage({viewport:{width:1250,height:800}});
 p.setDefaultTimeout(45000);fs.mkdirSync('artifacts/seas',{recursive:true});
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message,e.stack?.slice(0,320))});
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,210))});
 const btn=k=>p.locator('[data-refit="'+k+'"]:visible').last();
 const click=async k=>{await btn(k).click();await p.waitForTimeout(360)};
 const shot=async n=>{await p.waitForTimeout(450);console.log(n,(await p.locator('#refit article').innerText()).slice(0,94));await p.screenshot({path:'artifacts/seas/'+n+'.jpg'})};
 const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('nomad.cruise.v1')));
 const go=async sea=>{
  await click('cross');
  await Promise.all([p.waitForEvent('domcontentloaded'),btn('sail').click()]);
  await btn('pilot').waitFor();
  assert.equal((await saved()).sea,sea);
 };
 try{
 const url=process.env.NOMAD_URL||'http://127.0.0.1:5199/';
 await p.addInitScript(()=>{if(!localStorage.getItem('nomad.cruise.v1'))localStorage.setItem('nomad.cruise.v1',JSON.stringify({port:'Дувр',target:'Дувр',serviced:9,signal:'dark',stamps:['wrecks']}))});
 await p.goto(url+'?refit=cruise&quality=medium',{waitUntil:'domcontentloaded'});
 await btn('depart').waitFor();await click('book');await shot('dover');await click('buy');await click('routes');await shot('radio');
 const before=await saved();
 assert.equal(before.network.trade.hold.kind,'spares');
 await go('north');await shot('north');await click('book');await shot('map');await click('book');
 await click('pilot');await btn('moor').waitFor({timeout:110000});await shot('tyne');
 await click('moor');await btn('depart').waitFor();await click('book');await click('sell');
 const after=await saved();
 assert(!after.network.trade.hold&&after.network.trade.cash>42);assert.equal(after.serviced,9);
 assert(after.network.home.life.now>before.network.home.life.now+30);
 await click('routes');await shot('trade');await click('buy');await go('channel');
 await click('book');await shot('back');const back=await saved();
 assert.equal(back.network.trade.hold.kind,'coal');assert.equal(back.signal,'dark');assert(back.stamps.includes('wrecks'));
 assert(back.network.home.life.now>after.network.home.life.now);assert.deepEqual(errors,[]);
 console.log('PASS channels',before.network.home.life.now,after.network.home.life.now,back.network.home.life.now,back.network.trade.received);
 }catch(e){process.exitCode=1;console.error(e.message.slice(0,330));await p.screenshot({path:'artifacts/seas/bad.jpg'})}
 finally{await browser.close()}
})()
