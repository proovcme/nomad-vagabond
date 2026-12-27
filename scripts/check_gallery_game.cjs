const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
 const p=await browser.newPage({viewport:{width:1360,height:768}});
 const errors=[];
 const dir='artifacts/trials/';fs.mkdirSync(dir,{recursive:true});
 p.on('pageerror',e=>{errors.push(e.message);if(errors.length<3)console.error(e.stack.slice(0,600))});
 p.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon'))errors.push(r.url())});
 const shot=async n=>{await p.waitForTimeout(510);await p.screenshot({path:dir+'test-'+n+'.jpg',quality:94});console.log(n)};
 const frame=p.frameLocator('dialog[open] iframe');
 const click=async selector=>frame.locator(selector).click({timeout:20000});
 const hit=async(k,v)=>p.locator('[data-'+k+'="'+v+'"]:visible').first().click({timeout:10000});
 try{
  await p.goto(process.argv[2]||'http://127.0.0.1:5188/',{waitUntil:'domcontentloaded'});
  await p.click('#library-btn');await p.waitForSelector('#airships-menu:enabled',{timeout:84000});await shot('menu');
  await p.click('#airships-menu');await click('#tour button:first-child');await shot('airships');
  await click('nav button:last-child');await click('#tour button:first-child');await shot('mailship');
  await click('#exit');await p.click('#section-menu');await click('#ship-surcouf');await click('#cut');await shot('surcouf');
  await click('#inWorld');await p.locator('#machinePark output:not(:empty)').waitFor({timeout:80000});
  await hit('station','room1');await hit('order','deploy');await hit('pace','4');
  await p.waitForFunction(()=>document.querySelector('#machinePark output').textContent.includes('100 %'),null,{timeout:35000});
  await shot('crane');await hit('park','service');
  for(const id of ['ferry','mine','rig','tow','single','crane','post']){
    if(id==='tow')await hit('park','routes');
    await hit('exhibit',id);await hit('station',id+'Cut');await shot(id+'Cut');
  }
  await hit('park','world');await hit('view','akron');await shot('akron');await p.setViewportSize({width:390,height:844});await shot('mobile');
  assert.deepEqual(errors,[]);
  console.log('PASS menu, dirigibles, Surcouf, seven cutaways and observer');
 }catch(e){await p.screenshot({path:dir+'test-error.jpg'});console.log(errors.slice(0,8));throw e}
 finally{await browser.close()}
})()
