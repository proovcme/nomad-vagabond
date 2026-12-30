import {TimberBook} from '../sim/timber.js';
// Port lots change owner at the dock or during a station call. All transfers
// are bounded by source stock, free room and the vehicle's capacity.
const kinds={wood:'лес',parts:'запчасти',food:'паёк',fish:'консервы',coal:'уголь',papers:'почта',fuel:'топливо',kits:'комплекты'};
export function move(from,to,key,max,capacity=Infinity,reserve=0){
  const n=Math.max(0,Math.min(max,(from[key]||0)-reserve,capacity-(to[key]||0)));
  if(n){from[key]-=n;to[key]=(to[key]||0)+n}
  return n;
}
export function cargo(hold){
  return Object.entries(hold).filter(([,n])=>n>0).map(([k,n])=>kinds[k]+' × '+n).join(' · ')||'порожняком';
}
const lots=(wood=0,parts=0)=>({wood,parts});
const links={cotentinRail:0,seineRail:1,normandyRail:2,picardyRail:3};
export class Logistics{
  constructor(life){
    this.life=life;
    this.line=[lots(4,2),lots(2),lots(2),lots(2),lots(2)];
    this.timber=new TimberBook(life.sim);
    this.timberYard={};
    this.timber.add(this.timberYard,2,'Начальный запас завода');
    this.sawn=0;this.woodUsed=0;
    this.holds=Object.fromEntries(Object.keys(links).map(k=>[k,lots()]));
    this.quay={wood:2,hubs:2,props:0,glass:0};this.fitted=0;this.plate=3;this.rolled=0;this.chassis=0;
    this.timber.add(this.quay,this.quay.wood,'Остаток верфи');
    this.dock={kits:2};this.airfield={fuel:1};this.aux={cargo:{kits:0},shipCargo:{kits:0}};this.cabin={};this.canned=0;
    this.coast=[{fish:3,parts:1},{fish:1,parts:1}];
    this.valley={coal:3};this.rations={food:5};this.guard={food:0};
    this.mess={food:2,served:0,hungry:false};
    this.relay=0;this.bags=0;this.localBags=0;this.jobs=0;
    this.truck=null;this.received=0;this.truckHold=false;this.airMail=0;this.postBag=0;this.registry=0;this.manifest=[];
    this.rotorWaiting='';this.raw=null;this.policy='balanced';this.maintenance=true;
  }
  record(text){
    this.manifest.unshift({t:this.life.now,text});
    this.manifest.length=Math.min(8,this.manifest.length);
  }
  attach(stations,forts,express,routes,yards){
    if(!this.stations)this.line.forEach((s,i)=>{if(s.wood)this.timber.add(s,s.wood,'Остаток · '+stations[i].name)});
    this.stations=stations;this.forts=forts;this.express=express;this.routes=routes;this.yards=yards;
    for(const f of forts){f.reserve=3;f.consumed=0;f.waiting=0}
    for(const r of routes){
      r.hold=this.holds[r.key]||{};
      r.d.onCall=i=>this.local(r,i);
    }
    for(const [i,y] of yards.entries()){
      const s=stations[i?3:1];s.outbox=2;
      y.r.available=()=>s.outbox;
      y.r.refill=()=>{if(!s.outbox)return false;s.outbox--;return true};
      y.r.onMail=n=>{s.mail+=n;this.record(s.name+' · пакгауз принял мешков '+n)};
    }
    express.onBoard=i=>this.call(i);
  }
  // Opposite flows share the same van. A full destination retains the
  // consignment aboard. It can only be unloaded at its intended terminus.
  freight(key,end){
    this.life.victuals?.wine.rail(key,end);
    const from=links[key],a=this.line[from+end],van=this.holds[key];
    const off=end?'wood':'parts',on=end?'parts':'wood';
    const n=move(van,a,off,4,8);
    const m=van[off]?0:move(a,van,on,4-van[on]);
    if(n&&off==='wood')this.timber.pass(van,a,n,van.wood,this.stations[from+end].name);
    if(m&&on==='wood')this.timber.pass(a,van,m,a.wood,'Местный · '+this.stations[from].name);
    if(n||m)this.record(this.stations[from+end].name+' · '+[n?kinds[off]+' принято '+n:'',m?kinds[on]+' в вагон '+m:''].filter(Boolean).join(' · '));
  }
  supply(f,store,key){
    const n=Math.min(4-f.reserve-f.waiting,store[key]||0);
    if(n<=0)return;
    store[key]-=n;
    if(f.flying&&f.age>1)f.waiting+=n;else f.reserve+=n;
    this.record(f.root.name+(f.waiting?' · на причале ':' · принято ')+n+' · '+kinds[key]);
  }
  local(r,i){
    if(r.key in links)return this.freight(r.key,i);
    const h=r.hold;
    if(r.key==='chalkCoastRail'){
      const at=this.coast[i];
      if(i){
        move(h,at,'fish',3,6);this.supply(this.forts[2],at,'fish');
        move(at,h,'parts',1,1);
      }else{
        move(h,at,'parts',1,3);move(at,h,'fish',3,3);
      }
    }else if(r.key==='valleyGoodsLine'){
      if(i)move(this.valley,h,'coal',3,3);
      else this.supply(this.forts[5],h,'coal');
    }else if(r.key==='signalInspectionLine'){
      if(i){this.relay+=h.papers||0;h.papers=0}
      else if(this.jobs){this.jobs--;h.papers=1}
    }else{
      // The ridge and the restored Calais branch carry the local post.
      this.localBags+=h.papers||0;h.papers=Number(r.d.riders>0);
    }
  }
  call(i,train=this.express){
    const s=this.stations[i],g=train.guard||this.guard;
    if(this.trials&&i===1&&g.can){this.petrol++;g.can=false;this.record('Барфлёр · канистра 20 л для Micheline')}
    if(g.papers){
      this.bags+=g.papers;
      this.record(s.name+' · вручено почты '+g.papers);
      g.papers=0;
    }
    if(i===4){
      this.registry+=g.letters||0;this.bags+=g.letters||0;g.letters=0;
      const city=this.life.sites.boulogne;
      if(this.trials&&this.petrol===0&&!this.cans&&!g.can&&city.fuel>2&&!this.north.trains.some(t=>t.guard?.can)){
        city.fuel--;this.cans=(this.cans||0)+10;
      }
      if(this.trials&&this.cans>0&&!this.petrol&&!g.can&&!this.north.trains.some(t=>t.guard?.can)){this.cans--;g.can=true}
      while(city.food>4&&this.rations.food<12){city.food--;this.rations.food+=6}
      move(this.rations,g,'food',12,12,this.goods?3:0);
    }
    if(i===2&&this.goods&&this.mess.food<2&&move(g,this.mess,'food',1,2)){
      this.mess.hungry=false;
      this.record('Этрета · проводник сдал резервный паёк в столовую');
    }
    const post=this.forts.find(f=>f.station===s);
    if(post)this.supply(post,g,'food');
    if(i===1||i===3){
      s.outbox=Math.min(6,s.outbox+1);
      if(s.mail){
        const n=Math.min(4,s.mail);
        s.mail-=n;g.papers=n;
        if(train.dir===1&&i===3){g.letters=n;g.papers=0}
        this.record(s.name+' · экспресс забрал мешков '+n);
      }
    }
    // A seat on the westbound express also carries a replacement saw.
    if(!i)move(g,this.line[0],'parts',1,8);
    if(i===4&&this.line[0].parts<2)move(this.line[4],g,'parts',1,1);
  }
  // Supplemental bay on the existing flour and spare-parts services.
  embark(east,hold){
    const h=this.aux[hold],l=this.life;
    if(!east&&this.dock.kits+this.aux.cargo.kits+this.aux.shipCargo.kits<4)
      move(l.ledger,h,'kits',1,1,1);
    if(east&&this.airfield.fuel<2)move(l.sites.boulogne,h,'fuel',1,1,2);
  }
  land(east,hold){
    const h=this.aux[hold],destination=east?this.dock:this.airfield,k=east?'kits':'fuel';
    if(move(h,destination,k,1))this.record((hold==='cargo'?'«Ласточка»':'Сухогруз')+' · '+(east?'комплект в док Булони':'горючее на аэродром Дувра'));
  }
  cable(dock,loading,n){
    const l=this.life,stock=this.coast[1];
    if(loading){
      if(!dock)return move(stock,this.cabin,'fish',Math.max(0,Math.min(3,l.space('dover','food')-this.canned)),3);
      const q=Math.min(1,Math.max(0,l.ledger.spares-4),3-stock.parts);
      l.ledger.spares-=q;this.cabin.parts=q;return q;
    }
    if(!dock){
      stock.parts+=n;this.cabin.parts=0;
    }else{
      this.canned+=n;this.cabin.fish=0;
    }
  }
  chassisLoad(){
    const s=this.life.renewal.store;
    if(!this.chassis){
      if(s.steel<(this.policy==='repairs'?6:3))return false;
      s.steel--;this.chassis=3;
    }
    this.chassis--;
    const east=this.life.east;
    if(east.gas<2&&s.fuel>2){s.fuel--;east.gas+=3}
    return true;
  }
  pack(onlySteel=false){
    const l=this.life.ledger;
    if(this.plate<=0||!onlySteel&&l.millParts<=2)return false;
    this.plate--;if(!onlySteel)l.millParts--;return true;
  }
  cutTimber(serial){
    this.timber.issue(this.timberYard,serial);
  }
  timberReport(){
    const t=this.timber;
    const stores=[...this.line.map((bin,i)=>[this.stations[i].name,bin]),
      ...Object.entries(this.holds).map(([k,bin])=>['Местный · '+this.stations[links[k]].name,bin]),
      ['Пакгауз',this.yards[0]?.r],...(this.goods?.wagons||[]).map(w=>['Вагон '+w.id,w]),
      ['Репер',this.life.renewal.voyage],['Верфь',this.quay],['Шпиндель',this.raw],['Завод',this.timberYard]];
    const cargo=stores.flatMap(([label,bin])=>bin?t.describe(bin).map(text=>[label,text]):[]);
    for(const [id,rows] of [...t.products].reverse())for(const q of rows)
      cargo.push(['Винт № '+id,q.id+' · '+q.path.join(' → ')]);
    return cargo;
  }
  takeReturn(){
    const q=this.quay;
    if(!q.wood||!q.hubs){
      this.rotorWaiting=!q.wood?'На верфи ждут лес от «Репера»':'На верфи ждут втулку из мастерской';
      return false;
    }
    this.rotorWaiting='';q.wood--;q.hubs--;this.raw={wood:1,hubs:1};
    this.timber.pass(q,this.raw,1,q.wood,'«Шпиндель»');
    this.record('«Шпиндель» · загружены лес и втулка');return true;
  }
  acceptRotor(){
    this.quay.props++;this.record('Верфь · принят винт № '+this.life.rotor.sent);
  }
  receiveReturn(){
    if(!this.raw)return;
    this.timber.pass(this.raw,this.timberYard,this.raw.wood,0,'Завод · 4 заготовки');
    this.woodUsed+=this.raw.wood;this.raw=null;
  }
  get timberWanted(){return this.quay.wood<4&&this.line[4].wood>0}
  loadShip(v){
    if(!this.timberWanted)return;
    const capacity=(this.policy==='repairs'?1:2)-v.wood;
    const n=move(this.line[4],v,'wood',Math.min(capacity,4-this.quay.wood-v.wood),2);
    this.timber.pass(this.line[4],v,n,this.line[4].wood,'«Репер»');
    if(n)this.record('Булонь · «Репер» взял лес × '+n);
  }
  deliverShip(v){
    if(move(v,this.quay,'wood',1)){
      this.timber.pass(v,this.quay,1,v.wood,'Склад верфи');
      this.record('Порт-Авал · лес с «Репера» на склад верфи');
    }
  }
  step(t){
    const life=this.life,l=life.ledger,store=life.renewal.store,q=this.quay;
    if(t%24===0&&this.plate<4&&life.aval.mill&&life.aval.steam>=4&&life.press.stock>1&&life.working('boulogne')&&life.grid?.power('boulogne','works','mill')!==false){
      life.press.stock--;life.aval.steam-=4;this.plate++;this.rolled++;
      this.record('Булонь · прокат для снабженца из руды Дьепа');
    }
    if(t%120===0){
      const a=this.line[0];
      if(a.parts&&a.wood<=4){a.parts--;a.wood+=4;this.sawn+=4;this.timber.add(a,4,'Лесопилка · Ла-Аг')}
      const b=this.coast[0];
      if(!life.victuals&&b.parts&&b.fish<4){b.parts--;b.fish+=3}
      this.valley.coal=Math.min(5,this.valley.coal+1);
      this.jobs=Math.min(3,this.jobs+1);
    }
    if(t%60===0&&this.line[4].parts<2&&l.millParts>3){
      l.millParts--;this.line[4].parts++;
    }
    for(const f of this.forts)if(f.waiting&&f.age<=1){
      f.reserve+=f.waiting;f.waiting=0;this.record(f.root.name+' · запас с причала принят на борт');
    }
    if(t%180===0){
      if(this.goods){
        const m=this.mess;
        m.hungry=!m.food;
        if(m.food){m.food--;m.served++}
        else this.record('Этрета · нет пайков, погрузка в две смены');
      }
      if(q.props>=2&&life.grid?.power('yard','works','yard')!==false&&life.aval.yard&&!life.renewal.closed){
        q.props-=2;this.fitted+=2;this.record('Стапель · пара винтов установлена на судно');
      }
      for(const f of this.forts)if(f.reserve){
        f.reserve--;f.consumed++;
        if(!f.reserve)life.event(f.root.name+' · гарнизон перешёл на резерв. Прожектор отключён.');
      }
    }
    if(this.canned&&life.space('dover','food')>0&&life.sites.dover.food<8){
      this.canned--;life.sites.dover.food++;
    }
    if(t%30===0&&q.hubs<2&&store.parts>(this.policy==='timber'?1:2)&&!life.renewal.ship.job){
      store.parts--;q.hubs+=2;this.record('Порт-Авал · из партии узлов собраны две втулки');
    }
    if(this.truck&&this.crossing){
      this.truck.start++;this.truck.arrive++;this.truck.back++;return;
    }
    if(this.truck&&t>=this.truck.back)this.truck=null;
    if(this.truck&&this.truck.loaded&&t>=this.truck.arrive){
      store.parts++;this.received++;this.truck.loaded=false;
      this.record('Мол · принято остекление № '+this.received);
      life.event('Сент-Клер · тягач доставил остекление на мол.');
    }
    if(!this.truck&&!this.truckHold&&q.glass&&store.parts<10){
      const seconds=life.east.cars?9:15;
      q.glass--;this.truck={start:t,arrive:t+seconds,back:t+seconds*2,loaded:true};
    }
  }
  get cartStatus(){
    const t=this.truck;
    if(t&&this.crossing)return 'Уступаем дорогу на переезде';
    return t?(t.loaded?'На мол · ещё '+(t.arrive-this.life.now)+' с':'Возврат · ещё '+(t.back-this.life.now)+' с'):
      this.truckHold?'Выезд задержан':this.quay.glass?'Ждём места у мола':'У стекольного цеха';
  }
  get timberTotal(){
    const freight=this.goods?.wagons.reduce((t,w)=>t+(w.kind==='wood'?w.qty:0),0)||0;
    const yard=this.yards?.[0].r;
    return freight+(yard?.ready||0)+(yard?.pending||0)+this.line.reduce((n,a)=>n+a.wood,0)+Object.values(this.holds).reduce((n,a)=>n+a.wood,0)+
      (this.life.renewal.voyage.wood||0)+(this.life.renewal.lighter?.wood||0)+this.quay.wood+(this.raw?.wood||0)+this.woodUsed;
  }
}
