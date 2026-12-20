const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
 const p=await browser.newPage({viewport:{width:1360,height:768}});
 const errors=[];
 p.on('console',m=>{if(m.type()==='error'&&/shader|GL_INVALID|WebGL|compil|effect/i.test(m.text())){if(errors.length<4)console.log(m.text().slice(0,320));errors.push(m.text().slice(0,150))}});
 const dir='artifacts/trials/';fs.mkdirSync(dir,{recursive:true});
 p.on('pageerror',e=>{errors.push(e.message);if(errors.length<3)console.error(e.stack.slice(0,600))});
 p.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon'))errors.push(r.url())});
 const shot=async n=>{await p.waitForTimeout(360);await p.screenshot({path:dir+'sea-'+n+'.jpg',quality:94});console.log(n,await p.locator('#machinePark output').textContent())};
 const hit=async(k,v)=>p.locator('[data-'+k+'="'+v+'"]:visible').first().click();
 const view=v=>hit('view',v),spot=v=>hit('station',v),tab=v=>hit('exhibit',v),cmd=v=>hit('order',v);
 try{
  p.setDefaultTimeout(7500);
  await p.goto(process.argv[2]||'http://127.0.0.1:5188/?observe=1&view=surcouf',{waitUntil:'domcontentloaded'});
  await p.locator('#machinePark output:not(:empty)').waitFor({timeout:80000});
  await shot('start');await spot('room0');await shot('hangar');await cmd('deploy');await hit('pace','4');await spot('room1');
  await p.waitForFunction(()=>document.querySelector('#machinePark output').textContent.includes('100 %'),null,{timeout:35000});
  await shot('lift');await cmd('recover');await spot('outside');await shot('ext');
  for(const [id,order] of [['airship','reverse'],['tanker','aft'],['submarine','fill']]){
    await tab(id);await shot(id);await cmd(order);await spot('room1');await shot(id+'2');await cmd('hold');
  }
  await hit('park','world');await shot('world');
  for(const id of ['scout','torpedo_boat','destroyer','tug','grain_tender','akron','zveno','dox','g38','stipa','float','sprint','gyro','bugatti','avion','queen','burnelli','comet','swordfish','skua','ca60','nemeth','flea']){
    await view(id);await shot(id+'-live');
    if(await p.locator('[data-cut]:visible').count()){
      await p.click('[data-cut]');await shot(id+'-cut');await p.click('[data-cut]');
    }
  }
  await p.setViewportSize({width:390,height:844});await shot('mobile');
  await view('surcouf');await p.click('[data-service]');await shot('phone');
  assert.deepEqual(errors,[]);
  console.log('PASS service craft, aircraft and gallery routes');
 }catch(e){await p.screenshot({path:dir+'sea-error.jpg'});console.log(errors.slice(0,8));throw e}
 finally{await browser.close()}
})()
