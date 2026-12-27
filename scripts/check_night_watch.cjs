const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
 const base=process.env.NOMAD_URL||'http://127.0.0.1:5188/',dir='artifacts/night/';
 fs.mkdirSync(dir,{recursive:true});
 const p=await browser.newPage({viewport:{width:1440,height:900}});
 p.setDefaultTimeout(75000);
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message,e.stack?.slice(0,320))});
 const shot=async n=>{
   await p.waitForTimeout(500);console.log(n,(await p.locator('.focus span').textContent()).slice(0,80),await p.locator('.focus .purse').textContent());
   await p.screenshot({path:dir+(process.env.NOMAD_URL?'public-':'')+n+'.jpg',quality:92});
 };
 const view=async id=>p.locator('.watch [data-view="'+id+'"]').first().evaluate(e=>e.click());
 const tap=async x=>{await p.mouse.click(x,748);await p.waitForTimeout(500)};
 const speed=async n=>p.locator('[data-rate="'+n+'"]').first().evaluate(e=>e.click());
 const ready=k=>p.waitForSelector('.watch [data-war='+k+']:enabled',{state:'attached',timeout:45000});
 try{
   await p.goto(base+'?observe=1&view=chlDesk&quality=medium',{waitUntil:'domcontentloaded'});
   await p.waitForSelector('.watch [data-war=nightRaid]',{state:'attached'});await shot('start');
   for(const id of ['chl','mirrors','filterCut','shadowRock','chlDesk']){await view(id);await shot(id)}
   await tap(205);await ready('mergePlot').catch(async()=>{await shot('fail');throw Error('Missing matching reports')});
   await shot('radar');await tap(720);await shot('ear');
   assert.match(await p.locator('#watchTitle').textContent(),/Денжа/);
   await tap(205);await shot('pair');
   assert.match(await p.locator('#watchTitle').textContent(),/Фильтрационная/);
   await tap(205);await tap(972);await ready('guide');await shot('vector');await tap(245);
   await p.waitForTimeout(2000);await shot('air');await tap(1180);await shot('pilot');
   assert.match(await p.locator('.focus span').textContent(),/Сова/);
   await view('interceptor');await shot('plane');await view('vectorDesk');await shot('call');
   await p.setViewportSize({width:390,height:844});await shot('mobile');
   await p.setViewportSize({width:1440,height:900});await speed(4);
   await p.waitForFunction(()=>/Отбой|Попали/.test(document.querySelector('.focus span').textContent),null,{timeout:65000});
   await speed(0);await shot('end');
   assert.match(await p.locator('.focus span').textContent(),/Отбой/);
   await p.click('#obsPlans');await p.click('#drawings [data-entry=book]');
   await p.waitForSelector('#drawings .entries [data-jump=filterRoom]',{timeout:8000});
   await shot('journal');await p.locator('#drawings .entries [data-jump=filterRoom]').first().click();
   await p.waitForFunction(()=>document.querySelector('#watchTitle').textContent.includes('Фильтрационная'),null,{timeout:4000});
   assert.deepEqual(errors,[]);
   console.log('PASS CHL, acoustic station, fusion, radio, cockpit and interception');
 }catch(e){await p.screenshot({path:dir+'error.jpg'});throw e}finally{await browser.close()}
})()
