import {Distribution} from './watch/distribution.js';
import {loads,breakers,broadcast} from './watch/loads.js';
import {meter,lineMeters} from './watch/energy.js';
import {Heating} from './watch/heating.js';
// One dispatch per port second (two minutes). A feeder can carry current
// in either direction. A trip opens both ends, preserving the local reserve.
// Generation and demand in kW, flywheel/accumulator stock in kW ticks.
export const districts=[
  ['dover','Дувр','Мастерские и пекарня','dover',110,91,36,23],
  ['mine','Рудокоп','Драга и рудник','mine',110,296,22,17],
  ['rail','Северная дорога','Семафоры и манёвры','railnet',386,91,27,19],
  ['yard','Порт-Авал','Стапель, ремонт, стекло, винты','factory',386,296,38,33],
  ['boulogne','Булонь','Док, мельница и прокат','mill',662,91,30,26],
  ['rig','Стальной остров','Промысел и насосы','rig',662,296,29,18],
];
export const designs={
  mast:{name:'Грозовая мачта',steel:2,parts:1,time:18,info:'Заряд от фронта'},
  wind:{name:'Ветряк',steel:2,parts:1,time:16,info:'До 24 кВт'},
  bank:{name:'Аккумуляторы',steel:1,parts:1,time:12,info:'Ещё 18 с резерва'},
};
const wiring=[[0,1,16],[0,2,17],[1,3,16],[2,3,14],[2,4,19],[3,5,17],[4,5,18],[3,4,14]];
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
export class PowerGrid{
  constructor(life,sample){
    this.life=life;this.sample=sample;this.nightTest=false;this.cogen=true;this.shed=true;this.frost=false;
    this.nodes=districts.map(([id,name,work,view,x,y,rated,base])=>({
      id,name,work,view,x,y,rated,base,lossDebt:0,breakers:breakers(),heat:new Heating(),wind:0,output:0,online:true,priority:false,off:false,
      lights:{home:true,street:true,shop:true},lit:{},shade:false,lighting:0,
      battery:base*6,limit:base*9,charge:0,demand:base,received:base,links:[],plant:{},job:null,armed:false,induction:0,store:0,lock:0,lastStrike:-99,
    }));
    this.byId=Object.fromEntries(this.nodes.map(n=>[n.id,n]));
    this.lines=wiring.map(([a,b,capacity],i)=>{
      const line={a:this.nodes[a],b:this.nodes[b],capacity,i,length:1000,kwh:0,flow:0,open:false,broken:0,heat:0};
      line.a.links.push(line);line.b.links.push(line);return line;
    });
    this.local=new Distribution(this);
    this.auto=true;this.diesel=0;this.spent=0;this.generate=false;this.repair=null;
    this.blackout=0;this.stable=0;this.recovered=0;this.notice='Автоматика следит за нагрузкой';
    this.solve(0,false);
  }
  power(id,key=id==='rail'?'rail':'works',site){
    const n=this.byId[id];return !this.life.civil?.offline.has(site)&&n.online&&n.breakers[key]&&this.local.connected(site);
  }
  announce(msg){this.notice=msg;this.life.event('Сеть · '+msg)}
  command(key){
    const [cmd,arg]=key.split('-'),n=this.byId[arg],l=this.lines[Number(arg)];
    if(n&&designs[cmd]&&!n.job&&!n.plant[cmd]){
      const d=designs[cmd],s=this.life.renewal.store;
      if(s.steel<d.steel||s.parts<d.parts)this.announce('Мол ждёт прокат и узлы с «Репера»');
      else{
        s.steel-=d.steel;s.parts-=d.parts;
        n.job={type:cmd,age:0,transit:n.trip||0,paused:false};
        this.announce(n.name+' · отгрузили комплект со склада верфи');
      }
    }
    const branch=key.split('-')[2];
    if(cmd==='feed'&&n&&Object.hasOwn(n.breakers,branch))n.breakers[branch]=!n.breakers[branch];
    if(cmd==='actadis')broadcast(this,arg==='on');
    if(cmd==='pause'&&n?.job)n.job.paused=!n.job.paused;
    if(cmd==='remove'&&n&&!n.job&&n.plant[key.split('-')[2]]){
      const type=key.split('-')[2];
      if(type==='mast'&&(n.armed||n.lock||n.store))return;
      n.job={type,age:0,transit:n.trip||0,remove:true,paused:false};
    }
    if(cmd==='arm'&&n?.plant.mast&&!n.lock&&!n.store){
      n.armed=!n.armed;
      if(!n.armed)n.induction=0;
    }
    if(cmd==='release'&&n?.armed&&n.induction>=50){
      n.store=Math.round(n.induction*13);n.armed=false;n.induction=0;
      n.lastStrike=this.life.now;this.announce(n.name+' · разряд принят, ток пошёл в сеть');
    }
    if(n&&['pump','boiler','autoheat','electric'].includes(cmd)){
      const k=cmd==='autoheat'?'auto':cmd;n.heat[k]=!n.heat[k];
    }
    if(cmd==='heatmode'&&n)n.heat.mode=(n.heat.mode+1)%3;
    if(cmd==='oil'&&n)n.heat.order(this,n,true);
    if(cmd==='cogen')this.cogen=!this.cogen;
    if(cmd==='night')this.nightTest=!this.nightTest;
    if(cmd==='shed')this.shed=!this.shed;
    if(cmd==='shade'&&n)n.shade=!n.shade;
    if(n&&Object.hasOwn(n.lights,cmd))n.lights[cmd]=!n.lights[cmd];
    if(cmd==='frost')this.frost=!this.frost;
    if(cmd==='machine'&&this.machines?.[+arg]){
      const turbine=this.machines[+arg];turbine.brake=!turbine.brake;
    }
    if(cmd==='steam'&&n)n.steamMode=((n.steamMode||0)+1)%3;
    if(cmd==='rotor'&&n)n.brake=!n.brake;
    if(cmd==='isolate'&&n)n.off=!n.off;
    if(cmd==='priority'&&n)n.priority=!n.priority;
    if(cmd==='line'&&l&&!l.broken)l.open=!l.open;
    if(cmd==='mend'&&l?.broken&&!this.repair){
      if(this.life.ledger.kits<1)this.announce('Ждём ремкомплект в Дувре');
      else{
        this.life.ledger.kits--;this.repair=l;
        this.announce('Дувр · вылет бригады на линию '+(l.i+1));
      }
    }
    if(cmd==='spare'&&l?.broken&&!this.repair&&this.life.renewal?.store.parts>0){
      this.life.renewal.store.parts--;this.repair=l;
      this.announce('Мол · обходчики взяли запасной узел для линии '+(l.i+1));
    }
    if(cmd==='auto')this.auto=!this.auto;
    if(cmd==='start')this.start();
    if(cmd==='reset'){
      for(const q of this.nodes)q.off=q.priority=q.brake=false;
      for(const q of this.lines)q.open=false;
      for(const m of this.machines||[])m.brake=false;
      for(const q of this.nodes){q.steamMode=0;q.breakers=breakers()}
      this.auto=true;this.announce('Включены исправные линии и автоматический резерв');
    }
    if(cmd==='drill'&&!this.blackout){
      this.blackout=1;this.stable=0;
      this.trip(this.lines[2]);this.trip(this.lines[5]);this.trip(this.lines[7]);
      this.announce('Обледенение в Порт-Авале. Почините линии и продержитесь 20 секунд.');
    }
    this.solve(this.life.now,false);
  }
  trip(l){
    l.broken=100;l.heat=0;
    this.announce('Обрыв № '+(l.i+1)+' · '+l.a.name+' — '+l.b.name);
  }
  start(){
    if(this.diesel)return;
    const port=this.life.sites.boulogne;
    if(port.fuel<=1){this.announce('Последняя бочка у мельника. Ждём «Фитиль».');return}
    port.fuel--;this.diesel=75;this.spent++;this.announce('Булонь · заработал резервный дизель');
  }
  // Breadth-first augmenting paths. No delivery across a tripped or
  // saturated link. A reverse flow cancels the existing flow first.
  feed(end,wanted){
    let delivered=0;
    while(delivered<wanted){
      const queue=[end],parent=new Map([[end,null]]);
      let source;
      for(const n of queue){
        if(n.free>0){source=n;break}
        for(const l of n.links){
          if(l.broken||l.open)continue;
          const sign=l.b===n?1:-1,next=sign===1?l.a:l.b;
          if(parent.has(next)||l.flow*sign>=l.capacity)continue;
          parent.set(next,{line:l,sign,next:n});queue.push(next);
        }
      }
      if(!source)break;
      let amount=Math.min(source.free,wanted-delivered);
      for(let p=parent.get(source);p;p=parent.get(p.next))amount=Math.min(amount,p.line.capacity-p.sign*p.line.flow);
      for(let p=parent.get(source);p;p=parent.get(p.next))p.line.flow+=p.sign*amount;
      source.free-=amount;delivered+=amount;
    }
    return delivered;
  }
  build(n){
    const j=n.job;if(!j||j.paused)return;
    const d=designs[j.type];
    const travel=j.remove?j.age>=d.time:j.age<j.transit;
    j.wait=!travel&&n.storm>.72;
    if(j.wait)return;
    j.age++;
    if(j.age===d.time+j.transit){
      n.plant[j.type]=!j.remove;n.job=null;
      if(j.type==='bank'){
        n.limit=n.base*(j.remove?9:27);
        n.battery=Math.min(n.battery,n.limit);
      }
      if(j.remove)this.life.renewal.store.steel++;
      this.announce(n.name+' · '+d.name+(j.remove?' · лист возвращён на мол':' · под током'));
    }
  }
  solve(t,tick=true){
    const life=this.life;
    if(tick){
      for(const l of this.lines)if(l.broken){
        l.broken=Math.max(0,l.broken-(l===this.repair?8:1));
        if(!l.broken){
          if(this.repair===l)this.repair=null;
          this.announce('Восстановлена линия № '+(l.i+1)+' · '+l.a.name+' — '+l.b.name);
        }
      }
    }
    this.version=(this.version||0)+1;this.local.protect(tick);
    const clock=(t+240)%720;
    this.night=this.nightTest||clock>=555||clock<180;
    let gross=0,wanted=0;
    for(const n of this.nodes){
      const w=this.sample(n.id,t);
      n.weather=w;n.wind=w.speed;n.storm=w.storm;n.ambient=w.temperature??10;
      if(tick){
        this.build(n);
        if(n.lock)n.lock--;
        if(n.armed){
          n.induction=clamp(n.induction+(n.storm>.56?7+Math.round(4*n.storm):-3),0,110);
          if(n.induction>100){
            n.lastStrike=t;n.lock=18;n.armed=false;n.induction=0;
            this.announce(n.name+' · разряд ушёл в землю, защита на 18 секунд');
          }
        }
      }
      const wind=clamp(w.speed/6.4,0,1);
      const yard=n.id==='yard',ice=yard&&this.blackout&&this.blackout<=80;
      const braked=yard&&life.east?.stopped.has('turbine');
      n.heading=Math.atan2(-(w.z||0),w.x||1);
      n.output=n.brake||ice||braked||w.speed>25?0:Math.round((n.rated+(n.plant.wind?24:0))*wind**1.55);
      n.rotorPower=n.lock?0:n.output;
      n.coast=n.large=n.crown=n.diesel=0;
      for(const m of this.machines||[])if(m.id===n.id){
        const kw=m.solve(this.windAt(m,t),!!(n.brake||ice||braked||n.lock),tick);
        if(m.high)n.crown+=kw;else if(m.large)n.large+=kw;else n.coast+=kw;
      }
      n.coast=Math.round(n.coast);n.large=Math.round(n.large);
      const scale=n.crownOpen||life.civil?.offline.has('honnef')?0:48/Math.max(48,n.crown);
      for(const m of this.machines||[])if(m.high&&m.id===n.id){
        m.kw*=scale;if(tick)m.kwh+=m.kw/30;
      }
      n.crown=Math.round(n.crown*scale);
      n.output+=n.large+n.coast+n.crown;
      n.pulse=Math.min(48,n.store);
      if(tick)n.store-=n.pulse;
      n.output=(n.lock?0:n.output+n.pulse)+(n.mobile||0);
      const lab=life.tesla;
      if(tick&&lab?.node===n)lab.tick();
      n.wireless=lab&&(!tick||lab.node===n)&&this.nodes[lab.at]===n&&!n.off&&!n.lock?lab.power:0;
      n.output+=n.wireless;
      n.lineLoss=n.off?0:Math.floor(n.lossDebt);
      n.essential=loads(n,life)+n.lineLoss;
      const district=life.districts?.rows.find(r=>r.n===n);
      n.masked=!!(n.shade||district?.danger||(n.id==='boulogne'&&life.raid?.dim)||(n.id==='dover'&&life.fair?.blackout));
      n.saved=0;n.lighting=0;n.shed=0;
      const lit=this.night&&!n.off&&!n.masked;
      const reflection=lit&&life.sun?.lighting===n.id;
      n.lightPlan={home:lit&&n.breakers.home&&n.lights.home?4:0,shop:lit&&n.breakers.works&&n.lights.shop?3:0,street:lit&&n.breakers.city&&n.lights.street?3:0};
      if(reflection){n.saved=n.lightPlan.street;n.lightPlan.street=0}
      this.local.prepare(n);
      n.demand=n.essential+Object.values(n.lightPlan).reduce((a,b)=>a+b,0);
      // Steam take-off shares the boiler fuel. It runs locally on the
      // night watch, before purchasing imported diesel for the common bus.
      const extraction=n.steamMode===1||(!n.steamMode&&this.night&&this.auto&&this.cogen);
      n.steam=extraction&&(!n.water||n.water.boiler>=80)&&this.local.connected('boiler/'+n.id)&&n.breakers.city&&n.heat.boiler&&n.heat.pump&&!n.off&&!n.lock&&n.heat.water>42?
        Math.min(Math.ceil(n.rated*.76),n.steamMode===1?Infinity:Math.max(0,n.demand-n.output),Math.floor(n.heat.fuel/2)):0;
      if(tick)n.heat.fuel-=n.steam*2;
      n.output+=n.steam;
      wanted+=n.demand;gross+=n.output;
    }
    if(tick&&this.auto&&!this.diesel&&life.sites.boulogne.fuel>2&&
        (gross<wanted-5||this.nodes.some(n=>!n.off&&n.battery<n.base*2)))this.start();
    this.generate=this.diesel>0;
    if(this.generate){this.byId.boulogne.diesel=49;this.byId.boulogne.output+=49}
    for(const n of this.nodes){n.free=n.output;n.charge=0}
    for(const l of this.lines)l.flow=0;
    const order=this.nodes.slice().sort((a,b)=>Number(b.priority)-Number(a.priority)||
      Number(b.id==='rail')-Number(a.id==='rail')||a.battery/a.limit-b.battery/b.limit);
    for(const n of order){
      const prev=n.online;
      // The flywheel can wait for a charging slot. Never drop a signal
      // or a circulation pump to recharge an unloaded converter.
      const request=(this.shed?n.essential:n.demand)-n.traction;
      n.received=this.feed(n,request);
      const discharge=Math.min(n.battery,request-n.received);
      n.charge=-discharge;
      n.online=!n.off&&n.received+discharge===request;
      if(tick&&n.online!==prev)this.announce(n.name+(n.online?' · питание восстановлено':' · не хватает мощности'));
    }
    for(const n of order){
      const kw=n.online?this.feed(n,n.traction):0;
      const consumer=this.local.houses.get('traction/'+n.id);
      if(consumer)consumer.load-=n.traction-kw;
      n.received+=kw;n.traction=kw;
    }
    // Interruptible circuits come after heating and motors. A partial
    // lighting allocation powers a proportion of the luminaires.
    for(const key of ['home','shop','street'])for(const n of order){
      const need=n.lightPlan[key];
      let got=!need||!n.online?0:this.shed?this.feed(n,need):need;
      if(this.shed&&n.online&&got<need){
        const extra=Math.min(need-got,Math.max(0,Math.floor(n.battery+n.charge-n.base*3)));
        n.charge-=extra;got+=extra;
        n.received-=extra;
      }
      if(this.shed)n.received+=got;
      n.lighting+=got;n.shed+=need-got;n.lit[key]=need?got/need:0;
    }
    for(const n of order){
      if(n.online&&!n.charge)n.charge=this.feed(n,Math.min(9,n.limit-n.battery));
      if(tick)n.battery+=n.charge;
    }
    const total=fn=>this.nodes.reduce((v,n)=>v+fn(n),0);
    const generated=total(n=>n.output),battery=total(n=>-n.charge),reserve=total(n=>n.free);
    const served=total(n=>n.received+Math.max(0,-n.charge));
    this.balance={generated,wireless:total(n=>n.wireless),battery,reserve,served,wanted,deficit:wanted-served,
      lights:total(n=>n.lighting),shed:total(n=>n.shed),mobile:total(n=>n.mobile||0),
      steam:total(n=>n.steam),wind:total(n=>n.rotorPower+n.coast+n.large+n.crown),diesel:this.generate?49:0,
      traction:total(n=>n.traction),pumping:total(n=>n.pumping),pulse:total(n=>n.pulse)};
    if(tick)for(const n of this.nodes)n.lossDebt-=Math.min(n.lineLoss,n.received+Math.max(0,-n.charge));
    this.local.meter(tick);lineMeters(this,tick);meter(this,tick);
    if(!tick)return;
    for(const n of this.nodes){
      n.water?.step(this,n,t);
      n.heat.step(this,n);
    }
    if(this.diesel)this.diesel--;
    for(const l of this.lines){
      if(l.broken||l.open)continue;
      const gust=Math.max(l.a.storm,l.b.storm);
      l.heat=clamp(l.heat+(gust>.68&&Math.abs(l.flow)>=l.capacity*.91?1:-.6),0,11);
      if(l.heat>=11&&!this.lines.some(q=>q.broken))this.trip(l);
    }
    if(this.blackout){
      this.blackout++;
      this.stable=this.nodes.every(n=>n.online)&&!this.lines.some(l=>l.broken)?this.stable+1:0;
      if(this.stable>=20){
        this.recovered=this.blackout-1;this.blackout=0;
        this.announce('Все районы под током. Сеть восстановлена за '+this.recovered+' с.');
      }
    }
  }
}
