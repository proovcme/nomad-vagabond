// Port-scale simultaneous loads. Fixed groups are the standing services
// of the district. Switched machinery adds its draw only while requested.
export const circuits={home:'Жильё',city:'Город',works:'Промышленность',rail:'Транспорт',guard:'Оборона'};
export const breakers=()=>({home:true,city:true,works:true,rail:true,guard:true});
const standing={
  dover:[['home','Дома на набережной',4],['city','Рынок и водокачка',4],['works','Мастерские',6],['works','Пекарня',4],['rail','Причалы и лебёдки',4],['guard','Пост ВНОС',1]],
  mine:[['home','Шахтёрский посёлок',2],['city','Водопровод',2],['works','Драга',5],['works','Подъём и вентиляция',5],['rail','Погрузка руды',2],['guard','Пост наблюдения',1]],
  rail:[['home','Путейские дома',3],['city','Посёлки и пристани',2],['rail','Блокировка и связь',3],['rail','Станции и стрелки',4],['works','Мастерские депо',4],['rail','Паромная переправа',2],['guard','Караул',1]],
  yard:[['home','Рабочий квартал',3],['city','Водопровод и мол',3],['works','Стекольный завод',6],['works','Завод винтов',7],['works','Верфь и ремонт',6],['works','Восточная линия',4],['rail','Подъездные пути',3],['guard','Форт',1]],
  boulogne:[['home','Городские кварталы',5],['city','Вода и рынок',3],['works','Мельница',4],['works','Прокатный стан',4],['works','Типография',2],['works','Рыбный холодильник',3],['rail','Док и станция',4],['guard','Пост ВНОС',1]],
  rig:[['home','Жилые бараки',2],['city','Водопровод',2],['works','Нефтепромысел',6],['works','Перекачка и резервуары',5],['rail','Терминал',2],['guard','Караул',1]]
};
export function loads(n,life){
  const id=n.id,on=n.breakers;
  const list=n.loads=[],totals=n.totals=Object.fromEntries(Object.keys(circuits).map(k=>[k,0]));
  let sum=0;
  function add(key,name,kw){
    if(!kw)return;
    const demand=!n.off&&on[key]?kw:0;
    list.push({key,name,demand,kw});totals[key]+=demand;sum+=demand;
  }
  for(const [key,name,kw] of standing[id])add(key,name,kw);
  add('city','Теплосеть и подогрев',n.heat.draw);
  add('works','Солнечный привод',life.sun?.draw(id));
  add('works','Пресс районного цеха',n.press);
  add('guard','Батарея и прожекторы',n.defence);
  const line=life.logistics?.traction,station=line?.train.stations.find(s=>s.id===id);
  const conversion=station?.request||0,pump=line?.oil.pumping&&line.oil.node===id?3:0;
  add('rail','Тяговая подстанция',conversion);add('rail','Наливная эстакада',pump);
  n.traction=on.rail&&!n.off?conversion:0;n.pumping=on.rail&&!n.off?pump:0;
  if(id==='rail'){
    add('city','Подъёмник Хоннефа',n.lift?3:0);
    add('rail','Кемпер',life.logistics?.trials?.[1].load);
    add('rail','Грузовая лебёдка',life.haul?6:0);
  }else if(id==='rig'){
    add('works','Тесла · привод',life.tesla?.drive?4:0);
    add('works','Тесла · стенд',life.tesla?.stand.on?8:0);
  }else if(id==='dover'){
    add('guard','ПВО Дувра',life.raid?.load);
    add('city','Ярмарка',life.fair?.load);add('city','Кабаре',life.blanche?.load);
  }else if(id==='yard'){
    if(life.rotor?.running&&[4,5].includes(life.rotor.phase))add('works','Испытание винта',7);
    if(life.glassRun?.phase==='pull')add('works','Вытяжка стекла',life.glassRun.fast?5:3);
    add('works','Нижний город',life.lower?.load);
    add('works','Стапель',life.renewal?.ship.job?4:0);
    add('works','Стройка',life.renewal?.house.job?3:0);
    add('works','Мостовой кран',life.east?.crane?4:0);
  }else if(id==='boulogne'){
    add('works','Прокат под нагрузкой',life.aval.pressing?6:0);
    add('works','Варочный котёл',life.victuals?.brew?3:0);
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
