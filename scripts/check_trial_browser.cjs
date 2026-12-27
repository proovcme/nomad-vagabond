const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
 const p=await browser.newPage({viewport:{width:1440,height:900}});
 p.setDefaultTimeout(75000);
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,480))});
 const url=process.env.NOMAD_URL||'http://127.0.0.1:5188/';
 const tag=process.env.NOMAD_URL?'public-':'test-';
 fs.mkdirSync('artifacts/glide',{recursive:true});
 const knob=k=>p.locator('[data-ops="rr-'+k+'"]');
 const op=k=>knob(k).click(),view=k=>require('./observer_view.cjs')(p,k);
 const speed=n=>p.click('[data-rate="'+n+'"]');
 const islandPositions=()=>p.evaluate(()=>{
   const scene=BABYLON.EngineStore.LastCreatedScene;
   return Array.from({length:7},(_,i)=>scene.getTransformNodeByName('channelHeadland'+i).position.asArray());
 });
 const shot=async n=>{
   await p.waitForTimeout(360);
   console.log(n,(await p.locator('.focus').innerText()).split('\n').slice(0,3));
   assert.ok(await p.evaluate(()=>BABYLON.EngineStore.LastCreatedScene.activeCamera.getViewMatrix().m.every(Number.isFinite)));
   await p.screenshot({path:'artifacts/glide/'+tag+n+'.jpg',quality:92});
 };
 try{
  await p.goto(url+'?observe=1&quality=medium&view=micheline',{waitUntil:'domcontentloaded'});
  await knob('vent').waitFor();await speed(0);await shot('micheline');
  const start=await islandPositions();
  await view('michcut');await shot('michcut');await view('pneurail');await shot('tyres');await view('michcab');await shot('michcab');
  const sound=async key=>{
    await p.evaluate(()=>{
      if(window.countHorns===undefined){
        window.countHorns=0;
        const orig=AudioContext.prototype.createOscillator;
        AudioContext.prototype.createOscillator=function(...a){
          const osc=orig.apply(this,a);
          osc.addEventListener('ended',()=>{if(this.state==='running')window.countHorns++});
          return osc;
        };
      }
      window.countHorns=0;
    });
    if(key)await p.keyboard.press('v');else await p.click('[data-ops="horn"]');
    await p.waitForFunction(()=>window.countHorns>=2,null,{timeout:4200});
  };
  await sound(true);
  for(let i=0;i<4;i++)await op('vent');
  await op('power');await speed(1);
  const state=re=>p.waitForFunction(s=>new RegExp(s,'i').test(document.querySelector('.focus').innerText),re.source,{timeout:20000});
  await state(/низкое давление/);await op('pump');await state(/Тяга · [1-9]/);
  await speed(0);await shot('drive');await op('auto');
  await view('kemper');await shot('kemper');await view('kempcut');await shot('kempcut');await view('kempmagnet');await shot('coils');
  await view('kempcab');await shot('kempcab');await sound(false);
  await op('field');await speed(1);await state(/роликах/);await shot('rollers');
  await op('field');await op('closer');await op('power');await state(/Тяга · [1-9]/);
  await state(/9.0 . 9 мм/);await speed(0);await shot('field');
  await p.setViewportSize({width:430,height:932});await shot('phone');await op('brake');
  await view('railnet');await view('micheline');await shot('phone-car');
  const end=await islandPositions();
  const moved=end.map((pos,i)=>pos.map((v,j)=>v-start[i][j]));
  assert.ok(moved.every(v=>Math.hypot(...v)>.01));
  assert.equal(new Set(moved.map(p=>p.map(x=>x.toFixed(5)).join('/'))).size,3);
  assert.deepEqual(end,await islandPositions());
  await p.setViewportSize({width:1440,height:900});
  await view('railnet');await view('rail');await sound(true);
  await view('railnet');await view('goods');await sound(false);
  await view('railnet');await view('skyrail');await sound(true);
  await op('watch');await op('screw');await op('ease');await state(/М2 · 95%/);
  await op('raise');await state(/М2 · 100%/);await op('watch');
  assert.deepEqual(errors,[]);console.log('PASS both trials, sections, tyre and magnet interlocks, horns');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
