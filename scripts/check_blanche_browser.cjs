const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=metal']});
 try{
 const p=await browser.newPage({viewport:{width:1440,height:900}});
 p.setDefaultTimeout(135000);
 // Measure playback, not how long it takes to take the first screenshot.
 await p.addInitScript(()=>{
   const NativeAudio=window.Audio;
   window.Audio=class extends NativeAudio {
     constructor(...args){
       super(...args);
       if(this.src.endsWith('/assets/audio/blanche.mp3'))window.blancheTrack=this;
     }
   };
 });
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
 const cmd=k=>click('[data-blanche="'+k+'"]');
 await p.goto(url+'?observe=1&quality=medium&view=rouge',{waitUntil:'domcontentloaded',timeout:85000});
 await p.waitForSelector('[data-blanche=band]',{timeout:140000});
 const response=p.waitForResponse(r=>r.url().endsWith('/assets/audio/blanche.mp3')&&r.ok(),{timeout:35000});
 await cmd('band');await response;
 await p.waitForFunction(()=>window.blancheTrack?.readyState>=2&&!window.blancheTrack.paused&&!window.blancheTrack.muted,null,{timeout:35000});
 const first=await p.evaluate(()=>window.blancheTrack.currentTime);
 await p.waitForFunction(start=>Math.abs(window.blancheTrack.currentTime-start)>.3,first,{timeout:8000});
 await shot('rouge');
 await p.waitForSelector('[data-blanche=band][aria-pressed=true]');
 await p.keyboard.press('h');await shot('chorus');await p.keyboard.press('h');await view('wings');await shot('wings');
 await view('rougeCut');await shot('rougeCut');await view('blancheMill');await shot('millFacade');
 await view('blanche');await speed(0);await shot('blanche');
 await view('blCable');await cmd('hold');await shot('ropeway');await view('blSeat');await shot('cableInside');await cmd('hold');
 for(const k of ['blancheTram','blancheCab','blancheCut','blancheWalk','blancheAxle']){
   await view(k);await shot(k);
 }
 await cmd('fault');await speed(4);
 // The freighter can empty Dover while we are watching the show.
 const call=p.locator('[data-blanche=call]');
 if(await call.isDisabled())await shot('waitingForDover');
 await cmd('call');await wait('Дайте тягу');await speed(0);await shot('lean');
 for(const k of ['bee','beeCab','beeCut']){await view(k);await shot(k)}
 await view('blancheSide');await cmd('hook');await speed(4);await p.waitForTimeout(1700);await speed(0);await shot('pull');
 await p.keyboard.press('h');await shot('streetLift');await p.keyboard.press('h');
 const read=async s=>p.locator(s).innerText();
 for(let i=0;i<32;i++){
   const to=Number((await read('.purse')).match(/→ (-?\d+)/)[1]);
   if(to===-20)break;
   await cmd(to>-20?'west':'east');
 }
 await speed(4);await wait('Вставьте');await cmd('pin');await shot('changeCoupling');await wait('Линия открыта');await speed(0);await shot('fixed');
 await view('rouge');await p.setViewportSize({width:430,height:932});await shot('rougeMobile');
 assert.deepEqual(errors,[]);console.log('PASS Blanche');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
