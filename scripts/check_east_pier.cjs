const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
  const base=process.argv[2]||'http://127.0.0.1:5188/';
  const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
  const p=await b.newPage({viewport:{width:1360,height:768}});
  const out='artifacts/east-pier/';
  fs.mkdirSync(out,{recursive:true});
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.log(String(e.stack).slice(0,500))});
  p.on('console',m=>{if(m.type()==='error'&&/shader|GL_INVALID|WebGL|compil|effect/i.test(m.text()))errors.push(m.text().slice(0,130))});
  p.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon'))errors.push(r.url())});
  const shot=async n=>{await p.waitForTimeout(240);await p.screenshot({path:out+n+'.jpg',quality:90});console.log(n,await p.locator('.focus span').first().textContent({timeout:1500}).catch(()=>''))};
  const hit=async(k,v)=>p.locator('[data-'+k+'="'+v+'"]:visible').first().click();
  try{
    p.setDefaultTimeout(9000);
    await p.goto(base,{waitUntil:'domcontentloaded'});
    await p.click('#vehicles-btn');await p.locator('#industry-menu:enabled').waitFor({timeout:90000});await p.click('#industry-menu');
    await p.locator('[data-heat]').waitFor({timeout:90000});await shot('start');
    for(const id of ['lingotto','nieder','cable','pickup','westfalen','denge','terminal','turbine','gas','aerostat']){
      await hit('view',id);await shot(id);
      if(id!=='terminal'){
        await hit('east','run');
        if(id==='denge'){await p.locator('[data-az]').press('ArrowRight');assert.equal(await p.locator('[data-az]').inputValue(),'1')}
        await hit('east','run');
      }
      for(const mode of await p.locator('[data-east]').evaluateAll(ls=>ls.map(b=>b.dataset.east).filter(k=>k!=='run'&&k!=='outer'))){
        await hit('east',mode);
        await shot(id+'-'+mode);
      }
    }
    await hit('view','lingotto');await hit('rate','16');await p.waitForTimeout(4000);await hit('rate','0');await shot('production');
    assert.match(await p.locator('.focus span').first().textContent(),/испытано [1-9]/);
    await require('./world_tool.cjs')(p,'#obsBook');await shot('economy');await require('./world_tool.cjs')(p,'#obsBook');
    await p.setViewportSize({width:390,height:844});await shot('phone');await hit('view','denge');await hit('east','first');await shot('phone-inside');
    await hit('view','industry');await hit('view','mill');await shot('return');
    assert.deepEqual(errors,[]);
  }catch(e){console.log(errors.slice(0,5));await p.screenshot({path:out+'error.jpg'});throw e}
  finally{await b.close()}
})()
