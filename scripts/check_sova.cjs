const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
  const base=process.env.NOMAD_URL||'http://127.0.0.1:5188/';
  const dir='artifacts/sova/';fs.mkdirSync(dir,{recursive:true});
  const browser=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
  const p=await browser.newPage({viewport:{width:1440,height:900}});
  p.setDefaultTimeout(95000);
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message,e.stack?.slice(0,240))});
  const shot=async n=>{
    await p.waitForTimeout(300);
    console.log(n,await p.locator('.focus span').textContent(),await p.locator('.focus .purse').textContent());
    await p.screenshot({path:dir+(process.env.NOMAD_URL?'public-':'test-')+n+'.jpg',quality:94});
  };
  const wait=(str,selector='.focus span',timeout=30000)=>p.waitForFunction(([selector,str])=>document.querySelector(selector)?.textContent.includes(str),[selector,str],{timeout});
  const speed=n=>p.locator('[data-rate="'+n+'"]').first().evaluate(e=>e.click());
  const view=id=>p.locator('.watch [data-view="'+id+'"]').first().evaluate(e=>e.click());
  const list='.focus .purse';
  try{
    await p.goto(base+'?observe=1&view=nightCab&quality=medium',{waitUntil:'domcontentloaded'});
    await p.waitForSelector('.watch [data-war=wingRaid]',{state:'attached'});await shot('start');
    await p.mouse.click(437,745);
    await wait('Курс');await shot('call');
    await p.keyboard.down('ArrowUp');
    try{await p.waitForFunction(()=>Number(document.querySelector('.focus .purse').textContent.match(/(\d+) м ·/)?.[1])>=146,null,{timeout:10000})}
    finally{await p.keyboard.up('ArrowUp')}
    await shot('climb');
    await view('vectorDesk');await shot('three');await view('nightCab');
    await wait('H1 Дувр',list);await shot('transfer');
    await wait('H1 отбой',list);await shot('sighting');
    await p.keyboard.press('t');await wait('H3. Курс');await shot('third');
    await p.keyboard.press('l');await wait('выключен');await p.keyboard.press('l');
    await p.keyboard.press('t');await wait('H2. Курс');
    await p.keyboard.down('ArrowRight');await p.waitForTimeout(680);await shot('turn');await p.keyboard.up('ArrowRight');
    await p.keyboard.press('p');
    await p.waitForFunction(()=>document.querySelector('.watch [data-war=controls]')?.textContent.includes('За штурвал'),null,{timeout:4000});
    await view('vectorDesk');await shot('desk');
    await p.setViewportSize({width:390,height:844});await view('nightCab');await shot('mobile');
    await p.setViewportSize({width:1440,height:900});await view('filterRoom');await speed(4);
    await wait('Смена завершена','.focus span',70000);await speed(0);await shot('end');
    await p.click('#obsPlans');await p.click('#drawings [data-entry=book]');
    await p.waitForSelector('#drawings .entries [data-jump=vectorDesk]',{timeout:8000});await shot('journal');
    assert.deepEqual(errors,[]);
    console.log('PASS cockpit departure, manual climb and contact, handover, target, radio, bank, crew, journal');
  }catch(e){await shot('error');throw e}finally{await browser.close()}
})()
