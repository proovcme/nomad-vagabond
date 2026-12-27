const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
 const base=process.env.NOMAD_URL||'http://127.0.0.1:5188/',dir='artifacts/trade/';
 fs.mkdirSync(dir,{recursive:true});
 try{
  const p=await browser.newPage({viewport:{width:1440,height:900}});
  p.setDefaultTimeout(75000);
  const errors=[],start=Date.now(),log=(...a)=>console.log((Date.now()-start)/1000,...a);
  p.on('pageerror',e=>{errors.push(e.message);log(e.stack.slice(0,320))});
  const click=k=>p.click(k,{timeout:16000}),plate=k=>click('[data-plate="'+k+'"]');
  const bill=(key,where='')=>click('#drawings '+where+' [data-bill="'+key+'"]');
  const item=k=>bill('#'+k,'.bill-index'),open=()=>click('#obsPlans'),close=()=>p.keyboard.press('Escape');
  const hold=async()=>{
    await bill('hold');
    await click('[data-entry=sign]');
    await p.waitForFunction(()=>!document.querySelector('.dispatch-strip').classList.contains('late'),null,{timeout:16000});
    await click('[data-entry=book]');
  };
  const text=()=>p.locator('.bill-main').innerText();
  const shot=async n=>{
    await p.waitForTimeout(330);log(n,(await text()).slice(0,85));
    assert.doesNotMatch(await text(),/NaN|undefined|Infinity/);
    await p.screenshot({path:dir+(process.env.NOMAD_URL?'public-':'')+n+'.jpg',quality:94});
  };
  await p.goto(base+'?observe=1&view=glass&plans=industry&quality=medium',{waitUntil:'domcontentloaded'});
  await p.waitForSelector('#drawings[open]');await shot('glass');
  assert.match(await text(),/Сент-Клер/i);
  await item('slip');await bill('#rolling','.bill-main');assert.match(await text(),/Правка листа/);
  await item('steel');await shot('mill');
  await plate('military');await shot('military');await bill('#shop0','.bill-main');
  assert.match(await text(),/Сборочный арсенал/);await shot('arsenal');
  await bill('lorry4','.bill-buttons');await shot('lorry');
  await plate('military');await item('post4');await bill('/fort-4');
  await p.waitForFunction(()=>/Аргус/.test(document.querySelector('.focus h2').textContent),null,{timeout:9000});
  await open();assert.match(await text(),/Аргус/);
  await item('aa2');await bill('/sectors-2');await p.waitForSelector('.watch [data-district="pick-2"][aria-pressed=true]',{timeout:8000});
  await open();assert.match(await text(),/КП 03/);
  await plate('freight');await item('freight0');await shot('rail');await item('convoy');await shot('convoy');
  await plate('ports');await item('reper0');await hold();
  assert.match(await p.locator('.drawing-visits').innerText(),/Разрешить отход/);
  await shot('mole');await hold();
  await item('ferry0');await hold();await bill('letter');await shot('note');
  await bill('consign');await shot('sent');assert.match(await text(),/Сдан на пристань/);
  await bill('letter');await hold();await close();
  await click('[data-rate="16"]');await open();await plate('freight');await bill('letter');
  await p.waitForFunction(()=>document.querySelector('.bill-main').textContent.includes('четвёртую тарелку'),null,{timeout:65000});
  await shot('received');await close();await click('[data-rate="1"]');await open();
  await p.setViewportSize({width:390,height:844});await plate('industry');
  const area=p.locator('#drawings select');
  for(const key of ['industry','freight','military','ports','signals','defence']){
    await plate(key);
    const entries=await area.locator('option').evaluateAll(all=>all.map(x=>x.value));
    assert.ok(entries.length&&entries.every(Boolean),key);
    assert.equal(new Set(entries).size,entries.length,key);
    for(const entry of entries){
      await area.selectOption(entry);
      const html=await text();
      assert.ok(html.trim(),entry);
      assert.doesNotMatch(html,/NaN|undefined|Infinity/);
      assert.ok(await p.locator('#drawings').evaluate(b=>b.scrollWidth<=b.clientWidth+1),entry+' width');
    }
  }
  await plate('ports');await area.selectOption('ferry1');await shot('phone');await bill('letter');await shot('phone-note');
  await plate('water');assert.ok(await area.inputValue());await plate('industry');await area.selectOption('glass');
  await p.setViewportSize({width:1440,height:900});await bill('/glass');await open();assert.match(await text(),/Сент-Клер/i);
  await plate('ports');await item('reper0');await bill('/supply');
  await p.waitForTimeout(650);await shot('supply');await open();await plate('freight');await item('ferry');await bill('/ferry');
  await p.waitForTimeout(700);await shot('ferry');
  assert.deepEqual(errors,[]);
  log('PASS all registers, visits, orders, receipt and narrow layout');
 }finally{await browser.close()}
})().catch(err=>{console.error(err.stack?.slice(0,750));process.exit(1)});
