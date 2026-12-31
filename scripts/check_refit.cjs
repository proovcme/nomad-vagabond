const {chromium}=require('playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');

(async()=>{
  const {campaignSlot,chapters}=await import('../src/campaign.js');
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
    const btn=k=>p.locator('[data-refit="'+k+'"]').last();
    const click=k=>btn(k).click({timeout:20000});
    const shot=async n=>{
      await p.waitForTimeout(330);
      console.log(n,(await p.locator('#refit article').innerText()).slice(0,145));
      await p.screenshot({path:dir+n+'.jpg',quality:92,timeout:14000});
    };
    const go=async(k,s)=>{
      await p.keyboard.down('g');
      try{await btn(k).waitFor({state:'visible',timeout:84000});await p.waitForTimeout(490)}
      finally{await p.keyboard.up('g')}
      if(s)await shot(s);
      await click(k);await p.waitForTimeout(140);
    };
    const inspect=async name=>{await click('inspect');await shot(name);await click('inspect')};
    const repeat=async(k,n)=>{for(let i=0;i<n;i++)await click(k)};
    await btn('hand').waitFor({timeout:90000});await shot('first');
    await p.keyboard.down('s');await p.waitForTimeout(890);await p.keyboard.up('s');
    await btn('hand').waitFor({state:'detached',timeout:2000});
    await go('hand','radio');await repeat('crank',3);await go('case','case');await go('puller','tools');
    await go('fit','shaft');await repeat('fit',2);
    await go('basket','cradle');await click('brake');await click('brake');
    await btn('mend').waitFor();await shot('repair');await repeat('mend',5);
    await btn('brake').waitFor({state:'detached'});
    await go('line','pump');await repeat('line',2);await click('start');
    await click('pump');
    await p.waitForFunction(()=>parseFloat(document.querySelector('#refit small').textContent.split('/')[2])>2.6);
    for(const i of [1,0,2]){
      await click('pair'+i);
      await p.waitForFunction(i=>parseInt(document.querySelector('[data-refit=pair'+i+']')?.textContent.split(' · ').at(-1))>=150,i);
    }
    await shot('engine');await click('release');
    await btn('next').waitFor({timeout:35000});
    const crossing=async(id,x,z)=>{
      await go('helm');await click('pilot');
      await btn('moor').waitFor({timeout:80000});await shot(id);await click('moor');
      await p.locator('#refit[data-phase=search]').waitFor();
      const until=async(key,axis,to,sign=1)=>{
        await p.keyboard.down(key);
        try{
          await p.waitForFunction(([axis,to,sign])=>sign*(Number(document.querySelector('#refit').dataset[axis])-to)>=0,[axis,to,sign],{timeout:43000});
        }finally{await p.keyboard.up(key)}
      };
      await until('g','z',48);
      if(x<0)await until('d','x',x+.32,-1);
      else if(x>20)await until('a','x',x-.32);
      await until('w','z',z-2.45);await shot('shore-'+id);await click('search');await shot('part-'+id);await click('take');
      await go('install');await p.locator('#refit[data-phase=job]').waitFor();
    };
    await inspect('lift');await click('next');await crossing('signatures',10,78);
    await go('cart');await go('get');await go('plus','lathe');await repeat('plus',2);await click('cut');await inspect('shopdone');await click('next');await crossing('earlycall',-9,65);
    await go('light','deck');await go('plus','beacon');await repeat('plus',4);await click('fly');await inspect('flightdone');await click('next');await crossing('sunforge',29,65);
    await go('read');await go('rivets');await go('get','return');await go('join','truss');await repeat('join',5);await inspect('trussdone');await click('next');await crossing('matches',10,78);
    await go('get');await go('low','winch');await go('high');await go('stack');await go('fit');await repeat('fit',2);await inspect('intake');await click('next');await crossing('friday',-9,65);
    await go('get');await go('plus','pilot');await click('plus');await p.waitForTimeout(2300);await click('mark');
    await repeat('plus',2);await p.waitForTimeout(2300);await click('mark');
    await repeat('minus',3);await p.waitForTimeout(2600);await click('mark');
    await go('open','mail');await inspect('maildone');
    assert.equal(chapters[await p.evaluate(slot=>JSON.parse(localStorage.getItem(slot)).step,campaignSlot)][0],'dover');
    assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('nomad.yard.v1'))),{refit:'hand',signatures:'cart',earlycall:'fly',sunforge:'rivets',matches:'stack',friday:'open'});
    await click('view');await shot('restored');await click('next');
    await p.locator('#dover-convoy-markers').waitFor({timeout:90000});
    assert.deepEqual(errors,[]);
    console.log('PASS foot → six chapters → Dover');
  }catch(e){
    const p=browser.contexts()[0]?.pages()[0];
    if(p){await p.screenshot({path:'artifacts/refit/failure.jpg'});console.log((await p.locator('body').innerText()).slice(-520))}
    throw e;
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
