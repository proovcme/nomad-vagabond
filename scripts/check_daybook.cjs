const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
 const base=process.env.NOMAD_URL||'http://127.0.0.1:5188/',dir='artifacts/daybook/';
 fs.mkdirSync(dir,{recursive:true});
 const p=await browser.newPage({viewport:{width:1440,height:900}});
 p.setDefaultTimeout(75000);
 const errors=[],start=Date.now(),log=(...a)=>console.log((Date.now()-start)/1000,...a);
 p.on('pageerror',e=>{errors.push(e.message);log(e.message,e.stack.slice(0,320))});
 const click=k=>p.click(k,{timeout:21000}),plate=k=>click('[data-plate="'+k+'"]');
 const press=k=>click('#drawings [data-entry="'+k+'"]');
 const item=k=>click('.bill-index [data-bill="#'+k+'"]');
 const shot=async n=>{
   await p.waitForTimeout(330);log(n,(await p.locator('.dispatch-strip').innerText()).slice(0,100));
   await p.screenshot({path:dir+(process.env.NOMAD_URL?'public-':'')+n+'.jpg',quality:92});
 };
 const wait=text=>p.waitForFunction(t=>document.querySelector('.daybook').innerText.includes(t),text,{timeout:18000});
 try{
   await p.goto(base+'?observe=1&view=waterDesk&plans=water&quality=medium',{waitUntil:'domcontentloaded'});
   await p.waitForSelector('#drawings[open]');await shot('water');
   await press('book');await press('order');await wait('Повтор верен');await shot('sign');await press('sign');
   await wait('исполнено');await wait('Открыть задвижку');await press('plug');await shot('offline');
   assert.ok(await p.isDisabled('[data-entry=ask]'));await press('plug');await press('ask');await wait('Принято');
   await press('relief');await wait('М. Обри');
   const pens=()=>p.locator('.entries tr[data-pen]').evaluateAll(rows=>rows.map(tr=>[tr.dataset.pen,getComputedStyle(tr.cells[0]).fontFamily]));
   const loaded=()=>p.evaluate(async()=>{
     await document.fonts.ready;
     return Array.from(document.fonts).filter(f=>f.status==='loaded').map(f=>f.family.replace(/["']/g,''));
   });
   await loaded();await shot('log');
   assert.ok((await pens()).some(([id,font])=>id==='0'&&font.includes('Marck Script')));
   await press('relief');await wait('Ж. Мартен');
   const fonts=await loaded();
   for(const font of ['Marck Script','Caveat','Bad Script'])assert.ok(fonts.includes(font),font);
   assert.ok((await pens()).some(([id,font])=>id==='1'&&font.includes('Caveat')));
   const numbers=await p.locator('.entries tr[data-pen]').evaluateAll(rows=>rows.map(tr=>Number(tr.cells[0].textContent)));
   assert.ok(numbers.every((n,i)=>!i||numbers[i-1]<n));
   await shot('hands');await press('copy');
   assert.ok((await pens()).every(([,font])=>font.includes('Courier')));
   await press('copy');assert.ok((await pens()).some(([,font])=>font.includes('Bad Script')));
   await plate('industry');await item('wood');await press('book');await press('lots');
   await wait('Л-00');await shot('timber');
   await plate('rail');await press('book');await press('manual');await shot('train');
   await p.waitForSelector('[data-entry^="point-"]',{timeout:92000});await click('[data-entry^="point-"]');
   await shot('plotted');
   await plate('ports');await item('ferry0');await click('.drawing-visits [data-bill=hold]');
   await wait('Повтор верен');await press('sign');await wait('Разрешить отход');await shot('port');
   await plate('defence');await item('sector0');await press('book');await shot('defence');
   await p.setViewportSize({width:390,height:844});
   for(const k of ['water','heat','power','rail','industry','freight','military','ports','signals','defence']){
     await plate(k);await press('book');
     const main=await p.locator('.daybook').innerText();
     assert.doesNotMatch(main,/NaN|undefined|Infinity/);
     assert.ok(await p.locator('#drawings').evaluate(b=>b.scrollWidth<=b.clientWidth+1),k);
     if(['rail','power'].includes(k))await shot('phone-'+k);
   }
   await p.keyboard.press('Escape');
   await p.setViewportSize({width:1440,height:900});
   if(await p.isVisible('#unfoldWatch'))await click('#unfoldWatch');await click('#moreTools');await click('#obsBook');
   await p.waitForSelector('#obsLedger .stocks [data-view=factory]');
   assert.match(await p.locator('#obsLedger aside').innerText(),/Хроника/i);
   await click('#obsLedger .stocks [data-view=factory]');
   await p.waitForTimeout(800);
   assert.deepEqual(errors,[]);log('PASS paper, circuit, order, receipt, handover, plot, harbour, phone');
 }catch(e){await p.screenshot({path:dir+'error.jpg'});throw e}finally{await browser.close()}
})().catch(err=>{console.error(err.stack?.slice(0,790));process.exit(1)});
