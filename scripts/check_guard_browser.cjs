const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=metal']});
 try{
 const p=await browser.newPage({viewport:{width:1440,height:900}});
 p.setDefaultTimeout(45000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 const url=process.env.NOMAD_URL||'http://127.0.0.1:5188/';
 const tag=process.env.NOMAD_URL?'public-':'test-';
 const click=async s=>p.locator(s).first().click(),view=s=>click('footer [data-view="'+s+'"]'),speed=n=>click('[data-rate="'+n+'"]');
 const shot=async name=>{
   await p.waitForTimeout(380);
   console.log(name,await p.locator('.focus span').innerText(),await p.locator('.purse').innerText());
   await p.screenshot({path:'artifacts/flight17/'+tag+name+'.jpg',quality:90});
 };
 const wait=(pattern,selector='.focus span')=>p.waitForFunction(([pat,key])=>new RegExp(pat).test(document.querySelector(key)?.innerText),[pattern,selector]);
 const war=k=>click('[data-war="'+k+'"]'),deep=k=>click('[data-deep="'+k+'"]');
 // Separate shift. The lookout and the interceptor share Dover's last fuel drum.
 if(process.argv.includes('--pilot')){
   await p.goto(url+'?observe=1&quality=medium&view=heli',{waitUntil:'domcontentloaded',timeout:85000});
   await p.waitForSelector('[data-war=engine]',{timeout:130000});
   await speed(0);await war('engine');await war('rise');await speed(4);
   await wait('Высота [5-9][0-9] м','.purse');await speed(0);await war('hover');await view('heliCab');await shot('heliCab');
   await war('low');await speed(4);await p.waitForSelector('[data-war=phone]:enabled');await speed(0);await shot('early');await war('phone');await war('alarm');await war('auto');
   await war('land');await speed(4);await wait('Высота 0 м','.purse');await speed(0);await war('engine');await view('heli');await shot('down');
   await view('rocket');await war('fire');await war('send');await speed(4);
   await p.waitForSelector('[data-war=silk]:enabled');await speed(0);await war('silk');await war('pay');
   await speed(4);await wait('до цели 0[.]0 м.*по высоте 0[.]0 м','.purse');await speed(0);await war('hook');await view('hook');await shot('manual');
   await war('wind');await speed(16);await wait('Лента в штабе');await speed(0);await view('fw61');await shot('manual-home');
   assert.deepEqual(errors,[]);console.log('PASS heli, low flight, manual');
   return;
 }
 const records=[];
 // A media range request may outlast the pneumatic tube animation.
 await p.addInitScript(()=>{
   window.Audio=class extends window.Audio{
     constructor(...args){
       super(...args);
       if(this.src.includes('minus-first.mp3')){
         this.addEventListener('playing',()=>window.orchestraStarted=true);
         this.addEventListener('error',()=>console.error('Cabaret playback',this.error?.message));
       }
     }
   };
 });
 p.on('requestfailed',r=>{if(r.url().includes('minus-first.mp3'))console.warn('Music request',r.failure())});
 p.on('console',m=>{if(m.type()==='error')console.warn(m.text().slice(-210))});
 p.on('response',r=>{if(r.url().includes('minus-first.mp3'))records.push(r.status())});
 await p.goto(url+'?observe=1&quality=medium&view=defence',{waitUntil:'domcontentloaded',timeout:85000});
 await p.waitForSelector('[data-war=raid]',{timeout:130000});
 await speed(0);await war('raid');await speed(4);await view('radar');
 await p.waitForSelector('[data-war=phone]:enabled');await speed(0);await shot('radar');
 for(const k of ['plot','phone','alarm','scramble'])await war(k);
 await view('wing');await speed(1);await p.waitForTimeout(1400);await shot('launch');
 await speed(4);await wait('отвернули 1/3','.purse');await speed(0);
 await view('interceptor');await shot('interceptor');await view('bombers');await shot('group');
 await view('mbv');await speed(4);await wait('Налёт · 1[0-5] с','.purse');await speed(0);
 await war('salvo');await speed(4);await wait('Отбой');await speed(0);
 await view('mbvCut');await shot('mbvCut');await view('heli');await shot('heli');
 await view('rocket');await view('probeCut');await shot('probeCut');await view('fwCut');await shot('fwCut');
 await view('rocket');await war('fire');await war('assist');await speed(4);
 await wait('Спуск на парашюте');await speed(0);await view('silk');await shot('silk');
 await view('hook');await speed(4);await wait('Замок закрыт');await speed(0);await shot('hook');
 await speed(16);await wait('Лента в штабе');await speed(0);await view('fw61');await shot('returned');
 await view('cabaret');await speed(1);await deep('keys');await deep('call');
 await view('garin');await shot('garin');await deep('tube');await view('optics');
 await p.waitForSelector('[data-deep=back]');
 for(let i=0;i<4;i++)await deep('back');
 await deep('ray');await wait('зажёгся свет');await deep('line');await shot('optics');
 await p.waitForFunction(()=>window.orchestraStarted,null,{timeout:120000});
 assert.ok(records.some(k=>k===200||k===206));assert.equal(await p.locator('[data-deep=keys]').getAttribute('aria-pressed'),'true');
 await view('descent');await speed(4);await p.waitForTimeout(3500);
 await view('liftCab');await shot('liftCab');await view('orchard');await speed(16);
 await wait('Яблоки наверху [1-9]','.purse');await speed(0);await shot('orchard');
 await p.setViewportSize({width:430,height:932});await view('defence');await war('low');await speed(4);
 await p.waitForSelector('[data-war=phone]:enabled');await speed(0);await shot('mobile');
 assert.deepEqual(errors,[]);console.log('PASS guard, weather post, music and lower line',records);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
