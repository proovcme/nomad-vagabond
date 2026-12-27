const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
 const base=process.env.NOMAD_URL||'http://127.0.0.1:5188/',dir='artifacts/trade/';
 fs.mkdirSync(dir,{recursive:true});
 try{
  const p=await browser.newPage({viewport:{width:1440,height:900}});
  p.setDefaultTimeout(75000);
  const errors=[],start=Date.now(),log=(...a)=>console.log((Date.now()-start)/1000,...a);
  p.on('pageerror',e=>{errors.push(e.message);log(e.stack.slice(0,320))});
  const click=k=>p.click(k,{timeout:15000}),plate=k=>click('[data-plate="'+k+'"]');
  const bill=(key,where='')=>click('#drawings '+where+' [data-bill="'+key+'"]');
  const item=k=>bill('#'+k,'.bill-index'),open=()=>click('#obsPlans'),close=()=>p.keyboard.press('Escape');
  const shot=async n=>{
    await p.waitForTimeout(500);log(n,await p.locator('.focus h2').innerText());
    await p.screenshot({path:dir+(process.env.NOMAD_URL?'public-':'')+n+'.jpg',quality:92});
  };
  await p.goto(base+'?observe=1&view=sectors&plans=defence&quality=medium',{waitUntil:'domcontentloaded'});
  await p.waitForSelector('#drawings[open]');await shot('sectors');
  await click('[data-guide]');
  const frame=p.frameLocator('iframe[title="Атлас интербеллума"]');
  await frame.locator('.system-chain').waitFor({timeout:9500});
  assert.equal(await frame.locator('#list button').count(),14);
  assert.match(await frame.locator('article h2').innerText(),/1940/);await shot('atlas');
  await frame.locator('article .open-section').click();
  await bill('/sectors-0');await click('.watch [data-district=low]');
  await open();await p.waitForTimeout(3900);await shot('warning');
  await bill('/flak-0');await shot('gun1');
  for(let i=0;i<2;i++)await click('.watch [data-district=barrel]');
  await shot('gun3');
  await open();await bill('/gunSeat-0');await shot('gunsight');
  await open();await bill('/bastion-0');await shot('platform');
  await open();await plate('signals');await item('phone0');await bill('plug0');
  await p.waitForTimeout(1800);await shot('call');await bill('hang');
  await item('wire0');await shot('line');await bill('/wire-0');
  await p.waitForSelector('.watch [data-ops=rr-wire]',{timeout:8000});await click('.watch [data-ops=rr-wire]');
  await open();await item('phone0');await shot('cut-wire');
  assert.match(await p.locator('.bill-main').innerText(),/Обрыв/);
  await item('wireless');await bill('/tune-411');await p.waitForSelector('.wireless:not([hidden])',{timeout:8000});
  await shot('radio');await click('.wireless [data-close]');
  await open();await plate('defence');await item('coast');await bill('/hq');await shot('group');
  await open();await plate('industry');await item('glass');
  await bill('/glass');await shot('works');
  assert.deepEqual(errors,[]);
  log('PASS posts, telephone, radio, atlas, warning, four guns and return');
 }finally{await browser.close()}
})().catch(err=>{console.error(err.stack?.slice(0,790));process.exit(1)});
