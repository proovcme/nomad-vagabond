const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=metal']});
 try{
 const p=await browser.newPage({viewport:{width:1440,height:900}});
 p.setDefaultTimeout(135000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 const url=process.env.NOMAD_URL||'http://127.0.0.1:5188/';
 const tag=process.env.NOMAD_URL?'public-':'test-';
 const click=async s=>p.locator(s).first().click(),view=s=>click('footer [data-view="'+s+'"]'),speed=n=>click('[data-rate="'+n+'"]');
 const shot=async name=>{
   await p.waitForTimeout(380);
   console.log(name,await p.locator('.focus span').textContent(),await p.locator('.purse').textContent());
   await p.screenshot({path:'artifacts/flight17/'+tag+name+'.jpg',quality:90});
 };
 const wait=(pattern,selector='.focus span')=>p.waitForFunction(([pat,key])=>new RegExp(pat,'i').test(document.querySelector(key)?.innerText),[pattern,selector]);
 const cmd=k=>click('[data-midnight="'+k+'"]');
 await p.goto(url+'?observe=1&quality=medium&view=midnight',{waitUntil:'domcontentloaded',timeout:85000});
 await p.waitForSelector('[data-midnight=ring]',{timeout:140000});
 await p.waitForTimeout(3300);
 await speed(0);await shot('midnight');
 await p.keyboard.press('h');await shot('skyline');await p.keyboard.press('h');
 for(const k of ['cityRoof','cityEngine','cityCab','sixSeat','sixCut','cityClock']){
   await view(k);await shot(k);
 }
 await cmd('ring');await wait('Тишина');
 for(let i=0;i<8;i++)await cmd('back');
 await cmd('ring');await wait('14 м');
 for(let i=0;i<3;i++)await cmd('slower');
 await speed(4);await wait('Ход совпал');await speed(0);await shot('clockSet');
 await view('cityGlobe');await shot('orrery');
 await cmd('clutch');await speed(4);await wait('В сумке');await speed(0);await shot('captured');
 await view('midnight');await cmd('night');await speed(1);await p.waitForTimeout(1700);await shot('cityNight');
 await cmd('night');await cmd(process.env.MAIL||'hotel');await speed(4);await wait('Срочный выпуск','.purse');await speed(0);await shot('delivered');
 await click('[data-watch=paper]');await shot('cityPaper');
 assert.match(await p.locator('.edition article h2').innerText(),process.env.MAIL==='radio'?/под облака/:/дважды пробило/);
 await click('.edition article [data-view=midnight]');
 await p.setViewportSize({width:430,height:932});await shot('cityMobile');
 assert.deepEqual(errors,[]);console.log('PASS city mail run');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
