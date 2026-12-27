const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
 const base=process.env.NOMAD_URL||'http://127.0.0.1:5188/',dir='artifacts/navigation/';
 fs.mkdirSync(dir,{recursive:true});
 try{
  const p=await browser.newPage({viewport:{width:1440,height:900}});
  p.setDefaultTimeout(75000);
  const errors=[],start=Date.now(),log=(...a)=>console.log((Date.now()-start)/1000,...a);
  p.on('pageerror',e=>{errors.push(e.message);log(e.stack.slice(0,320))});
  const click=k=>p.click(k),plate=k=>click('[data-plate="'+k+'"]');
  const shot=async n=>{
    await p.waitForTimeout(330);log(n,await p.locator('.drawing-caption').innerText());
    assert.doesNotMatch(await p.locator('#drawings svg').textContent(),/NaN|undefined/);
    await p.screenshot({path:dir+(process.env.NOMAD_URL?'public-':'')+n+'.jpg',quality:94});
  };
  await p.goto(base+'?observe=1&view=waterworks&quality=medium',{waitUntil:'domcontentloaded'});
  await click('.watch [data-grid=storm]');await click('#obsPlans');
  await p.waitForSelector('#drawings[open]');await shot('water-plan');
  const t=await p.locator('#drawings time').innerText();
  await p.waitForFunction(t=>document.querySelector('#drawings time').textContent!==t,t,{timeout:10000});
  await p.keyboard.press('Escape');
  await click('.watch [data-grid=water-burst]');await click('#obsPlans');
  await p.waitForFunction(()=>document.querySelector('.drawing-caption').textContent.includes('Прорыв'));await shot('leak');
  await plate('heat');await shot('heat');await plate('power');await shot('power');
  await click('#drawings [data-site=district-dover]');assert.equal(await p.locator('#drawings select').inputValue(),'dover');
  await plate('water');await click('#drawings .drawing-visits [data-site=waterDesk]');
  await p.waitForFunction(()=>/Дувр/i.test(document.querySelector('.focus h2').textContent),null,{timeout:9000});
  await click('#obsPlans');await plate('rail');await shot('rail-plan');
  await click('.drawing-visits [data-site=driver]');await click('[data-drive=plans]');
  assert.equal(await p.locator('[data-plate=rail]').getAttribute('aria-pressed'),'true');
  await p.setViewportSize({width:390,height:844});await shot('mobile-plan');
  await click('#drawings [data-enlarge]');await shot('zoom');await click('#drawings [data-fold]');
  await p.waitForSelector('[data-drive=power]');await click('[data-drive=plans]');
  await click('#drawings .drawing-visits [data-site=signalbox]');
  await p.waitForSelector('.watch [data-ops=rr-shift]');assert.deepEqual(errors,[]);
  log('PASS live readings, rupture, district, visit, relief, phone and dispatch');
 }finally{await browser.close()}
})().catch(err=>{console.error(err.message);process.exit(1)});
