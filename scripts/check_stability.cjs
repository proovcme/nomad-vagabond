const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
 const base=process.env.NOMAD_URL||'http://127.0.0.1:5188/',dir='artifacts/stability/';
 fs.mkdirSync(dir,{recursive:true});
 const p=await browser.newPage({viewport:{width:1440,height:900}});
 p.setDefaultTimeout(75000);
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message,e.stack?.slice(0,200))});
 const click=k=>p.click(k,{timeout:16000});
 const shot=async n=>{
   await p.waitForTimeout(540);console.log(n,(await p.locator('.focus h2').textContent()).slice(0,73));
   await p.screenshot({path:dir+(process.env.NOMAD_URL?'public-':'')+n+'.jpg',quality:90});
 };
 const op=k=>'.watch [data-ops="rr-'+k+'"]';
 const view=async k=>{
   const sel='.watch [data-view="'+k+'"]';
   if(!await p.isVisible(sel))await click('#angles');
   await click(sel);
 };
 const tap=async(x,y)=>{await p.mouse.click(x,y);await p.waitForTimeout(510)};
 const expectText=async(sel,text)=>p.waitForFunction(([k,t])=>document.querySelector(k)?.textContent.includes(t),[sel,text],{timeout:15000});
 const plans=async()=>{await click('#obsPlans');await click('#drawings [data-entry=book]')};
 try{
   await p.goto(base+'?observe=1&view=trimDesk&quality=medium',{waitUntil:'domcontentloaded'});
   await p.waitForSelector(op('isolate'),{state:'attached'});await p.waitForTimeout(2400);
   await shot('desk');
   await tap(238,615);await expectText(op('pump'),'Пуск');await tap(238,615);await expectText(op('pump'),'Стоп');
   await tap(127,622);await expectText(op('isolate'),'Открыть');await shot('closed');
   await p.waitForTimeout(2000);await tap(625,600);await p.waitForSelector('#drawings.writing[open]',{timeout:9500});
   await shot('journal');await click('#drawings [data-jump=balance-3]');
   await expectText(op('isolate'),'Открыть');await tap(127,622);await expectText(op('isolate'),'Закрыть');
   await tap(851,572);await expectText('.focus h2','Уровень');await shot('scope');
   await view('trimCut');await shot('cut');await view('balance');await shot('bridge');
   await view('honnef');await click('#inHand');await click(op('gridtie'));
   await expectText('.focus span','разомкнут');await expectText('.purse','в сеть 0 / 48');await shot('open');
   await click(op('gridtie'));await expectText(op('gridtie'),'Отключить');await shot('grid');
   await view('trimDesk');await plans();
   await click('#drawings .entries [data-jump^="ride-"]');await expectText('#watchTitle','Товарный');await shot('goods');
   await plans();await click('#drawings .carbon [data-jump="rapid-0"]');await expectText('#watchTitle','экспресс');await shot('express');
   await p.setViewportSize({width:390,height:844});await shot('mobile');
   await plans();await click('#drawings [data-plate=water]');await click('[data-entry=book]');
   await click('#drawings .carbon [data-jump=waterDesk]');await shot('water');
   await click('#unfoldWatch');await shot('time');
   assert.deepEqual(errors,[]);
   console.log('PASS physical switches, register, interlock, optics, cutaway, tie, cab and water desk');
 }catch(e){await shot('error');throw e}finally{await browser.close()}
})()
