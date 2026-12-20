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
 const shot=async n=>{await p.waitForTimeout(360);await p.screenshot({path:dir+'sea-'+n+'.jpg',quality:94});console.log(n,await p.locator('.focus span').first().textContent({timeout:1000}).catch(()=>''))};
 const hit=async(k,v)=>p.locator('[data-'+k+'="'+v+'"]:visible').first().click();
 const view=v=>hit('view',v),spot=v=>hit('station',v),tab=v=>hit('exhibit',v),cmd=v=>hit('order',v);
 try{
  p.setDefaultTimeout(7500);
  await p.goto(process.argv[2]||'http://127.0.0.1:5188/?observe=1&view=beacon',{waitUntil:'domcontentloaded'});
  p.setDefaultTimeout(12800);
  await p.locator('[data-pier]').waitFor({timeout:84000});
  for(const id of ['beacon','pontoon']){
    if(id==='pontoon')await view(id);
    await shot(id);await p.click('[data-pier]');await shot(id+'-cut');
    await p.click('[data-board]');await p.waitForSelector('#inside');
    await shot(id+'-hall');await p.click('[data-op=section]');await shot(id+'-room');
    await p.click('[data-op=section]');await p.click('[data-op=exit]');
  }
  await view('tanker');await p.click('[data-service]');
  for(const id of ['tanker','surcouf','airship','submarine']){
    await tab(id);await spot('first');await shot('first-'+id);
  }
  await hit('park','service');
  for(const id of ['rig','mine','tow','crane','post']){
    if(id==='tow')await hit('park','routes');
    await tab(id);await spot('first');await shot('first-'+id);
  }
  await hit('park','world');await view('akron');
  for(const id of ['ca60','nemeth','flea','akron','dox','g38','stipa','zveno','float','sprint','gyro','bugatti','avion','queen','burnelli','comet','swordfish','skua']){
    await view(id);await p.click('[data-seat]');await shot('eye-'+id);
    await p.click('[data-seat]');
  }
  assert.deepEqual(errors,[]);
  console.log('PASS bridge, cockpit, workstations and walkable buildings');
 }catch(e){await p.screenshot({path:dir+'sea-error.jpg'});console.log(errors.slice(0,8));throw e}
 finally{await browser.close()}
})()
