const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const fs=require('node:fs');
(async()=>{
 const {Exchange}=await import('../src/seas/exchange.js');
 const {business}=await import('../src/quays/shops.js');
 const {districts}=await import('../src/quays/districts.js');
 const x=new Exchange();
 assert(business(x,districts.tyne,'shop','parcel'));
 const browser=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
 const p=await browser.newPage({viewport:{width:393,height:852},hasTouch:true,isMobile:true});
 p.setDefaultTimeout(75000);
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 fs.mkdirSync('artifacts/towns',{recursive:true});
 const btn=k=>p.locator('[data-refit="'+k+'"]:visible').last();
 const shot=name=>p.screenshot({path:'artifacts/towns/'+name+'.jpg'});
 try{
  const save={sea:'channel',port:'wrecks',target:'wrecks',network:x.record()};
  await p.addInitScript(s=>{if(!localStorage.getItem('nomad.cruise.v1'))localStorage.setItem('nomad.cruise.v1',JSON.stringify(s))},save);
  await p.goto((process.env.NOMAD_URL||'http://127.0.0.1:5197/')+'?refit=cruise&quality=low',{waitUntil:'domcontentloaded'});
  await btn('depart').waitFor();
  const api=await p.context().newCDPSession(p);
  const g=await p.locator('[data-walk=KeyG]').boundingBox();
  await api.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:g.x+g.width/2,y:g.y+g.height/2}]});
  await p.locator('[data-land=shore]').waitFor();
  await api.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await btn('pub').tap();await btn('deliver').waitFor();await shot('mobile');
  for(const key of ['deliver','dine','listen']){
   const box=await btn(key).boundingBox();
   assert(box.x>=0&&box.x+box.width<=394&&box.y+box.height<=852);
  }
  await btn('deliver').tap();await btn('deliver').waitFor({state:'hidden'});
  await shot('receipt');
  await p.reload({waitUntil:'domcontentloaded'});await btn('depart').waitFor();
  const trade=await p.evaluate(()=>JSON.parse(localStorage.getItem('nomad.cruise.v1')).network.trade);
  assert.equal(trade.cash,44);assert.equal(trade.parcel,null);
  assert.deepEqual(errors,[]);
  console.log('PASS touch · receipt in another region · reload');
 }catch(e){process.exitCode=1;console.error(errors.slice(0,2),e.message.slice(0,220));await shot('touch-fail')}
 finally{await browser.close()}
})()
