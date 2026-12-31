const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=metal']});
 const p=await browser.newPage({viewport:{width:1250,height:800}});
 p.setDefaultTimeout(45000);fs.mkdirSync('artifacts/towns',{recursive:true});
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message,e.stack?.slice(0,320))});
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,210))});
 const btn=k=>p.locator('[data-refit="'+k+'"]:visible').last();
 const click=async k=>{await btn(k).click();await p.waitForTimeout(360)};
 const shot=async n=>{await p.waitForTimeout(450);console.log(n,(await p.locator('#refit article').innerText()).slice(0,94));await p.screenshot({path:'artifacts/towns/'+n+'.jpg'})};
 const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('nomad.cruise.v1')));
 try{
 const url=process.env.NOMAD_URL||'http://127.0.0.1:5197/';
 const id=process.env.PORT_ID||'tyne';
 await p.addInitScript(id=>{if(!localStorage.getItem('nomad.cruise.v1'))localStorage.setItem('nomad.cruise.v1',JSON.stringify({sea:['tyne','helgoland','dogger','esbjerg'].includes(id)?'north':'channel',port:id,target:id}))},id);
 await p.goto(url+'?refit=cruise&quality=medium',{waitUntil:'domcontentloaded'});
 await btn('depart').waitFor();

 await p.keyboard.down('g');await p.locator('[data-land=shore]').waitFor();await p.keyboard.up('g');await shot(id+'-street');
 await click('pub');await btn('listen').waitFor({timeout:18500});await shot(id+'-bar');
 await click('listen');await shot(id+'-tale');await click('dine');assert.equal((await saved()).network.trade.cash,41);
 await p.keyboard.down('s');await btn('shop').waitFor();await p.keyboard.up('s');
 await p.keyboard.down('s');await p.waitForTimeout(810);await p.keyboard.up('s');
 await shot(id+'-front');
 await p.keyboard.down('g');await btn('depart').waitFor({timeout:40000});await p.keyboard.up('g');
 await p.waitForTimeout(600);
 await p.keyboard.down('g');await p.locator('[data-land=shore]').waitFor();await p.keyboard.up('g');
 await click('shop');await btn('parcel').waitFor({timeout:18500});await shot(id+'-store');await click('parcel');
 const bag=(await saved()).network.trade;
 assert.equal(bag.cash,39);assert.equal(bag.parcel.from,id);await shot(id+'-goods');
 assert.deepEqual(errors,[]);
 console.log('PASS',id,'shore · bar · meal · ship · shop · parcel');
 }catch(e){process.exitCode=1;console.error(e.message.slice(0,330));await shot('bad')}
 finally{await browser.close()}
})()
