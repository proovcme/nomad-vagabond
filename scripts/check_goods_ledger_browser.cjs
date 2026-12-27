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
    await p.screenshot({path:'artifacts/goods/'+tag+n+'.jpg',quality:90});
  };
  await p.goto(url+'?observe=1&panels=1&quality=medium&view=goods&logistics=1',{waitUntil:'domcontentloaded'});
  const book=p.locator('#obsLedger [data-view="goodsbook"]').filter({hasText:'Накладные'});
  await book.waitFor();
  await p.waitForFunction(()=>document.querySelector('#obsLedger').innerText.match(/701 лес/i));
  await speed(0);await book.scrollIntoViewIfNeeded();
  await shot('economy');await book.click();await knob('connections').waitFor();
  await op('connections');await shot('feeders');
  await p.mouse.click(626,367);await shot('paper-click');await knob('auto').waitFor({timeout:5000});await shot('branch');
  await view('railnet');await view('goods');await shot('main');
  assert.deepEqual(errors,[]);console.log('PASS economy to goods, local route on dispatch paper and return to main line');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
