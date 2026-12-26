const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=metal']});
 try{
 const p=await b.newPage({viewport:{width:1440,height:900}});
 p.setDefaultTimeout(20000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,200))});
 const l=s=>p.locator(s).first(),click=async s=>l(s).click(),ops=s=>click('[data-ops="'+s+'"]'),view=s=>click('footer [data-view="'+s+'"]'),speed=n=>click('[data-rate="'+n+'"]'),shot=async name=>{await p.waitForTimeout(500);console.log(name,await l('.focus span').textContent());await p.screenshot({path:'artifacts/flight17/'+name+'.jpg',quality:90})};
 const wait=async pat=>p.waitForFunction(a=>new RegExp(a).test(document.querySelector('.focus span')?.textContent),pat,{timeout:42000});
 const url=process.env.NOMAD_URL||'http://127.0.0.1:5188/';
 await p.goto(url+'?observe=1&quality=medium&view=flight17',{waitUntil:'domcontentloaded'});
 await l('[data-ops=begin]').waitFor({timeout:75000});
 await speed(0);await shot('start');
 if(!process.env.SKIP){await ops('begin');for(let i=0;i<3;i++)await ops('right');
 await ops('fix');await shot('pby');await click('[data-cut]');await shot('cut');await click('[data-seat]');await shot('seat');await click('[data-seat]');
 await speed(4);await wait('Просвет');await speed(0);await shot('search');await ops('expose');await speed(4);await wait('подход 0');await speed(0);await shot('dive');await ops('ping');await shot('lower');await ops('evacuate');await speed(16);
 await p.waitForSelector('.ops [data-view=recovery]',{timeout:80000});await view('recovery');await ops('tow');await p.waitForTimeout(860);await shot('towing');await l('[data-ops=ice]').waitFor({timeout:40000});await view('inspection17');await ops('motor');await ops('ice');await shot('done');await ops('read');await shot('newspaper');await click('.edition17 button');}
 await view('glass');await speed(0);await view('jacqueline');await shot('hr');
 for(let i=1;i<=3;i++){await ops('talk-'+i);await ops('place-'+(i-1))}
 await ops('stamp');await shot('hired');await view('glasscut');await view('glass');await speed(0);await shot('glass');await ops('glass-charge');await view('glasscut');await speed(4);await ops('glass-draw');await p.waitForTimeout(2150);await speed(0);await shot('glasscut');await view('glassfloor');await shot('floor');await speed(4);await wait('остыл');await ops('glass-cut');await ops('glass-send');await shot('glassdone');assert.match(await l('.purse').innerText(),/сдано 1/i);
 await view('aerodrome');await speed(0);await shot('apron');await ops('close');await speed(4);await p.waitForTimeout(1380);await speed(0);await shot('closed');await view('mechanic');await shot('man');await view('storch');
 if(!process.env.MINI)for(const id of ['k7','do26','walrus','c30','tb3','bv141','storch','pby']){await view(id);await shot(id+'flight');await click('[data-cut]');await shot(id+'cut');await click('[data-seat]');await shot(id+'seat');await click('[data-seat]')}
 await view('walrus');await ops('catapult');await speed(4);await p.waitForTimeout(1400);await speed(0);await shot('launch');
 await view('tb3');await ops('power');await speed(4);await p.waitForFunction(()=>/Срыв/i.test(document.querySelector('.purse').innerText));await speed(0);await shot('stall');await ops('power');
 await view('pby');await ops('cold');await speed(4);await p.waitForTimeout(5600);await speed(0);await shot('cold');await ops('heat');await speed(4);await p.waitForFunction(()=>/лёд 0 %/i.test(document.querySelector('.purse').innerText));await speed(0);
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
