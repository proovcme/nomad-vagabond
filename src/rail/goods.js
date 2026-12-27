import {Service} from './dispatch.js';
import {printTime} from './block.js';
import {circuitFault,ring} from './circuit.js';

// Each two-axle van has a home transfer table. Eastbound the last vehicle
// joins at its home, westbound it comes off there in reverse order.
export const loads={wood:'лес',parts:'запчасти',wine:'вино',ore:'руда',food:'пайки'};
const tare=[9,10,11,12],tonnes={wood:4,parts:3,wine:2,ore:5,food:1};
// The single track has two narrow windows between passenger services on B
// and C. Lay over on III, clearing each section before the next express.
const times=[[55,238,518,684,984],[1855,1560,1438,1118,984]];
const ops={join:'Подать и сцепить',drop:'Отцепить и убрать',load:'Загрузить',empty:'Выгрузить',test:'Проба тормозов'};
const duration={join:3,drop:3,load:2.5,empty:2.5,test:2};
const expressConflict=(line,b)=>line.trains.find(t=>t.at&&line.block(t)===b&&
  !t.hold&&['calling','offered'].includes(t.phase));

export const dateOfRun=t=>'Д'+(1+Math.floor((480+2*t+1e-6)/1440))+' '+printTime(t);
export function cargoName(w){
  return w.qty?loads[w.kind]+' × '+w.qty:'порожний';
}
export class Goods extends Service{
  constructor(line,chain){
    super(line.stops,{limit:18});
    this.line=line;this.chain=chain;
    this.wagons=tare.map((t,i)=>({home:i,id:701+i,tare:t,qty:0,kind:'',to:null,lot:0}));
    this.count=0;this.round=0;this.number=71;this.authority=false;this.section=null;
    this.crew=true;this.task=null;this.checked=false;this.request=0;this.offset=0;
    this.sequence=0;this.delivered={wood:0,parts:0,wine:0,ore:0,food:0};
    this.docket=[];this.delay=0;this.notice='';
    this.served=new Set();
    line.goods=chain.goods=this;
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
        source[key]--;r.pending++;c.lot=kind;c.full=true;
      };
      r.release=c=>{
        if(!c.lot)return;
        c.lot=null;r.pending--;r.ready++;
        this.chain.record(this.stops[1+2*i].name+' · Moyse подал на III · '+loads[kind]);
      };
    });
  }
  get train(){return this.wagons.slice(0,this.count)}
  get mass(){
    let t=48;
    for(let i=0;i<this.count;i++){
      const w=this.wagons[i];t+=w.tare+(w.qty?tonnes[w.kind]*w.qty:0);
    }
    return t;
  }
  get decel(){return 1.64-.005*this.mass+this.grade*this.dir*9.81}
  get traction(){return 56/this.mass}
  get due(){return this.round*1800+times[this.dir===1?0:1][this.index]+this.offset}
  schedule(){
    return this.stops.map((s,i)=>({name:s.name,i,at:this.round*1800+times[this.dir===1?0:1][i]+(this.index===i?this.offset:0)}))
      .filter(s=>(s.i-this.index)*this.dir>=0).sort((a,b)=>this.dir*(a.i-b.i));
  }
  get block(){return this.section||this.line.block(this)}
  get fault(){
    const b=this.block;
    if(this.noPower)return 'Нет питания';
    if(this.frozen)return 'Холодное депо';
    if(this.alarm||this.damaged)return this.alarm?'Воздушная тревога':'Мост закрыт';
    if(this.here.closed)return 'Запрет форта';
    if(this.hold)return 'Задержан диспетчером';
    if(circuitFault(b))return circuitFault(b);
    if(b.jam||b.relay)return b.jam?'Крыло заклинило':'Отказ замка';
    if(b.owner&&b.owner!==this)return 'Ждём № '+b.owner.number+' · '+b.code;
    if(!this.section&&expressConflict(this.line,b))return 'Приоритет пассажирского';
    return '';
  }
  get status(){
    if(this.notice)return this.notice;
    if(this.warning)return this.warning;
    if(!this.at)return super.status;
    if(this.section&&!this.authority)return 'Вернуть жезл '+this.section.code+' · '+(circuitFault(this.section)||'ждём подтверждения');
    if(this.noPower)return 'Нет питания';
    if(this.task)return ops[this.task.key]+(this.task.w?' № '+this.task.w.id:'')+' · '+Math.ceil(this.task.left)+' с';
    if(!this.checked)return this.crew?'Осмотр состава':'Бригада ждёт · '+ops[this.nextJob()];
    if(this.fault)return this.fault;
    if(this.line.now<this.due)return 'Путь III · отправление '+dateOfRun(this.due);
    return this.authority?'Жезл '+this.block.code+' · дайте тягу':'Запрос 3–2 · '+this.target.name;
  }
  get manifest(){return this.train.map(w=>w.id+' '+cargoName(w)).join(' · ')||'Локомотив без вагонов'}
  report(text){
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
    if(this.dir<0&&this.index===4)return w.home?['food',w.home,2]:['parts',0,2];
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
    Object.assign(w,{kind,qty,to,from:this.index,lot:++this.sequence});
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
    w.qty-=n;this.delivered[w.kind]+=n;
    this.report('Накл. '+w.lot+' · принято '+loads[w.kind]+' × '+n);
    if(!w.qty){w.kind='';w.to=null}
  }
  nextJob(){
    if(this.train.some(w=>w.to===this.index&&this.capacity(w)>0))return 'empty';
    if(this.dir<0&&this.count===this.index+1&&!this.wagons[this.index].qty)return 'drop';
    if(this.round&&!this.index&&this.count===1&&!this.wagons[0].qty&&!this.served.has('turned'))return 'drop';
    if(this.dir===1&&this.index===this.count&&this.count<4)return 'join';
    if(this.train.some(w=>this.consignment(w)))return 'load';
    return 'test';
  }
  work(key){
    if(!this.at||this.section)return 'Манёвры только на свободном пути III';
    if(this.noPower)return 'Нет питания';
    if(this.task)return 'Дождитесь окончания операции';
    let w;
    if(key==='join'){
      if(this.index!==this.count||this.count===4)return 'У хвоста нет свободного вагона';
      w=this.wagons[this.count];
    }else if(key==='drop'){
      w=this.wagons[this.count-1];
      if(!w||w.home!==this.index)return 'Нет места у хвоста на этом посту';
      if(w.qty)return 'Вагон под грузом';
    }else if(key==='load'){
      w=this.train.find(w=>this.consignment(w));
      if(!w)return 'Нет открытых накладных';
    }else if(key==='empty'){
      w=this.train.find(w=>w.to===this.index&&this.capacity(w)>0);
      if(!w)return 'Нет груза к сдаче или склад полон';
    }else if(key!=='test')return 'Неизвестная операция';
    this.checked=false;this.request=0;
    const seconds=duration[key]*(this.index===2&&this.chain.mess.hungry?2:1);
    this.task={key,w,left:seconds,duration:seconds};
    return '';
  }
  finish(){
    const {key,w}=this.task;this.task=null;
    if(key==='join'){this.count++;this.report('Прицеплен № '+w.id)}
    if(key==='drop'){
      this.count--;this.served.add('turned');this.report('Отцеплен № '+w.id);
    }
    if(key==='load')this.load(w);
    if(key==='empty')this.unload(w);
    if(key==='test'){this.checked=true;this.report('Тормоза проверены · '+this.mass+' т')}
  }
  command(k){
    this.notice='';this.warning='';
    if(k==='crew'){this.crew=!this.crew;return}
    if(k in ops){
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
      if(this.task){
        if(!this.noPower&&(this.task.left-=h)<=0)this.finish();
      }else if(!this.checked&&this.crew&&this.wait>=.6&&!this.noPower)this.work(this.nextJob());
      if(this.checked&&!this.authority&&n.now>=this.due-2&&!this.fault){
        if(!this.request){n.record(this,'Товарный · запрос 3–2',this.index,this.index+this.dir);ring(n,this,'3-2')}
        this.request+=h;
        if(this.request>=2&&n.now>=this.due){
          const b=this.block;b.owner=this;this.section=b;this.authority=true;
          n.record(this,'Путь III · жезл '+b.code,this.index,this.index+this.dir);
        }
      }else if(!this.authority)this.request=0;
    }
    const end=Math.abs(this.x-this.here.x)<112;
    this.limit=end?10:Math.min(19,Math.sqrt(100+2*this.decel*Math.max(0,this.remaining-115)));
    super.step(h);
    if(at&&!this.at){
      this.delay=Math.max(0,n.now-this.due);this.offset=0;
      this.report('Отправлен · '+this.mass+' т · задержка '+Math.round(this.delay*2)+' мин');
      ring(n,this,'2');
    }else if(!at&&this.at){
      this.report('Прибыл на III · вагонов '+this.count);
      this.authority=false;this.checked=false;this.request=0;this.served.clear();
      if(this.index===0)this.round++;
      this.number=this.dir===1?71:72;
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
