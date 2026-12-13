// Verify the final scene after deferred asset loading, not just the gallery.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const folder=process.env.REVIEW_DIR||'artifacts/fleet-review';
const url=process.env.URL||'http://127.0.0.1:5188/';
async function review(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,
    args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
  try{
    await fs.mkdir(folder,{recursive:true});
    const errors=[];
    for(const key of ['tug','coaster','grain_tender','carrier','torpedo_boat','destroyer','colossus']){
      const p=await browser.newPage({viewport:{width:1280,height:800}});
      p.on('pageerror',e=>errors.push(e.message));
      await p.goto(new URL('?shot=arch_'+key+'&hud=0&quality=high',url).href,{waitUntil:'domcontentloaded'});
      await p.waitForFunction(()=>globalThis.BABYLON?.EngineStore.Instances.flatMap(e=>e.scenes)
        .some(s=>s.getMeshByName('tugHull')&&s.getFrameId()>40),null,{timeout:150000});
      const sample=()=>p.evaluate(()=>{
        const scene=BABYLON.EngineStore.Instances.flatMap(e=>e.scenes).find(s=>s.getMeshByName('tugHull'));
        const hulls=scene.meshes.filter(m=>/^(coaster|tug|tender|fleetCarrier|fleetDestroyer[12]|fleetTorpedoBoat|colossus)Hull$/.test(m.name));
        return {visible:hulls.filter(m=>m.isVisible&&m.isEnabled()).map(m=>m.name),
          angles:scene.transformNodes.filter(n=>n.name.startsWith('Paddle wheel')).map(n=>n.rotation.z)};
      });
      const first=await sample();
      await p.waitForTimeout(900);
      const last=await sample();
      for(const hull of ['coaster','tug','tender','fleetCarrier','fleetTorpedoBoat','fleetDestroyer1','fleetDestroyer2',...(key==='colossus'?['colossus']:[])]){
        assert.ok(last.visible.includes(hull+'Hull'),key+' lost '+hull);
      }
      assert.equal(last.angles.length,2);
      assert.ok(last.angles.every((a,i)=>Math.abs(a-first.angles[i])>.001),'wheels should move');
      await p.screenshot({path:folder+'/'+key+'-game.jpg',quality:94});
      console.log('PASS',key,last.visible.length,'visible hulls, two moving wheels');
      await p.close();
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
review().catch(error=>{console.error(error);process.exitCode=1});
