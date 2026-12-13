// Source coordinates are measured on the sheets. Nothing here samples the
// rendered meshes. Registration is uniform, never stretched to hide mismatches.
const oni='https://www.ibiblio.org/hyperwar/USN/ref/ONI/ONI-201/';
export const drawings={
  carrier:{file:'s584-183.jpg',caption:'S-584-183 · 31 января 1923 · эскиз Бюро строительства и ремонта США',
    credit:'Spring Styles · S-584-183',source:'https://shipscribe.com/styles/S-584/images/s-file/s584183c.htm',
    rect:[2475,1095,495,64,1420,246],ends:[503,1384],datum:[144,18.55],
    extra:[['Верхняя палуба',495,258,1411,411,339],['Ангар',495,422,1411,575,504],['Трюм',495,585,1411,748,669]],sheets:[null,null,{level:16},{level:0}]},
  colossus:{file:'https://warshipprojects.com/wp-content/uploads/2017/06/n3_english.png',
    caption:'N3 · 1921 · реконструкция Мацея Ходницкого, 2015',credit:'Maciej Chodnicki · Warship Projects',
    source:'https://warshipprojects.com/2017/09/27/washington-cherry-trees-ii-part-3/',
    rect:[3016,2207,5,12,3005,624],ends:[39,2974],datum:[401,8.22],
    extra:[['Верхняя палуба',10,1110,3002,1552,1339],['План корпуса',10,664,3002,1060,866]],sheets:[null,{ends:[33,2985]},{ends:[33,2985],level:-3}]},
  scout:{file:'s511-03.jpg',caption:'S-511-3 · Wichita, вариант B · 1939',credit:'U.S. Navy · Spring Styles',
    source:'https://www.ibiblio.org/hyperwar/OnlineLibrary/photos/images/s-file/s511-03c.htm',
    rect:[2000,940,128,47,1685,450],ends:[155,1651],datum:[319,5.1],extra:[['Палуба',135,503,1655,714,619]]},
  destroyer:{file:'tribal-profile.webp',caption:'Tribal · профиль из справочника ONI 201-I, лист 8',credit:'U.S. Navy · ONI 201-I',
    source:oni+'ONI-201-I/ONI-201-I.pdf#page=10',rect:[796,227,22,22,780,216],ends:[33,764],datum:[185,3.35]},
  torpedo_boat:{file:'spica-sheet.webp',caption:'Spica · профиль из справочника ONI 202, стр. 56',credit:'U.S. Navy · ONI 202',
    source:'https://www.ibiblio.org/hyperwar/NHC/NewPDFs/USN/ONI%20Recognition%20Manuals%20and%20other%20material/USN%20ONI-202.pdf#page=56',
    rect:[2600,1577,367,112,2248,701],ends:[392,2214],datum:[641,2.64],extra:[['Палуба',365,817,2250,1048,934]],sheets:[null,{ends:[399,2223]}]},
  coaster:{file:'wapama8-2.webp',caption:'Wapama · паровая шхуна · HAER, лист 2',credit:'HAER · Library of Congress',
    source:'https://www.loc.gov/pictures/item/ca1521/',
    rect:[3800,2534,494,359,3380,1911],ends:[559,3317],datum:[1540,1.85],
    extra:[['Главная палуба',383,1541,3320,2192,1886],['Трюм',393,343,3331,957,650],['Продольный разрез',395,1316,3373,2240,1890]],
    sheets:[null,{file:'wapama8-4.webp',size:[3800,2533],ends:[460,3253]},
      {file:'wapama8-4.webp',size:[3800,2533],ends:[436,3290],level:0},
      {file:'wapama8-3.webp',size:[3800,2533],ends:[447,3309],side:true}]},
  tug:{file:'eppleton7-1.webp',caption:'Eppleton Hall · 1914 · HAER, лист 1',credit:'HAER · Library of Congress',
    source:'https://www.nps.gov/safr/learn/historyculture/eppleton-hall.htm',
    rect:[3360,5038,426,691,2898,1740],ends:[440,2880],datum:[1542,0],
    extra:[['Главная палуба',371,103,2902,1034,577],['Трюм',371,1260,2902,1798,1528]],
    sheets:[{port:true},{file:'eppleton7-5.webp',size:[3360,2240],ends:[419,2861]},
      {file:'eppleton7-5.webp',size:[3360,2240],ends:[419,2861],level:0}]},
  grain_tender:{file:'https://ontheslipway.com/wp-content/uploads/2022/10/50ft_01.jpg',
    caption:'50 ft Steam Picket Boat · Норман Оу',credit:'On the Slipway · разметка обводов',
    source:'https://ontheslipway.com/50ft-steam-pinnace/',
    rect:[1200,817,10,9,954,378],ends:[57,929],datum:[283,0],
    extra:[['Палуба',42,398,951,603,504],['Нижний план',42,608,949,804,704]],sheets:[null,null,{level:0}]}
};
// Keep independent origins for separate scans. Each view is scaled uniformly.
export const layer=(data,part)=>data.sheets?.[part]||{};
export const sheetURL=data=>data.file.startsWith('https:')?data.file:'assets/encyclopedia/'+data.file;

export function blueprint(container,key,length){
  const data=drawings[key];
  const profile=data.rect.slice(2);
  const image=document.createElement('img');
  image.alt=data.caption;image.referrerPolicy='no-referrer';
  image.onerror=()=>{if(image.isConnected)document.querySelector('#caption').textContent='Лист не загрузился. Перейдите к публикации по ссылке «Источник».'};
  image.src=sheetURL(data);
  container.replaceChildren(image);
  let prev='';
  return (unit,centerX,centerY,part=0)=>{
    const state=[unit,centerX,centerY,part].join(',');
    if(prev===state)return;
    prev=state;
    const [left,top,right,bottom,axis]=part?data.extra[part-1].slice(1):profile;
    const info=layer(data,part);
    const [W,H]=info.size||data.rect,[stern,bow]=info.ends||data.ends;
    const url=sheetURL(info.file?info:data);
    if(image.getAttribute('src')!==url)image.src=url;
    document.querySelector('#registration a').href=url;
    const scale=unit*length/(bow-stern);
    image.style.width=W*scale+'px';
    image.style.left=centerX-(stern+bow)*.5*scale+'px';
    image.style.top=centerY-(part?(axis??(top+bottom)/2):data.datum[0])*scale+'px';
    image.style.clipPath='inset('+[top/H,(W-right)/W,(H-bottom)/H,left/W].map(v=>100*v+'%').join(' ')+')';
  };
}

// A single control shared by both galleries. The original remains readable
// with its bow to the right, and the cut is viewed from its open side.
export function registration(onChange){
  const div=document.createElement('div');
  div.id='registration';div.hidden=true;
  div.innerHTML='<select aria-label="Лист"></select><label>Чертёж <input type="range" min="0" max="100" value="60"></label><a target="_blank" rel="noopener noreferrer">Лист ↗</a><a target="_blank" rel="noopener noreferrer">Источник ↗</a><button type="button" aria-label="Закрыть сверку">×</button>';
  document.body.append(div);
  const input=div.querySelector('input'),select=div.querySelector('select');
  const [page,source]=div.querySelectorAll('a');
  const set=()=>{
    document.body.style.setProperty('--ink-opacity',input.value/100);
    document.body.style.setProperty('--ship-opacity',1-input.value/100);
  };
  input.oninput=set;select.onchange=()=>onChange(select.selectedIndex);
  div.querySelector('button').onclick=()=>onChange(-1);
  return (data,options=true)=>{
    div.hidden=!data;
    document.body.classList.toggle('checking',!!data);
    if(!data)return;
    set();
    select.replaceChildren(new Option('Профиль'));
    if(options)for(const [name] of data.extra||[])select.add(new Option(name));
    select.hidden=select.length===1;
    page.href=sheetURL(data);source.href=data.source;
  };
}
