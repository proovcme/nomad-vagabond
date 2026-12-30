const {chromium}=require('playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');

(async()=>{
  const browser=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
  const p=await browser.newPage({viewport:{width:1440,height:900}});
  p.setDefaultTimeout(95000);
  const url=process.env.NOMAD_URL||'http://127.0.0.1:5188/';
  const dir='artifacts/navy/',kind=process.env.A||'sink';
  fs.mkdirSync(dir,{recursive:true});
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message,e.stack?.slice(0,200))});
  const war=k=>p.locator('.watch [data-war="'+k+'"]').click();
  const speed=n=>p.locator('[data-rate="'+n+'"]').first().evaluate(e=>e.click());
  const wait=s=>p.waitForFunction(s=>new RegExp(s,'i').test(document.querySelector('.focus')?.innerText),s);
  const read=()=>p.locator('.focus').innerText({timeout:5000});
  async function shot(n){
    const text=await read();
    console.log(n,text.replaceAll('\n',' ').slice(0,225));
    await p.screenshot({path:dir+kind+'-'+n+'.jpg',quality:92,timeout:12000});
    return text;
  }
  try{
    await p.goto(new URL('?observe=1&view=civil&quality=medium',url).href,{waitUntil:'domcontentloaded',timeout:145000});
    await p.waitForSelector('[data-war=civilRaid]');await shot('init');
    if(process.env.ADDRESS){
      const ids=await p.locator('.civil-address option').evaluateAll(opts=>opts.map(v=>v.value).filter(Boolean));
      console.log('Registered addresses',ids.length);
      for(const key of ['hotel','village/','nord/','landing','masters/'])assert.ok(ids.some(id=>id.startsWith(key)));
      const address=ids.find(id=>id.startsWith(process.env.ADDRESS));
      assert.ok(address);
      await p.selectOption('.civil-address',address);
      await p.waitForTimeout(800);await shot('place');
      await war('civilRaid');await speed(4);await wait('до цели');
      await wait('Тушение|отбой');await speed(1);
      assert.match(await shot('hit'),/В укрытии/);
      await speed(4);await wait('Ремонт ·');await p.waitForTimeout(4800);await shot('repair');
      await wait('Пост гражданской обороны');await shot('back');
    }else{

      const index=Number(process.env.SHIP||(kind==='sink'?1:3));
      for(let i=0;i<index;i++){await war('civil:navy');await p.waitForTimeout(360)}
      if(kind==='sink')await war('civil:ship-watch');
      await shot('place');
      await war('civilRaid');await speed(4);await wait('до цели');await shot('watch');
      await wait('Падение|живучесть|огонь|отбой');await speed(1);
      assert.match(await shot('hit'),/Тяга/);
      if(kind==='sink'){
        await war('civil:ship-boats'); await war('civil:ship-tug');await p.waitForTimeout(2900);await shot('boats');
        await p.waitForTimeout(5400);await shot('fall');
        await wait('Под облаками');await shot('lost');
        await wait('Спасены [1-9]');await shot('rescue');
        await speed(4);await wait('В шлюпках 0');
        const end=await shot('end');
        assert.match(end,/Спасены [1-9]/);
      }else{
        await p.waitForTimeout(4400);await shot('battle');
        await speed(4);await wait('Ремонт ·');await shot('repair');await wait('В строю');await shot('back');
      }
    }
    await speed(0);
    assert.deepEqual(errors,[]);
    console.log('PASS civil defence · '+kind);
  }catch(e){await shot('error').catch(()=>{});throw e}finally{await browser.close()}
})();
