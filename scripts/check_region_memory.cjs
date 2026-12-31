const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=metal']});
 try{
  const p=await browser.newPage({viewport:{width:1250,height:800}});
  const api=await p.context().newCDPSession(p);
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);if(errors.length<3)console.log(e.message,e.stack?.slice(0,320))});
  p.setDefaultTimeout(75000);
  const el=k=>p.locator('[data-refit="'+k+'"]:visible').last();
  await p.goto((process.env.NOMAD_URL||'http://127.0.0.1:5199/')+'?refit=cruise&course=north&quality=medium',{waitUntil:'domcontentloaded'});
  await el('sail').waitFor();
  const results=[];
  for(const expected of ['north','channel','north','channel']){
   if(results.length){await el('book').click();await el('cross').click()}
   await Promise.all([p.waitForEvent('domcontentloaded'),el('sail').click()]);
   await el('pilot').waitFor();
   await p.waitForTimeout(5400);
   await api.send('HeapProfiler.collectGarbage');
   const {usedSize,backingStorageSize}=await api.send('Runtime.getHeapUsage');
   const row=await p.evaluate(()=>{
    const scene=BABYLON.EngineStore.LastCreatedScene;
    const save=JSON.parse(localStorage.getItem('nomad.cruise.v1'));
    return {sea:save.sea,t:save.network.trade.now,meshes:scene.meshes.length,
     hasDover:!!scene.getTransformNodeByName('industrialIslandGroup'),
     hasTyne:!!scene.getTransformNodeByName('Тайн'),cache:scene.metadata.rangeCache};
   });
   console.log(row.sea,'JS and backing storage MiB',Math.round(usedSize/1048576),Math.round(backingStorageSize/1048576),JSON.stringify(row));
   assert.equal(row.sea,expected);
   assert.equal(row.hasDover,expected==='channel');assert.equal(row.hasTyne,expected==='north');
   assert.equal(row.cache.errors,0);
   if(results.length)assert(row.t>=results.at(-1).t+30);
   results.push(row);
  }
  assert.deepEqual(errors,[]);
  console.log('PASS four chart changes, only the current region resident');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
