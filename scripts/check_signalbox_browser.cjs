const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
 try{
  const p=await browser.newPage({viewport:{width:1440,height:900}});
  p.setDefaultTimeout(75000);
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
  const url=process.env.NOMAD_URL||'http://127.0.0.1:5188/';
  const tag=process.env.NOMAD_URL?'public-':'test-';
  fs.mkdirSync('artifacts/nord',{recursive:true});
  const knob=k=>p.locator('[data-ops="rr-'+k+'"]');
  const op=k=>knob(k).click(),view=k=>require('./observer_view.cjs')(p,k);
  const speed=n=>p.click('[data-rate="'+n+'"]');
  const expectText=pattern=>p.waitForFunction(s=>new RegExp(s,'i').test(document.querySelector('.focus').innerText),pattern,{timeout:15000});
  const shot=async n=>{
    await p.waitForTimeout(330);
    console.log(n,(await p.locator('.focus').innerText()).split('\n').slice(0,3));
    await p.screenshot({path:'artifacts/nord/'+tag+n+'.jpg',quality:90});
  };
  await p.goto(url+'?observe=1&quality=medium&view=signalbox&duty=1',{waitUntil:'domcontentloaded'});
  await knob('shift').waitFor();await speed(0);await shot('desk');
  // Real canvas clicks on the instruments, without privileged game hooks.
  await p.mouse.click(830,280);await shot('graph');await knob('later').waitFor({timeout:4000});
  await op('later');await expectText('08:21');await op('earlier');await expectText('08:16');
  await op('board');await op('road');await expectText('Путь II');
  await p.mouse.click(620,551);await shot('ring');await expectText('Вызов');
  await speed(4);await knob('accept').waitFor();await speed(0);
  await op('accept');await op('issue');await shot('issued');
  await op('log');await op('wire');await op('board');await op('signal');await expectText('Обрыв');
  await op('log');await op('wire');await shot('journal');await op('board');
  await speed(4);await expectText('Жезл у машиниста');await speed(0);
  await op('signal');await shot('clear');await speed(4);await knob('ride').waitFor();await view('expresscab');await shot('cab');
  await view('signalbox');await speed(16);await knob('return').waitFor();await speed(0);
  await shot('arrive');await op('return');await expectText('Нет запроса');
  await op('shift');await op('pick1');await expectText('Поезд 39');await view('expresscab');await shot('west');
  await view('signalbox');await view('crossing');await speed(16);
  await expectText('скрещений 1');await speed(0);await shot('meeting');
  await view('boxwindow');await shot('lookout');
  await view('signalbox');await p.setViewportSize({width:430,height:932});await op('plan');await shot('mobile');
  assert.deepEqual(errors,[]);console.log('PASS signal box, staff, loop, two cabs and telegraph');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
