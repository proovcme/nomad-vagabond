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
  await p.goto(url+'?observe=1&quality=medium&view=stationdesk&duty=1',{waitUntil:'domcontentloaded'});
  await knob('call').waitFor();await speed(0);
  await view('signalbox');await p.mouse.click(965,334);await knob('hang').waitFor({timeout:4500});
  await speed(4);await expectText('Платформа свободна');await speed(0);await shot('patch');await op('hang');
  await view('linesman');await op('nextline');await expectText('Барфлёр — Этрета');
  for(let i=0;i<3;i++)await op('nextline');
  await op('wire');await op('inspect');await op('isolate');await view('receivebox');await op('pilot');
  await view('stationdesk');await op('issue');await speed(4);await expectText('Проводник · Отправить');
  await speed(0);await op('signal');await speed(4);await knob('ride').waitFor();await op('ride');await expectText('приказ A');await shot('pilot-cab');
  await view('stationdesk');await speed(16);await knob('return').waitFor();await speed(0);await op('return');await expectText('Нет запроса');
  await view('linesman');await op('nextline');await op('nextline');await op('nextline');await op('splice');await op('isolate');
  await expectText('Цепь исправна');await shot('repaired');
  assert.deepEqual(errors,[]);console.log('PASS direct station entrance, dispatcher patch, pilot working, return and previous line repair');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
