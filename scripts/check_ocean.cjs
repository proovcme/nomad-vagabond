const {chromium}=require('playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');

(async()=>{
  const browser=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
  try{
    const p=await browser.newPage({viewport:{width:1440,height:900}});
    p.setDefaultTimeout(75000);
    const url=process.env.NOMAD_URL||'http://127.0.0.1:5199/';
    const dir='artifacts/ocean/';
    fs.mkdirSync(dir,{recursive:true});
    const errors=[];
    p.on('pageerror',e=>{if(errors.length<2)console.error(e.message,e.stack?.slice(0,320));errors.push(e.message)});
    const start=Date.now();
    await p.goto(url+'?observe=1&view=ocean&quality=medium',{waitUntil:'domcontentloaded'});
    const pick=p.locator('.watch [data-ocean]');
    await pick.waitFor({state:'visible'});
    console.log('ready',Date.now()-start);
    const click=k=>p.locator('[data-abyss="'+k+'"]').click({timeout:5000});
    const rate=n=>p.locator('[data-rate="'+n+'"]').first().evaluate(e=>e.click());
    const wait=async text=>{
      try{await p.waitForFunction(t=>document.querySelector('.focus')?.innerText.includes(t),text,{timeout:32000})}
      catch(e){await shot('failed');throw Error('Missing '+text+' '+e.message)}
    };
    async function shot(n){
      await p.waitForTimeout(330);
      console.log(n,(await p.locator('.focus').innerText()).replaceAll('\n',' ').slice(0,158));
      await p.screenshot({path:dir+n+'.jpg',quality:92,timeout:14000});
    }
    const check=async (key)=>{await pick.selectOption(key);await p.waitForTimeout(110);assert.equal(await pick.inputValue(),key)};
    await shot('diver');await p.keyboard.press('v');await shot('cut');await click('cab');await shot('bridge');
    await click('cab');await click('work');await click('route');await rate(4);await p.waitForTimeout(2700);await shot('down');
    await wait('На месте');await click('lamp');await shot('rescue');await click('work');await wait('Поднято');await shot('lift');
    await click('route');await wait('На месте');await click('work');await wait('Люди на');
    await click('pick-hospital');await wait('На палубе 6');await click('work');await wait('В лазарете');await shot('hospital');
    await check('covert');await click('work');await wait('Лифт 100 %');await rate(1);await shot('covert');
    await click('pick-hook');await click('work');await wait('Свободный полёт');await shot('release');await rate(4);
    await click('home');await wait('Лифт Коверта');await shot('catch');
    await check('besson');await click('work');await wait('Готов к вылету');
    await click('work');await click('route');await wait('Вижу шлюпки');await click('work');await wait('На снимке');
    await shot('scout');await click('home');await wait('Принят на борт');await shot('recover');
    await rate(1);
    await check('mayo');await click('work');await p.locator('[data-abyss=home]').waitFor({timeout:4000});assert.equal(await pick.inputValue(),'mail');await shot('mail');
    await check('ball');await click('cab');await p.keyboard.press('w');await wait('тяга 20');await shot('rail');await click('cab');
    for(const id of (process.env.PICKS||'geddes shed phare').split(' ')){
      await check(id);await shot(id);
      if(process.env.ALL){await click('cut');await shot(id+'-cut');await click('cab');await shot(id+'-cab');await click('cab')}
    }
    await p.setViewportSize({width:390,height:844});await check('diver');await click('cab');await shot('phone');
    assert(await p.locator('[data-abyss=work]').isVisible());
    assert.deepEqual(errors,[]);
    console.log('PASS rescue, handoff, moving deck, Besson, Mayo and manual rail');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
