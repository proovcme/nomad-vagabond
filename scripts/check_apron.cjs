const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
  const base=process.env.NOMAD_URL||'http://127.0.0.1:5188/';
  const b=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
  const p=await b.newPage({viewport:{width:1440,height:900}});
  p.setDefaultTimeout(45000);
  const errors=[],dir='artifacts/sova/';
  fs.mkdirSync(dir,{recursive:true});
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push(new URL(r.url()).pathname)});
  const wait=str=>p.waitForFunction(text=>document.querySelector('.focus')?.textContent.includes(text),str);
  const button=key=>p.locator('.watch [data-war="'+key+'"]');
  const shot=async label=>p.screenshot({path:dir+'apron-'+label+'.jpg',quality:94});
  try{
    await p.goto(new URL('?observe=1&view=apron&quality=medium',base).href,{waitUntil:'domcontentloaded',timeout:145000});
    await button('runwayLights').waitFor({timeout:145000});
    await wait('Огни горят');await shot('day');
    await button('runwayLights').click();await wait('Полоса погашена');
    await button('handPump').click();await wait('ручной насос');
    await button('handPump').click();await button('runwayLights').click();
    await wait('Огни горят');
    await p.click('#unfoldWatch');
    await require('./world_tool.cjs')(p,'#obsNight');
    await p.click('[data-rate="4"]');
    await wait('Шум моторов');await wait('Полоса погашена');
    await p.click('[data-rate="0"]');await shot('report');
    await p.click('[data-rate="4"]');await wait('позывной');await wait('Огни горят');
    await p.click('[data-rate="1"]');await shot('clear');
    await wait('Борт готов');
    await p.click('.watch [data-view=nightCab]');
    await button('sortie').waitFor({state:'attached'});
    await p.keyboard.press('Enter');await wait('Разбег');await shot('runway');
    assert.equal(await p.locator('#obsNight').getAttribute('aria-pressed'),'true');
    assert.deepEqual(errors,[]);
    console.log('PASS deck lamps, hand pump, sound report, blackout, telephone clearance and cockpit');
  }catch(e){console.error(errors,await p.locator('.focus').textContent({timeout:1000}).catch(()=>''));await shot('error');throw e}
  finally{await b.close()}
})()
