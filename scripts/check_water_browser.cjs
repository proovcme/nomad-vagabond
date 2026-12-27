const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const view=require('./observer_view.cjs');
(async()=>{
  const browser=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
  try{
    const p=await browser.newPage({viewport:{width:1440,height:900}});
    p.setDefaultTimeout(75000);
    const errors=[],start=Date.now(),log=(...a)=>console.log((Date.now()-start)/1000,...a);
    p.on('pageerror',e=>{errors.push(e.message);log(e.stack.slice(0,320))});
    p.on('console',m=>{if(/dover|boulogne|uncompressed|generated port/i.test(m.text()))log(m.text().slice(0,174))});
    p.on('requestfinished',r=>{if(/(dover|boulogne)\.glb/.test(r.url()))log(r.url())});
    const url=process.env.NOMAD_URL||'http://127.0.0.1:5188/',dir='artifacts/water/';
    fs.mkdirSync(dir,{recursive:true});
    const op=k=>p.click('.watch [data-grid="'+k+'"]');
    const see=k=>view(p,k),speed=n=>p.click('[data-rate="'+n+'"]');
    const state=s=>p.waitForFunction(t=>new RegExp(t,'i').test(document.querySelector('.focus').innerText),s,{timeout:15000});
    const shot=async n=>{
      await p.waitForTimeout(460);
      log(n,(await p.locator('.focus').innerText()).split('\n').slice(0,3));
      await p.screenshot({path:dir+(process.env.NOMAD_URL?'public-':'')+n+'.jpg',quality:92});
    };
    await p.goto(url+'?observe=1&panels=1&view=waterworks&quality=medium',{waitUntil:'domcontentloaded'});
    await p.waitForSelector('.watch [data-grid=water-mode]');
    log('controls',await p.locator('#doorList option').count()-1);
    assert.equal(await p.locator('#doorList option').count(),114);
    await speed(0);await shot('works');await see('waterCut');await shot('cut');
    await see('waterDesk');await shot('desk');await op('pumpBox');await shot('box');
    await op('local-house-switch');await see('waterworks');await state('насос без тока');await shot('down');
    await op('pumpBox');await op('local-house-switch');await see('waterCut');await op('storm');
    await state('Осадки [1-9]');await shot('rain');await see('waterIntake');await shot('intake');await see('waterCut');await op('water-burst');await state('перекройте');
    await speed(4);await state('утечка');await shot('burst');await op('water-valve');
    await op('water-burst');await op('water-valve');await speed(0);await shot('repair');
    await op('district');await shot('next');
    await p.setViewportSize({width:390,height:844});await shot('phone');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(err=>{console.error(err.message);process.exit(1)});
