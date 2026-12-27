// NODE_PATH must include Playwright. Optional argument is the game server URL.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');

async function main(){
  const url=process.argv[2]||'http://127.0.0.1:5188/';
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH,
    args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]
  });
  try{
    const page=await browser.newPage({viewport:{width:1440,height:840},hasTouch:true});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))errors.push(r.url())});
    await page.goto(url);
    await page.click('#library-btn');await page.click('#section-menu');
    const gallery=page.frameLocator('iframe[src*="fleet.html"]');
    await gallery.locator('#status[hidden]').waitFor({state:'attached'});
    const frame=page.frames().find(f=>f.url().includes('fleet.html'));
    const click=selector=>frame.locator(selector).click();
    const aboard=async()=>{
      await click('#aboard');
      await frame.waitForSelector('.walkStops button[aria-pressed=true]');
    };
    const position=()=>frame.evaluate(()=>BABYLON.EngineStore.LastCreatedScene.activeCamera.position.asArray());
    const here=name=>frame.waitForFunction(title=>document.querySelector('.walkTitle b').textContent===title,name,{timeout:10000});
    const keys=page.keyboard;
    const control=id=>frame.locator('[data-control="'+id+'"]');
    const label=(id,contains)=>frame.waitForFunction(([id,text])=>document.querySelector('[data-control="'+id+'"]')
      ?.getAttribute('aria-label')?.includes(text),[id,contains],{timeout:5000});
    const transform=(name,prop,axis)=>frame.evaluate(([name,prop,axis])=>
      BABYLON.EngineStore.LastCreatedScene.getTransformNodeByName(name)[prop][axis],[name,prop,axis]);
    let count=0;
    for(const [id,n] of Object.entries({cruiser:8,carrier:6,colossus:5,destroyer:4,torpedo_boat:4,scout:5,coaster:5,tug:5,grain_tender:4})){
      await click('#ship-'+id);
      await frame.waitForFunction(key=>location.hash==='#'+key,id);
      await aboard();
      assert.equal(await frame.locator('.walkStops button').count(),n,id);
      if(id==='cruiser'){
        await here('Полётная палуба');
        const [,top]=await position();
        await keys.down('ShiftLeft');
        // Walk towards open sky, hold against the edge and check the radius.
        await keys.down('KeyA');await page.waitForTimeout(1850);await keys.up('KeyA');
        const edge=(await position())[2];
        assert.ok(edge>11&&edge<12.47,'flight deck boundary '+edge);
        await keys.press('Home');
        await keys.up('ShiftLeft');
        await keys.down('ShiftLeft');
        await keys.down('KeyW');
        await here('Трап');await here('Ангар');
        await keys.up('KeyW');
        assert.ok(top-(await position())[1]>6);
        await keys.down('KeyS');
        await here('Трап');await here('Полётная палуба');
        await keys.up('KeyS');await keys.up('ShiftLeft');
        const heading=()=>frame.evaluate(()=>BABYLON.EngineStore.LastCreatedScene.activeCamera.getForwardRay().direction.z);
        const before=await heading();
        await page.mouse.move(640,350);await page.mouse.down();
        await page.mouse.move(855,385,{steps:5});await page.mouse.up();
        await page.waitForTimeout(150);
        assert.ok(Math.abs((await heading())-before)>.4);
      }
      for(let i=0;i<n;i++){
        const button=frame.locator('.walkStops button').nth(i);
        await button.click();
        assert.equal(await button.getAttribute('aria-pressed'),'true');
        await page.waitForTimeout(90);
        const pos=await position();
        assert.ok(pos.every(Number.isFinite));
        const title=await button.textContent();
        const life=await frame.evaluate(()=>BABYLON.EngineStore.LastCreatedScene.transformNodes
          .filter(n=>n.name.startsWith('Life · ')&&n.isEnabled()).map(n=>n.name));
        assert.deepEqual(life,i?['Life · '+title]:[],id+' active room');
        if(id==='cruiser'&&title==='Кубрик'){
          const cat=await frame.evaluate(()=>BABYLON.EngineStore.LastCreatedScene.getTransformNodeByName('Боцман вахта').position.y);
          assert.ok(Math.abs(cat-(pos[1]-.06))<.1,'cat on the middle bunk');
        }
        if(title==='Машины'){
          await control('inlet').waitFor({state:'visible',timeout:3000});
          await control('engine').click();await label('engine','Пуск');
          await control('engine').click();await label('engine','Стоп');
          if(id==='cruiser'){
            const b=await control('inlet').boundingBox();
            await page.mouse.move(b.x+b.width/2,b.y+b.height/2);
            await page.mouse.down();await page.mouse.move(b.x+b.width/2-63,b.y+b.height/2,{steps:6});await page.mouse.up();
            await label('inlet','50%');
            await control('inlet').click();await label('inlet','100%');
            await control('inlet').click();await label('inlet','подача 0%');
            await frame.waitForFunction(()=>BABYLON.EngineStore.LastCreatedScene.getTransformNodeByName('Shaft speed').rotation.z>1.91,null,{timeout:8500});
          }
        }else if(title==='Мостик'){
          await control('helm').click({timeout:3000});await label('helm','вправо');
          await page.waitForTimeout(140);          const wheel=id==='cruiser'?'Cruiser wheel':'Helm '+id;          assert.ok(await transform(wheel,'rotation','z')>0,id);
        }else if(title==='Камбуз'){
          await keys.press('KeyF');await label('tap','100%');
          assert.ok(await frame.evaluate(()=>BABYLON.EngineStore.LastCreatedScene.getTransformNodeByName('Running water').isEnabled()));
        }else if(id==='cruiser'&&title==='Ангар'){
          await control('gantry').click();
          await page.waitForTimeout(500);
          assert.ok(await transform('Hangar gantry','position','x')>10.9);
        }else if(id==='coaster'&&i<2){
          const handle=i===0?'derrick':'hoist';
          await control(handle).click({timeout:4000});
          await page.waitForTimeout(700);
          if(!i)assert.ok(await transform('Slung cargo','position','y')> -2.96);
          else assert.ok(await transform('Travelling hoist','position','x')< -9);
        }
        if(i===1){
          await keys.down('KeyW');await page.waitForTimeout(350);await keys.up('KeyW');
          const moved=await position();
          assert.ok(Math.hypot(moved[0]-pos[0],moved[2]-pos[2])>.08,id+' inside');
        }
        count++;
      }
      await keys.press('Escape');
      await frame.waitForSelector('#aboard');
      assert.equal(await frame.evaluate(()=>BABYLON.EngineStore.LastCreatedEngine.scenes.length),1);
      console.log(id,n);
    }
    await click('#cut');
    await frame.locator('#tour').getByRole('button',{name:'Мостик',exact:true}).click();
    await aboard();await here('Мостик');await click('#leaveWalk');
    assert.equal(await frame.locator('#tour [aria-pressed=true]').textContent(),'Мостик');
    await page.goto(new URL('src/content/cruiser.html#hangar',url).href);
    await page.setViewportSize({width:390,height:844});
    await page.tap('#aboard');
    await page.waitForSelector('.walkStops button[aria-pressed=true]');
    assert.equal(await page.textContent('.walkTitle b'),'Ангар');
    const pad=await page.locator('.walkPad').boundingBox();
    const x=()=>page.evaluate(()=>BABYLON.EngineStore.LastCreatedScene.activeCamera.position.x);
    const start=await x();
    const cdp=await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:pad.x+pad.width/2,y:pad.y+8}]});
    await page.waitForTimeout(500);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    assert.ok(Math.abs(await x()-start)>.13);
    await page.tap('.walkStops button:nth-child(5)');
    await page.tap('[data-control="engine"]');
    await page.waitForSelector('[data-control="engine"][aria-label*="Пуск"]',{timeout:3000});
    await page.tap('#leaveWalk');
    await page.waitForSelector('#aboard');
    await page.goto(new URL('src/content/fleet.html?walk=2#coaster',url).href);
    await page.waitForSelector('.walkStops button[aria-pressed=true]');
    assert.equal(await page.textContent('.walkTitle b'),'Трюм');
    assert.deepEqual(errors,[]);
    console.log(count,'walk stops, boundary, stairs, drag, indoor movement, gallery return, touch and deep link OK');
  }finally{await browser.close()}
}
main().catch(error=>{console.error(error);process.exitCode=1});
