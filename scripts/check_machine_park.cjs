// NODE_PATH must include Playwright. Follow the actual menu and controls.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
 try {
  const page=await browser.newPage({viewport:{width:1360,height:768}});
  page.setDefaultTimeout(90000);
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.log(String(e.stack).slice(0,320))});
  page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))errors.push(r.url())});
  const dir='artifacts/machines/';
  fs.mkdirSync(dir,{recursive:true});
  await page.goto(process.argv[2]||'http://127.0.0.1:5188/',{waitUntil:'domcontentloaded'});
  const park=page.locator('#machinePark'),click=s=>park.locator(s).click();
  const pace=n=>click('[data-pace="'+n+'"]'),act=k=>click('[data-park="'+k+'"]');
  const view=k=>click('[data-station="'+k+'"]'),show=k=>click('[data-exhibit="'+k+'"]');
  const wait=s=>page.waitForFunction(t=>document.querySelector('.parkOrder span').textContent.includes(t),s);
  const shot=async n=>{
    await page.waitForTimeout(300);
    await page.screenshot({path:dir+n+'.jpg',quality:92});
    console.log(n,await park.locator('output').textContent(),await park.locator('.parkOrder span').textContent());
  };
  await page.click('#vehicles-btn');await page.waitForSelector('#machines-btn');await page.screenshot({path:dir+'menu.jpg'});
  await page.click('#machines-btn');
  await park.locator('output:not(:empty)').waitFor();
  await act('job');await act('toggle');await pace(4);
  await wait('Разрешите отход');await pace(0);await shot('ferryCut');
  await view('saloon');await shot('saloon');
  await view('diesel');await shot('diesel');
  await act('toggle');await pace(4);
  await page.waitForFunction(()=>document.querySelector('#machinePark output').textContent.includes('в пути'));
  await page.waitForTimeout(2900);await pace(0);
  for(const k of ['ferry','stern','wheelhouse']){await view(k);await shot(k)}
  await pace(4);await wait('✓');await shot('arrival');
  await show('mine');await act('job');await act('toggle');await shot('drum');
  await click('[data-park="jog"]');
  await wait('включать');await shot('clear');await act('toggle');await wait('✓');
  for(const k of ['mine','chute','dig']){await view(k);await shot(k)}
  await show('rig');await act('job');await shot('pump');
  await act('toggle');await pace(0);
  for(let n=0;n<24;n++){
    if((await park.locator('.parkOrder span').textContent()).includes('включать'))break;
    await click('[data-park="jog"]');
    await page.waitForTimeout(100);
  }
  await shot('stop');await wait('включать');
  await view('rod');await shot('rod');await act('toggle');await pace(1);await view('crank');await shot('crank');
  await wait('✓');await view('rig');await shot('rig');
  assert.equal(await park.locator('.completed').count(),3);
  await pace(0);await show('ferry');
  await page.setViewportSize({width:390,height:844});await shot('mobile');
  await click('summary');await shot('mobileInfo');await click('summary');
  await act('world');await page.waitForSelector('#obsFly');
  await page.screenshot({path:dir+'observerMobile.jpg'});
  await page.setViewportSize({width:1360,height:768});await page.click('#obsPark');
  await show('rig');await pace(1);
  const perf=await page.evaluate(async()=>{
    const scene=BABYLON.EngineStore.LastCreatedScene, engine=scene.getEngine();
    const times=[];
    for(let i=0;i<122;i++)times.push(await new Promise(resolve=>requestAnimationFrame(resolve)));
    const dt=times.slice(2).map((t,i)=>t-times[i+1]).sort((a,b)=>a-b);
    return {size:[engine.getRenderWidth(),engine.getRenderHeight()],frames:dt.length,median:dt[60],p95:dt[114],active:scene.getActiveMeshes().length};
  });
  fs.writeFileSync(dir+'timings.json',JSON.stringify(perf,null,2));console.log(perf);
  await act('exit');await page.waitForSelector('#vehicles-btn');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})();
