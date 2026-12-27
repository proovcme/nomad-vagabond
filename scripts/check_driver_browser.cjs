const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
 const base=process.env.NOMAD_URL||'http://127.0.0.1:5188/',dir='artifacts/driver/';
 fs.mkdirSync(dir,{recursive:true});
 try{
  const p=await browser.newPage({viewport:{width:1440,height:900},hasTouch:true});
  p.setDefaultTimeout(95000);
  const errors=[],start=Date.now(),log=(...a)=>console.log((Date.now()-start)/1000,...a);
  p.on('pageerror',e=>{errors.push(e.message);log(e.stack.slice(0,320))});
  const cmd=k=>p.locator('[data-drive="'+k+'"]');
  const speed=()=>p.locator('.cab-speed b').innerText().then(Number);
  const wait=async n=>p.waitForFunction(v=>Number(document.querySelector('.cab-speed b')?.textContent)>=v,n,{timeout:35000});
  const shot=async n=>{
    await p.waitForTimeout(380);
    log(n,await p.locator('.train-driver').isVisible()?await p.locator('.cab-readout').innerText():'');
    await p.screenshot({path:dir+(process.env.NOMAD_URL?'public-':'')+n+'.jpg',quality:92});
  };
  await p.goto(base+'?quality=medium',{waitUntil:'domcontentloaded'});
  await p.waitForSelector('#vehicles-btn');await shot('menu');await p.click('#vehicles-btn');await shot('machines');
  await p.click('#train-btn');await cmd('power').waitFor();
  await shot('start');assert.equal(await speed(),0);await cmd('power').click();await shot('signal');
  await wait(8);await shot('run');await cmd('horn').click();
  await p.keyboard.press('x');await p.waitForSelector('[data-drive=coast][aria-pressed=true]');
  await cmd('pause').click();await p.setViewportSize({width:390,height:844});await shot('phone');
  await cmd('camera').tap();await shot('outside');
  await cmd('camera').tap();await cmd('brake').tap();
  await p.waitForFunction(()=>document.querySelector('.cab-speed b').textContent==='0',null,{timeout:30000});await shot('stop');
  await cmd('power').tap();await wait(5);
  await p.setViewportSize({width:844,height:390});await shot('landscape');
  await p.setViewportSize({width:1440,height:900});
  await cmd('detail').click();await p.waitForSelector('.watch [data-ops=rr-drive]');
  await p.click('.watch [data-ops=rr-drive]');await cmd('world').click();
  await p.waitForSelector('.watch [data-ops=rr-drive]');await shot('relief');
  await p.click('#places');await p.click('#destinations [data-jump=driver]');
  await cmd('exit').click();await p.waitForSelector('#vehicles-btn');
  assert.deepEqual(errors,[]);log('PASS menu, departure, coast, pause, touch, brakes, resumption, relief and return');
 }finally{await browser.close()}
})().catch(err=>{console.error(err.message);process.exit(1)});
