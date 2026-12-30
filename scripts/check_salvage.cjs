const {chromium}=require('playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');

(async()=>{
  const browser=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
  const p=await browser.newPage({viewport:{width:1440,height:900}});
  p.setDefaultTimeout(95000);
  const url=process.env.NOMAD_URL||'http://127.0.0.1:5188/';
  const dir='artifacts/salvage/',kind=process.env.SHIP||'ore';
  fs.mkdirSync(dir,{recursive:true});
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message,e.stack?.slice(0,200))});
  const war=k=>p.locator('.watch [data-war="'+k+'"]').click();
  const speed=n=>p.locator('[data-rate="'+n+'"]').first().evaluate(e=>e.click());
  const wait=s=>p.waitForFunction(s=>new RegExp(s,'i').test(document.querySelector('.focus')?.innerText),s);
  const read=()=>p.locator('.focus').innerText({timeout:5000});
  async function shot(n){
    const text=await read();
    console.log(n,text.replaceAll('\n',' ').slice(0,225));
    await p.screenshot({path:dir+kind+'-'+n+'.jpg',quality:92,timeout:12000});
    return text;
  }
  try{
    await p.goto(new URL('?observe=1&view=civil&quality=medium&ship='+kind,url).href,{waitUntil:'domcontentloaded',timeout:145000});
    await p.waitForSelector('[data-war=civilRaid]');await shot('init');

    assert.match(await read(),/Трюм/);
    await war('civil:ship-watch');await war('civilRaid');await speed(4);await wait('до цели');
    await wait('Тяга|отбой');await speed(0);
    const hit=await shot('hit');
    assert.match(hit,/Тяга/);
    await war('civil:tow');
    if(await p.locator('[data-war="civil:transfer"]').isVisible())await war('civil:transfer');
    await war('civil:ship-seal');await war('civil:ship-boost');await war('civil:ship-watch');
    await speed(4);
    const lots=Number(hit.match(/Трюм (\d+)/)[1]);
    if(lots){
      await wait('Лихтер [1-9]');await shot('cargo');
    }
    await wait('На буксире');await p.waitForTimeout(3000);await shot('tow');
    await wait('Мол · ремонт');const repair=await shot('dock');
    if(lots)assert.ok(repair.includes('Сдано '+lots));
    await wait('Возврат на линию');
    await wait('В строю');await shot('back');
    await speed(0);
    assert.deepEqual(errors,[]);
    console.log('PASS civil defence · '+kind);
  }catch(e){await shot('error').catch(()=>{});throw e}finally{await browser.close()}
})();
