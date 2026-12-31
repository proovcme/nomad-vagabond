const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
 try{
  const p=await browser.newPage({viewport:{width:393,height:852},hasTouch:true,isMobile:true});
  const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  fs.mkdirSync('artifacts/refit',{recursive:true});
  p.setDefaultTimeout(75000);
  const target=k=>p.locator('[data-refit="'+k+'"]').last();
  await p.goto((process.env.NOMAD_URL||'http://127.0.0.1:5199/')+'?refit=1&quality=low',{waitUntil:'domcontentloaded'});
  await target('radio').waitFor();
  await p.screenshot({path:'artifacts/refit/mobile.jpg'});
  await target('radio').tap();
  const cdp=await p.context().newCDPSession(p);
  const box=await p.locator('[data-walk=KeyG]').boundingBox();
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});
  await target('case').waitFor();
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await target('case').tap();await p.reload({waitUntil:'domcontentloaded'});
  await p.locator('#refit article').filter({hasText:'Две втулки'}).waitFor();
  await p.locator('header [data-refit=book]').tap();
  await p.locator('#refit>section:visible').waitFor({timeout:3000});
  await p.screenshot({path:'artifacts/refit/mobilebook.jpg'});
  assert.deepEqual(errors,[]);
  console.log('PASS touch movement, battery start, inventory on reload, book');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
