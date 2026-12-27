// Run with Playwright available through NODE_PATH against the local game server.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');

async function main(){
  const url=process.argv[2]||'http://127.0.0.1:5188/';
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH,
    args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]
  });
  try{
    const page=await browser.newPage({viewport:{width:1440,height:840}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
    await page.goto(url);
    await page.click('#library-btn');await page.click('#section-menu');
    const f=page.frameLocator('iframe[src*="cruiser.html"]');
    await f.locator('#status[hidden]').waitFor({state:'attached'});
    const frame=page.frames().find(item=>item.url().includes('cruiser.html'));
    const select=name=>f.locator('nav').getByRole('button',{name,exact:true}).click();
    const click=id=>f.locator('#'+id).click();
    const height=async(name,y)=>frame.waitForFunction(([name,y])=>
      Math.abs(BABYLON.EngineStore.LastCreatedScene.getTransformNodeByName(name).position.y-y)<.001,[name,y]);
    await click('compare');
    await f.locator('#sheet img').evaluate(img=>img.decode());
    await click('overlay');
    assert.equal(await f.locator('#overlay').getAttribute('aria-pressed'),'true');
    await click('overlay');
    await click('whole');
    await click('cut');
    await select('Дымоходы');
    assert(await frame.evaluate(()=>{
      const s=BABYLON.EngineStore.LastCreatedScene;
      return !s.getMeshByName('Hull trim').isEnabled()&&s.meshes.filter(m=>m.name==='Uptake'&&m.isEnabled()).length===2;
    }));
    await click('power');
    await frame.waitForFunction(()=>BABYLON.EngineStore.LastCreatedScene.getTransformNodeByName('Brodyaga').liftDrive.speed===1);
    await select('Машины');
    await click('power');
    await frame.waitForFunction(()=>BABYLON.EngineStore.LastCreatedScene.getTransformNodeByName('Brodyaga').liftDrive.speed===0);
    await click('fire');
    await frame.waitForFunction(()=>BABYLON.EngineStore.LastCreatedScene.getTransformNodeByName('Animated silhouette').position.x>.2);
    assert(await f.locator('#fire').isDisabled());
    await f.locator('#cue').waitFor();
    const token=await f.locator('#token').getAttribute('transform');
    await frame.waitForFunction(prev=>document.querySelector('#token').getAttribute('transform')!==prev,token);
    await select('Грузовой лифт');
    await f.locator('#cue').waitFor({state:'hidden'});
    await click('lift');await height('Freight lift',10.22);
    await click('lift');await height('Freight lift',3.38);
    await select('Авиалифт');
    await click('lift');await height('Aircraft elevator',3.38);
    await click('flight');await height('Aircraft elevator',10.22);
    const phase=text=>frame.waitForFunction(t=>document.querySelector('#room').textContent===t,text,{timeout:35000});
    await phase('Разбег');await phase('Набор высоты');await phase('«Оса» в воздухе');
    assert(await f.locator('#lift').isDisabled());
    await click('flight');await phase('Заход со стороны кормы');await phase('Пробег');await phase('Авиалифт');
    assert(await f.locator('#lift').isEnabled());
    await click('lift');await height('Aircraft elevator',3.38);
    await page.setViewportSize({width:390,height:810});
    await click('home');await select('Экипаж');
    assert(await frame.evaluate(()=>document.querySelector('footer').getBoundingClientRect().right<=innerWidth));
    await click('sources');await page.keyboard.press('Escape');
    await f.locator('dialog').waitFor({state:'hidden'});
    await page.keyboard.press('Escape');
    await page.locator('iframe[src*="cruiser.html"]').waitFor({state:'detached'});
    assert.deepEqual(errors,[]);
    console.log('PASS profile, cutaway, steam plant, effects, lifts, takeoff, recovery, mobile and menu');
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
