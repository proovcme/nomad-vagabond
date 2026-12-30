import {Runaround} from './runaround.js';
import {advanceYard,controlYard,marshal,roadName,throat,limit} from './marshalling.js';
import {air,trial,trials,advanceFreight,gross} from './brakes.js';
import {Service} from './dispatch.js';
import {printTime} from './block.js';
import {circuitFault,ring} from './circuit.js';

// The five stations share a wagon register. A wagon is either in one
// ordered consist (engine first) or on one numbered stand in a yard.
export const loads={wood:'лес',parts:'запчасти',wine:'вино',ore:'руда',food:'пайки'};
const tare=[9,10,11,12];
const times=[
  [[55,238,518,684,984],[1855,1598,1438,1140,984]],
  [[1050,1138,1418,1584,1883],[1050,960,838,220,83]],
  [[55,538,668,777,1284],[1995,1855,1738,1495,1284]]
];
const ops={join:'Подать и сцепить',drop:'Отцепить и убрать',move:'Переставить',turn:'Обгон локомотива',
  load:'Загрузить',empty:'Выгрузить',test:'Проба тормозов'};
const duration={turn:0,load:3.5,empty:3.5,test:8};
const expressConflict=(line,b)=>line.trains.find(t=>t.at&&line.block(t)===b&&
  !t.hold&&['calling','offered'].includes(t.phase));
function wagon(id,home,station,stand,service){
  const type=({701:'платформа',702:'полувагон',703:'крытый',704:'рудный',705:'платформа',706:'крытый',707:'полувагон',708:'рудный',709:'платформа',710:'цистерна'})[id];
  return {...air(),type,home,id,station,stand,service,tare:tare[home],qty:0,kind:'',to:null,lot:0};
}
export function goodsFleet(line,chain){
  const first=new Goods(line,chain);
  const relief=new Goods(line,chain,1),fast=new Goods(line,chain,2);
  first.wagons.push(wagon(705,0,0,1,-1),wagon(706,0,0,3,-1));
  relief.index=4;relief.dir=relief.side=-1;relief.x=relief.here.x;relief.number=74;
  for(const [g,id,homes] of [[relief,707,[1,3]],[fast,709,[0,2]]]){
    homes.forEach((home,i)=>{
      const w=wagon(id+i,home,null,null,g.slot);
      first.wagons.push(w);g.train.push(w);
    });
  }
  first.connectYards();
  for(const g of line.freights)line.register?.enter(g,'стоит');
  return line.freights;
}

export const dateOfRun=t=>'Д'+(1+Math.floor((480+2*t+1e-6)/1440))+' '+printTime(t);
export function cargoName(w){
  return w.qty?loads[w.kind]+' × '+w.qty:'порожний';
}
export class Goods extends Service{
  constructor(line,chain,slot=0){
    super(line.stops,{limit:18});
    this.line=line;this.chain=chain;
    this.slot=slot;this.lane=slot;this.arrival=slot;this.side=1;
    this.orders=false;this.slow=false;Object.assign(this,air());
    this.train=[];this.selected=null;this.insert=null;
    if(!slot){
      line.freights=[];line.goods=chain.goods=this;
      this.wagons=tare.map((t,i)=>wagon(701+i,i,i,2,0));
    }else this.wagons=line.goods.wagons;
    line.freights.push(this);
    this.round=0;this.number=71+slot*2;this.authority=false;this.section=null;
    this.crew=true;this.task=null;this.checked=false;this.request=0;this.offset=0;
    this.sequence=0;this.delivered={wood:0,parts:0,wine:0,ore:0,food:0};
    this.docket=[];this.delay=0;this.notice='';
    this.served=new Set();
  }
  // At Barfleur and Dieppe the high line can only reach the transfer shed.
  // Moyse moves the actual lots from warehouse I to II alongside the mail.
  connectYards(){
    this.chain.yards.forEach(({r},i)=>{
      const kind=i?'ore':'wood';
      const source=i?this.chain.life.press:this.chain.line[1],key=i?'pit':'wood';
      r.industry=loads[kind];r.ready=0;r.pending=0;r.booked=i?172:12;
      const mail=r.available;
      r.available=()=>mail()+Math.min(2-r.pending-r.ready,source[key]);
      r.collect=c=>{
        if(c.branch||c.x<69||c.lot||r.ready+r.pending>=2||!source[key])return;
        if(!c.full)c.bag=false;
        source[key]--;
        if(kind==='wood')this.chain.timber.pass(source,c,1,source[key],'Moyse');
        r.pending++;c.lot=kind;c.full=true;
      };
      r.release=c=>{
        if(!c.lot)return;
        if(c.lot==='wood')this.chain.timber.pass(c,r,1,0,'Барфлёр · III');
        c.lot=null;r.pending--;r.ready++;
        this.chain.record(this.stops[1+2*i].name+' · Moyse подал на III · '+loads[kind]);
      };
    });
  }
  get track(){return roadName(this.lane)}
  get destination(){return roadName(this.arrival)}
  get yard(){return this.task?.yard}
  get gauge(){return 'ТМ '+this.pipe.toFixed(1)+' → '+(this.train.at(-1)||this).pipe.toFixed(1)+' бар'}
  get count(){return this.train.length}
  get parked(){return this.wagons.filter(w=>w.station===this.index)}
  get chosen(){return this.wagons.find(w=>w.id===this.selected&&(w.station===this.index||this.train.includes(w)))}
  get turning(){return this.side!==this.dir&&this.count>0}
  get turn(){return this.task?.turn}
  get turnStage(){
    const t=this.turn;
    return t.label+(t.key==='drive'?' · '+Math.round(t.remaining)+' м · '+(3.6*t.v).toFixed(1)+' км/ч':'');
  }
  get crane(){return this.line.freights.find(t=>t.index===this.index&&t.task?.w)}
  get plan(){return (this.ferry?.orders||times)[this.slot][this.dir===1?0:1]}
  // IV begins on the return trip. Its eastbound columns belong to the
  // cycle that started at Boulogne before the La Hague turn.
  get epoch(){return (this.round-Number(this.slot===1&&this.dir>0))*this.line.leg*6}
  get mass(){
    let t=48;
    for(let i=0;i<this.count;i++){
      t+=gross(this.train[i]);
    }
    return t;
  }
  get decel(){return 1.64-.005*this.mass+this.grade*this.dir*9.81}
  integrate(h,limit){return advanceFreight(this,h,limit)}
  get stopping(){return super.stopping+this.speed*(.35+.14*this.count)}
  // Both ends reserve the receiving road. A shunt uses the western
  // ladder, independently of through trains passing on I and II.
  get westBusy(){
    return this.line.freights.find(o=>o!==this&&(
      (o.index===this.index&&o.dir<0&&o.section&&Math.abs(o.x-this.x)<throat+25)||
      (o.index+o.dir===this.index&&o.dir>0&&o.section&&!o.at)||
      (o.index+o.dir===this.index&&o.dir>0&&o.authority)));
  }
  get routeFault(){
    const dest=this.index+this.dir;
    for(const o of this.line.freights){
      if(o===this)continue;
      if(o.index===dest&&o.lane===this.arrival&&(o.at||Math.abs(o.x-o.here.x)<throat+25)||
        o.section&&(!o.at||o.authority)&&o.index+o.dir===dest&&o.arrival===this.arrival)
        return 'Приём на '+this.destination+' занят № '+o.number;
      if(o.yard&&o.index===(this.dir<0?this.index:dest))return 'Манёвры № '+o.number+' · горловина занята';
    }
    return '';
  }
  slotTime(i){return this.epoch+this.plan[i]+(this.slot===2&&this.round&&this.dir>0&&i===0?140:0)}
  get due(){return this.slotTime(this.index)+this.offset}
  schedule(){
    return this.stops.map((s,i)=>({name:s.name,i,at:this.slotTime(i)+(this.index===i?this.offset:0)}))
      .filter(s=>(s.i-this.index)*this.dir>=0).sort((a,b)=>this.dir*(a.i-b.i));
  }
  get block(){return this.section||this.line.block(this)}
  get fault(){
    if(this.line.outages?.has('nord/'+this.index)||this.line.outages?.has('nord/'+(this.index+this.dir)))return 'Станция закрыта';
    if(this.block.closure)return this.block.closure.name;
    if(this.pathFault)return this.pathFault;
    const b=this.block;
    if(this.noPower)return 'Нет питания';
    if(this.frozen)return 'Холодное депо';
    if(this.alarm||this.damaged)return this.alarm?'Воздушная тревога':'Мост закрыт';
    if(this.here.closed)return 'Запрет форта';
    if(this.hold)return 'Задержан диспетчером';
    if(circuitFault(b))return circuitFault(b);
    if(b.jam||b.relay)return b.jam?'Крыло заклинило':'Отказ замка';
    if(b.owner&&b.owner!==this)return 'Ждём № '+b.owner.number+' · '+b.code;
    if(!this.section&&this.routeFault)return this.routeFault;
    const first=b.priority;
    if(!this.section&&first&&first!==this&&first.at&&first.checked&&!first.hold&&
      !first.routeFault&&first.block===b&&this.line.now>=first.due-2)return 'Сначала № '+first.number;
    if(!this.section&&expressConflict(this.line,b))return 'Приоритет пассажирского';
    return '';
  }
  get status(){
    if(this.notice)return this.notice;
    if(this.warning)return this.warning;
    if(!this.at)return super.status;
    if(this.section&&!this.authority)return 'Вернуть жезл '+this.section.code+' · '+(circuitFault(this.section)||'ждём подтверждения');
    if(this.noPower)return 'Нет питания';
    if(this.yard){
      const p=this.yard;
      return (p.paused?'Стоп · ':p.waiting?'Приказ · ':'')+p.steps[p.index].label+' · '+(p.index+1)+'/'+p.steps.length;
    }
    if(this.task?.key==='test')return trials[this.task.phase]+' · '+this.gauge;
    if(this.task?.key==='turn')return 'Обгон · '+this.turnStage;
    if(this.task)return ops[this.task.key]+(this.task.w?' № '+this.task.w.id:'')+' · '+Math.ceil(this.task.left)+' с';
    if(this.pending)return 'Ждём освобождения пути · '+ops[this.pending];
    if(this.turning)return 'Нужен обгон локомотива';
    if(!this.checked&&this.crew&&this.crane&&this.nextJob()!=='test')return 'Двор занят № '+this.crane.number;
    if(!this.checked)return this.crew?'Осмотр состава':'Бригада ждёт · '+ops[this.nextJob()];
    if(this.fault)return this.fault;
    if(this.line.now<this.due)return 'Путь '+this.track+' · отправление '+dateOfRun(this.due);
    return this.authority?'Жезл '+this.block.code+' · дайте тягу':'Запрос 3–2 · '+this.target.name;
  }
  get manifest(){return this.train.map(w=>w.id+' '+cargoName(w)).join(' · ')||'Локомотив без вагонов'}
  report(text){
    if(text.startsWith('Накл.'))this.line.register?.sim?.report('freight','rail',this.here.name,'№ '+this.number+' · '+text,'Вагон',this.index,'ride-'+this.slot);
    const row='№ '+this.number+' · '+this.here.name+' · '+text;
    this.docket.unshift({time:this.line.now,text:row});this.docket.length=Math.min(16,this.docket.length);
    this.chain.record(row);
  }
  // Endpoints are live stores, never independent copies of the economy.
  store(kind,i){
    const c=this.chain,l=c.life;
    if((i===1&&kind==='wood')||(i===3&&kind==='ore')){
      const yard=this.chain.yards?.[i===1?0:1]?.r;
      if(yard?.industry)return [yard,'ready',2];
    }
    if(kind==='wood'||kind==='parts')return [c.line[i],kind,8];
    if(kind==='ore')return [l.press,i===3?'pit':'stock',6];
    if(kind==='wine')return [l.victuals?.wine,i===2?'cellar':'pier',6];
    return [c.rations,'food',12];
  }
  consignment(w){
    if(w.qty||this.served.has(w.id))return;
    if(this.dir<0&&this.index===4&&w.type==='цистерна')return;
    if(this.dir<0&&this.index===4)return w.home?['food',w.home,this.slot?1:2]:['parts',0,2];
    if(this.dir===1&&this.index===w.home)return [['wood',4,2],['wood',4,2],['wine',4,2],['ore',4,2]][w.home];
  }
  capacity(w){
    if(w.kind==='food'){
      if(this.index===2)return 4-this.chain.mess.food;
      const f=this.chain.forts.find(f=>f.station===this.here);
      return f?4-f.reserve-f.waiting:0;
    }
    const [s,key,cap]=this.store(w.kind,this.index);
    return s?cap-s[key]:0;
  }
  load(w){
    const order=this.consignment(w);
    if(!order)return;
    const [kind,to,limit]=order,[s,key]=this.store(kind,this.index);
    const qty=Math.min(limit,s?.[key]||0);
    if(!qty){if(this.crew)this.served.add(w.id);this.report('№ '+w.id+' · нет груза · '+loads[kind]);return}
    this.served.add(w.id);
    s[key]-=qty;
    Object.assign(w,{kind,qty,to,from:this.index,lot:++this.line.goods.sequence});
    if(kind==='wood')this.chain.timber.pass(s,w,qty,s[key],'Накл. '+w.lot+' · вагон '+w.id,w.lot);
    this.report('Накл. '+w.lot+' · вагон '+w.id+' · '+cargoName(w)+' → '+this.stops[to].name);
  }
  unload(w){
    const n=Math.min(w.qty,this.capacity(w));
    if(n<=0)return;
    if(w.kind==='food'&&this.index===2){
      this.chain.mess.food+=n;this.chain.mess.hungry=false;
    }else if(w.kind==='food'){
      const f=this.chain.forts.find(f=>f.station===this.here);
      const bag={food:n};this.chain.supply(f,bag,'food');
    }else{
      const [s,key]=this.store(w.kind,this.index);s[key]+=n;
    }
    if(w.kind==='wood')this.chain.timber.pass(w,this.store(w.kind,this.index)[0],n,w.qty-n,this.here.name);
    w.qty-=n;this.delivered[w.kind]+=n;
    this.report('Накл. '+w.lot+' · принято '+loads[w.kind]+' × '+n);
    if(!w.qty){w.kind='';w.to=null}
  }
  pickup(){
    if(this.count>=limit)return;
    return this.parked.find(w=>w.service===this.slot&&!this.served.has(w.id)&&
      (w.qty?(w.to-this.index)*this.dir>=0:this.dir===1&&this.index===w.home));
  }
  setOut(){
    if(this.slot||this.dir>0||this.parked.length>=5)return;
    return this.train.find(w=>!w.qty&&w.home===this.index&&w.service===0);
  }
  nextJob(){
    if(this.turning)return 'turn';
    if(this.train.some(w=>w.to===this.index&&this.capacity(w)>0))return 'empty';
    if(this.setOut())return 'drop';
    if(this.pickup())return 'join';
    if(this.train.some(w=>this.consignment(w)))return 'load';
    return 'test';
  }
  work(key){
    if(!this.at||this.section)return 'Манёвры только после сдачи жезла';
    if(this.noPower)return 'Нет питания';
    if(this.task)return 'Дождитесь окончания операции';
    if(this.turning&&key!=='turn')return 'Сперва обгон локомотива';
    if(key==='turn'&&!this.turning)return 'Локомотив уже в голове';
    const chosen=this.crew?null:this.chosen;
    if(!this.crew&&this.selected&&!chosen){
      this.selected=null;this.insert=null;return 'Вагон уже забрали';
    }
    let w,stand,after;
    if(key==='join'){
      if(this.count>=limit)return 'Предел пути · четыре вагона';
      w=chosen||this.pickup()||this.parked[0];
      if(!w||w.station!==this.index)return 'Выберите вагон на станции';
      after=this.train.slice();after.splice(this.insert??this.count,0,w);
    }else if(key==='drop'||key==='move'){
      w=this.crew?this.setOut():chosen||this.train.at(-1);
      if(!w||!this.train.includes(w))return 'Выберите вагон в составе';
      after=this.train.filter(v=>v!==w);
      if(key==='drop'){
        stand=[2,1,3,0,4].find(j=>!this.parked.some(v=>v.stand===j));
        if(stand==null)return 'Все пять мест заняты';
      }else{
        after.splice(this.insert??after.length,0,w);
        if(this.train.indexOf(w)===after.indexOf(w))return 'Выберите другое место';
      }
    }else if(key==='load'){
      w=this.train.find(w=>(!chosen||chosen===w)&&this.consignment(w));
      if(!w)return 'Нет открытых накладных';
    }else if(key==='empty'){
      w=this.train.find(w=>(!chosen||chosen===w)&&w.to===this.index&&this.capacity(w)>0);
      if(!w)return 'Нет груза к сдаче или склад полон';
    }else if(key!=='test'&&key!=='turn')return 'Неизвестная операция';
    if(after&&this.westBusy){
      if(!this.crew){this.pending=key;this.checked=false;this.request=0}
      return 'Западная горловина · № '+this.westBusy.number;
    }
    if(w&&this.crane){
      if(!this.crew){this.pending=key;this.checked=false;this.request=0}
      return 'Двор занят № '+this.crane.number;
    }
    this.checked=false;this.request=0;
    const seconds=duration[key]*(this.index===2&&this.chain.mess.hungry?2:1);
    this.task={key,w,stand,after,left:seconds,duration:seconds,phase:0};
    if(after){
      const plan=this.task.yard=marshal(this,this.task);
      this.task.left=this.task.duration=plan.duration;
      plan.waiting=this.orders;
    }
    if(key==='turn'){
      this.task.turn=new Runaround(this);
      if(this.takeTurn){this.takeTurn=false;this.orders=true;this.crew=false}
    }
    if(after||key==='turn'){
      this.pipe=0;this.cylinder=0;
      for(const v of this.train){v.slack=v.relative=v.pipe=v.cylinder=0}
    }
    return '';
  }
  finish(){
    const {key,w,stand,after}=this.task;this.task=null;
    if(after){
      this.train=after;
      w.pipe=w.cylinder=w.slack=w.relative=0;
      w.station=key==='drop'?this.index:null;w.stand=stand;
      if(key==='join')this.report('Прицеплен № '+w.id);
      if(key==='drop')this.report('Отцеплен № '+w.id+' · '+cargoName(w));
      if(key==='move')this.report('№ '+w.id+' · место '+(this.train.indexOf(w)+1));
      this.selected=null;this.insert=null;
    }
    if(key==='turn'){
      this.side=this.dir;this.train.reverse();this.report('Обгон завершён · сцепка с № '+this.train[0].id);
    }
    if(key==='load')this.load(w);
    if(key==='empty')this.unload(w);
    if(key==='test'){this.checked=true;this.report('Тормоза проверены · '+this.mass+' т')}
  }
  command(k){
    this.notice='';this.warning='';
    if(k==='takeTurn'){this.takeTurn=!this.takeTurn;return}
    if(k==='receive'&&this.at&&!this.section){
      this.arrival=(this.arrival+1)%3;this.request=0;
      this.line.record(this,'Приём · '+this.target.name+' · '+this.destination);return;
    }
    if(this.turn&&!['hold','crew','orders','pace'].includes(k)){
      if(this.orders)this.turn.command(k);
      return;
    }
    if(this.yard){
      const p=this.yard,step=p.steps[p.index];
      if(k==='points'){
        if(!p.waiting||!step.route){this.notice='Маршрут заперт';this.expiry=this.line.now+2;return}
        p.points=step.i;return;
      }
      if(k==='execute'&&p.waiting&&step.route&&p.points!==step.i){
        this.notice='Сначала переведите стрелки на '+roadName(step.i);this.expiry=this.line.now+2;return;
      }
      if(['power','brake','coast'].includes(k)){
        if(step.travel)controlYard(p,k);
        return;
      }
    }
    if(k==='orders'){
      this.orders=!this.orders;
      if(this.yard&&!this.orders)this.yard.waiting=false;
      return;
    }
    if(k==='pace'){this.slow=!this.slow;return}
    if(this.yard&&k==='execute'){this.yard.waiting=false;this.yard.paused=false;return}
    if(this.yard&&k==='halt'){this.yard.paused=true;return}
    if(k==='packing'&&this.at&&!this.task&&!this.section&&this.train.includes(this.chosen)){
      const w=this.chosen;w.leak=!w.leak;this.checked=false;this.request=0;
      this.report('№ '+w.id+(w.leak?' · неплотность рукава':' · прокладка заменена'));return;
    }
    if(k==='hose'&&this.at&&!this.task&&!this.section&&this.train.includes(this.chosen)){
      const w=this.chosen;w.shut=!w.shut;this.checked=false;this.request=0;
      this.report('№ '+w.id+(w.shut?' · кран закрыт':' · кран открыт'));return;
    }
    if(k==='crew'){
      this.orders=false;
      if(this.yard){
        this.yard.waiting=this.yard.paused=false;
        if(this.yard.drive)this.yard.drive.mode='power';
      }
      if(!this.crew)for(const w of this.train){w.shut=false;w.leak=false}
      this.pending=null;this.crew=!this.crew;this.selected=null;this.insert=null;
      if(this.crew&&this.at&&!this.section&&this.nextJob()!=='test')this.checked=false;
      return;
    }
    if(k==='priority'&&this.at&&!this.section){
      const b=this.block;
      b.priority=b.priority===this?null:this;
      this.line.record(this,b.priority?'Первым на '+b.code:'Обычная очередь · '+b.code);
      return;
    }
    if(this.pending&&k!=='hold')return;
    if(k.startsWith('car-')&&!this.task){
      const id=Number(k.slice(4));this.selected=this.selected===id?null:id;this.insert=null;return;
    }
    if(k==='position'&&!this.task){
      const last=this.count-Number(this.train.includes(this.chosen));
      this.insert=((this.insert??last)+1)%(last+1);return;
    }
    if(Object.hasOwn(ops,k)){
      this.crew=false;this.notice=this.work(k);this.expiry=this.line.now+2;return;
    }
    if(k==='later'||k==='earlier'){
      if(this.at&&!this.section)this.offset=Math.max(-20,Math.min(180,this.offset+(k==='later'?5:-5)));
      return;
    }
    if(k==='hold'&&this.at&&this.authority){
      this.section.owner=null;this.section=null;this.authority=false;this.request=0;
    }
    super.command(k);
  }
  advance(h){
    const n=this.line;
    if(this.notice&&n.now>=this.expiry)this.notice='';
    const at=this.at;
    if(at){
      if(this.section&&!this.authority){
        if(circuitFault(this.section)||this.noPower||this.section.relay)return;
        n.record(this,'Хвост прибыл · '+this.section.code+' сдан');
        ring(n,this,'2-1');
        this.section.owner=null;this.section=null;
      }
      if(this.authority&&this.fault){
        this.section.owner=null;this.section=null;this.authority=false;this.request=0;
      }
      if(this.tank?.blocked)return;
      if(this.task){
        if(!this.noPower){
          if(this.yard){
            const plan=this.yard,dt=h*(this.slow?1:20);
            const step=plan.steps[plan.index];
            if(step.route&&!plan.waiting)plan.points=step.i;
            if(!plan.waiting&&!plan.paused)this.task.left-=dt;
            if(advanceYard(plan,dt,this.orders))this.finish();
          }else if(this.turn){
            const turn=this.turn;
            for(let t=h*(this.slow?1:2);t>0&&this.turn===turn;t-=.025)turn.step(Math.min(.025,t));
          }else if(this.task.key==='test'){
            if(trial(this,h))this.finish();
          }else if((this.task.left-=h)<=0)this.finish();
        }
      }else if(this.pending&&!this.noPower&&!this.crane){
        const key=this.pending;this.pending=null;
        this.notice=this.work(key);this.expiry=n.now+2;
      }else if(!this.checked&&this.crew&&this.wait>=.6&&!this.noPower)this.work(this.nextJob());
      if(this.checked&&!this.authority&&n.now>=this.due-2&&!this.fault){
        if(!this.request){n.record(this,'Товарный · запрос 3–2',this.index,this.index+this.dir);ring(n,this,'3-2')}
        this.request+=h;
        if(this.request>=2&&n.now>=this.due){
          const b=this.block;b.owner=this;this.section=b;this.authority=true;
          n.record(this,'Путь '+this.track+' · жезл '+b.code,this.index,this.index+this.dir);
        }
      }else if(!this.authority)this.request=0;
    }
    const end=Math.abs(this.x-this.here.x)<throat;
    this.limit=end?12:Math.min(19,Math.sqrt(144+2*this.decel*Math.max(0,this.remaining-throat)));
    super.step(h);
    if(at&&!this.at){
      if(this.section.priority===this)this.section.priority=null;
      this.selected=null;this.insert=null;
      this.delay=Math.max(0,n.now-this.due);this.offset=0;
      n.register?.enter(this,'отпр.');
      this.report('Отправлен · '+this.mass+' т · задержка '+Math.round(this.delay*2)+' мин');
      ring(n,this,'2');
    }else if(!at&&this.at){
      n.register?.enter(this,'приб.');
      this.report('Прибыл на '+this.destination+' · вагонов '+this.count);
      if(!this.count)this.side=this.dir;
      const meet=n.freights.find(t=>t!==this&&t.at&&t.index===this.index&&t.dir!==this.dir);
      if(meet)n.record(this,'Скрещение с № '+meet.number+' · '+this.track+' / '+meet.track);
      this.authority=false;this.checked=false;this.request=0;this.served.clear();
      this.lane=this.arrival;this.arrival=this.slot;
      if(this.index===0)this.round++;
      this.number=71+this.slot*2+Number(this.dir<0);
    }
  }
}

// Feeder paths repeat on a fixed grid. Missing a slot records delay without
// moving the following departure or allowing two calls at the same stop.
export function feederOrder(route,i){
  const d=route.d;
  const period=5*Math.ceil(((d.stops.at(-1).x-d.stops[0].x)/d.limit+18)/5);
  const phase=8+3*i;
  const first=d.at?0:d.remaining/d.limit+5;
  const next=phase+Math.max(0,Math.ceil((first-phase)/period))*period;
  d.order={number:301+i*2,now:0,period,next,delay:0};
  d.authority=false;
}
export function localNotice(d){
  const q=d.order;
  if(!q)return d.status;
  const stop=d.at?d.here:d.target;
  const dep=printTime(q.next);
  return '№ '+(q.number+(stop===d.stops[0]?0:1))+' · '+(d.at&&!d.hold&&!d.noPower&&q.now<q.next?stop.name+' · отпр. '+dep:
    d.status+(d.at?'':' · далее '+dep));
}
