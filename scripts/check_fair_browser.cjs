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
 const click=async s=>p.locator(s).first().click(),view=s=>require('./observer_view.cjs')(p,s),speed=n=>click('[data-rate="'+n+'"]');
 const shot=async name=>{
   await p.waitForTimeout(380);
   console.log(name,await p.locator('.focus span').innerText(),await p.locator('.purse').innerText());
   await p.screenshot({path:'artifacts/flight17/'+tag+name+'.jpg',quality:90});
 };
 const wait=(pattern,selector='.focus span')=>p.waitForFunction(([pat,key])=>new RegExp(pat,'i').test(document.querySelector(key)?.innerText),[pattern,selector]);
 const cmd=k=>click('[data-fair="'+k+'"]');
 await p.goto(url+'?observe=1&quality=medium&view=fair',{waitUntil:'domcontentloaded',timeout:85000});
 await p.waitForSelector('[data-fair=call]',{timeout:120000});
 await speed(0);await shot('fair');
 await view('soup');await shot('soup');await view('bigWheel');await shot('wheel');
 await cmd('call');await view('jonah');await cmd('auto');
 await speed(4);await wait('Сброс разрешён');await p.waitForTimeout(940);await speed(0);await shot('whale');
 await view('jonahCut');await shot('belly');await view('mailDeck');await shot('mailDeck');
 await view('parade');await shot('parade');await cmd('open');await speed(1);await p.waitForTimeout(5400);await speed(0);
 await shot('lights');await view('parcel');await shot('parcel');await view('gondola');await shot('ride');
 await speed(4);await wait('писем 1','.purse');await speed(0);
 await require('./world_tool.cjs')(p,'#obsPaper');
 assert.match(await p.locator('#newsPanel article').innerText(),/Эдит, я жив/);
 await shot('postcard');await require('./world_tool.cjs')(p,'#obsPaper');
 await view('localGuest');await cmd('next');await cmd('next');await shot('edith');
 await speed(16);await view('fair');await wait('На колесе [1-9]','.purse');await speed(0);
 const war=k=>click('[data-war="'+k+'"]');
 await view('hq');await shot('hq');await view('hqOutside');await shot('hqOutside');await view('hqCut');await shot('hqCut');
 await view('hqBoard');await war('raid');await war('darken');await speed(4);
 await p.waitForSelector('[data-war=phone]:enabled');await speed(0);
 for(const k of ['plot','phone','alarm','scramble'])await war(k);
 await shot('board');await view('fair');await wait('Затемнение');await shot('dark');await view('soupCut');await shot('refuge');
 await view('hq');await war('auto');await speed(4);await wait('Отбой');await speed(0);
 await view('fair');await wait('Мол открыт');
 await p.setViewportSize({width:430,height:932});await shot('fairMobile');
 assert.deepEqual(errors,[]);console.log('PASS neighbourhood, wheel and air mail');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
