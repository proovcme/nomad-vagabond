// NODE_PATH must include Playwright. Accepts the game root, including a subpath.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');

async function run(){
  const url=process.argv[2]||'http://127.0.0.1:5188/';
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
  try{
    const page=await browser.newPage({viewport:{width:1280,height:800}});
    page.setDefaultTimeout(100000);
    const errors=[];
    const monitor=p=>{
      p.on('pageerror',e=>errors.push(e.message));
      p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))errors.push(r.url())});
    };
    monitor(page);
    const press=key=>page.keyboard.press(key);
    const nav=id=>require('./observer_view.cjs')(page,id,true);
    const watch=id=>require('./observer_view.cjs')(page,id);
    const rate=n=>page.click('.rates [data-rate="'+n+'"]');
    const see=(sel,text)=>page.locator(sel).filter({hasText:text}).waitFor();
    await page.goto(new URL('?observe=1&view=carrier',url).href,{waitUntil:'domcontentloaded'});
    await see('.focus h2','Авианосец «Чайка»');
    await rate(0);
    if(process.env.FLEET_SHOTS)await page.screenshot({path:process.env.FLEET_SHOTS+'/ships.jpg',quality:94});
    const clock=await page.textContent('#obsTime');
    for(const id of ['deck','duty','cockpit','flotilla','colossus']){
      await watch(id);
      await page.waitForSelector('.watch [data-view="'+id+'"][aria-pressed=true]',{state:'attached'});
    }
    await see('.focus h2','Линкор «Колосс»');
    await press('ArrowLeft');await see('.focus h2','Крейсер «Бродяга»');
    await watch('hangar');await watch('boatswain');await watch('winch');
    assert.equal(clock,await page.textContent('#obsTime'));
    await watch('balloon');
    await rate(16);
    await see('.purse',/09:36 · \d+ м · ветер/);
    await nav('carrier');await watch('patrol');
    await see('.purse','09:56 · Булонь');
    await watch('flotilla');
    await see('.purse','завершено вылетов 1');
    await rate(0);
    await press('m');await see('#obsLedger .stocks','09:56 · Булонь');
    await see('#obsLedger .stocks','Крейсер «Бродяга»');
    await press('Escape');
    await press('w');await page.click('[data-station="carrier"]');await page.click('[data-station="cruiser"]');
    await press('Escape');
    await press('g');await see('#newsPanel','С авианосца «Чайка»');
    await page.click('#newsPanel [data-view="patrol"]');await see('.focus h2','Ида Левек');
    for(const width of [320,390,800,1280]){
      await page.setViewportSize({width,height:844});
      const overflow=await page.evaluate(()=>Array.from(document.querySelectorAll('#observer nav button,#observer .watch > *'))
        .filter(b=>b.scrollWidth>b.clientWidth+1||b.getBoundingClientRect().right>innerWidth).map(b=>b.textContent));
      assert.deepEqual(overflow,[],'buttons at '+width+'px: '+overflow);
    }
    console.log('PASS clock, deck, cameras, balloon, report, return, weather, paper, ledger and mobile navigation');
    for(const [id,title] of [['carrier','Чайка'],['colossus','Колосс'],['cruiser','Бродяга']]){
      if(id==='colossus')await watch(id);else await nav(id);
      const [tab]=await Promise.all([page.waitForEvent('popup'),page.click('.watch .aboard')]);
      monitor(tab);
      await tab.waitForSelector('.walkStops button[aria-pressed=true]',{timeout:100000});
      assert.equal(await tab.textContent('.walkTitle small'),title);
      await tab.close();
      console.log('PASS interior',title);
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
