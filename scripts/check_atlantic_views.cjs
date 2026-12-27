// Exercise the real observer clock and controls, on localhost or a static release.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=process.argv[2]||'http://127.0.0.1:5197/';
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
  try{
    const page=await browser.newPage({viewport:{width:1280,height:720}});
    const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    page.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon.ico'))errors.push(r.url())});
    page.setDefaultTimeout(120000);
    const waitFor=(selector,part)=>page.waitForFunction(([selector,part])=>
      document.querySelector(selector)?.textContent.includes(part),[selector,part]);
    const shot=async label=>console.log(label,await page.textContent('#obsTime'),await page.textContent('.focus h2'));
    const rate=n=>page.click('#observer [data-rate="'+n+'"]');
    await page.goto(new URL('?observe=1&view=live&quality=medium',url).href,{waitUntil:'domcontentloaded'});
    await page.waitForSelector('#observer.rolling #obsTime:not(:empty)');
    await shot('reel');
    await require('./world_tool.cjs')(page,'#obsBirds');
    await waitFor('.focus h2','Дикие гуси');
    await shot('birds');
    await require('./world_tool.cjs')(page,'#obsConvoy');
    await waitFor('.focus h2','17');
    await shot('convoy');
    await require('./observer_view.cjs')(page,'packet');
    await waitFor('.focus h2','Почтовый катер');
    await shot('packet');
    await require('./observer_view.cjs')(page,'customs');
    await rate(16);
    await waitFor('.focus span','Выгружают');
    await rate(4);
    await shot('unload');
    await require('./world_tool.cjs')(page,'#obsBook');
    await page.waitForSelector('#obsLedger .stocks [data-view="dover"][data-worker="0"]');
    await rate(0);
    await page.click('#obsLedger .stocks [data-view="dover"][data-worker="0"]');
    await waitFor('.purse','саженцев');
    await shot('letter');
    await page.setViewportSize({width:375,height:844});
    await require('./world_tool.cjs')(page,'#obsConvoy');
    await page.click('#angles');
    const visible=await page.locator('.watch button').evaluateAll(nodes=>nodes.filter(n=>{
      const r=n.getBoundingClientRect();
      return r.width&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight;
    }).length);
    assert.equal(visible,6);
    await rate(16);
    await waitFor('.focus h2','18');
    await shot('next convoy');
    await page.click('#obsFly');
    await waitFor('.focus h2','Свободный облёт');
    await require('./world_tool.cjs')(page,'#obsFilm');
    await page.waitForSelector('#observer.rolling');
    assert.deepEqual(errors,[]);
    console.log('PASS observer cameras, mail, ship arrivals and portrait controls');
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
