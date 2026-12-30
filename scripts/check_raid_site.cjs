const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
  const browser=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
  const p=await browser.newPage({viewport:{width:1440,height:900}});p.setDefaultTimeout(95000);
  const dir='artifacts/raid/';fs.mkdirSync(dir,{recursive:true});
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message,e.stack?.slice(0,200))});
  const speed=n=>p.locator('[data-rate="'+n+'"]').first().evaluate(e=>e.click());
  const war=k=>p.click('.watch [data-war="'+k+'"]'),view=k=>p.click('.watch [data-view="'+k+'"]');
  const shot=async n=>{
    console.log(n,(await p.locator('.focus').innerText()).slice(0,170));
    await p.screenshot({path:dir+n+'.jpg',quality:94});
  };
  const wait=s=>p.waitForFunction(s=>new RegExp(s,'i').test(document.querySelector('.focus')?.innerText),s);
  try{
    await p.goto(new URL('?observe=1&view=raidSite&quality=medium',process.env.NOMAD_URL||'http://127.0.0.1:5188/').href,
      {waitUntil:'domcontentloaded',timeout:145000});
    await p.waitForSelector('.watch [data-war=watchRaid]');await shot('site');
    await war('watchRaid');await speed(4);await wait('до цели');await shot('watch');
    await view('airCover');await wait('прикрытие');await shot('cover');
    await view('raidSite');await war('observe:yard');await wait('Порт-Авал');
    await war('observe:boulogne');await wait('Булонь · пост');
    await wait('до цели (10|9|8) с');await speed(1);await view('bombCam');await wait('отсек');await shot('rack');
    await wait('Сброс');await p.waitForTimeout(1400);await shot('fall');
    await view('raidSite');await wait('пожар|завалы|ремкомплект');await shot('crash');
    await p.waitForTimeout(4700);await shot('ruins');
    await speed(4);await wait('восстановление');await shot('repair');
    await wait('Цех и КП целы');await speed(0);await shot('back');
    assert.deepEqual(errors,[]);
    console.log('PASS escort, sector selection, release, interval to impact, destruction and restoration');
  }catch(e){await shot('error');throw e}finally{await browser.close()}
})()
