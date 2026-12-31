const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
 const p=await browser.newPage({viewport:{width:1240,height:765}});
 const id=process.env.PORT_ID||'reef',root=process.env.NOMAD_URL||'http://127.0.0.1:5188/';
 const slot='nomad.cruise.v1',errors=[];
 p.setDefaultTimeout(105000);fs.mkdirSync('artifacts/wake',{recursive:true});
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack?.slice(0,320))});
 const btn=k=>p.locator('[data-refit="'+k+'"]:visible').last();
 const click=async k=>{await btn(k).click();await p.waitForTimeout(330)};
 const shot=async n=>{await p.waitForTimeout(580);console.log(n,(await p.locator('#refit article').innerText()).slice(0,150));await p.screenshot({path:'artifacts/wake/'+n+'.jpg',quality:92})};
 const saved=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),slot);
 const walk=async(key,goal)=>{await p.keyboard.down(key);await goal.waitFor();await p.keyboard.up(key);await p.waitForTimeout(360)};
 const shore=()=>walk('g',p.locator('[data-land=shore]'));
 try{
  if(id==='reef'){
   await p.goto(root+'?refit=1&course=reef',{waitUntil:'domcontentloaded'});
   await btn('board').waitFor();await shot('reef');await click('board');await shot('hold');await walk('g',btn('hand'));await click('hand');
   const repeat=async(k,n)=>{for(let i=0;i<n;i++)await click(k)};
   const go=async k=>{await walk('g',btn(k));await click(k)};
   await repeat('crank',3);await go('case');await go('puller');await go('fit');await repeat('fit',2);
   await go('basket');await click('brake');await click('brake');await btn('mend').waitFor();
   await shot('cradle');await repeat('mend',5);await btn('brake').waitFor({state:'detached'});
   await go('line');await repeat('line',2);await click('start');await click('pump');
   await p.waitForFunction(()=>parseFloat(document.querySelector('#refit small').textContent.split('/')[2])>2.6);
   for(const i of [1,0,2]){
    await click('pair'+i);
    await p.waitForFunction(i=>parseInt(document.querySelector('[data-refit=pair'+i+']')?.textContent.split(' · ').at(-1))>=150,i);
   }
   await click('release');await btn('landfall').waitFor();await shot('first-lift');
   await Promise.all([p.waitForEvent('domcontentloaded'),btn('landfall').click()]);
   await btn('moor').waitFor();await shot('first-light');
   assert.equal((await saved()).sea,'channel');
  }else{
   const sea=id==='school'?'pacific':['quinta','pampa'].includes(id)?'andes':id==='horta'?'atlantic':'channel';
   const crew=['Булонь-сюр-Мер','Дувр','Остров Уайт'];
   const meridian={crew,west:id!=='horta',cars:id==='school'||id==='pampa'?3:0,passed:id==='school'};
   const save={sea,port:id,target:id,docket:{meridian}};
   if(id!=='arrival')await p.addInitScript(({slot,save})=>{if(!localStorage.getItem(slot))localStorage.setItem(slot,JSON.stringify(save))},{slot,save});
   await p.goto(root+'?refit=cruise&quality=medium'+(id==='arrival'?'&course=landfall':''),{waitUntil:'domcontentloaded'});
   if(id==='arrival'){
    await btn('moor').waitFor();await shot('landfall');await click('moor');await btn('depart').waitFor();
    await shore();await click('pub');await btn('sign').waitFor();await shot('pub');await click('sign');
    assert((await saved()).docket.meridian.crew.includes('Булонь-сюр-Мер'));
    await click('book');await click('wake');await shot('crew');
   }else{
    await btn('depart').waitFor();await click('view');await shot('above-'+id);await click('view');
    if(id==='horta'){await click('scout');await p.waitForTimeout(4200);await shot('takeoff');
     await p.keyboard.down('ArrowUp');await p.waitForTimeout(4900);await p.keyboard.up('ArrowUp');await shot('sortie');await click('view');
     await p.waitForTimeout(6000);await shot('scout');await btn('depart').waitFor({timeout:200000});
     assert((await saved()).docket.meridian.west);await click('book');await click('wake');await shot('order');
     await click('andes');await Promise.all([p.waitForEvent('domcontentloaded'),btn('sail').click()]);
     await btn('pilot').waitFor();assert.equal((await saved()).sea,'andes');await shot('range')}
    else{
     await shore();await shot(id);await walk('w',btn(id==='quinta'?'lift':id==='pampa'?'seal':'open'));await shot('post-'+id);
     const state=async()=> (await saved()).docket.meridian;
     if(id==='quinta'){
      await click('brake');assert.equal((await state()).run,null);
      for(const [i,n] of [2,1,3].entries()){
       if(i===2)await click('seat');
       for(let j=0;j<n;j++)await click('lift');
       await p.getByText('Можно отпустить',{exact:false}).first().waitFor();
       await click('brake');
       if(i===0){await p.waitForTimeout(3600);await shot('bridge')}
       await btn('brake').waitFor({state:'hidden'});
       if(i!==2)await btn('lift').waitFor();
      }
      await p.getByText('Линия над перевалом').waitFor();await shot('lights');
     }
     if(id==='pampa'){await click('seal');assert((await state()).passed);await click('case');await shot('Pacific')}
     if(id==='school'){
      for(let j=0;j<2;j++){
       await btn('open').waitFor();
       for(let i=0;i<8;i++){
        const info=await p.locator('#refit article').innerText();
        if(info.split('Под дождём')[1]?.includes(info.split('«')[1].split('»')[0])){await click('open');if((await state()).pump)break}
        await click('next');
       }
       await btn('open').waitFor({state:'hidden'});
      }
      await btn('tap1').waitFor();await p.waitForTimeout(2800);await shot('inversion');
      await click('tap1');assert.equal((await state()).heard,0);
      for(const digit of [2,5,3])await click('tap'+digit);
      await click('answer');assert.equal((await state()).choice,'answer');await shot('orion');
     }
    }
   }
  }
  assert.deepEqual(errors,[]);console.log('PASS',id);
 }catch(e){console.error(e.message.slice(0,390));await p.screenshot({path:'artifacts/wake/bad-'+id+'.jpg'});process.exitCode=1}
 finally{await browser.close()}
})()
