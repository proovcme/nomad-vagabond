// Port-scale simultaneous loads. Fixed groups are the standing services
// of the district. Switched machinery adds its draw only while requested.
export const circuits={home:'Жильё',city:'Город',works:'Промышленность',rail:'Транспорт',guard:'Оборона'};
export const breakers=()=>({home:true,city:true,works:true,rail:true,guard:true});
const standing={
  dover:[['home','Дома на набережной',4],['city','Рынок и водокачка',4],['works','Мастерские',3,'workshops'],['works','Рыбный холодильник',3,'fish'],['works','Пекарня',4,'bakery'],['rail','Причалы и лебёдки',4],['guard','Пост ВНОС',1]],
  mine:[['home','Шахтёрский посёлок',2],['city','Водопровод',2],['works','Драга',5,'mineWorks'],['works','Подъём и вентиляция',5,'pit'],['rail','Погрузка руды',2],['guard','Пост наблюдения',1]],
  rail:[['home','Путейские дома',3],['city','Посёлки и пристани',2],['rail','Блокировка и связь',3],['rail','Станции и стрелки',4],['works','Мастерские депо',4],['rail','Паромная переправа',2],['guard','Караул',1]],
  yard:[['home','Рабочий квартал',3],['city','Водопровод и мол',3],['works','Стекольный завод',6,'glass'],['works','Завод винтов',7,'factory'],['works','Верфь',4,'yard'],['works','Ремонт',2,'repair'],['works','Восточная линия',4,'east'],['rail','Подъездные пути',3],['guard','Форт',1]],
  boulogne:[['home','Городские кварталы',5],['city','Вода и рынок',3],['works','Мельница',4,'flour'],['works','Прокатный стан',4,'mill'],['works','Типография',2,'press'],['works','Ремонтный док',3,'dock'],['rail','Док и станция',4],['guard','Пост ВНОС',1]],
  rig:[['home','Жилые бараки',2],['city','Водопровод',2],['works','Нефтепромысел',6,'oilworks'],['works','Перекачка и резервуары',5,'oilworks'],['rail','Терминал',2],['guard','Караул',1]]
};
export function loads(n,life){
  const id=n.id,on=n.breakers;
  const list=n.loads=[],totals=n.totals=Object.fromEntries(Object.keys(circuits).map(k=>[k,0]));
  let sum=0;
  function add(key,name,kw,site){
    if(!kw)return;
    const demand=!n.off&&on[key]?kw:0;
    list.push({key,name,demand,kw,site});totals[key]+=demand;sum+=demand;
  }
  for(const [key,name,kw,site] of standing[id]){
    // One kW in the legacy municipal group was a fixed pump allowance.
    add(key,name,kw-(n.water&&key==='city'?1:0),site);
  }
  if(n.water)add('city','Водокачка',n.water.demand,'pump/'+id);
  add('city','Теплосеть и подогрев',n.heat.draw,'boiler/'+id);
  add('works','Солнечный привод',life.sun?.draw(id),'gold');
  add('works','Пресс районного цеха',n.press,'press/'+id);
  add('guard','Батарея и прожекторы',n.defence);
  const line=life.logistics?.traction,station=line?.train.stations.find(s=>s.id===id);
  const conversion=station?.request||0,pump=line?.oil.pumping&&line.oil.node===id?3:0;
  add('rail','Тяговая подстанция',conversion,'traction/'+id);add('rail','Наливная эстакада',pump,'traction/'+id);
  const powered=on.rail&&!n.off&&life.grid?.local?.connected('traction/'+id)!==false;
  n.traction=powered?conversion:0;n.pumping=powered?pump:0;
  if(id==='rail'){
    add('rail','Домкраты и лебёдки',life.logistics?.trim?.draw,'stability');
    add('city','Подъёмник Хоннефа',n.lift?3:0,'honnef');
    add('rail','Кемпер',life.logistics?.trials?.[1].load);
    add('rail','Грузовая лебёдка',life.haul?6:0);
  }else if(id==='rig'){
    add('works','Тесла · привод',life.tesla?.drive?4:0,'tesla');
    add('works','Тесла · стенд',life.tesla?.stand.on?8:0,'tesla');
  }else if(id==='dover'){
    add('guard','ПВО Дувра',life.raid?.load);
    add('city','Ярмарка',life.fair?.load,'fair');add('city','Кабаре',life.blanche?.load,'rouge');
  }else if(id==='yard'){
    if(life.rotor?.running&&[4,5].includes(life.rotor.phase))add('works','Испытание винта',7,'factory');
    if(life.glassRun?.phase==='pull')add('works','Вытяжка стекла',life.glassRun.fast?5:3,'glass');
    add('works','Нижний город',life.lower?.load,'lower');
    add('works','Стапель',life.renewal?.ship.job?4:0,'yard');
    add('works','Стройка',life.renewal?.house.job?3:0,'repair');
    add('works','Мостовой кран',life.east?.crane?4:0,'east');
  }else if(id==='boulogne'){
    add('works','Прокат под нагрузкой',life.aval.pressing?6:0,'mill');
    add('works','Варочный котёл',life.victuals?.brew?3:0,'brewery');
  }
  return sum;
}

// A pulse is carried by intact closed feeders. An isolated receiver keeps
// its last contact position even if another island restores its supply.
export function broadcast(grid,lit){
  const heard=new Set();
  if(grid.power('dover','city'))heard.add(grid.byId.dover);
  for(const node of heard)for(const l of node.links){
    if(l.broken||l.open)continue;
    const next=l.a===node?l.b:l.a;
    if(next.online)heard.add(next);
  }
  for(const n of heard)if(n.breakers.city)n.lights.street=lit;
  const missed=grid.nodes.filter(n=>!heard.has(n)||!n.breakers.city);
  grid.signal=(lit?'Включить':'Погасить')+' · '+(missed.length?'нет приёма — '+missed.map(n=>n.name).join(', '):'приняли все районы');
  grid.announce('Actadis · '+grid.signal);
}
