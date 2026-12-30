// Port seconds. Stores hold whole freight lots. A job reserves its materials
// once, then advances only while the yard has access to the component.
const stationNames=['Порт-Авал','Булонь'];
export const facilities={
  house:[
    {id:'frame',label:'Стойки и фермы',cost:{steel:2},time:13,wear:.016,wind:.37},
    {id:'walls',label:'Стены и остекление',cost:{steel:2},time:12,wear:.023,wind:.63},
    {id:'roof',label:'Секции кровли',cost:{steel:2},time:14,wear:.031,wind:1.28},
    {id:'pump',label:'Насос и коллектор',cost:{parts:2},time:11,wear:.062,wind:.18},
  ],
  ship:[
    {id:'keel',label:'Киль и шпангоуты',cost:{steel:3},time:18,wear:.014,wind:.55},
    {id:'skin',label:'Обшивка корпуса',cost:{steel:3},time:16,wear:.052,wind:1.10},
    {id:'drive',label:'Привод и подшипники',cost:{parts:2,fuel:1},time:15,wear:.11,wind:.43},
    {id:'bridge',label:'Рубка и палуба',cost:{steel:1,parts:1},time:10,wear:.028,wind:.76},
  ],
};
export const supplyRecord={
  title:'Снабженец',name:'Судно снабжения «Репер»',length:46,centre:1.6,
  url:'https://www.rmg.co.uk/collections/objects/rmgc-object-67486',
  caption:'Снабженец ремонтной линии Булонь — Порт-Авал. Шпангоуты, грузовой люк и деррик восходят к довоенным каботажным судам. Подъёмная установка разработана для архипелага.',
  actions:{wind:'Дать ход',hold:'Малый ход'},
  rooms:[
    ['Трюм',0,-.78,29,10,'Прокат и машинные узлы идут на поддонах. Лебёдка подаёт груз через центральный люк.'],
    ['Мостик',-14.4,2.1,13,7,'У передних окон стоят штурвал, машинный телеграф и карты подходов.'],
    ['Дизели',14.3,-1.7,15,8,'Кормовые дизели передают тягу на четыре подъёмных винта.']
  ]
};
export const names={house:'Насосная станция',ship:'«Репер»'};
const clamp=n=>Math.min(1,Math.max(0,n));
export const ease=n=>{const t=clamp(n);return t*t*(3-2*t)};
const READY=100;
function asset(plan,condition,work){
  return {work,repair:false,request:null,job:null,parts:plan.map((spec,i)=>({...spec,hp:condition[i],fall:null}))};
}
export function condition(part){
  if(part.hp===null)return 'не смонтирован';
  if(part.hp<=0)return 'разрушен';
  if(part.hp<34)return 'аварийный';
  if(part.hp<70)return 'изношен';
  return 'исправен';
}

export class RepairYard{
  constructor(buildingShip=false){
    this.store={steel:buildingShip?12:6,parts:buildingShip?8:4,fuel:4};
    this.house=asset(facilities.house,[94,null,null,null],true);
    this.ship=asset(facilities.ship,buildingShip?[null,null,null,null]:[96,76,82,92],buildingShip);
    this.voyage={from:0,progress:0,docked:0,mode:'berth',kits:0,drums:0,wood:0,plates:0,arrivals:0,hold:false,issue:''};
    this.time=0;this.previousPosition=0;this.completed=0;
    this.relief=null;this.lastFerry=-1;this.boarding=false;
  }
  safe(id){return this[id].parts.every(p=>p.hp!==null&&p.hp>0)}
  get pumpReady(){return this.house.parts.every(p=>p.hp!==null&&p.hp>0)&&this.house.parts[3].hp>=20}
  get shipAtYard(){return !this.disabled&&this.voyage.mode==='berth'&&this.voyage.from===0}
  get hasSupply(){const s=this.store;return s.steel<=8||s.parts<=5||s.fuel<=5}
  get position(){
    const v=this.voyage;
    return v.from?1-v.progress:v.progress;
  }
  get propSpeed(){
    if(!this.safe('ship'))return 0;
    return this.voyage.mode==='sailing'?.48+.52*this.ship.parts[2].hp/100:0;
  }
  command(key){
    if(key==='hold'){this.voyage.hold=!this.voyage.hold;return}
    const [verb,id]=key.split('-');
    if(id!=='house'&&id!=='ship')return;
    if(verb==='work'){this[id].work=!this[id].work;this[id].suspended=!this[id].work}
    if(verb==='repair'){
      this[id].repair=!this[id].repair;
      if(this[id].repair){this[id].work=true;this[id].suspended=false}
    }
  }
  request(id,key,life){
    const asset=this[id],part=asset.parts.find(p=>p.id===key);
    if(!part||part.hp===null||part.hp>=85||asset.job?.part===part)return false;
    asset.request=key;asset.work=true;
    life.event(names[id]+' · дефектовка у рабочего места — '+part.label.toLowerCase()+'.');
    return true;
  }
  status(id){
    const a=this[id],active=a.job;
    if(id==='ship'&&!this.shipAtYard)return this.routeStatus;
    if(active&&!a.work)return 'Работы приостановлены · '+active.part.label.toLowerCase();
    if(this.closed&&a.work&&this.readyPart(id))return 'Работы укрыты от шквала';
    if(active)return (active.repair?'Ремонт':'Монтаж')+' · '+active.part.label+' · '+Math.floor(100*active.done/active.duration)+' %';
    if(!a.work)return this.readyPart(id)?'Ожидает заказа на работы':'В работе';
    if(this.readyPart(id))return 'Ожидаем материалы';
    return this.safe(id)?'В работе':'Ожидаем безопасный доступ';
  }
  get routeStatus(){
    if(this.disabled)return 'Авария · рейс приостановлен';
    const v=this.voyage;
    if(v.mode==='stranded')return 'Потерян ход · послан буксир';
    if(v.mode==='tow')return 'Буксир ведёт к ремонтному молу';
    if(v.mode==='sailing')return stationNames[v.from]+' → '+stationNames[1-v.from];
    return stationNames[v.from]+(v.issue?' · '+v.issue:'');
  }
  readyPart(id){
    const a=this[id];
    return a.parts.find(p=>p.hp===null||p.hp===0)||
      a.parts.find(p=>p.id===a.request&&p.hp<85)||
      (a.repair?a.parts.find(p=>p.hp<85):null);
  }
  work(id,life,rain){
    const a=this[id];
    if(!a.work||rain>.62||id==='ship'&&!this.shipAtYard)return;
    if(!a.job){
      const part=this.readyPart(id);
      if(!part)return;
      const repair=part.hp>0;
      const source=repair?{[Object.keys(part.cost)[0]]:1}:{...part.cost};
      const useProp=part.id==='drive'&&life.logistics?.quay.props>0;
      if(useProp)source.parts--;
      if(Object.entries(source).some(([kind,lots])=>this.store[kind]<lots))return;
      if(useProp){life.logistics.quay.props--;life.event('«Репер» · винт со склада верфи передан механикам.')}
      for(const [kind,lots] of Object.entries(source))this.store[kind]-=lots;
      a.job={part,repair,done:0,duration:repair?Math.ceil(part.time*.70):part.time};
      life.event(names[id]+' · '+(repair?'ремонт':'монтаж')+' — '+part.label.toLowerCase()+'.');
    }
    const job=a.job;
    if(++job.done<job.duration)return;
    if(a.request===job.part.id)a.request=null;
    job.part.hp=READY;
    job.part.fall=null;
    this.completed++;
    a.job=null;
    life.event(names[id]+' · принято — '+job.part.label.toLowerCase()+'.');
    if(a.parts.every(p=>p.hp>=85)&&a.repair)a.repair=false;
  }
  wear(id,rain,life){
    const a=this[id];
    const loaded=this.voyage.mode==='sailing';
    for(const part of a.parts){
      if(!(part.hp>0)||a.job?.part===part)continue;
      const operation=id==='house'?this.pumpReady:loaded;
      const previous=part.hp;
      part.hp=Math.max(0,part.hp-(operation?part.wear:0)-part.wind*Math.max(0,rain-.36)*2.65);
      if(!part.hp){
        part.fall=this.time;
        if(part===a.parts[0])this.collapse(id,life);
        life.event(names[id]+' · разрушение — '+part.label.toLowerCase()+'.');
      }else if(previous>=34&&part.hp<34){
        life.event(names[id]+' · аварийное состояние — '+part.label.toLowerCase()+'.');
      }
    }
  }
  collapse(id,life){
    const a=this[id];
    for(const part of a.parts.slice(1)){
      if(!(part.hp>0))continue;
      part.hp=0;part.fall=this.time;
    }
    if(a.job){
      life.event(names[id]+' · при обрушении потерян комплект для работ.');
      a.job=null;
    }
  }
  ferry(life){
    const ferry=life.aval;
    if(!ferry)return;
    const {since,from,sailing,arrival}=ferry;
    if(sailing&&from===0&&since!==this.lastFerry&&!this.relief){
      this.lastFerry=since;
      const yard=this.store,port=life.sites.boulogne;
      const onlySteel=!!life.logistics&&yard.parts>=7;
      const metal=(yard.steel<3||yard.parts<2)&&(onlySteel||life.ledger.millParts>2)&&(!life.logistics||life.logistics.pack(onlySteel));
      const fuel=!yard.fuel&&port.fuel>2;
      if(!metal&&!fuel)return;
      if(metal&&!life.logistics)life.ledger.millParts--;
      if(fuel)port.fuel--;
      this.relief={metal,fuel,onlySteel};
      life.event('Паром «Чайка» взял резервный груз для ремонтного мола.');
    }
    if(!this.relief||sailing||from!==1||arrival===null||this.time<arrival+9)return;
    if(this.relief.metal){this.store.steel+=2;if(!this.relief.onlySteel)this.store.parts++}
    if(this.relief.fuel)this.store.fuel++;
    this.relief=null;
    life.event('Ремонтный мол · с парома принят резервный груз.');
  }
  step(life,t){
    this.time=t;
    this.previousPosition=this.position;
    const weather=life.renewalWeather?.(t,this.position)||{dock:0,ship:0,origin:0};
    this.closed=weather.dock>.62;
    this.wear('house',weather.dock,life);
    this.wear('ship',weather.ship,life);
    if(life.logistics?.maintenance&&this.shipAtYard&&!this.ship.suspended&&!this.ship.job&&!this.ship.request){
      const worn=this.ship.parts.find(p=>p.hp!==null&&p.hp<30);
      if(worn)this.request('ship',worn.id,life);
    }
    if(this.disabled){
      if(this.voyage.mode==='berth')this.voyage.docked++;
    }else this.move(life,weather);
    this.ferry(life);
    if(life.grid?.power('yard','works','repair')===false||life.grid?.byId?.yard?.heat?.cold)return;
    this.work('house',life,weather.dock);
    if(!this.disabled)this.work('ship',life,weather.dock);
  }
  move(life,weather){
    const v=this.voyage;
    if(v.mode==='sailing'&&!this.safe('ship')){
      v.mode='stranded';v.rescue=this.time+10;
      life.event('«Репер» потерял ход. Ремонтный мол выслал буксир.');
    }
    if(v.mode==='stranded'){
      if(this.time>=v.rescue){
        // Keep the ship at the same point when the tow reverses course.
        if(v.from===0){v.from=1;v.progress=1-v.progress}
        v.mode='tow';
      }
      return;
    }
    if(v.mode!=='berth'){
      const drive=this.ship.parts[2].hp??0;
      v.progress=clamp(v.progress+(v.mode==='tow'?1/98:(.48+.52*drive/100)/42));
      if(v.progress<1)return;
      v.from=1-v.from;
      v.progress=0;
      v.docked=this.time;
      v.mode='berth';
      v.arrivals++;
      life.event('«Репер» · у причала '+stationNames[v.from]+'.');
      return;
    }
    const age=this.time-v.docked;
    if(v.from===0){
      const needHose=v.drums>0&&!this.pumpReady;
      v.issue=v.kits||v.drums||v.wood?needHose?'Медленная разгрузка ручным насосом':'Разгрузка':
        !this.safe('ship')?'Ожидает восстановления':this.boarding?'Трап занят · отход запрещён':v.hold?'Отход задержан':'У причала ремонтного мола';
      if(age>=5&&age%3===2){
        if(v.wood)life.logistics?.deliverShip(v);
        if(v.kits){
          v.kits--;this.store.steel+=2;if(v.plates)v.plates--;else this.store.parts++;
        }
        if(v.drums&&(this.pumpReady||age%12===5)){
          v.drums--;this.store.fuel++;
          if(needHose)life.event('Ремонтный мол · одна бочка перекачана ручным насосом.');
        }
      }
    }else{
      const ledger=life.ledger,port=life.sites.boulogne;
      v.issue='Приём ремонтных ящиков и топлива';
      if(age>=3&&age%3===0){
        life.logistics?.loadShip(v);
        const roomForSteel=this.store.steel+2*v.kits<11;
        const roomForParts=this.store.parts+v.kits<9;
        if(v.kits<2&&roomForSteel&&!roomForParts&&life.logistics?.pack(true)){
          v.kits++;v.plates++;
        }else if(v.kits<2&&roomForSteel&&roomForParts&&ledger.millParts>2&&(!life.logistics||life.logistics.pack())){
          if(!life.logistics)ledger.millParts--;
          v.kits++;
        }
        if(v.drums<2&&this.store.fuel+v.drums<8&&port.fuel>2){port.fuel--;v.drums++}
      }
    }
    if(age<13||v.hold||v.from===0&&(this.boarding||this.ship.job||this.ship.request||!this.safe('ship')||v.kits||v.drums||v.wood||!this.hasSupply&&!life.logistics?.timberWanted)||v.from===1&&!v.kits&&!v.drums&&!v.wood)return;
    if((v.from?weather.origin:weather.dock)>.50){v.issue='Шквал · ждёт разрешения';return}
    if(v.from===0){
      if(!this.store.fuel){v.issue='Ожидает топливо';return}
      this.store.fuel--;
    }
    v.issue='';v.mode='sailing';
    life.event('«Репер» вышел в '+stationNames[1-v.from]+'.');
  }
}
