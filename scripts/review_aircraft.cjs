// Run from the repository root with URL=http://127.0.0.1:5196/ and Playwright installed.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const folder=process.env.REVIEW_DIR||'artifacts/aircraft';
const base=new URL(process.env.URL||'http://127.0.0.1:5196/');
async function review(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,
    args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
  try{
    await fs.mkdir(folder,{recursive:true});
    const p=await browser.newPage({viewport:{width:1440,height:900}});
    p.setDefaultTimeout(30000);
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))errors.push(r.status()+' '+r.url())});
    const snap=async id=>{
      await p.waitForTimeout(170);
      await p.screenshot({path:folder+'/'+id+'.jpg',quality:92});
    };
    const read=()=>p.evaluate(()=>{
      const scene=BABYLON.EngineStore.LastCreatedScene;
      const props=scene.transformNodes.filter(t=>t.name.startsWith('Propeller '));
      const root=scene.transformNodes.find(t=>!t.parent);
      const {min,max}=root.getHierarchyBoundingVectors(true,m=>m.isEnabled());
      return {angle:props[0].rotation.x,count:props.length,span:max.z-min.z,length:max.x-min.x,
        interior:scene.getTransformNodeByName('Interior').isEnabled(),cover:scene.getTransformNodeByName('Port covering').isEnabled()};
    });
    const trace=()=>p.waitForFunction(()=>{
      const c=document.querySelector('#trace');
      return c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data[3]>0;
    });
    await p.goto(new URL('src/content/aircraft.html',base).href);
    for(const [id,count,length,span] of [['dox',12,40.05,48],['g38',4,23,45],['stipa',1,6.04,14.3],['zveno',9,24.4,39.5],['akron',8,239.27,43.86]]){
      await p.click('[data-id='+id+']');
      await p.click('[data-mode=volume]');
      await snap(id);
      const state=await read();
      console.log(id,state);
      assert.equal(state.count,count);assert(!state.interior&&state.cover);
      assert(Math.abs(state.length-length)<.08);assert(Math.abs(state.span-span)<.08);
      await p.click('#speed');await p.waitForTimeout(180);assert.notEqual(state.angle,(await read()).angle);
      await p.click('#start');await p.waitForTimeout(90);
      const angle=(await read()).angle;
      await p.waitForTimeout(100);assert.equal(angle,(await read()).angle);
      await p.click('#speed');await p.click('#start');
      await p.click('[data-mode=cut]');await snap(id+'-cut');
      const cut=await read();assert(cut.interior&&!cut.cover);
      const rooms=p.locator('#tour button:not([data-board])');
      for(let i=1;i<await rooms.count();i++){
        await rooms.nth(i).click();await snap(id+'-'+i);
      }
      if(id==='zveno'){
        for(const open of [true,false]){
          await p.click('#trapeze');
          await p.waitForFunction(open=>{
            const nodes=BABYLON.EngineStore.LastCreatedScene.transformNodes.filter(t=>['И-Z','И-16','И-5'].includes(t.name));
            return nodes.length===5&&nodes.every(t=>t.isEnabled()&&(open?t.position.x<2:t.position.x>=5.12));
          },open);
          if(open)await snap('zveno-group');
        }
        await p.click('[data-mode=cut]');
      }
      if(id==='akron'){
        for(const down of [true,false]){
          await p.click('#trapeze');
          await p.waitForFunction(down=>{
            const scene=BABYLON.EngineStore.LastCreatedScene;
            const y=scene.getTransformNodeByName('Trapeze carriage').position.y;
            const doors=scene.transformNodes.filter(t=>t.name==='Hangar shutter');
            return doors.length===2&&doors.every(t=>down?Math.abs(t.rotation.x)>1.41&&y<-2.76:Math.abs(t.rotation.x)<.001&&y>8.479);
          },down);
          if(down)await snap('akron-trapeze');
        }
      }
      await p.click('#home');await p.click('#verify');
      for(const mode of ['cut','profile','top']){
        await p.click('[data-mode='+mode+']');await trace();
        await p.locator('#reference input').fill('55');
        assert.equal(await p.locator('#trace').evaluate(c=>c.style.opacity),'0.55');
        await snap(id+'-overlay-'+mode);
      }
      await p.click('#plus');await p.click('#minus');
      await p.click('#record');
      await p.getByText('Сверить разрез',{exact:true}).click();
      await trace();assert.equal(new URL(p.url()).hash,'#'+id);assert((await read()).interior);
      await p.click('#exit');await p.getByText('В галерее · 3D',{exact:true}).click();
      await p.waitForSelector('#status[hidden]',{state:'attached'});
    }
    for(const [id,count] of [['sprint',1],['gyro',1],['float',2],['ca60',8],['nemeth',1],['flea',1]]){
      await p.click('[data-id='+id+']');await p.click('[data-mode=cut]');
      assert.equal((await read()).count,count);assert((await read()).interior);
      await snap(id+'-cut');
    }
    await p.click('[data-id=akron]');
    await p.click('[data-mode=compare]');await snap('comparison');
    assert.equal((await read()).count,48);
    await p.click('[data-mode=volume]');
    assert.equal((await read()).count,8);
    await p.setViewportSize({width:390,height:844});await p.click('[data-mode=cut]');
    await p.click('#verify');await trace();await snap('phone');
    assert(await p.locator('main').evaluate(el=>el.clientHeight>200));
    await p.setViewportSize({width:1366,height:768});
    await p.goto(base.href,{waitUntil:'domcontentloaded'});
    await p.click('#library-btn');await p.click('#aircraft-menu',{timeout:90000});
    const gallery=p.frameLocator('dialog[open] iframe');
    await gallery.locator('[data-mode=cut]').click();await snap('in-game');
    await gallery.locator('#exit').click();
    await p.waitForSelector('dialog[open]',{state:'detached'});
    await p.click('#section-menu');await gallery.locator('#ship-cruiser').waitFor();
    assert.deepEqual(errors,[]);console.log('PASS aircraft, archive overlays, menu and atlas');
  }finally{await browser.close()}
}
review().catch(e=>{console.error(e);process.exitCode=1});
