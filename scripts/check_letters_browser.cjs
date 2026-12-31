const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
 const p=await browser.newPage({viewport:{width:1250,height:800}});
 const id=process.env.PORT_ID||'helgoland';
 const slot='nomad.cruise.v1',root=process.env.NOMAD_URL||'http://127.0.0.1:5188/';
 const errors=[];
 p.setDefaultTimeout(75000);fs.mkdirSync('artifacts/letters',{recursive:true});
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack?.slice(0,356))});
 const btn=k=>p.locator('[data-refit="'+k+'"]:visible').last();
 const click=async k=>{await btn(k).click();await p.waitForTimeout(305)};
 const shot=async n=>{await p.waitForTimeout(550);console.log(n,(await p.locator('#refit article').innerText()).slice(0,97));await p.screenshot({path:'artifacts/letters/'+n+'.jpg',quality:90})};
 const saved=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),slot);
 const walk=async (key,target)=>{
  await p.keyboard.down(key);await target.waitFor();await p.keyboard.up(key);await p.waitForTimeout(340);
 };
 const land=()=>walk('g',p.locator('[data-land=shore]'));
 try{
  if(id==='start'){
   await p.goto(root+'?refit=cruise&course=post',{waitUntil:'domcontentloaded'});
   await p.locator('.docket').waitFor();await shot('first-letter');
   await p.locator('.docket div button[data-refit^=course]:not([data-refit=courses])').first().click();
   await btn('pilot').waitFor();
   assert.equal((await saved()).target,'sky_sat_2');await shot('first-course');
   await p.keyboard.press('e');await p.locator('[data-refit=pilot]').filter({hasText:'Ручное управление'}).waitFor();
   await btn('moor').waitFor({timeout:240000});await click('moor');await btn('depart').waitFor();
   await land();await click('inspect');await click('plate7');await shot('bell');
   assert((await saved()).docket.photo);
  }else if(id==='belem'){
   const docket={photo:true,scale:true,echo:true,connected:true,visited:true,heard:true,sent:'air',home:true,horta:true,dakar:true};
   const save={sea:'atlantic',port:id,target:id,docket};
   await p.addInitScript(({slot,save})=>{if(!localStorage.getItem(slot))localStorage.setItem(slot,JSON.stringify(save))},{slot,save});
   await p.goto(root+'?refit=cruise&quality=medium',{waitUntil:'domcontentloaded'});
   await btn('depart').waitFor();await land();await shot('market');await click('pub');await click('line');await shot('witness');
   assert.deepEqual((await saved()).docket.witnesses,[id]);
   await click('book');await click('case');
   assert((await p.locator('.docket').innerText()).includes('буксир'));
   await click('book');await walk('g',btn('depart'));await land();
   await walk('w',btn('mail'));await click('mail');await click('book');await click('case');
   await click('utc-horta');assert(!(await saved()).docket.decoded);
   await click('utc-dakar');await shot('cable');assert((await saved()).docket.decoded);
  }else if(id==='atlantic'){
   const docket={photo:true,scale:true,echo:true,connected:true,visited:true,heard:true,sent:'wax',home:true};
   const save={sea:'channel',port:'wrecks',target:'wrecks',docket};
   await p.addInitScript(({slot,save})=>{if(!localStorage.getItem(slot))localStorage.setItem(slot,JSON.stringify(save))},{slot,save});
   await p.goto(root+'?refit=cruise&quality=medium&course=post',{waitUntil:'domcontentloaded'});
   await click('west');await Promise.all([p.waitForEvent('domcontentloaded'),btn('sail').click()]);
   await btn('pilot').waitFor();await shot('ocean');
   assert.equal((await saved()).sea,'atlantic');
   for(const port of ['horta','dakar','belem']){
    if(port!=='horta'){
     await walk('g',btn('depart'));await click('book');await click('case');console.log('sailing to',port);
     await p.locator('.docket div button[data-refit^=course]:not([data-refit=courses])').first().click();
     await click('depart');
    }
    await click('pilot');await btn('moor').waitFor({timeout:235000});await shot(port+'-arrival');
    await click('moor');await btn('depart').waitFor();await land();await shot(port+'-street');
    await walk('w',btn('mail'));await click('mail');await shot(port+'-letter');
    assert((await saved()).docket[port]);
   }
   await click('book');await click('case');
   await click('utc-horta');assert(!(await saved()).docket.decoded);
   await click('utc-dakar');await shot('dispatch');assert((await saved()).docket.decoded);
   await click('book');await walk('g',btn('depart'));await click('book');await click('cross');
   await Promise.all([p.waitForEvent('domcontentloaded'),btn('sail').click()]);
   await btn('pilot').waitFor();const finished=await saved();
   assert.equal(finished.sea,'channel');assert(finished.docket.decoded);assert.equal(finished.docket.sent,'wax');
  }else{
  const north=['helgoland','tyne','zero'].includes(id);
  const docket=id==='wrecks'?{photo:true,scale:true,echo:true,connected:true,visited:true,heard:true,sent:'wax'}:id==='zero'?{photo:true,scale:true,echo:true,connected:true}:id==='helgoland'?{photo:true,scale:true}:{};
  const save={sea:north?'north':'channel',port:id,target:id,docket};
  await p.addInitScript(({slot,save})=>{if(!localStorage.getItem(slot))localStorage.setItem(slot,JSON.stringify(save))},{slot,save});
  await p.goto(root+'?refit=cruise&quality=medium&course=post',{waitUntil:'domcontentloaded'});
  await p.locator('.docket').waitFor();
  await shot('paper-'+id);await click('book');await btn('depart').waitFor();
  if(id==='wrecks'){
   await land();await click('shop');await click('mother');await shot('rosa');
   assert((await saved()).docket.home);
  }else if(id!=='zero'){
   await land();await click('inspect');
   const [wrong,right,clue]={sky_sat_2:['plate6','plate7','photo'],tyne:['mass2','mass4','scale'],helgoland:['minus3','plus3','echo']}[id];
   await click(wrong);assert(!(await saved()).docket[clue]);
   await shot(id+'-trial');await click(right);await shot(id);assert((await saved()).docket[clue]);
   if(id==='helgoland'){
    await click('same');assert(!(await saved()).docket.connected);
    await click('early');assert((await saved()).docket.connected);
    await click('case');await shot('bearing');
    await p.locator('.docket div button[data-refit^=course]:not([data-refit=courses])').click();
    await walk('g',btn('depart'));await click('depart');await click('pilot');
    await btn('moor').waitFor({timeout:135000});await shot('siding');await click('moor');await btn('depart').waitFor();
   }
  }
  if(['helgoland','zero'].includes(id)){
   await land();await shot('platform');await walk('w',btn('jack'));await shot('switch');
   await click('jack');await click('voice');await click('wax');await click('cancelWire');
   assert(!(await saved()).docket.sent);
   const answer=id==='zero'?'wax':'air';
   await click(answer);await click('send');await shot(answer);
   assert.equal((await saved()).docket.sent,answer);
   await p.reload({waitUntil:'domcontentloaded'});await p.locator('.docket').waitFor();await click('book');await btn('depart').waitFor();
   const record=await saved();assert.equal(record.docket.sent,answer);assert.equal(record.port,'zero');
  }
  }
  assert.deepEqual(errors,[]);console.log('PASS',id);
 }catch(e){console.error(e.message.slice(0,440));console.log(await p.locator('#refit').getAttribute('data-z',{timeout:1400}).catch(()=>''));await p.screenshot({path:'artifacts/letters/bad-'+id+'.jpg'});process.exitCode=1}
 finally{await browser.close()}
})()
