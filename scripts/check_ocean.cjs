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
      try{await p.waitForFunction(t=>document.querySelector('.focus')?.innerText.includes(t),text,{timeout:130000})}
      catch(e){await shot('failed');throw Error('Missing '+text+' '+e.message)}
    };
    async function shot(n){
      await p.waitForTimeout(330);
      console.log(n,(await p.locator('.focus').innerText()).replaceAll('\n',' ').slice(0,158));
      await p.screenshot({path:dir+n+'.jpg',quality:92,timeout:14000});
    }
    const check=async (key)=>{await pick.selectOption(key);await p.waitForTimeout(110);assert.equal(await pick.inputValue(),key)};
    await shot('diver');await p.keyboard.press('v');await p.waitForTimeout(1400);await shot('cut');await click('cab');await shot('bridge');await click('book');await wait('Чужая вахта');await shot('logbook');await click('book');
    await p.keyboard.press('i');await wait('Радиорубка');await shot('walk');
    await p.keyboard.down('w');await p.waitForTimeout(2950);await p.keyboard.up('w');
    await wait('Открыть дверь');await wait('Радиорубка');
    await p.keyboard.press('e');await wait('Задраить');await p.waitForTimeout(790);
    await p.keyboard.down('w');await wait('Цистерны');await p.keyboard.up('w');await shot('passage');
    await p.keyboard.press('i');await wait('Балласт +');
    // On the fixed desktop viewport, operate the reception valve and the
    // drain directly on the textured panel. Check the boat, not a CSS class.
    await p.mouse.click(383,694);await wait('балласт 3.9');
    await p.mouse.click(608,694);await wait('возьмите пеленг');
    await click('cab');await click('work');await click('route');await rate(4);await p.waitForTimeout(2700);await shot('down');
    await wait('На месте');await click('lamp');await shot('rescue');await click('work');await wait('Поднято');await shot('lift');
    await click('route');await wait('На месте');await click('work');await wait('Люди на');
    await click('pick-hospital');await wait('На палубе 6');await click('work');await wait('В лазарете');await shot('hospital');
    await check('covert');await click('work');await wait('Лифт 100 %');await rate(1);await shot('covert');
    await click('pick-hook');await click('work');await wait('Свободный полёт');await shot('release');await rate(4);
    await click('home');await wait('Глиссада');await wait('Пробег');await wait('Лифт Коверта');await shot('catch');
    await check('besson');await click('work');await wait('Готов к вылету');
    await click('work');await click('route');await wait('Вижу шлюпки');await click('work');await wait('На снимке');
    await shot('scout');await click('home');await wait('Пробег');await wait('Принят на борт');await shot('recover');
    await check('tanker');await click('cab');await click('land');await wait('Глиссада');await shot('approach');
    await wait('Пробег');await wait('Стоянка');await shot('strip');await click('work');await wait('Разбег');await click('cab');
    await rate(1);
    await check('mayo');await click('work');await p.locator('[data-abyss=home]').waitFor({timeout:4000});assert.equal(await pick.inputValue(),'mail');await shot('mail');
    await check('ball');await click('cab');await p.keyboard.press('w');await wait('тяга 20');await shot('rail');await click('cab');
    for(const id of (process.env.PICKS||'geddes shed phare').split(' ')){
      await check(id);await shot(id);
      if(process.env.ALL){await click('cut');await shot(id+'-cut');await click('cab');await shot(id+'-cab');await click('cab')}
    }
    if(process.env.CHECK_POSTS){
      await check('diver');
      await p.evaluate(()=>{
        document.querySelector('[data-abyss=walk]').click();
        window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyR',key:'r',bubbles:true,cancelable:true}));
      });
      await wait('По трапу');
      await wait('Промежуточная · 2/3');
      await p.keyboard.press('r');await wait('Верхняя · 3/3');await shot('promenade');
      await p.keyboard.press('f');await wait('Промежуточная · 2/3');
      await p.keyboard.press('f');await wait('Главная · 1/3');
      await p.keyboard.press('h');await wait('Открыть люк');
      await click('walk');await click('cab');
      const ids=await pick.locator('option').evaluateAll(all=>all.map(o=>o.value));
      await click('cut');
      for(const id of ids){
        await check(id);
        await click('cab');await p.waitForTimeout(100);
        await click('cut');
        if(await p.locator('[data-abyss=walk]').isVisible()){
          await click('walk');await p.locator('[data-abyss=use]').waitFor({timeout:4000});
          await click('cut');
        }
      }
      console.log(ids.length,'posts visited');
      await click('cut');
    }
    await p.setViewportSize({width:390,height:844});await check('diver');await click('cab');await shot('phone');
    assert(await p.locator('[data-abyss=work]').isVisible());
    assert.deepEqual(errors,[]);
    console.log('PASS door, direct switches, rescue, handoff, moving deck, Besson, runway, Mayo and manual rail');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
