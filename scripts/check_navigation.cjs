const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
 const base=process.env.NOMAD_URL||'http://127.0.0.1:5188/',dir='artifacts/navigation/';
 fs.mkdirSync(dir,{recursive:true});
 try{
  const p=await browser.newPage({viewport:{width:1440,height:900}});
  p.setDefaultTimeout(75000);
  const errors=[],start=Date.now(),log=(...a)=>console.log((Date.now()-start)/1000,...a);
  p.on('pageerror',e=>{errors.push(e.message);log(e.stack.slice(0,320))});
  const click=k=>p.click(k),phone=on=>p.setViewportSize(on?{width:390,height:844}:{width:1440,height:900});
  const shot=async n=>{await p.waitForTimeout(330);log(n);await p.screenshot({path:dir+(process.env.NOMAD_URL?'public-':'')+n+'.jpg',quality:90})};
  await p.goto(base+'?quality=medium',{waitUntil:'domcontentloaded'});
  await p.waitForSelector('#vehicles-btn');await shot('start');
  for(const key of ['story','library','vehicles']){
    await click('#'+key+'-btn');await p.waitForSelector('#menu-back');await shot(key);
    await p.keyboard.press('Escape');
  }
  await phone(true);await shot('phone');await phone(false);await click('#observe-btn');
  await p.waitForSelector('#destinations input');await shot('map');
  await click('[data-topic="1"]');await shot('rail');
  await phone(true);await shot('list');await click('[data-topic="0"]');await shot('journeys');
  await p.fill('#destinations input','вода');await shot('water');
  await p.keyboard.press('Enter');await p.waitForSelector('.watch [data-grid=water-mode]');
  await shot('pump');await click('#moreTools');await shot('more');
  await click('#obsPaper');await p.waitForSelector('#newsPanel:not([hidden])');await click('#closeSheet');
  await phone(false);await shot('works');await click('#angles');await shot('views');await click('.watch [data-view=waterDesk]');
  await click('#places');await click('[data-topic="0"]');await click('[data-jump=driver]');
  await p.waitForSelector('[data-drive=power]');await shot('ride');
  await click('[data-drive=world]');await shot('railnet');
  await click('#obsPark');await phone(true);await shot('park');await click('[data-park=driver]');
  await p.waitForSelector('[data-drive=power]');await click('[data-drive=exit]');
  await p.waitForSelector('#vehicles-btn');assert.deepEqual(errors,[]);
  log('PASS sections, directory, search, power, camera, rail and park');
 }finally{await browser.close()}
})().catch(err=>{console.error(err.message);process.exit(1)});
