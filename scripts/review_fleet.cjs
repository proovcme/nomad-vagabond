// Run against a static server with URL=http://127.0.0.1:5188/ node scripts/review_fleet.cjs
// Registration tests are necessary but do not certify fittings or interiors.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const folder=process.env.REVIEW_DIR||'artifacts/fleet-review';
const url=new URL('src/content/',process.env.URL||'http://127.0.0.1:5188/');
async function review(){
  const {drawings}=await import('../src/content/fleetDrawing.js');
  const {ships}=await import('../src/content/galleryBar.js');
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,
    args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
  try{
    await fs.mkdir(folder,{recursive:true});
    const p=await browser.newPage({viewport:{width:1540,height:910}});
    const errors=[],report=[];
    p.on('pageerror',e=>errors.push(e.message));
    const visible=selector=>p.locator(selector).isVisible();
    const snapshot=async name=>{
      await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
      await p.screenshot({path:folder+'/'+name+'.jpg',quality:94});
    };
    async function open(path){
      await p.goto(new URL(path,url).href);
      await p.waitForSelector('#status[hidden]',{state:'attached',timeout:90000});
    }
    await open('fleet.html?cut&verify#carrier');
    for(const [key,name] of [...ships].sort(([a],[b])=>Number(a==='cruiser')-Number(b==='cruiser'))){
      const cruiser=key==='cruiser',sheet=drawings[key],analog=sheet?.analogue;
      if(cruiser)await open('cruiser.html#verify');
      else if(key!=='carrier'){
        await p.click('#ship-'+key);
        await p.waitForSelector('#ship-'+key+'[aria-pressed=true]');
        await p.click('#cut');
        await p.click('#verify');
      }
      const img=p.locator(cruiser?'#sheet img':'#blueprint img');
      await img.evaluate(i=>i.decode());
      assert.equal(await visible('#registration'),!analog,key);
      const dims=await img.evaluate(i=>[i.naturalWidth,i.naturalHeight]);
      if(sheet)assert.deepEqual(dims,sheet.rect.slice(0,2),key+' sheet dimensions');
      const status=analog?'analogue only':key==='colossus'?'published reconstruction':
        ['destroyer','torpedo_boat'].includes(key)?'recognition profile':'preliminary design';
      const row={key,name,status,dims,accepted:false};
      report.push(row);
      if(!analog){
        const opacity=async value=>{
          await p.locator('#registration input').fill(String(value));
          await p.locator('#registration input').dispatchEvent('input');
        };
        for(const [amount,tag] of [[0,'model'],[100,'source']]){
          await opacity(amount);
          await snapshot(key+'-'+tag);
        }
        await opacity(45);
        assert.equal(await p.locator('#model').evaluate(el=>getComputedStyle(el).opacity),'0.55');
      }
      await snapshot(key+(analog?'-analogue':'-profile'));
      if(analog){
        assert.equal(await visible('#overlay'),false);
      }else if(!cruiser){
        // Independently measured keel ordinates, in the unscaled source scans.
        const keel={carrier:232,colossus:607,scout:414}[key];
        if(keel){
          const {depth,span}=await p.evaluate(()=>{
            const scene=BABYLON.EngineStore.LastCreatedScene;
            const ship=scene.transformNodes.find(n=>n.sectionLines&&n.isEnabled());
            const stations=ship.sectionLines.stations;
            return {depth:Math.min(...stations.map(s=>s.yKeel)),span:stations.at(-1).x-stations[0].x};
          });
          const [pixel,deck]=sheet.datum;
          const projection=pixel+(deck-depth)*(sheet.ends[1]-sheet.ends[0])/span;
          row.keelErrorPx=Number((projection-keel).toFixed(2));
          assert.ok(Math.abs(row.keelErrorPx)<3,key+' keel registration');
        }
        for(const [i] of (sheet.extra||[]).entries()){
          await p.locator('#registration select').selectOption({index:i+1});
          await snapshot(key+'-plan-'+(i+1));
          assert.ok(await p.evaluate(()=>BABYLON.EngineStore.LastCreatedScene.activeCamera.beta<.001));
        }
      }
      if(!analog)await p.click('#registration button');
      else await p.click('#cut');
      await p.waitForTimeout(360);
      await snapshot(key+'-cut');
      if(key==='carrier'){
        await p.getByRole('button',{name:'Палубный кран'}).click();
        await p.waitForTimeout(1250);
        await snapshot('carrier-crane');
        await p.locator('#tour button').first().click();
      }
      console.log(name,status,row.keelErrorPx??'');
    }
    await p.goto(new URL('atlas.html?drawings',url).href);
    await p.waitForSelector('#list button');
    assert.ok(await p.locator('#list button').count()>=17);
    await p.locator('#query').fill('S-511-3');
    assert.ok(await p.locator('#list button').count()>=2);
    await p.getByRole('button',{name:'Редкая техника',exact:true}).click();
    assert.equal(await p.locator('#list button').count(),169);
    await p.getByRole('button',{name:'После 1939',exact:true}).click();
    assert.equal(await p.locator('#list button').count(),5);
    assert.deepEqual(errors,[]);
    await fs.writeFile(folder+'/index.html',reportPage(report,drawings));
    await fs.writeFile(folder+'/registration.json',JSON.stringify(report,null,2)+'\n');
    console.log('PASS gallery registration, cutaway navigation and atlas. Manual review required.');
  }finally{await browser.close()}
}
review().catch(e=>{console.error(e);process.exitCode=1});

function reportPage(rows,drawings){
  const summary={
    carrier:'Профиль, верхняя палуба, ангар и трюм. За краном и рубкой можно следить в разрезе. Оборудование мастерской взято по аналогии с Lexington.',
    colossus:'Основа — опубликованная реконструкция N3. Сравните силуэт надстроек и корму. Полного первичного комплекта планов для проверки отсеков нет.',
    scout:'Эскиз S-511-3, вариант B. Проверьте два разнесённых дымохода, машинные отделения и площадку крана на корме.',
    cruiser:'S-511-4. Совмещение по полётной палубе. Внутренние механизмы показаны в игровой интерпретации.',
    destroyer:'Силуэт Tribal из справочника. По нему можно сравнить мостик и трубы. Планировка помещений остаётся открытой.',
    torpedo_boat:'Силуэт Spica из справочника. Отдельно проверяйте мачты и трубу. Подводная часть на листе отсутствует.',
    coaster:'Рудовоз Vollrath Tham отличается от каботажника St Clement. Для замены найден обмерный комплект шхуны Wapama.',
    tug:'Общий вид деревянного буксира другого размера. Возможная замена с комплектом обмерных листов — Hercules.',
    grain_tender:'Теоретический чертёж другого катера. Для дальнейшей сверки найден архив парового катера Buttercup.'
  };
  return `<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Бродяга · сверка флота</title><style>
body{margin:auto;padding:3vw;background:#f8edcf;color:#173b43;font:17px/1.45 system-ui;max-width:1100px}
h1,h2{line-height:1.04;text-transform:uppercase}h1{font-size:clamp(34px,6vw,82px);margin-bottom:0}
h2{font-size:2em;margin-bottom:8px}article{border-top:2px solid;margin-top:3rem}
a{color:#ab3923;display:inline-block;margin:4px 16px 4px 0;font-weight:650}p{max-width:76ch}
img{display:block;width:100%}.stack{position:relative}.stack img+img{position:absolute;inset:0;opacity:.5}
input{width:55%;accent-color:#ad402e;vertical-align:middle}label{display:flex;justify-content:center;align-items:center;gap:14px}
small{display:block;margin:.7em 0;color:#814331}
</style><h1>Сверка флота</h1>
<p>Рабочие материалы · 9 кораблей. Ползунок меняет прозрачность чертежа поверх разреза. Для судов без собственного листа показан отдельно подписанный аналог.</p>
<nav>${rows.map(r=>'<a href="#'+r.key+'">'+r.name+'</a>').join('')}</nav>
${rows.map(({name,key,keelErrorPx})=>{
 const d=drawings[key],src=d?.source||'https://www.history.navy.mil/our-collections/photography/numerical-list-of-images/nhhc-series/s-file/S-511-4.html';
 const link=(tag,label)=>'<a href="'+key+'-'+tag+'.jpg">'+label+'</a>';
 const shot=tag=>'<img alt="'+name+'" src="'+key+'-'+tag+'.jpg">';
 return '<article id="'+key+'"><h2>'+name+'</h2><p>'+summary[key]+'</p>'+
 (keelErrorPx===undefined?'':'<small>Отклонение нижней отметки киля на исходном листе — '+Math.abs(keelErrorPx).toFixed(2).replace('.',',')+' пикс. Проверена только глубина корпуса.</small>')+
 (d?.analogue?shot('analogue'):'<div class="stack">'+shot('model')+shot('source')+'</div><label>Разрез <input type="range" min="0" max="100" value="50" oninput="this.parentNode.previousSibling.lastChild.style.opacity=this.value/100"> Чертёж</label>')+
 link('cut','Разрез')+(d?.extra||[]).map(([label],i)=>link('plan-'+(i+1),label)).join('')+(key==='carrier'?link('crane','Кран'):'')+'<a href="'+src+'">Источник ↗</a></article>';
}).join('')}</html>`;
}
