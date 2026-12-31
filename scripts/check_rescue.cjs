// Play through from the menu, answer the lamp, tow home and reload the saved view.
// Usage: node scripts/check_rescue.cjs http://127.0.0.1:5197/ [light|dock]
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const url=process.argv[2]||'http://127.0.0.1:5197/';
const port=process.argv[3]||'dock';
(async()=>{
  const {campaignSlot,chapters}=await import('../src/campaign.js');
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
 try{
  const p=await browser.newPage({viewport:{width:1280,height:752},hasTouch:true});
  p.setDefaultTimeout(75000);
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.log(String(e.stack).slice(0,480))});
  p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))errors.push(r.url())});
  const shot=async n=>{
    await p.waitForTimeout(420);
    await p.screenshot({path:path.join('artifacts','rescue',port+'-'+n+'.jpg'),quality:95});
    console.log(n,await p.locator('#rescue aside p, #observer .focus h2').first().textContent({timeout:800}).catch(()=>''));
  };
  const button=id=>p.locator('#rescue [data-key="'+id+'"]');
  const campaign=process.argv.includes('--campaign');
  if(campaign)await p.addInitScript(()=>localStorage.setItem('nomad_rec_dover_convoy',JSON.stringify({time:184,kills:2})));
  await p.goto(url,{waitUntil:'domcontentloaded'});
  await p.click('#story-btn');await p.click('#journal-btn');
  await p.hover('#rescue-btn');await shot('menu');
  await p.click('#rescue-btn');await button('aim1').waitFor();
  await p.waitForFunction(()=>document.querySelector('#rescue nav strong')?.textContent==='•');
  await p.keyboard.press('Escape');
  await p.locator('#rescue article').waitFor();await button('Escape').last().click();
  await p.setViewportSize({width:390,height:844});await shot('phone');
  await button('aim1').tap();
  const box=await button('KeyW').boundingBox();
  await p.mouse.move(box.x+10,box.y+10);await p.mouse.down();
  await button('Digit1').waitFor();await p.mouse.up();
  await shot('signal');
  await p.setViewportSize({width:1280,height:752});
  await p.waitForTimeout(1600);await shot('approach');
  for(const s of ['1','1','1'])await p.keyboard.press(s);
  await p.locator('#rescue aside p').filter({hasText:'Не разобрали'}).waitFor({timeout:3000});
  for(const s of ['Digit1','Digit2','Digit1'])await button(s).tap();
  await button('KeyF').click();
  await button(port==='light'?'aim1':'aim0').click();
  await p.waitForTimeout(3700);await p.keyboard.down('w');
  await p.waitForTimeout(7500);await shot('tow');
  await button('KeyF').waitFor();await p.keyboard.up('w');
  await button('KeyF').click();await shot('ending');
  assert.equal(await p.evaluate(()=>localStorage.getItem('nomad.fourth.v1')),port);
  if(campaign){
    await button('post').click();
    await p.waitForSelector('#inside');
    assert.equal(chapters[await p.evaluate(slot=>JSON.parse(localStorage.getItem(slot)).step,campaignSlot)][0],'post');
    const hold=async(key,ms)=>{
      await p.keyboard.down(key);await p.waitForTimeout(ms);await p.keyboard.up(key);
    };
    await hold('w',2700);await hold('d',3700);
    await p.waitForTimeout(2100);await hold('s',2800);
    await p.getByText('Открыть ящик',{exact:false}).click();
    assert.match(await p.locator('#inside output').innerText(),port==='light'?/билет/:/восемь минут/);
    await p.click('[data-op=next]');
    await p.waitForSelector('#calais');
    assert.match(await p.locator('#calais').innerText(),port==='light'?/песенка/:/восемь минут/);
    assert.equal(chapters[await p.evaluate(slot=>JSON.parse(localStorage.getItem(slot)).step,campaignSlot)][0],'calais');
    await shot('train');
    assert.deepEqual(errors,[]);
    return;
  }
  await button('history').click();
  await p.waitForSelector('#obsTime:not(:empty)');
  assert.match(await p.locator('#observer .focus span').innerText(),port==='dock'?/мастерская/:/буй III/);
  await shot('after');
  await p.click('#obsExit');await p.waitForSelector('#menu-overlay');
  assert.deepEqual(errors,[]);
  console.log('PASS',port);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
