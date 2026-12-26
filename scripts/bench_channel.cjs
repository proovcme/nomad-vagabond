// Run with the same browser and resolution for both builds. Samples a running world.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=process.argv[2]||'http://127.0.0.1:5197/';
const views=process.argv.slice(3);
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720}});
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  page.setDefaultTimeout(90000);
  await page.goto(new URL('?observe=1&view=yard&quality=medium',url).href,{waitUntil:'domcontentloaded'});
  await page.waitForSelector('#obsTime:not(:empty)');
  await page.evaluate(()=>{
    const B=BABYLON,s=B.EngineStore.LastCreatedScene,e=s.getEngine();
    const sceneStats=new B.SceneInstrumentation(s),gpu=new B.EngineInstrumentation(e);
    gpu.captureGPUFrameTime=true;
    sceneStats.captureActiveMeshesEvaluationTime=true;
    sceneStats.captureRenderTime=true;
    sceneStats.captureFrameTime=true;
    window.bench={s,e,sceneStats,gpu};
  });
  for(const view of views.length?views:['yard','town','post','rail']){
   if(['patrol','colossus','deck','flotilla'].includes(view)&&!await page.locator('.watch [data-view="'+view+'"]').count())await require('./observer_view.cjs')(page,'carrier',true);
   const mode=page.locator('#observer .cameraModes [data-view="'+view+'"]');
   if(await mode.count())await mode.first().click();
   else await require('./observer_view.cjs')(page,view);
   const metrics=await page.evaluate(async()=>{
    const {s,e,sceneStats:i,gpu}=window.bench;
    const frame=()=>new Promise(r=>requestAnimationFrame(r));
    for(let n=0;n<28;n++)await frame();
    const rows=[];
    let then=performance.now();
    for(let n=0;n<90;n++){
      await frame();
      const now=performance.now();
      rows.push({ms:now-then,draw:e._drawCalls.current,active:s.getActiveMeshes().length,tri:s.getActiveIndices()/3,
        evaluate:i.activeMeshesEvaluationTimeCounter.current,render:i.renderTimeCounter.current,scene:i.frameTimeCounter.current,gpu:gpu.gpuFrameTimeCounter.current/1e6});
      then=now;
    }
    const items=new Map(),active=s.getActiveMeshes();
    for(let n=0;n<active.length;n++){
      const m=active.data[n],k=m.material?.name||'none';
      const it=items.get(k)||{k,count:0,tri:0};
      it.count++;it.tri+=m.getTotalIndices()/3;items.set(k,it);
    }
    const q=(key,p=.5)=>+rows.map(r=>r[key]).sort((a,b)=>a-b)[Math.floor(rows.length*p)].toFixed(2);
    return {meshes:s.meshes.length,res:[e.getRenderWidth(),e.getRenderHeight()],...Object.fromEntries(Object.keys(rows[0]).map(k=>[k,q(k)])),p95:q('ms',.95),
     top:[...items.values()].sort((a,b)=>b.count-a.count).slice(0,5),geometry:[...items.values()].sort((a,b)=>b.tri-a.tri).slice(0,4)};
   });
   console.log(JSON.stringify({view,...metrics}));
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
