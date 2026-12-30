const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
  const browser=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
  const p=await browser.newPage({viewport:{width:1440,height:900}});p.setDefaultTimeout(75000);
  const dir='artifacts/raid/';fs.mkdirSync(dir,{recursive:true});
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message,e.stack?.slice(0,200))});
  const speed=n=>p.locator('[data-rate="'+n+'"]').first().evaluate(e=>e.click());
  const shot=async n=>{
    console.log(n,await p.locator('.focus span').textContent(),await p.locator('.focus .purse').textContent());
    await p.screenshot({path:dir+n+'.jpg',quality:94});
  };
  const wait=s=>p.waitForFunction(s=>new RegExp(s).test(document.querySelector('.focus')?.textContent),s);
  const press=k=>p.keyboard.press(k);
  try{
    const late=process.env.FROM_POST==='1';
    await p.goto(new URL('?observe=1&view='+(late?'raidSite':'nightCab')+'&quality=medium',process.env.NOMAD_URL||'http://127.0.0.1:5188/').href,
      {waitUntil:'domcontentloaded',timeout:145000});
    if(late){
      await p.click('.watch [data-war=watchRaid]');await wait('до цели');
      await p.click('.watch [data-view=nightCab]');await wait('Взлететь по тревоге');
    }else await p.waitForSelector('.watch [data-war=sortie]',{state:'attached'});
    await press('Enter');await wait('Разбег');await press('p');await press('x');await speed(4);
    await wait('Ястреб · [0-9]+ ч');await shot('duel');
    await wait('Ястреб · [0-9]+ ч · [2-5][0-9][0-9] м');await speed(1);
    await p.keyboard.down('z');await p.waitForTimeout(480);await shot('close');
    await wait('БК 47|попаданий по нам [1-7]|Сбит · Ястреб');await shot('exchange');
    await p.keyboard.up('z');await press('h');await wait('Булонь · (круг|заход|прямая)');
    assert.deepEqual(errors,[]);
    console.log('PASS cockpit escort selection, visual range, combat and recall');
  }catch(e){await shot('duel-error');throw e}finally{await browser.close()}
})()
