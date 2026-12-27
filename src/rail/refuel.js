// Consumables travel in lots. The service crew reserves the contents on
// dispatch. Once at the engine only the amount pumped enters its tank.
const units={diesel:'л',petrol:'л',coal:'кг',water:'л'};
const names={diesel:'Солярка',petrol:'Бензин',coal:'Уголь',water:'Вода'};
const action={diesel:'Принять солярку',petrol:'Принять бензин',water:'Набрать воду',coal:'Загрузить уголь'};
const rate={diesel:8,petrol:4,coal:20,water:110};
const lots={coal:500,water:1000};
const commodities=Object.keys(lots);
const limits={bus:{petrol:48},steam:{coal:520,water:3200},diesel:{diesel:380},shunt:{diesel:136},railcar:{diesel:210},prop:{petrol:150}};
export class RailDepot {
  constructor(chain){
    this.chain=chain;
    this.store={diesel:200,petrol:40,coal:500,water:2000};
    this.engines=[];this.pending={};
  }
  engine(kind){
    const tank=new Tank(this,kind);
    this.engines.push(tank);return tank;
  }
  restock(key,h){
    const c=this.chain,w=c.life.water;
    const lot=lots[key];
    const job=this.pending[key];
    if(job){
      job.left-=h;
      if(job.left<=0){
        this.store[key]+=lot;delete this.pending[key];
        c.record('Экипировка · '+names[key]+' +'+lot+' '+units[key]);
      }
    }else if(this.store[key]<lot*.4){
      if(key==='coal'){
        if(c.valley.coal<2)return;
        c.valley.coal--;
      }else if(key==='water'){
        const district=c.life.grid?.byId?.rail?.water;
        if(!district?.reserve()){
          if(!w||w.volume<=3)return;
          w.volume--;
        }
      }
      this.pending[key]={left:key==='water'?9:22};
    }
  }
  step(h){
    for(const key of commodities)this.restock(key,h);
    if(this.chain.life.grid?.power('rail')!==false)for(const tank of this.engines)tank.service(h);
  }
}
class Tank {
  constructor(depot,kind){
    this.depot=depot;this.kind=kind;
    this.cap=limits[kind];
    if(kind==='bus')this.can=0;
    this.keys=Object.keys(this.cap);
    this.level={};this.burn={};this.spent={};
    for(const k of this.keys){this.level[k]=this.cap[k]*.78;this.spent[k]=this.burn[k]=0}
    this.station=false;this.still=false;this.busy=false;this.auto=true;
    this.manual=false;this.note='';this.timer=0;this.closed=false;
  }
  get stockroom(){
    return this.kind==='bus'?{petrol:this.can+20*this.depot.chain.petrol}:this.depot.store;
  }
  get empty(){return this.keys.some(k=>this.level[k]<=0)}
  get blocked(){return this.busy||this.empty}
  threshold(k){return this.kind==='bus'?28:this.cap[k]*.24}
  get low(){return this.keys.some(k=>this.level[k]<this.threshold(k))}
  get stock(){
    return this.keys.map(k=>names[k]+' '+this.level[k].toFixed(1)+' / '+this.cap[k]+' '+units[k]).join(' · ');
  }
  get status(){
    if(this.depot.chain.life.grid?.power('rail')===false)return 'Нет питания · транспорт Северной дороги';
    if(this.busy){
      if(this.wait>0)return (this.station?(this.key==='coal'?'Подвод тележки':'Подвод рукава'):'Выезд бригады')+' · '+Math.ceil(this.wait)+' с';
      return 'Экипировка · '+names[this.key]+' · осталось '+Math.ceil(this.left)+' '+units[this.key];
    }
    return this.note||(this.empty?(this.still?'Нет запаса · вызовите бригаду':'Нет тяги · торможение'):
      this.station?'У колонки':this.still?'Стоянка на перегоне':'Расход '+this.keys.map(k=>Math.round(this.burn[k]*3600)+' '+units[k]+'/ч').join(' · '));
  }
  say(s){this.note=s;this.timer=3}
  request(k){
    if(this.depot.chain.life.grid?.power('rail')===false)return;
    if(this.busy||!this.keys.includes(k))return;
    if(!this.still||this.closed){this.say('Остановитесь вне зоны манёвров и парома');return}
    const need=this.cap[k]-this.level[k],store=this.stockroom;
    if(need<.01){this.say('Заполнено');return}
    if(!store[k]){this.say('Нет на складе · '+names[k]);return}
    this.left=Math.min(need,store[k],this.station?Infinity:this.cap[k]*.2);
    if(this.kind==='bus'){
      while(this.can<this.left&&this.depot.chain.petrol){this.depot.chain.petrol--;this.can+=20}
      this.can-=this.left;
    }else store[k]-=this.left;
    this.key=k;this.wait=this.station?1.5:18;
    this.busy=true;this.note='';
  }
  sample(h,speed,power,station,load=0,closed=false,flow=null){
    this.still=speed<.001;this.station=station;this.closed=closed;
    const work=(power?1:0)+speed*.025+load*.006;
    const fuel=flow??(this.kind==='steam'?(this.still?18:48+234*work):
      this.kind==='diesel'?7+107*work:this.kind==='shunt'?3+31*work:4+44*work);
    const running=!this.busy&&!this.empty;
    for(const k of this.keys){
      this.burn[k]=running?fuel*(k==='water'?6.1:1)/3600:0;
      const used=Math.min(this.level[k],h*this.burn[k]);
      this.level[k]-=used;this.spent[k]+=used;
    }
  }
  service(h){
    if((this.timer-=h)<=0)this.note='';
    if(!this.busy){
      if(!this.still||this.closed||!this.auto||(!this.station&&!this.empty))return;
      const key=this.keys.find(k=>this.level[k]<this.threshold(k)&&this.stockroom[k]>0);
      if(key)this.request(key);
      return;
    }
    if(this.wait>0){this.wait-=h;return}
    const k=this.key,n=Math.min(this.left,h*rate[k]);
    this.level[k]+=n;this.left-=n;
    if(!this.left){this.busy=false;this.say(k==='coal'?'Уголь принят':'Готово · рукав убран')}
  }
}

export function fuelPanel(tank,raw,button,view){
  const b=(id,label)=>button('rr-'+id,label);
  if(!tank)return raw;
  const open=b('supply',tank.busy?'Идёт экипировка':tank.empty?'Нет топлива':tank.low?'Малый запас':'Экипировка');
  if(!tank.manual){
    if(tank.blocked)raw[1]=tank.status;
    raw[3]+=open;return raw;
  }
  const store=tank.stockroom;
  const buttons=tank.keys.map(k=>b('fill-'+k,(tank.station?action[k]:'Подвоз · '+names[k])+' · '+Math.floor(store[k])+' '+units[k])).join('');
  return ['Экипировка · '+raw[0],tank.status,tank.stock,
    (tank.busy?'':buttons)+b('topup',tank.auto?'Автозаправка · вкл':'Автозаправка · выкл')+
    (view&&tank.kind!=='bus'&&tank.kind!=='steam'?view('oiltrain','За цистернами'):'')+b('brake','Тормоз')+b('supply','К управлению')];
}

export function attachDepot(chain,fleet,yards,routes,picardy,bus){
  const depot=chain.depot=new RailDepot(chain);
  const trains=[...chain.north.trains,...fleet];
  for(const d of trains)d.tank=depot.engine(d.passenger?'railcar':'diesel');
  for(const {r} of yards)r.tank=depot.engine('shunt');
  for(const {d,prop} of routes){
    d.tank=depot.engine(prop?'prop':d.passenger?'railcar':'steam');trains.push(d);
  }
  const press=chain.life.press;
  const tender=press.tank=depot.engine('steam');
  bus.tank=depot.engine('bus');
  bus.tank.level.petrol=bus.fuel=33;
  function step(h,t){
    for(const d of trains){
      const onDeck=d.ferry?.carried===d;
      const maneuver=d.turn||d.yard;
      const speed=maneuver?Math.abs(d.turn?.v||d.yard?.drive?.v||0):d.speed;
      d.tank.sample(h,speed,!onDeck&&(d.mode==='power'&&!d.at||maneuver&&speed>0),
        d.at,d.passenger?d.riders*.08:d.mass||0,onDeck||!!maneuver||!!d.task,
        onDeck||d.task&&!speed?0:null);
      if(d.tank.empty&&d.task&&!onDeck){
        // A stranded shunt stops its task clock and takes line relief.
        d.tank.closed=false;d.tank.still=true;d.tank.station=false;
      }
    }
    for(const {r} of yards)r.tank.sample(h,r.v,r.mode==='power',!r.v,12*r.count);
    const d=press.drive;
    const time=(press.trainTime(t)+picardy.phase)%press.half;
    const at=d?!!d.wait:time<=5;
    const v=d?d.speed:at||press.stopped?0:(picardy.to-picardy.from)*Math.PI*Math.sin((time-5)*Math.PI/picardy.run)/(2*picardy.run);
    tender.sample(h,v,!at&&!press.stopped&&(d?d.mode==='power':time<5+picardy.run/2),at,(press.wagon||0)*12);
    bus.tank.sample(h,bus.speed,bus.mode==='power'&&!bus.at,bus.at&&bus.idx===1,0,false,bus.flow);
    depot.step(h);
    bus.fuel=bus.tank.level.petrol;
  }
  return {depot,step};
}
