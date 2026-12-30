const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const base=process.env.NOMAD_URL||'http://127.0.0.1:5188/';
 const dir='artifacts/sova/';fs.mkdirSync(dir,{recursive:true});
 const b=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
 const p=await b.newPage({viewport:{width:1440,height:900}});p.setDefaultTimeout(95000);
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message,e.stack?.slice(0,320))});
 const start=Date.now();
 const shot=async n=>{
   console.log(n,await p.locator('.focus span').textContent(),await p.locator('.focus .purse').textContent());
   await p.screenshot({path:dir+(process.env.NOMAD_URL?'live-':'fight-')+n+'.jpg',quality:94});
 };
 const speed=n=>p.locator('[data-rate="'+n+'"]').first().evaluate(e=>e.click());
 const wait=(pattern,timeout=24000)=>p.waitForFunction(re=>new RegExp(re).test(document.querySelector('.focus')?.innerText+' '+document.querySelector('.focus .purse')?.textContent+' '+document.querySelector('.focus span')?.textContent),pattern,{timeout});
 const press=k=>p.keyboard.press(k);
 try{
  const loadTimeout=process.env.NOMAD_URL?260000:95000;
  p.on('requestfailed',q=>console.error('Failed asset',new URL(q.url()).pathname.slice(-100),q.failure().errorText));
  await p.goto(base+'?observe=1&view=nightCab&quality=medium',{waitUntil:'domcontentloaded',timeout:loadTimeout});
  await p.waitForSelector('.watch [data-war=sortie]',{state:'attached',timeout:loadTimeout});
  console.log('Cold start ms',Date.now()-start);await shot('start');
  await press('Enter');await wait('Разбег');await shot('strip');
  assert.equal(await p.locator('#obsNight').getAttribute('aria-pressed'),'false');
  await p.keyboard.down('e');await wait('Отрыв');await p.keyboard.up('e');await p.keyboard.down('ArrowUp');
  await wait(' (4[5-9]|5[0-9]) м ·');await press('g');await wait('шасси убраны');await shot('lifting');
  await wait(' (10[4-9]|11[0-9]) м ·');await p.keyboard.up('ArrowUp');
  await p.evaluate(()=>{
    let last=performance.now();window.flightFrames=[];
    const frame=()=>{const t=performance.now();window.flightFrames.push(t-last);last=t;requestAnimationFrame(frame)};
    requestAnimationFrame(frame);
  });
  const fov=()=>p.evaluate(()=>BABYLON.EngineStore.LastCreatedScene.activeCamera.fov);
  const wide=await fov();
  await p.keyboard.down('z');
  await p.waitForFunction(w=>BABYLON.EngineStore.LastCreatedScene.activeCamera.fov<w*.53,wide,{timeout:3000});
  await p.keyboard.down('f');await wait('БК 47');await shot('guns');await p.keyboard.up('f');
  await press('p');await speed(1);
  // Either side may have to break off. Require a recorded combat result
  // before accepting an emergency landing instead of a voluntary recall.
  const leaving=/Сова повреждена|Булонь · (круг|заход|прямая)/;
  await wait('(сбито|отвернули) [1-6]|'+leaving.source,65000);
  const forced=leaving.test(await p.locator('.focus span').textContent());
  if(forced)assert.match(await p.locator('.focus .purse').textContent(),/попаданий по нам [1-7]/);
  await shot(forced?'damaged':'hit');
  console.log('Frame ms to first kill or withdrawal',await p.evaluate(()=>{
    const frames=window.flightFrames.slice().sort((a,b)=>a-b);
    return {frames:frames.length,median:frames[Math.floor(frames.length*.5)],p95:frames[Math.floor(frames.length*.95)]};
  }));
  await p.keyboard.up('z');
  await p.waitForFunction(w=>BABYLON.EngineStore.LastCreatedScene.activeCamera.fov>w*.97,wide,{timeout:3000});
  // Recall after the first engagement so the field must turn the aircraft
  // around while other groups are still crossing sector boundaries.
  // A second H would cancel the crew's damage-related return.
  if(!forced&&!leaving.test(await p.locator('.focus span').textContent()))await press('h');
  await speed(4);await wait('Булонь · (круг|заход|прямая)',135000);await shot('home');
  await wait('Булонь · прямая',65000);await shot('final');
  await wait(' (5[0-5]) м ·',30000);await speed(1);
  // Take back control just above the threshold. Trim down, then brake by hand.
  await wait(' 3[78] м ·');await press('p');
  await p.keyboard.down('ShiftLeft');await p.keyboard.down('ArrowDown');
  await wait('Пробег',25000);await p.keyboard.up('ArrowDown');await p.keyboard.up('ShiftLeft');
  await p.keyboard.down('q');await p.keyboard.down('b');await shot('touch');
  await wait('на стоянке');await p.keyboard.up('q');await p.keyboard.up('b');
  await wait('· 0 км/ч');await speed(0);await shot('landed');
  // Use the physical plate in the cockpit, then let the ground crew take over.
  await p.mouse.click(437,747);
  await p.waitForSelector('.watch [data-war=handPump]');
  await speed(4);
  await wait('Набивка лент|Ремонт · пробоин|Ждём мастерские|Ждём арсенал',30000);
  await shot('service');
  await wait('Заправка|Ждём горючее|Нет тока',65000);
  await shot('stores');
  if((await p.locator('.focus span').textContent()).includes('Нет тока'))await p.click('.watch [data-war=handPump]');
  await wait('Борт готов',95000);
  await speed(0);await p.click('.watch [data-view=nightCab]');await speed(1);
  await press('Enter');await wait('Разбег');await wait('БК 480');await wait('попаданий по нам 0');
  await shot('again');
  assert.deepEqual(errors,[]);console.log('PASS flight, defensive combat, approach, rollout, service and second departure');
 }catch(e){await p.screenshot({path:dir+'combat-error.jpg'}).catch(()=>{});throw e}finally{await b.close()}
})()
