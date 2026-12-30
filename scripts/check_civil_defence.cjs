const {chromium}=require('playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');

(async()=>{
  const browser=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
  const p=await browser.newPage({viewport:{width:1440,height:900}});
  p.setDefaultTimeout(95000);
  const url=process.env.NOMAD_URL||'http://127.0.0.1:5188/';
  const dir='artifacts/civil/',kind=process.env.A||'home';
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
    await p.goto(new URL('?observe=1&view=civil&quality=medium',url).href,{waitUntil:'domcontentloaded',timeout:145000});
    await p.waitForSelector('[data-war=civilRaid]');await shot('init');
    if(kind!=='home'){await war('civil:'+kind);await p.waitForTimeout(600);await shot('place')}
    await war('civilRaid');await speed(4);await wait('до цели');
    if(kind==='home'){
      await war('civil:alarm');await wait('В укрытии [1-9]');await shot('evac');
    }
    const result='в пути|тушение|обрыв|отбой|прорыв';
    await wait(result);await speed(1);
    const first=await shot('hit');
    if(kind==='home'||kind==='factory'||kind==='street'){
      assert.match(first,/Смена сокращена|Выпуск остановлен/);
      await wait('Подано [1-9]');
    }else await p.waitForTimeout(6000);
    await shot('fire');
    await war('civil:next');await speed(4);await p.waitForTimeout(700);await shot('next');
    await wait(result);await p.waitForTimeout(1500);
    const second=await shot('second');
    if(kind==='home'||kind==='factory')assert.match(second,/Перегон закрыт/);
    await war('civil:next');await p.waitForTimeout(800);await shot('last');
    await wait(result);await p.waitForTimeout(1300);await shot('third');
    await war('civil:next');await p.waitForTimeout(650);await shot('after');
    if(kind==='home'||kind==='factory'){
      await wait('Пост гражданской обороны');await shot('restored');
    }
    await speed(0);
    assert.deepEqual(errors,[]);
    console.log('PASS civil defence · '+kind);
  }catch(e){await shot('error').catch(()=>{});throw e}finally{await browser.close()}
})();
