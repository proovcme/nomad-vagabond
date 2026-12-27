// Run against the development server with NODE_PATH=$(npm root -g).
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const folder=process.env.REVIEW_DIR||'artifacts/works';
(async()=>{
  await fs.mkdir(folder,{recursive:true});
  const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=metal']});
  try{
    const p=await browser.newPage({viewport:{width:1440,height:900}});
    const errors=[];
    p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
    p.setDefaultTimeout(90000);
    await p.goto(process.env.URL||'http://127.0.0.1:5188/',{waitUntil:'domcontentloaded'});
    await p.click('#vehicles-btn');await p.click('#factory-menu');
    const panel=p.locator('#worksPanel'),meter=panel.locator('.worksMeter');
    const click=k=>panel.locator('[data-works="'+k+'"]').click();
    const rate=k=>p.click('[data-rate="'+k+'"]');
    const wait=text=>meter.getByText(text).first().waitFor({state:'visible',timeout:45000});
    const frame=async name=>{
      await p.waitForTimeout(360);
      await p.screenshot({path:folder+'/'+name+'.png'});
      console.log(name,await meter.innerText());
    };
    const photo=async name=>{await p.keyboard.press('h');await frame(name);await p.keyboard.press('h')};
    await panel.waitFor();await rate(0);await click('auto');
    await frame('overview');await photo('works');
    await click('cut');await photo('cut');
    for(const k of ['forge','wood','fit','gallery','stand','dock','barge','town']){await click(k);await photo(k+'-cut')}
    await click('walk');
    for(const k of ['wood','forge','fit','gallery','stand','dock','barge','town']){await click(k);await photo(k+'-walk')}
    await click('works');
    await p.keyboard.down('w');
    await wait(/Сушильня/);
    await p.keyboard.up('w');await frame('entry');
    await p.keyboard.press('Escape');
    await click('fit');await rate(16);await wait(/Сместите груз/);await rate(0);
    assert(await panel.locator('[data-works=start]').isDisabled());
    await click('more');await click('more');await wait(/Стрелка на нуле/);
    await click('start');await click('stand');await frame('go');await rate(4);await wait(/Проба под нагрузкой/);
    await click('brake');await rate(16);await wait(/Стрелка на нуле/);await rate(0);
    await click('dock');await click('hold');await click('start');await rate(16);
    await wait(/Баржа задержана/);await rate(0);await photo('cargo');
    await click('hold');await click('barge');await rate(4);await wait(/Кран верфи/);await rate(0);await photo('arrival');await rate(16);await wait(/принято 1/);await rate(0);
    await require('./world_tool.cjs')(p,'#obsWeather');await p.click('#weatherPanel [data-station=factory]');await p.click('#weatherPanel .visit');
    await panel.waitFor();await require('./world_tool.cjs')(p,'#obsBook');await p.locator('.stocks [data-view=factory]').click();
    await panel.waitFor();await click('stand');await photo('stand');
    await p.setViewportSize({width:390,height:844});await click('walk');await frame('phone');
    await p.locator('[data-move=KeyW]').click();
    await p.click('#obsExit');await p.locator('#vehicles-btn').waitFor();
    assert.deepEqual(errors,[]);
    console.log('PASS menu, section views, shop walk, interlocks, brake, cargo, ledger and compact controls');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
