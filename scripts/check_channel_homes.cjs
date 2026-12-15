// Run against a local build or the public game. Only use the observer UI.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const url=process.argv[2]||'http://127.0.0.1:5197/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
 try{
  const page=await browser.newPage({viewport:{width:1180,height:768}});
  page.setDefaultTimeout(125000);
  const errors=[];
  page.on('pageerror',err=>{errors.push(err.message);console.log(String(err.stack).slice(0,320))});
  page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))errors.push(r.url())});
  fs.mkdirSync('artifacts/port-aval',{recursive:true});
  const shot=async n=>{
    await page.waitForTimeout(330);
    await page.screenshot({path:'artifacts/port-aval/'+n+'.jpg',quality:92});
    console.log(n,await page.textContent('#obsTime'),await page.textContent('.focus span'));
  };
  const nav=id=>page.click('#observer nav [data-view="'+id+'"]');
  const rate=n=>page.click('#observer [data-rate="'+n+'"]');
  const label=t=>page.waitForFunction(t=>document.querySelector('.focus h2').textContent.includes(t),t);
  const phase=t=>page.waitForFunction(t=>document.querySelector('.focus span').textContent.includes(t),t);
  await page.goto(new URL('?observe=1&view=homes',url).href,{waitUntil:'domcontentloaded'});
  await page.waitForSelector('#obsTime:not(:empty)');
  await label('Дом над табачной');
  await rate(4);await page.waitForFunction(()=>/08:[234]/.test(document.querySelector('#obsTime').textContent));
  await rate(0);await shot('logis');
  await nav('rail');await page.click('.watch [data-view="pit"]');await label('шахта');await shot('pit');
  await page.click('.watch [data-view="rail"]');await label('Товарный');
  for(const [id,title] of [['rig','Дом вахты'],['dover','Дома у Западного'],['mine','Кормовой кубрик'],['boulogne','Двор мельников']]){
    await nav(id);await page.click('[data-home]');await label(title);
    assert.equal(await page.locator('.watch [data-worker]').count(),5);
    await shot(id+'Rooms');
  }
  await page.click('[data-worker="0"]');await label('Луи');
  assert.match(await page.textContent('.purse'),/Двор мельников № 1/);
  await rate(16);await phase('Обеденный перерыв');
  await phase('Читает на галерее');await rate(0);await shot('reading');
  await rate(16);await phase('Спит');await rate(0);await shot('nightWindow');
  await page.setViewportSize({width:390,height:844});await page.click('[data-home]');await label('Двор мельников');await shot('mobileRooms');
  assert.ok(await page.locator('#observer').evaluate(e=>e.scrollWidth<=e.clientWidth));
  await page.click('#obsExit');await page.waitForSelector('#observer',{state:'detached'});
  assert.deepEqual(errors,[]);
  console.log('PASS home views, pit, meals and rest, narrow layout');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
