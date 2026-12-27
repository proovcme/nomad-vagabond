// Walk the episode through player-facing controls. Optional --accelerate
// advances a fixed clock in the local test tab only, including the reel.
const {chromium}=require('playwright');
const fs=require('node:fs');
fs.mkdirSync('artifacts/calais',{recursive:true});
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
 try{
 const p=await browser.newPage({viewport:{width:1170,height:690}});
 const errors=[];p.setDefaultTimeout(45000);
 p.on('pageerror',e=>{if(errors.length<3)console.log(e.stack.slice(0,460));errors.push(e.message)});
 p.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon'))errors.push(r.status()+' '+r.url())});
 const shot=async n=>{await p.waitForTimeout(510);await p.screenshot({path:'artifacts/calais/'+n+'.jpg',quality:92});console.log(n,(await p.locator('#calais h2').allTextContents()).join(''))};
 const click=async cmd=>{await p.locator('[data-do="'+cmd+'"]:visible').first().click()};
 const go=async id=>{console.log('go',id);await click('near');await click('go '+id);await p.waitForSelector('#calais.reading')};
 const close=()=>click('close');
 const stamp=async (i,x)=>{
   await click('near');
   assert.equal(await p.locator('[data-do="go stamp'+i+'"]').count(),0);
   await close();
   await p.waitForSelector('#calais:not(.reading) .cl-lens');
   await p.waitForTimeout(500);
   const dx=Math.atan2(x,-.774)/.005;
   await p.mouse.move(450+dx/2,360);
   await p.mouse.down();
   await p.mouse.move(450-dx/2,350,{steps:5});
   await p.mouse.up();
   await p.waitForTimeout(360);
   await shot('wax-frame'+i);
   await p.mouse.click(585,350);
   await p.waitForSelector('#calais.reading');
   await p.waitForSelector('[data-do="close"]');
   console.log('selected',await p.locator('#calais h2').textContent());
   assert.ok(await p.evaluate(i=>JSON.parse(localStorage.getItem('nomad.calais.1')).log.includes('stamp'+i),i));
   await close();
 };
 const fly=async id=>{console.log('fly',id);await click('chart');await p.locator('button[data-do="fly '+id+'"]').click();await click('fast');if(id==='dover')await shot('enroute');if(id==='coach'){await click('lift lower');await p.waitForFunction(()=>parseFloat(document.querySelector('.cl-lift strong')?.textContent.split('настила ')[1])<5);await click('lift auto');await shot('lift')}await p.waitForSelector('#calais:not(.flying)',{timeout:60000})};
 if(process.argv.includes('--accelerate'))await p.route('**/src/main.js*',async r=>{let response=await r.fetch();await r.fulfill({response,body:(await response.text()).replace('observer?.update(dt);','observer?.update(.089);')})});
 await p.goto(new URL('?calais=1&quality=medium',process.env.GAME_URL||'http://127.0.0.1:5197/').href,{waitUntil:'domcontentloaded'});
 await p.waitForSelector('#calais .cl-intro',{timeout:95000});
 await shot('intro');await click('begin');await shot('start');await go('voice');await shot('voice');await click('go alice');await p.waitForSelector('#calais.reading');await shot('alice');
 const speaker=await p.evaluate(()=>{
   const scene=BABYLON.EngineStore.LastCreatedScene;
   const head=scene.getMeshByName('Алиса Леру Portrait');
   return [!!head?.morphTargetManager?.getTargetByName('Speech'),!!head?.morphTargetManager?.getTargetByName('Blink'),document.querySelector('.cl-conversation')!==null];
 });
 assert.deepEqual(speaker,[true,true,true]);
 await click('talk motherTalk');await click('take alice');await close();
 await fly('hotel');await shot('hotel');await stamp(1,-3.68);await go('key');await click('take key');await close();await go('ticket');await close();await go('locker');await shot('case');
 const take=async id=>{await go(id);await close()};
 const set=async n=>{for(let [i,d] of Array.from(n).entries())for(let j=0;j<Math.min(d,10-d);j++)await click('turn '+i+' '+(d>5?-1:1))};
 const solve=async (id,n)=>{await go(id);await set(n);await click('check');if(id==='motor'){await shot('rig');await click('skip')}await close()};
 await set('2317');await click('check');await close();
 await fly('rail');await shot('rail');await stamp(2,3.3);await take('time');await take('manifest');await go('witness');await click('take witness');await close();
 await go('route');await click('turn 0 1');await click('turn 2 1');await shot('switch');await click('check');await close();
 await fly('press');await shot('press');await stamp(3,-2.7);await solve('print','114');await take('photo');
 await fly('dover');await shot('dover');await go('plan');await click('take plan');await close();await solve('drum','143');
 await fly('spur');await shot('spur');await take('bag');await take('roller');await solve('receiver','428');
 await fly('ship');await solve('motor','1248');
 await fly('spur');await go('east');for(let i=0;i<4;i++)await click('turn 0 1');await click('check');await close();
 await fly('light');await shot('light');await stamp(4,4.08);await take('bulb');await go('west');for(let i=0;i<3;i++)await click('turn 0 -1');await click('check');await close();
 await go('fix');await click('turn 25 1');await shot('fix');await click('check');await close();
 await fly('coach');await shot('coach');await take('wax');await take('debt');await solve('safe','1001');await take('child');
 await fly('garden');await shot('garden');await take('lit');await go('trust');await click('take reunion');await close();await go('leonie');await click('take trust');await close();
 await fly('calais');await shot('calais');await take('mother');await go('power');for(const i of [0,4,7])await click('turn '+i+' 1');await click('check');await close();await go('final');await shot('endings');

 const broken=await p.evaluate(()=>{
   const scene=BABYLON.EngineStore.LastCreatedScene;
   return scene.getTransformNodeByName('La ligne de Calais').getChildMeshes().filter(mesh=>{
     const vertices=mesh.getVerticesData('position');
     return vertices&&!vertices.every(Number.isFinite);
   }).map(mesh=>mesh.name);
 });
 assert.deepEqual(broken,[]);
 const data=await p.evaluate(()=>localStorage.getItem('nomad.calais.1'));
 const save=JSON.parse(data);
 assert.equal(save.visited.length,10);
 for(const id of ['voice','negative','array','reunion','trust','power'])assert.ok(save.log.includes(id),id);
 for(const ending of ['bridge','secret','ferry']){
   if(ending!=='bridge'){
     await p.evaluate(s=>localStorage.setItem('nomad.calais.1',s),data);
     await p.reload({waitUntil:'domcontentloaded'});
     await p.waitForSelector('#calais .cl-intro',{timeout:125000});
     await click('begin');await go('final');
   }
   await click('choose '+ending);await click('finish '+ending);
   if(ending==='bridge'){
     await click('auto');
     await p.waitForSelector('.cl-rail');
     await shot('train');
   }else await shot(ending);
   await p.waitForSelector('#calais .cl-edition',{timeout:130000});
   await shot('paper-'+ending);
   assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('nomad.calais.1')).ending),ending);
 }
 await close();await fly('ship');await go('alice');await click('take reply');await shot('reply');await close();
 await go('alice');await click('take exposure');await shot('exposure');await close();
 await click('pause');await click('exit');
 await p.waitForSelector('#menu-overlay:visible');
 await p.goto(new URL('?observe=1&view=calais',p.url()).href,{waitUntil:'domcontentloaded'});
 await p.waitForSelector('#observer .focus h2',{timeout:125000});
 assert.match(await p.locator('#observer .focus h2').innerText(),/переправа/i);
 await shot('world-ferry');
 await require('./observer_view.cjs')(p,'cruiser',true);
 await require('./world_tool.cjs')(p,'#obsBook');
 await p.locator('#obsLedger [data-view="calais"]').click();
 await shot('world-return');
 assert.deepEqual(errors,[]);
 console.log('PASS Calais, ten stops, instruments, engineer, three endings, restore and exit');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
