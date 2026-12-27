// Browser verification of opening, rendering and leaving every registered address.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
 try{
  const p=await browser.newPage({viewport:{width:1250,height:720}});
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))errors.push(r.url())});
  p.setDefaultTimeout(95000);
  const url=new URL('?observe=1&view=mill',process.argv[2]||'http://127.0.0.1:5188/');
  await p.goto(url.href,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>document.querySelectorAll('#doorList optgroup').length===2);
  const ids=await p.locator('#doorList option').evaluateAll(list=>list.map(o=>o.value).filter(Boolean));
  assert.equal(new Set(ids).size,113);
  fs.mkdirSync('artifacts/shore',{recursive:true});
  await p.keyboard.press('e');
  await p.waitForSelector('#inside');
  await p.keyboard.press('l');await p.keyboard.press('Escape');
  await p.locator('#observer .focus span').filter({hasText:'Привод отключён'}).waitFor();
  await p.click('[data-rate="0"]');
  for(const [i,id] of ids.entries()){
    await p.selectOption('#doorList',id);
    await p.waitForFunction(()=>document.querySelector('#inside small')?.textContent.length>0);
    assert.ok(Number(await p.locator('#inside').getAttribute('data-feeder'))>0,id+' missing service');
    if(id==='cinema'||id==='mill')await p.keyboard.press('l');
    if(id==='cinema'||id==='post'||id==='boulogne/Route de Calais/4'){
      await p.waitForTimeout(500);
      await p.screenshot({path:'artifacts/shore/'+id.replaceAll('/','-')+'-test.jpg',quality:92});
    }
    await p.keyboard.press('Escape');
    assert.equal(await p.locator('#inside').count(),0);
    assert.equal(await p.evaluate(()=>BABYLON.EngineStore.Instances.reduce((n,e)=>n+e.scenes.length,0)),1);
    if(!(i%10))console.log(i+1,id);
  }
  assert.deepEqual(errors,[]);
  console.log('Opened and closed',ids.length,'interiors');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
