const {chromium}=require('playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');

(async()=>{
  const browser=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
  try{
    const p=await browser.newPage({viewport:{width:1440,height:900}});
    const url=process.env.NOMAD_URL||'http://127.0.0.1:5199/';
    const dir='artifacts/refit/';
    fs.mkdirSync(dir,{recursive:true});
    const errors=[];
    p.on('pageerror',e=>{console.error(e.message,e.stack?.slice(0,320));errors.push(e.message)});
    await p.addInitScript(()=>localStorage.setItem('nomad.return.v2',JSON.stringify({step:1})));
    if(process.env.JOURNAL){
      await p.goto(url,{waitUntil:'domcontentloaded'});
      await p.click('#story-btn');await p.click('#journal-btn');
      await p.click('#refit-btn');
    }else await p.goto(url+'?refit=1',{waitUntil:'domcontentloaded'});
    const click=k=>p.locator('[data-refit="'+k+'"]').click({timeout:15000});
    const shot=async n=>{
      await p.waitForTimeout(500);
      console.log(n,await p.locator('#refit article').innerText());
      await p.screenshot({path:dir+n+'.jpg',quality:92,timeout:14000});
    };
    await p.waitForSelector('[data-refit=hand]',{timeout:80000});
    await shot('reef');await click('hand');await shot('shop');
    for(let i=0;i<3;i++){await click('crank');await p.waitForTimeout(220)}
    await shot('coupling');await click('bush');await click('line');await click('start');
    await click('pump');
    await p.waitForFunction(()=>parseFloat(document.querySelector('#refit small').textContent.split('/')[1])>2.6);
    await shot('pump');
    for(const i of [1,0,2]){
      await click('pair'+i);
      await p.waitForFunction(i=>parseInt(document.querySelector('[data-refit=pair'+i+']')?.textContent.split(' · ')[1])>=150,i);
    }
    await shot('drive');await click('release');
    await p.waitForSelector('[data-refit=dover]',{timeout:35000});
    await shot('airborne');
    assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('nomad.return.v2')).step),2);
    assert.equal(await p.evaluate(()=>localStorage.getItem('nomad.refit.log.v1')),'hand');
    if(process.env.JOURNAL){
      await click('dover');
      await p.locator('#dover-convoy-markers').waitFor({timeout:90000});
      console.log('PASS journal → refit → Dover');
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
