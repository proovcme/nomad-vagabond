const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
 const p=await browser.newPage({viewport:{width:1360,height:768}});
 const errors=[],dir='artifacts/trials/';fs.mkdirSync(dir,{recursive:true});
 p.on('pageerror',e=>{errors.push(e.message);if(errors.length<3)console.error(e.stack.slice(0,600))});
 p.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon'))errors.push(r.url())});
 const shot=async n=>{await p.waitForTimeout(330);await p.screenshot({path:dir+'air-'+n+'.jpg',quality:94});console.log(n)};
 try{
  await p.goto(process.argv[2]||'http://127.0.0.1:5188/src/content/aircraft.html?mode=cut#bugatti',{waitUntil:'domcontentloaded'});
  p.setDefaultTimeout(11000);
  const loaded=()=>p.waitForSelector('#status[hidden]',{state:'attached'});
  await loaded();
  assert.equal(await p.locator('nav [data-id]').count(),18);
  for(const id of ['bugatti','avion','queen','comet','burnelli','swordfish','skua','ca60','nemeth','flea']){
    await p.click('[data-id='+id+']');await loaded();await shot(id);
    await p.click('[data-mode=volume]');await shot(id+'ext');await p.click('[data-mode=cut]');
  }
  await p.click('[data-mode=compare]');await shot('size');
  await p.setViewportSize({width:390,height:844});await p.click('[data-mode=cut]');await shot('mob');
  assert.deepEqual(errors,[]);
  console.log('PASS flight line');
 }finally{await browser.close()}
})()
