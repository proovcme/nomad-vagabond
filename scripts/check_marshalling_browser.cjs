const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
 try{
  const p=await browser.newPage({viewport:{width:1440,height:900}});
  p.setDefaultTimeout(75000);
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
  const url=process.env.NOMAD_URL||'http://127.0.0.1:5188/';
  const tag=process.env.NOMAD_URL?'public-':'test-';
  fs.mkdirSync('artifacts/goods',{recursive:true});
  const knob=k=>p.locator('[data-ops="rr-'+k+'"]');
  const op=k=>knob(k).click(),view=k=>require('./observer_view.cjs')(p,k);
  const speed=n=>p.click('[data-rate="'+n+'"]');
  const expectText=pattern=>p.waitForFunction(s=>new RegExp(s,'i').test(document.querySelector('.focus').innerText),pattern,{timeout:180000});
  const shot=async n=>{
    await p.waitForTimeout(330);
    console.log(n,(await p.locator('.focus').innerText()).split('\n').slice(0,3));
    assert.ok(await p.evaluate(()=>{
      const camera=BABYLON.EngineStore.LastCreatedScene.activeCamera;
      return camera.getTarget().asArray().every(Number.isFinite)&&camera.getViewMatrix().m.every(Number.isFinite);
    }), 'Invalid observer camera at '+n);
    await p.screenshot({path:'artifacts/goods/'+tag+n+'.jpg',quality:90});
  };
  await p.addInitScript(()=>document.addEventListener('webglcontextlost',()=>console.error('Graphics context lost'),true));
  p.on('console',msg=>{
    if(msg.text()==='Graphics context lost')errors.push(msg.text());
    if(msg.type()==='error')console.log(msg.text().slice(0,200));
  });
  await p.goto(url+'?observe=1&quality=medium&view=goods&marshal=1',{waitUntil:'domcontentloaded'});
  await knob('join').waitFor();await speed(0);
  const wait=async (pattern,n=4)=>{await speed(n);await expectText(pattern);await speed(0)};
  await view('goodsbook');await op('traffic');await op('freight-2');await op('hold');
  await op('freight-0');await view('goods');
  await op('orders');await op('car-705');await op('join');
  await wait('Приказ · Закрепить состав');await op('execute');await wait('Приказ · Подать состав');
  await op('execute');await wait('Приказ · Стрелки');await shot('route');
  await op('points');await op('execute');await wait('Приказ · Подойти');
  await view('goodspilot');await op('power');await wait('1[0-5] км/ч',1);await shot('pilot');
  await op('brake');await wait('· 0 км/ч',1);await shot('pilotstop');
  await op('power');await wait('Приказ · Сцепить');await view('goods');await shot('collect');
  await op('orders');await wait('вагонов 1');
  await op('car-705');await op('hose');await op('test');await wait('Проба сорвана');await shot('fault');
  await op('hose');await op('test');await wait('тормоза проверены');await shot('released');
  await op('car-701');await op('position');await op('join');await wait('вагонов 2',16);
  await op('car-705');await op('position');await op('move');await wait('Вытянуть',1);await shot('swap');
  await wait('Бригада ждёт',16);await op('car-701');await op('load');await wait('74 т');
  await op('drop');await wait('вагонов 1',16);await shot('yard');
  await view('goodsbook');await op('traffic');await op('freight-2');await op('priority');
  await shot('traffic');await expectText('Снять приоритет');
  await view('goods');await op('crew');await op('car-701');await op('join');await wait('вагонов 3');
  await view('goodsbook');await op('sheet');await expectText('701 лес');await shot('taken');
  await view('goods');await op('test');await wait('тормоза проверены');await op('hold');
  await speed(16);await expectText('Барфлёр через');await speed(0);await shot('clear');
  await op('freight-0');await shot('other');await op('crew');await speed(16);
  await expectText('ТОВАРНЫЙ № 71 · БАРФЛЁР · III');await speed(0);await shot('meet');
  await view('signalbox');await shot('panel');await op('plan');await shot('curves');
  await op('board-0');await shot('desk');await view('goods');
  if(process.env.FULL){
    await speed(16);await expectText('Обгон ·');await speed(1);
    await expectText('По обгонному пути.*[67]\\d м');await speed(0);await shot('loop');
    await view('goodscab');await shot('loopcab');await view('goods');
    await speed(4);await expectText('тормоза проверены');await speed(0);await shot('returned');
  }
  assert.deepEqual(errors,[]);console.log('PASS sorting, handoff, dispatch, meeting and selected cab');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
