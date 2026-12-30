import {Simulation} from './sim/core.js';
import {AvalLine,PostRun} from './avalLine.js';
import {Meridian} from './meridian.js';
// The same stocks are read by PortLedger and the two tenders.
// One game second is two minutes on the port clock.
export const settlements = {
  dover:{name:'Дувр',people:186,trade:'Мастерские',product:'запчасти'},
  boulogne:{name:'Булонь',people:142,trade:'Мельница',product:'мука'},
  mine:{name:'Рудокоп',people:32,trade:'Драга',product:'руда'},
  rig:{name:'Стальной остров',people:48,trade:'Скважина',product:'топливо'},
};
export const commodities={food:'провизия',ore:'руда',fuel:'топливо'};
export const lines=[
  {id:'ore',name:'Крот',from:'mine',to:'dover',duration:38,offset:0},
  {id:'fuel',name:'Фитиль',from:'rig',to:'boulogne',duration:58,offset:7},
];
export function portTime(t){
  const m=480+Math.floor(t*2);
  return {day:Math.floor(m/1440)+1,hour:Math.floor(m/60)%24,
    clock:String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
}
export function tenderPosition(line,t){
  const cycle=line.duration+8,clock=t+line.offset-(line.delay||0);
  const outward=Math.floor(clock/cycle)%2===0,elapsed=clock%cycle;
  const a=outward?line.from:line.to,b=outward?line.to:line.from;
  return {a,b,elapsed,u:Math.max(0,elapsed-8)/line.duration,eta:Math.ceil(cycle-elapsed),outward};
}
const cap=12;
// Ration tokens circulate between the pay office and the canteen. Each
// relief contains households with the same per-person wage and balance.
export function mealPrice(s){
  if(s.food<s.rations)return 0;
  return s.food<=s.rations*2?4:s.food>=10?2:3;
}

export class ChannelLife {
  constructor(ledger,origin){
    this.ledger=ledger;
    this.origin=origin;
    this.now=0;
    this.sim=new Simulation(()=>this.now);
    this.sites={dover:{food:8,ore:3},boulogne:{food:7,fuel:3},mine:{food:3,ore:7},rig:{food:3,fuel:6}};
    this.history=[];
    this.aval=new AvalLine();
    this.post=new PostRun();
    this.meridian=new Meridian();
    this.water={volume:8,collecting:false,washed:0,missed:0};
    this.vessels=lines.map(line=>({...line,hold:null}));
    for(const [id,s] of Object.entries(this.sites)){
      const population=settlements[id].people;
      s.till=population*10;
      s.crews=Array.from({length:4},(_,i)=>({
        size:Math.floor(population/4)+Number(i<population%4),
        wallet:8,pay:null,spent:null,served:0,
      }));
      s.productionToday=0;s.atBell=0;
      s.meals=0;s.missed=0;s.rations=id==='dover'||id==='boulogne'?2:1;
      s.fed=true;s.output=0;s.reason='';s.breakTime=false;
    }
    this.event('Утренняя смена вышла на работу.');
    this.step(0);
  }
  event(message){
    this.sim.emit({kind:'chronicle',text:message});
    this.history.unshift({time:this.now,message});
    this.history.length=Math.min(12,this.history.length);
  }
  update(time){
    const until=Math.floor(time-this.origin);
    while(this.now<until)this.step(++this.now);
    this.press?.drive?.advanceTo(time);
  }
  drawWater(t){
    // Weather is sampled on the same integer clock as food and cargo.
    // One division is a cubic metre. Homes have first claim on the last three.
    const w=this.water,wasLow=w.volume<=3;
    w.collecting=this.cloudAtWell(t)>.4;
    if(w.collecting&&t%4===0&&w.volume<12)w.volume++;
    if(t%30===0&&w.volume)w.volume--;
    if(t%60===0){
      if(w.volume>3){w.volume--;w.washed++}
      else w.missed++;
    }
    if(wasLow!==(w.volume<=3))this.event(wasLow?
      'Остров печати · воды снова хватает для прачечной.':
      'Остров печати · остаток воды оставили жильцам. Прачечная закрыта.');
  }
  step(t){
    if(this.lower&&t%85===0&&this.lower.fruit<6){
      const garden=(t/85)%2?1:-1;
      if(!this.civil?.offline.has('below/garden/'+garden))this.lower.fruit++;
    }
    this.grid?.solve(t);this.victuals?.step(t);
    if(t&&this.cloudAtWell)this.drawWater(t);
    // Docking is a transfer, never a new source of stock. Reserve room in
    // the receiving store while the vessel is in transit.
    for(const v of this.vessels){
      if(v.disabled){v.delay=(v.delay||0)+1;continue}
      const {elapsed,a,b,outward}=tenderPosition(v,t);
      if(elapsed===0&&v.mail?.length){
        for(const number of v.mail)this.atlantic.pouch(this,a,number);
        this.event('«'+v.name+'» · вахта получила письма с запада · № '+v.mail.join(', ')+'.');
        v.mail=null;
      }
      if(elapsed===0&&v.hold){
        const {kind,lots}=v.hold;
        this.sites[a][kind]+=lots;
        this.event('«'+v.name+'» → '+settlements[a].name+' · '+commodities[kind]+' +'+lots);
        v.hold=null;
      }
      if(elapsed===8){
        if(v.detained){v.delay=(v.delay||0)+1;continue}
        if(this.closed?.(a,t)){
          if(!v.waiting)this.event('«'+v.name+'» · '+settlements[a].name+' задерживает выход из-за шквала.');
          v.waiting=true;
          v.delay=(v.delay||0)+1;
          continue;
        }
        if(v.waiting)this.event('«'+v.name+'» · шквал прошёл, выход разрешён.');
        v.waiting=false;
        const kind=outward?v.id:'food',source=this.sites[a];
        if(!outward&&source.forward?.length){v.mail=source.forward;source.forward=[]}
        const lots=Math.min(outward?5:3,source[kind]-(outward?0:3),this.space(b,kind));
        if(lots>0){source[kind]-=lots;v.hold={kind,lots}}
        else this.event('«'+v.name+'» вышел без груза.');
      }
    }
    this.bunker?.step(this,t);
    this.atlantic?.step(this,t);
    this.patrol?.step(t);
    this.sounding?.step(t);
    // The civil fleet services one vessel every three port hours.
    if(t&&this.press)this.press.update(t);
    else if(t&&t%90===0&&this.ledger.kits){
      this.ledger.kits--;
      this.event('Дувр · ремкомплект передан в док.');
    }
    if(t&&t%180===0)this.event('Заступила смена № '+(1+Math.floor(t/180)%4)+'.');
    for(const [id,s] of Object.entries(this.sites)){
      const city=s.rations===2;
      if(t%180===0){
        s.shift=Math.floor(t/180)%4;
        s.watch=s.crews[s.shift].size;
      }
      if(t%720===480)s.productionToday=0;
      s.breakTime=t%90>=77;
      if(t%90===77){
        const crew=s.crews[s.shift],price=mealPrice(s),wasFed=s.fed;
        const wage=2+Number(s.output>s.atBell);
        s.atBell=s.output;
        crew.pay=Math.min(wage,Math.floor(s.till/crew.size));
        s.till-=crew.pay*crew.size;
        crew.wallet+=crew.pay;
        s.fed=price>0&&crew.wallet>=price;
        crew.spent=s.fed?price:0;
        if(s.fed){
          crew.served++;
          crew.wallet-=price;
          s.till+=price*crew.size;
          s.food-=s.rations;s.meals+=s.watch;
        }else s.missed+=s.watch;
        if(s.fed!==wasFed){
          const cause=!price?'нет провизии':'не хватило жетонов';
          this.event(settlements[id].name+' · '+(s.fed?'столовая снова работает.':cause+'. Выработка снижена.'));
        }
      }
      s.onShift=s.breakTime?0:s.fed?s.watch:Math.floor(s.watch/2);
      if(s.evacuated){
        s.onShift=Math.max(0,s.onShift-Math.ceil(s.evacuated/4));
        if(t%30===0&&s.food){s.food--;s.reliefMeals=(s.reliefMeals||0)+1}
      }
      if(city&&!this.grid?.byId?.[id]?.water?.starved&&(!this.grid||this.grid.power(id,'works',id==='dover'?'bakery':'flour'))&&s.food<=6&&this.space(id,'food')>=5&&t%30===0){
        const key=id==='dover'?'portFlour':'flour';
        // Keep a lot for the next factory shift or export.
        if(this.ledger[key]>1){this.ledger[key]--;s.food+=5;if(this.victuals)this.victuals.baked[id]+=5;this.event(settlements[id].name+' · пекарня выдала 5 партий хлеба.')}
      }
      if(!city&&s.reason&&this.space(id,id==='mine'?'ore':'fuel')>0)this.status(id,'');
      if(!city&&t&&t%24===0){
        const kind=id==='mine'?'ore':'fuel';
        if(this.space(id,kind)<=0)this.status(id,'Склад заполнен');
        else if(this.working(id)){
          s[kind]++;s.output++;s.productionToday++;this.status(id,'');
        }
      }
    }
    this.renewal?.step(this,t);
    this.logistics?.step(t);
  }
  powered(id){
    const site={mine:'mineWorks',rig:'oilworks',boulogne:'flour',dover:'workshops'}[id];
    return !this.grid||this.grid.power(id,'works',site);
  }
  reason(id){
    const l=this.ledger;
    if(this.sites[id].evacuated&&this.now%40<20)return 'Часть смены в укрытии';
    if(!this.powered(id))return 'Нет питания · проверьте сеть';
    if(this.grid?.byId?.[id]?.heat?.cold)return 'Холодный цех · прогрейте до 14 °C';
    if(id==='dover'){
      if(l.kits>=4&&l.spares>=8)return 'Склад заполнен';
      if(!l.portFlour)return 'Ожидают муку';
      if(!this.sites.dover.ore)return 'Ожидают руду';
    }else if(id==='boulogne'){
      if(l.flour>6)return 'Склад заполнен';
      if(l.grain<2)return 'Ожидают зерно';
      if(!l.millParts)return 'Ожидают запчасти';
      if(!this.sites.boulogne.fuel)return 'Ожидают топливо';
    }else return this.sites[id].reason;
    return '';
  }
  toggleMachine(id){
    if(id!=='mine'&&id!=='rig')return;
    const site=this.sites[id];
    site.stopped=!site.stopped;
    this.event(settlements[id].name+(site.stopped?' · механик отключил привод.':' · привод разрешён.'));
  }
  working(id){
    const s=this.sites[id];
    return (!s.evacuated||this.now%40>=20)&&this.powered(id)&&!this.grid?.byId?.[id]?.heat?.cold&&!s.stopped&&!s.breakTime&&(s.fed||Math.floor(this.now/45)%2===0);
  }
  status(id,reason){
    const s=this.sites[id];
    if(s.reason===reason)return;
    s.reason=reason;
    this.event(settlements[id].name+' · '+(reason||'производство возобновлено')+'.');
  }
  shift(id){
    const s=this.sites[id],kind=id==='dover'?'ore':'fuel';
    if(!this.working(id))return false;
    if(!s[kind]){this.status(id,id==='dover'?'Ожидают руду':'Нет топлива');return false}
    s[kind]--;s.output++;s.productionToday++;this.status(id,'');
    if(id==='boulogne')this.aval.steam=Math.min(48,this.aval.steam+12);
    return true;
  }
  space(id,kind){
    const waiting=this.vessels.reduce((n,v)=>{
      const to=v.hold?.kind==='food'?v.from:v.to;
      const b=v.lighter;
      return n+(b?.to===id&&b.kind===kind?b.lots:0)+(id===to&&v.hold?.kind===kind?v.hold.lots:0);
    },0);
    const inbound=id==='boulogne'&&kind==='fuel'?(this.bunker?.lots||0)+(this.bunker?.lighter?.lots||0):0;
    return cap-this.sites[id][kind]-waiting-inbound;
  }
}
