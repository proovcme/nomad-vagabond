// Run against a static server with URL=http://127.0.0.1:5188/ node scripts/review_fleet.cjs
// Registration tests are necessary but do not certify fittings or interiors.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const folder=process.env.REVIEW_DIR||'artifacts/fleet-review';
const url=new URL('src/content/',process.env.URL||'http://127.0.0.1:5188/');
// Picked on the reference images, independent of the model geometry.
// Each row has scan width, projected upper-edge ordinates, and keel ordinates.
// For single-line recognition drawings only the visible upper edge is sampled.
const controls={
  carrier:[1480,[[716,97],[780,96],[811,94]],[[400,139],[522,139],[733,139]]],
  colossus:[1480,[[70,178],[220,180],[510,197],[866,197],[1200,196],[1435,189]],[[650,298],[950,298]]],
  scout:[1480,[[170,237],[350,237],[700,236],[984,231],[1182,223]],[[505,307]]],
  destroyer:[1480,[[128,340],[349,345],[696,345],[1066,314],[1365,307]],[]],
  torpedo_boat:[2600,[[520,642],[953,646],[1330,646],[1787,597],[2093,582]],[]],
  coaster:[1480,[[254,567],[666,601],[800,600],[1040,589],[1185,551]],[[770,718]]],
  tug:[1480,[[227,602],[446,623],[796,637],[1134,636]],[[801,753]]],
  grain_tender:[1200,[[91,228],[320,233],[530,233],[709,222],[909,209]],[[502,336]]],
  cruiser:[1480,[[145,251],[505,251],[733,251],[1112,249],[1358,235]],[[773,340]]]
};
// Nominal boundaries read on the corresponding section or hold plan.
// Index individual spaces by function, never match to the nearest wall.
const spaces={
  carrier:[3,['boiler','motor','dynamo'],[474,535,556,577,637]],
  colossus:[2,['motor','boiler','steam'],[346,422,502,610]],
  scout:[0,['motor','boiler'],[457,525,608,675,757]],
  coaster:[2,['motor','steam','hold'],[344,477,586,645,1107]],
  tug:[2,['motor','steam'],[488,700,1004]],
  grain_tender:[0,['motor','steam','tank'],[304,476,664]],
  cruiser:[0,[],[477,560,659,743,842]]
};
async function measure(page,key,data,layer){
  const [width,crown,keel]=controls[key];
  const {stations,rooms,scale,bounds}=await page.evaluate(async key=>{
    const scene=BABYLON.EngineStore.LastCreatedScene;
    const model=scene.transformNodes.find(n=>n.sectionLines&&n.isEnabled());
    const {layouts}=await import(new URL('src/content/fleetSections.js',document.baseURI));
    return {stations:model.sectionLines.stations,scale:model.scaling.x,rooms:layouts[key],bounds:model.sectionLines.plant};
  },key);
  const xStart=stations[0].x,xEnd=key==='cruiser'?86.8:stations.at(-1).x;
  const span=xEnd-xStart,[lo,hi]=data.ends,k=data.rect[0]/width;
  const px=(hi-lo)/span;
  const samples=[];
  for(const [field,points] of [['yTop',crown],['yKeel',keel]])for(const [x,y] of points){
    const local=layer(data,0).port?xStart+(x*k-lo)/px:xEnd-(x*k-lo)/px;
    const idx=stations.findIndex(s=>s.x>=local);
    assert.ok(idx>0,key+' station '+local);
    const a=stations[idx-1],b=stations[idx];
    const yModel=a[field]+(b[field]-a[field])*(local-a.x)/(b.x-a.x);
    const delta=scale*(yModel-data.datum[1]+(y*k-data.datum[0])/px);
    samples.push({field,x,y,offsetMetres:+delta.toFixed(2)});
  }
  const partitions=[];
  if(spaces[key]){
    const [part,types,abscissas]=spaces[key],info=layer(data,part);
    const [left,right]=info.ends||data.ends;
    const edges=bounds||[...new Set(rooms.filter(r=>types.includes(r[4])).flatMap(r=>r.slice(0,2)))];
    const ordered=edges.slice().sort((a,b)=>b-a);
    const refs=key==='carrier'?[ordered[0],...ordered.slice(2,5),ordered.at(-1)]:
      key==='grain_tender'?[ordered[0],ordered[2],ordered[3]]:ordered;
    assert.equal(refs.length,abscissas.length,key+' partition count');
    abscissas.forEach((x,i)=>{
      const local=xEnd-span*(x*(info.size||data.rect)[0]/width-left)/(right-left);
      partitions.push({part,x,offsetMetres:+((refs[i]-local)*scale).toFixed(2)});
    });
  }
  return {width,samples,partitions};
}

async function review(){
  const {drawings,layer}=await import('../src/content/fleetDrawing.js');
  const {ships}=await import('../src/content/galleryBar.js');
  drawings.cruiser={rect:[2000,1350],ends:[74.5/.78,1499.6/.78],datum:[215.8/.78,10.22],extra:[['Полётная палуба']]};
  async function writeReport(rows){
    const files=new Set(await fs.readdir(folder));
    await fs.writeFile(folder+'/index.html',reportPage(rows,drawings,files));
  }
  if(process.argv.includes('--html')){
    await writeReport(JSON.parse(await fs.readFile(folder+'/registration.json','utf8')));
    return;
  }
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
      const cruiser=key==='cruiser',sheet=drawings[key];
      if(!sheet){
        await p.click('#ship-'+key);
        await p.click('#cut');
        await p.waitForSelector('#tour [data-cmd]');
        assert.equal(await visible('#verify'),false);
        await snapshot(key+'-cut');
        await p.click('#whole');await snapshot(key+'-view');
        continue;
      }
      if(cruiser)await open('cruiser.html#verify');
      else if(key!=='carrier'){
        await p.click('#ship-'+key);
        await p.waitForSelector('#ship-'+key+'[aria-pressed=true]');
        await p.click('#cut');
        await p.click('#verify');
      }
      const img=p.locator(cruiser?'#sheet img':'#blueprint img');
      await img.evaluate(i=>i.decode());
      assert.equal(await visible('#registration'),true,key);
      const dims=await img.evaluate(i=>[i.naturalWidth,i.naturalHeight]);
      assert.deepEqual(dims,sheet.rect.slice(0,2),key+' sheet dimensions');
      const status=['tug','coaster'].includes(key)?'HAER survey':key==='grain_tender'?'published drawing':key==='colossus'?'published reconstruction':
        ['destroyer','torpedo_boat'].includes(key)?'recognition profile':'preliminary design';
      const row={key,name,status,dims,accepted:false};
      report.push(row);
      {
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
      await snapshot(key+'-profile');
      Object.assign(row,await measure(p,key,sheet,layer));
      // Catch scale/orientation regressions without treating alignment as approval.
      for(const sample of [...row.samples,...row.partitions]){
        assert.ok(Math.abs(sample.offsetMetres)<.5,key+' check at x='+sample.x);
      }
      console.log(key,row.samples.map(p=>p.offsetMetres),row.partitions.map(p=>p.offsetMetres));
      {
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
          await p.waitForTimeout(300);
          await img.evaluate(i=>i.decode());
          if(!cruiser){
            const info=layer(sheet,i+1);
            assert.equal(await visible('#station-plan'),info.level!=null);
            assert.deepEqual(await img.evaluate(i=>[i.naturalWidth,i.naturalHeight]),info.size||dims);
            if(info.level!=null)assert.ok(Number(await p.locator('#station-plan').getAttribute('data-bands'))>0);
          }
          assert.equal(await p.evaluate(()=>BABYLON.EngineStore.LastCreatedScene.activeCamera.beta<.001),!layer(sheet,i+1).side);
          await snapshot(key+'-plan-'+(i+1));
        }
      }
      if(sheet.extra?.length)await p.locator('#registration select').selectOption({index:0});
      await p.click('#registration button');
      await p.waitForTimeout(360);
      await snapshot(key+'-cut');
      if(key==='tug'){
        const visiblePods=()=>p.evaluate(()=>BABYLON.EngineStore.LastCreatedScene.transformNodes
          .filter(n=>n.name.startsWith('Sponson ')&&n.isEnabled()).length);
        assert.equal(await visiblePods(),1);
        await p.getByRole('button',{name:'Колесо',exact:true}).click();
        await p.waitForTimeout(1000);
        assert.equal(await visiblePods(),2);
        await snapshot(key+'-wheel');
        await p.locator('#tour button').first().click();
        assert.equal(await visiblePods(),1);
      }
      if(key==='carrier'){
        assert.equal(await p.evaluate(()=>BABYLON.EngineStore.LastCreatedScene.transformNodes.filter(n=>
          /^Hangar bay [0-9]+$/.test(n.name)&&n.getChildMeshes().length).length),8);
        await p.getByRole('button',{name:'Палубный кран'}).click();
        await p.waitForTimeout(1250);
        await snapshot('carrier-crane');
        await p.locator('#tour button').first().click();
      }
      if(['carrier','colossus','cruiser'].includes(key)){
        await p.locator('#tour button').filter({hasText:key==='carrier'?'Цепной ящик':'Форпик'}).first().click();
        await p.waitForTimeout(1100);await snapshot(key+'-bow');
        await p.locator('#tour button').filter({hasText:'Шкиперская'}).last().click();
        await p.waitForTimeout(1100);await snapshot(key+'-aft');
        if(key==='colossus'){
          await p.getByRole('button',{name:'Нижние ярусы'}).click();
          await p.waitForTimeout(1100);await snapshot(key+'-tower');
        }
      }
      if(cruiser)await open('fleet.html?mode=side#cruiser');
      else await p.click('#side');
      await snapshot(key+'-outside');
      await p.click('#whole');await snapshot(key+'-view');
      await p.click('#drawing');
      await p.click('#overlay');
      await p.locator(cruiser?'#sheet img':'#blueprint img').evaluate(i=>i.decode());
      await p.waitForTimeout(cruiser?1200:320);
      if(!cruiser){
        assert.equal(await p.locator('#model').evaluate(node=>getComputedStyle(node).scale.startsWith('-')),key!=='tug',key+' facing');
      }
      await snapshot(key+'-hull');
      if(!cruiser)await p.click('#whole');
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
    await writeReport(report);
    await fs.writeFile(folder+'/registration.json',JSON.stringify(report,null,2)+'\n');
    console.log('PASS gallery registration, cutaway navigation and atlas. Manual review required.');
  }finally{await browser.close()}
}
review().catch(e=>{console.error(e);process.exitCode=1});

function reportPage(rows,drawings,files){
  const summary={
    carrier:'S-584-183. Верхняя палуба, ангар двух высот, трюм. Вспомогательные помещения и разделение генераторных на зоны условны.',
    colossus:'Основа — опубликованная реконструкция N3. На плане корпуса сверены границы машинного и котельных отделений. Башни показаны закрытыми. Полного первичного комплекта планов для проверки отсеков нет.',
    scout:'Эскиз S-511-3, вариант B. Проверьте два разнесённых дымохода, машинные отделения и площадку крана на корме.',
    cruiser:'S-511-4. Совмещение по полётной палубе. Внутренние механизмы показаны в игровой интерпретации.',
    destroyer:'Силуэт Tribal из справочника. По нему можно сравнить мостик и трубы. Планировка помещений остаётся открытой.',
    torpedo_boat:'Силуэт Spica и вид сверху из справочника. Планировка условная. Подводная часть на листе отсутствует.',
    coaster:'Wapama. Профиль, продольный разрез и планы HAER. Рабочий люк сдвинут под береговой кран.',
    tug:'Eppleton Hall. На профиле нос слева, на планах справа. Для обзора машин снято ближнее колесо.',
    grain_tender:'Паровой баркас в 50 футов. Чертёж Нормана Оу и разметка On the Slipway. Положение цистерн в игре упрощено.'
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
<p>Сверка девяти моделей. Ползунок меняет прозрачность чертежа поверх разреза. Виды сверху показывают модель. Цветные полосы на внутренних планах отмечают длину отсеков, их ширина условна. Отклонения от вручную снятых отметок даны в масштабе модели. Они не учитывают погрешность чтения скана. Меблировка, вспомогательные помещения и лётное оборудование реконструированы для игры.</p><p><a href="registration.json">Замеры по точкам</a></p>
<nav>${rows.map(r=>'<a href="#'+r.key+'">'+r.name+'</a>').join('')}</nav>
${rows.map(({name,key,samples,partitions})=>{
 const peak=list=>Math.max(...list.map(p=>Math.abs(p.offsetMetres))).toFixed(2).replace('.',',');
 const d=drawings[key],src=d?.source||'https://www.history.navy.mil/our-collections/photography/numerical-list-of-images/nhhc-series/s-file/S-511-4.html';
 const link=(tag,label)=>'<a href="'+key+'-'+tag+'.jpg">'+label+'</a>';
 const shot=tag=>'<img alt="'+name+'" src="'+key+'-'+tag+'.jpg">';
 return '<article id="'+key+'"><h2>'+name+'</h2><p>'+summary[key]+'</p>'+
 '<small>Отклонение по высоте · до '+peak(samples)+' м. Точек замера — '+samples.length+'. '+(partitions.length?'Отклонение по длине · до '+peak(partitions)+' м. Границ отсеков — '+partitions.length+'.':'На справочном листе нет границ отсеков.')+'</small>'+
 ('<div class="stack">'+shot('model')+shot('source')+'</div><label>Разрез <input type="range" min="0" max="100" value="50" oninput="this.parentNode.previousSibling.lastChild.style.opacity=this.value/100"> Чертёж</label>')+
 link('view','Объём')+link('outside','Профиль')+link('hull','Вид с чертежом')+link('cut','Разрез')+
 (files.has(key+'-game.jpg')?link('game','В игре'):'')+
 (['carrier','colossus','cruiser'].includes(key)?link('bow','Нос')+link('aft','Корма'):'')+(key==='colossus'?link('tower','Рубка'):'')+(key==='tug'?link('wheel','Колесо'):'')+(d?.extra||[]).map(([label],i)=>link('plan-'+(i+1),label)).join('')+(key==='carrier'?link('crane','Кран'):'')+'<a href="'+src+'">Источник ↗</a></article>';
}).join('')}</html>`;
}
