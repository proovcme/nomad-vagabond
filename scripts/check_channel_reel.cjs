// Run against a local game server. No time overrides or simulation hooks.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');

async function main(){
  const url=process.argv[2]||'http://127.0.0.1:5188/';
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH,
    args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]
  });
  try{
    const page=await browser.newPage({viewport:{width:1200,height:755}});
    page.setDefaultTimeout(75000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))errors.push(r.url())});
    await page.addInitScript(()=>{
      window.transmissions=[];
      window.Audio=class extends Audio{
        constructor(...args){
          super(...args);
          for(const event of ['playing','ended'])this.addEventListener(event,()=>{
            if(this.src.includes('/audio/aval/'))window.transmissions.push(event+' '+this.src.split('/').pop());
          });
        }
      };
    });
    await page.goto(new URL('?observe=1&view=live',url).href,{waitUntil:'domcontentloaded'});
    await page.waitForSelector('#obsTime:not(:empty)');
    await page.keyboard.press('r');
    await page.click('[data-khz="411"]');
    await page.waitForFunction(()=>window.transmissions.includes('playing wire-0.mp3'));
    await page.click('[data-rate="16"]');
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>window.transmissions.includes('playing wire-1.mp3'));
    const log=await page.evaluate(()=>window.transmissions);
    assert.ok(log.includes('ended wire-0.mp3'));
    console.log('Search band at 16×',log);
    await page.waitForFunction(()=>document.querySelector('.focus h2').textContent!=='Верфь Порт-Авала');
    await page.waitForSelector('.wires [data-wire="4"]',{state:'attached',timeout:145000});
    await page.waitForFunction(()=>document.querySelector('.focus span').textContent.includes('на поисках'),null,{timeout:160000});
    await page.screenshot({path:'artifacts/port-aval/launch.jpg',quality:94});
    await page.waitForSelector('.wires [data-wire="9"]',{state:'attached',timeout:160000});
    await page.click('[data-rate="0"]');
    assert.equal(await page.locator('.wires button').count(),10);
    await page.keyboard.press('k');
    assert.ok(await page.locator('#observer nav').isVisible());
    await page.setViewportSize({width:390,height:844});
    await require('./world_tool.cjs')(page,'.radioKey');
    await page.click('[data-khz="261"]');
    await page.waitForFunction(()=>window.transmissions.includes('playing bluebird.mp3'));
    assert.ok(await page.locator('#observer header').evaluate(e=>e.scrollWidth<=e.clientWidth));
    await page.keyboard.press('Escape');
    await page.click('#obsExit');
    await page.waitForSelector('#observer',{state:'detached'});
    assert.deepEqual(errors,[]);
    console.log('PASS automatic reel, dock launch, radio archive, music, manual mode and mobile width');
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exit(1)});
