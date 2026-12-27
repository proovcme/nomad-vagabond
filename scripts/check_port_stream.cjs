// Delay only city artwork. Check that switches, doors and transforms survive streaming.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
  const browser=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
  try{
    const p=await browser.newPage({viewport:{width:1280,height:800}});
    p.setDefaultTimeout(95000);
    const start=Date.now(),errors=[],log=(...a)=>console.log((Date.now()-start)/1000,...a);
    p.on('pageerror',e=>{errors.push(e.message);log(e.stack.slice(0,320))});
    p.on('console',m=>{if(/uncompressed port|generated port/i.test(m.text()))errors.push(m.text())});
    const url=process.env.NOMAD_URL||'http://127.0.0.1:5188/',dir='artifacts/water/';
    fs.mkdirSync(dir,{recursive:true});
    let resume;
    const gate=new Promise(r=>resume=r);
    if(!process.env.NOMAD_URL)await p.route(/\/(dover|boulogne)\.glb\.gz$/,async route=>{await gate;await route.continue()});
    const shot=async n=>p.screenshot({path:dir+(process.env.NOMAD_URL?'public-':'')+n+'.jpg',quality:90});
    await p.goto(url+'?observe=1&view=quarter&night=1&quality=medium',{waitUntil:'domcontentloaded'});
    const feeder=p.locator('.watch [data-feeder]');
    await feeder.waitFor();
    log('addresses',await p.locator('#doorList option').count()-1);
    assert.equal(await p.locator('#doorList option').count(),114);
    await p.click('[data-rate="0"]');
    const label=(await feeder.locator('option').allTextContents()).find(t=>t.includes('Marine Parade'));
    await feeder.selectOption({label});
    await p.click('.watch [data-grid=local-trip-fault]');
    await p.waitForFunction(()=>document.querySelector('.focus').innerText.includes('6 из 6'));
    await shot('early');await p.selectOption('#doorList','dover/Marine Parade/1');
    await p.waitForFunction(()=>document.querySelector('#inside [data-op=power]')?.innerText.includes('ТП '));
    await p.click('#inside [data-op=exit]');log('entered on outage');resume();
    await p.waitForFunction(()=>['dover','boulogne'].every(city=>BABYLON.EngineStore.Instances.some(e=>e.scenes.some(s=>s.getNodeByName(city+' town')))),null,{timeout:195000});
    log('both detailed models');
    await p.waitForTimeout(720);await shot('late');
    assert.match(await p.locator('.focus').innerText(),/6 из 6/);
    const mismatch=await p.evaluate(()=>{
      const s=BABYLON.EngineStore.Instances.flatMap(e=>e.scenes).find(s=>s.getNodeByName('dover town'));
      const blocks=['dover','boulogne'].flatMap(city=>s.getNodeByName('Улицы · '+city).getChildren().map(b=>[b,s.getNodeByName(city+' · '+b.name+' proxy')]));
      return blocks.filter(([a,b])=>!b||!a.computeWorldMatrix(true).equalsWithEpsilon(b.computeWorldMatrix(true),.002)).map(([a])=>a.name);
    });
    assert.deepEqual(mismatch,[]);assert.deepEqual(errors,[]);
    log('PASS all city transforms, entry and power state');
  }finally{await browser.close()}
})().catch(err=>{console.error(err.message);process.exit(1)});
