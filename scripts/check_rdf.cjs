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
 const shot=async n=>{
   await p.waitForTimeout(540);console.log(n,(await p.locator('.focus span').textContent()).slice(0,80));
   await p.screenshot({path:dir+(process.env.NOMAD_URL?'public-':'')+n+'.jpg',quality:92});
 };
 const press=x=>p.mouse.click(x,754);
 const wait=(k,t=14000)=>p.waitForSelector(k,{state:'attached',timeout:t});
 try{
   await p.goto(base+'?observe=1&view=radar&quality=medium',{waitUntil:'domcontentloaded'});
   await wait('.watch [data-war=practice]',75000);await shot('start');
   await press(354);await wait('.watch [data-war=sense]');
   await wait('.watch [data-war=plot]:enabled');await shot('echo');
   await press(317);await press(1100);await p.waitForTimeout(450);
   await wait('.watch [data-war=plot]:enabled');await shot('unbalanced');
   for(let i=0;i<13;i++)await press(857);
   await shot('null');await press(1100);
   await wait('.watch [data-war=plot][aria-pressed=true]');await shot('recorded');
   await p.waitForTimeout(1700);await p.click('#obsPlans');await p.click('[data-entry=book]');
   await wait('#drawings .entries [data-jump=hqBoard]');await shot('rdf-journal');
   await p.click('#drawings .entries [data-jump=hqBoard]');await shot('plot');
   assert.match(await p.locator('.focus h2').textContent(),/Планшет группы/);
   assert.deepEqual(errors,[]);
   console.log('PASS on-instrument RDF controls, report and group table');
 }catch(e){await shot('rdf-error');throw e}finally{await browser.close()}
})()
