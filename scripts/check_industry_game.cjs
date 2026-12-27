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
  await p.goto(process.argv[2]||'http://127.0.0.1:5188/',{waitUntil:'domcontentloaded'});
  await p.click('#vehicles-btn');await p.locator('#industry-menu:enabled').waitFor({timeout:84000});await shot('menu2');
  await p.click('#industry-menu');
  await p.locator('[data-heat]').waitFor({timeout:84000});await shot('works');
  await p.click('[data-heat]');await p.click('[data-lid]');await shot('boil');
  await p.click('[data-heat]');await shot('pause-boil');await p.click('[data-heat]');
  await view('mill');await shot('mill');
  await view('industry');await p.click('[data-well]');await shot('well');
  await view('industry');await view('tanker');await shot('cargo');
  await p.click('[data-hold-tanker]');await shot('hold');await p.click('[data-hold-tanker]');
  await hit('rate','16');await p.waitForTimeout(4700);await hit('rate','1');await shot('delivered');
  await require('./world_tool.cjs')(p,'#obsBook');await shot('economy');await require('./world_tool.cjs')(p,'#obsBook');
  await view('surcouf');await shot('hidden');await p.click('[data-depth-view]');await shot('above');
  await p.click('[data-depth-view]');await p.click('[data-service]');await shot('under');
  await cmd('deploy');await hit('pace','4');await spot('outside');
  await p.waitForFunction(()=>document.querySelector('#machinePark output').textContent.includes('100 %'),null,{timeout:35000});
  await shot('surfaced');await hit('park','world');await require('./world_tool.cjs')(p,'#obsStorm');await p.waitForTimeout(1630);await shot('thunder');
  await p.setViewportSize({width:390,height:844});await view('industry');await shot('phone-works');
  assert.deepEqual(errors,[]);
  console.log('PASS industry, bunker, dive, recovery and lightning');
 }catch(e){await p.screenshot({path:dir+'sea-error.jpg'});console.log(errors.slice(0,8));throw e}
 finally{await browser.close()}
})()
