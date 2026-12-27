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
 const click=async s=>p.locator(s).first().click(),view=s=>require('./observer_view.cjs')(p,s),speed=n=>click('[data-rate="'+n+'"]');
 const shot=async name=>{
   await p.waitForTimeout(380);
   console.log(name,await p.locator('.focus span').textContent(),await p.locator('.purse').textContent());
   await p.screenshot({path:'artifacts/flight17/'+tag+name+'.jpg',quality:90});
 };
 const wait=(pattern,selector='.focus span')=>p.waitForFunction(([pat,key])=>new RegExp(pat,'i').test(document.querySelector(key)?.innerText),[pattern,selector]);
 const cmd=k=>click('[data-tesla="'+k+'"]');
 await p.goto(url+'?observe=1&quality=medium&view=tesla',{waitUntil:'domcontentloaded',timeout:85000});
 await p.waitForSelector('[data-tesla=steam]',{timeout:140000});
 await speed(0);await shot('tesla');
 await click('#places');await shot('worldMenu');await p.fill('#destinations input','канкан');
 assert.equal(await p.locator('#destinations [data-view]:visible').count(),1);await p.keyboard.press('Escape');
 await click('#angles');await shot('viewsMenu');await click('#angles');
 await cmd('steam');await view('bennie');await speed(1);await shot('bennie');await view('bennieCut');await shot('bennieCut');
 await view('bennieSeat');await shot('bennieSeat');await view('teslaTurbine');await speed(4);
 await p.waitForSelector('[data-tesla=contact]:enabled');await shot('teslaTurbine');
 await view('teslaDesk');await shot('teslaDesk');await view('tesla');await cmd('plus');await cmd('plus');
 await wait('480/480');await speed(1);await cmd('night');await cmd('contact');await wait('24 кВт');await speed(0);await shot('wireless');
 await p.keyboard.press('h');await shot('arcs');await p.keyboard.press('h');await view('teslaCoil');await shot('teslaCoil');
 await cmd('night');await view('tilt');await shot('tilt');
 await cmd('motor');await speed(4);await wait('вверх 600 Н');
 for(let i=0;i<3;i++)await cmd('noseDown');
 await wait('Нос 45° → 45°');await speed(0);await view('tiltCut');await shot('tiltCut');await view('tiltSeat');await shot('tiltSeat');
 await view('tesla');
 // The launch is a local tower view. Wait for the tower controls to replace
 // the pilot's controls before the helper chooses between local and world menus.
 await p.locator('#observer .watch [data-view="teleboat"]').first().waitFor({state:'attached',timeout:10000});
 await view('teleboat');await shot('teleboat');await view('teleCut');await shot('teleCut');await view('teleEye');await shot('teleEye');
 await cmd('pilot');await view('pool');await speed(4);await wait('Три ретранслятора','.purse');await speed(1);await shot('pool');
 await view('rouge');await click('[data-blanche=band]');await view('soloist');await p.keyboard.press('h');await shot('soloist');await p.keyboard.press('h');
 await view('tesla');await p.setViewportSize({width:430,height:932});await shot('teslaMobile');
 await click('#places');await shot('worldMobile');await p.fill('#destinations input','бенни');await p.keyboard.press('Enter');
 await p.waitForSelector('#destinations',{state:'hidden'});await view('bennie');await shot('railMobile');
 assert.deepEqual(errors,[]);console.log('PASS Wardenclyffe, railplane, turbine, radio and chorus');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
