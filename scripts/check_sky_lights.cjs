const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 require('node:fs').mkdirSync('artifacts/bac',{recursive:true});
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=metal']});
 try{
 const p=await browser.newPage({viewport:{width:1440,height:900}});
 p.setDefaultTimeout(105000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,200))});
 const url=process.env.NOMAD_URL||'http://127.0.0.1:5188/';
 const tag=process.env.NOMAD_URL?'public-':'test-';
 const click=async s=>p.locator(s).first().click(),view=s=>require('./observer_view.cjs')(p,s),speed=n=>click('[data-rate="'+n+'"]');
 const shot=async (name,expected)=>{
   await view('skyrail');await speed(1);await p.waitForTimeout(1100);await speed(0);
   const lamps=await p.evaluate(()=>BABYLON.EngineStore.LastCreatedScene.meshes.filter(m=>m.material?.name==='Лампы накаливания'||m.material?.name==='Приёмный створ'||m.material?.name==='Габарит винта').map(m=>[m.material.name,m.isEnabled()]));
   console.log(name,lamps);
   await p.screenshot({path:'artifacts/bac/'+tag+name+'.jpg',quality:90});
   assert.ok(lamps.length===7&&lamps.every(a=>a[1]===expected));
 };
 const cmd=k=>click('[data-district="'+k+'"]');
 await p.goto(url+'?observe=1&quality=medium&view=lights',{waitUntil:'domcontentloaded'});
 await p.waitForSelector('[data-district=lux-night]');await speed(0);
 await cmd('pick-2');await cmd('lux-night');await shot('night',true);
 await view('lights');await cmd('pick-2');await cmd('lux-shade');await shot('shaded',false);
 await view('lights');await cmd('pick-2');await cmd('lux-shade');await shot('relit',true);
 assert.deepEqual(errors,[]);console.log('PASS night lamps, blackout and relighting');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
