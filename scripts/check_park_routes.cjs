const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
 const dir='artifacts/trials/';
 fs.mkdirSync(dir,{recursive:true});
 const p=await browser.newPage({viewport:{width:1360,height:768}});
 try{
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.log(String(e.stack).slice(0,320))});
  p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))errors.push(r.url())});
  await p.goto(process.argv[2]||'http://127.0.0.1:5188/?observe=1&view=machines',{waitUntil:'domcontentloaded'});
  const park=p.locator('#machinePark');
  await park.locator('output:not(:empty)').waitFor({timeout:95000});
  const click=(k,v)=>park.locator('[data-'+k+'="'+v+'"]').click({timeout:7000});
  const act=k=>click('order',k), tab=k=>click('exhibit',k),view=k=>click('station',k),rate=k=>click('pace',k);
  const wait=s=>p.waitForFunction(t=>document.querySelector('.parkOrder span').textContent.includes(t),s,{timeout:31000});
  const shot=async n=>{await p.waitForTimeout(280);await p.screenshot({path:dir+n+'.jpg',quality:92});console.log(n,await park.locator('output').textContent(),await park.locator('.parkOrder span').textContent())};
  await click('park','routes');await shot('start');
  await act('back');await wait('Для передачи');await act('stop');await act('pass');
  await view('roller');await shot('winch');
  await act('heave');await wait('Удержите');await act('hold');await view('tow');
  await act('ahead');await rate(4);await shot('underway');await view('bay');
  await wait('погасит');await act('stop');await act('secure');await wait('закреплён');await shot('secured');
  await tab('single');await act('cut');await act('port');await act('port');await act('ahead');await rate(4);
  await view('motors');await shot('rudders');await view('pilot');await shot('pilot');
  await wait('Удержите');await act('stop');await act('centre');await wait('Паром у причала');await view('run');await shot('arrival');
  await tab('crane');await shot('stand');await act('sling');await act('up');await wait('Вправо до');
  await act('right');await p.waitForTimeout(960);await shot('lift');await wait('Затормозите');
  await act('stop');await act('down');await wait('Отдайте');await act('unhook');await wait('Лист принят');await shot('accepted');
  await tab('post');await shot('startDeck');await act('send');await act('rotate');await act('hook');await act('down');
  await rate(4);await view('wing');await wait('Круг ведёт');await shot('circuit');
  await view('tail');await wait('Касание');await rate(1);await shot('approach');await view('trap');
  await wait('зацепился');await shot('landing');await wait('Передайте сумку');await view('parcel');
  await act('mail');await wait('Почту принял');await shot('postbag');
  assert.equal(await park.locator('.routeTab.completed').count(),4);
  await p.setViewportSize({width:390,height:844});await tab('tow');await shot('mobile');
  await click('park','routes');await click('park','world');await p.waitForSelector('#obsFly');
  assert.deepEqual(errors,[]);
  console.log('PASS four routes and return to observer');
 }catch(e){await p.screenshot({path:dir+'blocked.jpg'});console.log(await p.locator('#machinePark').innerText());throw e}
 finally{await browser.close()}
})();
