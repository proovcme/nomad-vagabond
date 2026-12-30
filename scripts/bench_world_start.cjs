// Cold page and empty browser cache. No game QA flag or developer scene.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const out=path.resolve('artifacts','world-start');
fs.mkdirSync(out,{recursive:true});
const view=process.argv[2]||'tesla',tag=process.argv[3]||'local';
if(!/^[a-zA-Z0-9_-]+$/.test(view+tag))throw Error('Use plain view and run names');
const fromMenu=view==='menu'||view==='early';
const url=new URL(fromMenu?'?quality=medium':'?observe=1&quality=medium&view='+view,process.env.NOMAD_URL||'http://127.0.0.1:5188/');
(async()=>{
  const browser=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
  try{
    const p=await browser.newPage({viewport:{width:1440,height:900}});
    p.setDefaultTimeout(220000);
    const errors=[];
    p.on('pageerror',err=>errors.push(err.message));
    p.on('response',res=>{if(res.status()>=400)errors.push(res.status()+' '+new URL(res.url()).pathname)});
    await p.addInitScript(()=>{
      performance.setResourceTimingBufferSize(3000);
      window.worldRun={};
      const ready=()=>{
        const s=window.BABYLON?.EngineStore?.LastCreatedScene;
        if(!document.querySelector('#observer .focus span')?.innerText||!s?.getFrameId()||!s.getActiveIndices()){
          requestAnimationFrame(ready);return;
        }
        window.worldRun.firstFrameMs=Math.round(performance.now());
        window.worldRun.meshes=s.meshes.length;
        window.worldRun.activeIndices=s.getActiveIndices();
      };
      requestAnimationFrame(ready);
      document.addEventListener('click',e=>{
        if(e.target.closest('[data-rate="0"]'))window.worldRun.pauseMs=Math.round(performance.now());
      },true);
    });
    if(view==='early'){
      // Hold the module until after a real click, even on a fast local server.
      let release;
      const gate=new Promise(resolve=>{release=resolve});
      await p.route(/\/src\/(?:main|client)\.js(?:\?|$)/,async route=>{await gate;await route.continue()});
      try{
        await p.goto(url.href,{waitUntil:'commit'});
        await p.click('#observe-btn',{timeout:30000});
        assert.equal(await p.getAttribute('#menu-nav','aria-busy'),'true');
      }finally{release()}
    }else{
      await p.goto(url.href,{waitUntil:'domcontentloaded'});
      if(fromMenu)await p.click('#observe-btn');
    }
    await p.waitForFunction(()=>window.worldRun?.firstFrameMs);
    if(fromMenu)assert.equal(await p.getAttribute('#menu-nav','aria-busy'),null);
    if(!await p.locator('#observer [data-rate="0"]').isVisible())await p.click('#unfoldWatch');
    await p.locator('#observer [data-rate="0"]').click();
    await p.waitForSelector('#observer [data-rate="0"][aria-pressed=true]',{state:'attached'});
    const result=await p.evaluate(()=>{
      const s=BABYLON.EngineStore.LastCreatedScene,nav=performance.getEntriesByType('navigation')[0];
      // Same-origin entries only. These requests overlap, so never sum durations.
      const resources=performance.getEntriesByType('resource');
      const scripts=resources.filter(e=>new URL(e.name).origin===location.origin&&
        /\/(?:babylon|babylonjs\.loaders\.min|client|main)\.js$/.test(new URL(e.name).pathname))
        .map(e=>({file:new URL(e.name).pathname.split('/').pop(),bytes:e.encodedBodySize,
          startMs:Math.round(e.startTime),firstByteMs:Math.round(e.responseStart),endMs:Math.round(e.responseEnd)}));
      return {...window.worldRun,domMs:Math.round(nav.domContentLoadedEventEnd),
        blocked:s.blockMaterialDirtyMechanism,materials:s.materials.length,
        resources:resources.length,scripts,clock:document.querySelector('#obsTime').textContent};
    });
    console.log(JSON.stringify({version:browser.version(),view,tag,...result}));
    await p.screenshot({path:path.join(out,tag+'-'+view+'.jpg'),quality:90});
    assert.equal(result.blocked,false);
    assert(result.pauseMs>=result.firstFrameMs&&result.activeIndices>0);
    if(await p.locator('#observer.rolling').count())await require('./world_tool.cjs')(p,'#obsFilm');
    await p.click('#places');
    await p.fill('#destinations input','канкан');
    await p.keyboard.press('Enter');
    await p.waitForSelector('[data-blanche=band]',{state:'attached'});
    if(!await p.locator('[data-blanche=band]').isVisible())await p.click('#inHand');
    await p.waitForFunction(()=>document.querySelector('.focus h2')?.innerText.toLowerCase().includes('канкан'));
    assert.equal(await p.locator('#obsTime').textContent(),result.clock);
    await p.screenshot({path:path.join(out,tag+'-stage.jpg'),quality:90});
    if(!await p.locator('[data-rate="1"]').isVisible())await p.click('#unfoldWatch');
    await p.click('[data-rate="1"]');
    await p.waitForFunction(old=>document.querySelector('#obsTime').textContent!==old,result.clock);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
