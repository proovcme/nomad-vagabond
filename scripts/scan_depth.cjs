// Playwright camera sweep. Usage and tolerances in README.md.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const starts=['start-btn','mission-dover-btn','hangar-start-btn','helm-start-btn'];
async function worldViews(){
  const source=await fs.readFile(path.join(__dirname,'../src/main.js'),'utf8');
  const begin=source.indexOf("if (shotMode && worldMode === 'sky') {");
  const end=source.indexOf('} else if (shotMode && world.terrainPlanet)',begin);
  assert(begin>0&&end>begin,'Camera preset block moved');
  const presets=new Set(Array.from(source.slice(begin,end).matchAll(/['"](arch_[a-z0-9_]+)['"]/g),m=>m[1]));
  presets.delete('arch_chart'); // Full-screen map, no 3D inspection view.
  return ['atlas',...starts,...[...presets].sort(),
    'arch_channel:shore=chalk','arch_channel:shore=normandy','arch_wrecks:drift=1',
    'arch_signal_rail:detail=1','arch_channel_rail:detail=1','arch_deck_flak:side=port',
    ...['diver','torpedo','bomber','cargo','attacker'].map(t=>'arch_airframe:airframe='+t),
    ...['feeder','airship','albatross'].map(t=>'arch_airliner:airframe='+t)];
}

async function main(){
  const [base='http://127.0.0.1:5188/',...args]=process.argv.slice(2);
  const shots=args.includes('--world')?await worldViews():args.filter(s=>s!=='--strict');
  if(!shots.length)shots.push('atlas','arch_upper','arch_bays','arch_poster','arch_dover_port','arch_boulogne_port');
  const folder=path.resolve(process.env.DEPTH_OUTPUT||'artifacts/zfight/sweep');
  await fs.mkdir(folder,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
  const summary=[];
  try{
    for(const spec of shots){
      const [shot,params='']=spec.split(':');
      const menu=starts.includes(shot);
      if(!menu)assert.match(spec,/^(atlas|arch_[a-z0-9_]+(:[a-z]+=[a-z0-9_]+)?)$/);
      const atlas=shot==='atlas';
      const url=new URL(atlas?'src/content/cruiser.html':'./',base);
      if(menu)url.search='metrics=1';
      else if(!atlas)url.search=new URLSearchParams({shot,hud:'0',quality:'high',...Object.fromEntries(new URLSearchParams(params))});
      const page=await browser.newPage({viewport:{width:1440,height:840}});
      const errors=[];
      page.on('pageerror',err=>errors.push(err.message));
      await page.goto(url.href,{waitUntil:'domcontentloaded'});
      if(menu){
        await page.click(shot==='mission-dover-btn'||shot==='start-btn'?'#story-btn':'#vehicles-btn');
        if(shot==='mission-dover-btn')await page.click('#journal-btn');
        await page.click('#'+shot);
        await page.waitForFunction(mode=>{
          const s=window.__perfStats?.stage;
          if(mode==='mission-dover-btn')return s==='dover_convoy';
          if(mode==='start-btn')return s==='intro_cutscene'||s==='fog_search';
          return s==='free_flight';
        },shot,{timeout:150000});
      }
      await page.waitForFunction(()=>globalThis.BABYLON?.EngineStore.LastCreatedScene?.getFrameId()>45,null,{timeout:150000});
      if(atlas)await page.locator('#status[hidden]').waitFor({state:'attached'});
      const inspector=page.locator('#depth-inspector');
      async function scan(name){
        await page.waitForTimeout(1000);
        await page.keyboard.press('F8');
        await inspector.locator('#scan').click();
        await inspector.locator('#save:enabled').waitFor({timeout:60000});
        const [download]=await Promise.all([page.waitForEvent('download'),inspector.locator('#save').click()]);
        const file=path.join(folder,name);
        await download.saveAs(file+'.json');
        const result=JSON.parse(await fs.readFile(file+'.json','utf8'));
        assert(result.objects>0&&result.tested>0,'empty frame '+name);
        const {findings}=result;
        if(findings.length){
          await inspector.locator('nav button').first().click();
          if(findings[0].bounds[2]>result.width*.73)await inspector.locator('#side').click();
          await inspector.locator('#all').click();
        }
        await page.screenshot({path:file+'.png'});
        await page.keyboard.press('F8');
        await inspector.waitFor({state:'detached'});
        const sum=exact=>findings.filter(f=>f.exact===exact).reduce((a,b)=>a+b.pixels,0);
        const row={view:name,objects:result.objects,groups:findings.length,overlapPixels:sum(true),riskPixels:sum(false)};
        summary.push(row);console.log(JSON.stringify(row));
        await fs.writeFile(path.join(folder,'summary.json'),JSON.stringify(summary,null,2)+'\n');
      }
      await scan(spec.replace(/[^a-z0-9_]/g,'_'));
      if(atlas){
        await page.click('#whole');
        for(let i=0;i<3;i++){await page.keyboard.press('ArrowUp');await page.keyboard.press('+')}
        await scan('atlas-deck');
        // Grazing incidence reveals coplanar caps on the deck edge.
        await page.click('#whole');
        for(let i=0;i<6;i++){await page.keyboard.press('+');await page.keyboard.press('ArrowLeft')}
        for(let i=0;i<4;i++)await page.keyboard.press('ArrowDown');
        await scan('atlas-side');
        const rooms=page.locator('nav[aria-label="Отсеки"] button');
        for(let i=1;i<await rooms.count();i++){
          await rooms.nth(i).click();
          await scan('atlas-'+i);
        }
      }
      assert.deepEqual(errors,[]);
      await page.close();
    }
  }finally{await browser.close()}
  await writeGallery(folder,summary);
  if(args.includes('--strict')&&summary.some(s=>s.groups))process.exitCode=1;
}
// Standalone, relative links so a sweep can be reviewed offline.
async function writeGallery(folder,summary){
  const sections=[];
  const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  for(const {view} of summary){
    assert.match(view,/^[a-z0-9_-]+$/);
    const {width,height,findings}=JSON.parse(await fs.readFile(path.join(folder,view+'.json'),'utf8'));
    const issues=findings.map(f=>{
      const [x,y,u,v]=f.bounds;
      const style=`left:${100*x/width}%;top:${100*y/height}%;width:${100*(u+1-x)/width}%;height:${100*(v+1-y)/height}%`;
      return `<button class="${f.exact?'red':'amber'}" aria-pressed="false" data-bounds="${style}">
        ${escape([...new Set(f.meshes)].join(' × '))}<small>${f.pixels} пкс · ${f.minGapMm.toFixed(3)} мм</small></button>`;
    });
    sections.push(`<section><div><h2>${view} <a href="${view}.json">JSON ↓</a></h2>
      ${issues.join('')||'<p>Совпадений и рисков в кадре нет</p>'}</div>
      <a class="frame" href="${view}.png"><img loading="lazy" src="${view}.png" width="${width}" height="${height}" alt="${view}"><i hidden></i></a></section>`);
  }
  await fs.writeFile(path.join(folder,'index.html'),`<!doctype html>
<html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Бродяга · Проверка глубины</title>
<style>
*{box-sizing:border-box}body{margin:3vw auto;width:min(94vw,1500px);background:#102831;color:#fff0cc;font:16px/1.45 system-ui}
h1,h2{margin:0}h2{font-size:18px}a{color:#ffcb78;font-size:14px}small{display:block;color:#b1ccd1}
section{display:grid;grid-template-columns: minmax(270px,25%) 1fr;gap:20px;align-items:start;padding:22px 0;border-top:1px solid #809096}
button{color:inherit;background:#183642;border:0;border-left:4px solid var(--key);padding:8px 12px;font:inherit;width:100%;text-align:left;cursor:pointer;margin-top:8px}
.red{--key:#ff325f}.amber{--key:#ffc511}button:hover,button[aria-pressed=true]{background:#295267}
.frame{position:relative}img{width:100%;height:auto;display:block}i{position:absolute;outline:2px solid white;outline-offset:4px;box-shadow:0 0 0 5px #071a25,0 0 0 7px #071a25;pointer-events:none}
@media(max-width:780px){section{grid-template-columns:1fr}}
</style>
<h1>Бродяга · Проверка глубины</h1>
<p>Кадров — ${sections.length}. Красным отмечены совпадения до 0,15 мм, жёлтым — риск из-за точности буфера глубины.
Выберите строку, чтобы обвести участок. Щелчок по снимку откроет оригинал.</p>
${sections.join('\n')}
<script>
for(const section of document.querySelectorAll('section')){
  const marker=section.querySelector('i'),buttons=section.querySelectorAll('button');
  for(const b of buttons)b.onclick=()=>{
    const active=b.getAttribute('aria-pressed')==='true';
    for(const other of buttons)other.setAttribute('aria-pressed',String(!active&&b===other));
    marker.hidden=active;
    marker.style.cssText=b.dataset.bounds;
  };
}
</script></html>`);
}

module.exports={writeGallery,worldViews};
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1});
