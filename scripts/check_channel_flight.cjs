// NODE_PATH must include Playwright. Check first-person spectator controls,
// clock independence, overlays and return from the route book.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const url=process.argv[2]||'http://127.0.0.1:5197/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:800},hasTouch:true});
  page.setDefaultTimeout(75000);
  const errors=[];
  page.on('pageerror',err=>{errors.push(err.message);console.log(String(err.stack).slice(0,320))});
  page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))errors.push(r.url())});
  fs.mkdirSync('artifacts/port-aval',{recursive:true});
  const shot=async n=>{await page.waitForTimeout(380);await page.screenshot({path:'artifacts/port-aval/'+n+'.jpg',quality:94});console.log(n,await page.textContent('#obsTime'),await page.textContent('.focus span'))};
  const view=()=>page.evaluate(()=>{
    const c=BABYLON.EngineStore.LastCreatedScene.activeCamera;
    return {p:c.position.asArray(),d:c.getForwardRay().direction.asArray()};
  });
  const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
  const keys=page.keyboard;
  const cam=id=>page.click('.watch [data-view="'+id+'"]');
  await page.goto(new URL('?observe=1&view=free',url).href,{waitUntil:'domcontentloaded'});
  await page.waitForSelector('#observer.flying #obsTime:not(:empty)');
  await page.click('[data-rate="0"]');await shot('flight');
  const first=await view(),time=await page.textContent('#obsTime');
  await keys.down('w');await page.waitForTimeout(680);await keys.up('w');
  const second=await view();assert.ok(dist(first.p,second.p)>2);
  assert.equal(await page.textContent('#obsTime'),time);
  assert.ok(await page.locator('#weatherPanel').isHidden());
  await page.mouse.move(600,400);await page.mouse.down();await page.mouse.move(790,370,{steps:6});await page.mouse.up();
  await page.waitForTimeout(140);assert.ok(dist(second.d,(await view()).d)>.4);
  await keys.down('e');await page.waitForTimeout(390);await keys.up('e');
  assert.ok((await view()).p[1]>second.p[1]+1);
  await keys.press('Escape');await page.waitForSelector('#observer:not(.flying)');
  await page.waitForTimeout(250);assert.ok(dist(first.p,(await view()).p)<.1);
  await keys.press('f');await page.waitForTimeout(180);assert.ok(dist(first.d,(await view()).d)<.005);
  await keys.press('f');await keys.press('w');await page.click('[data-station="yard"]');await shot('wind');await keys.press('Escape');
  await keys.press('m');await shot('links');
  await page.click('.connections [data-view="mail"]');await shot('postal');
  await cam('ferry');await shot('passage');
  await page.setViewportSize({width:390,height:844});await page.click('#obsFly');await shot('touch-flight');
  const pad=await page.locator('#obsPad div').boundingBox();
  const pos=await view();
  await page.mouse.move(pad.x+44,pad.y+12);await page.mouse.down();await page.waitForTimeout(380);await page.mouse.up();
  assert.ok(dist(pos.p,(await view()).p)>1);
  await page.tap('#obsFly');await page.setViewportSize({width:1280,height:800});
  await cam('town');await cam('cinema');await page.click('[data-rate="16"]');
  await page.waitForFunction(()=>document.querySelector('.focus span').textContent.includes('Первая часть'));
  await page.click('[data-rate="0"]');await shot('picture');
  // Follow the arriving shift past the end of the halt. The gang must
  // still be on the pavement after the ferry has lifted off at 10:48.
  await cam('yard');await cam('landing');await page.click('[data-rate="4"]');
  await page.waitForFunction(()=>/10:(48|49|5[0-2])/.test(document.querySelector('#obsTime').textContent));
  await page.click('[data-rate="0"]');
  const ashore=await page.evaluate(()=>BABYLON.EngineStore.LastCreatedScene.transformNodes
    .filter(n=>/^Douane [0-2]$/.test(n.name)&&n.isEnabled())
    .map(n=>n.position.asArray()));
  assert.ok(ashore.length>=2&&ashore.every(([x,y,z])=>x<72&&y>.75&&z>30));
  await shot('customs');
  await page.click('#obsExit');
  assert.deepEqual(errors,[]);
  console.log('PASS camera movement, pause, overlays, route links, screening');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
