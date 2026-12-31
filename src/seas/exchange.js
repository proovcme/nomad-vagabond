import {charts,ports} from '../meridian/log.js';
import {exportsByPort,restorePackets,oceanKind,nextCall,packetWork} from './packet.js';
import {townTick} from '../quays/shops.js';
import {freightTick,homeRecord,inland,restoreHome} from './channel.js';
import {portTime} from '../channelLife.js';
export const labels={...charts,atlantic:'Атлантика',channel:'Ла-Манш',north:'Северное море'};
export const goods={cable:'кабель',oil:'масло',coffee:'кофе',fish:'треска',coal:'уголь',spares:'запчасти',flour:'мука'};
export const names={...ports,horta:'Орта',dakar:'Дакар',belem:'Белен',dover:'Дувр',boulogne:'Булонь',tyne:'Тайн',esbjerg:'Эсбьерг',dogger:'Доггер-банка',helgoland:'Гельголанд'};
export const markets={
 ...exportsByPort,
 dover:{sell:'spares',buy:'fish'},boulogne:{sell:'flour',buy:'coal'},
 tyne:{sell:'coal',buy:'spares'},esbjerg:{sell:'fish',buy:'flour'}
};
const price={cable:9,oil:8,coffee:6,flour:5,spares:8,coal:6,fish:4};
const circuit={dover:'tyne',tyne:'boulogne',boulogne:'esbjerg',esbjerg:'dover'};
const lane=(name,from,to,depart,duration)=>({name,from,to,depart,duration,serial:0,load:null});
const stock=()=>({
 now:0,transfer:{},cash:42,hold:null,serial:0,journal:[],received:0,
 tyne:{coal:6,spares:3},esbjerg:{fish:5,flour:3},dogger:{fish:2,flour:2},helgoland:{coal:0},
 dover:{fish:0},boulogne:{coal:0},mined:0,caught:0,
 routes:[lane('Сивуч','dover','tyne',7,96),lane('Фарн','esbjerg','dover',19,102),
  lane('Лоцман','dogger','esbjerg',10,46),lane('Факел','tyne','helgoland',33,62)]
});
export function marketId(id){return id==='Дувр'?'dover':id==='Булонь-сюр-Мер'?'boulogne':id}
export const eta=(r,t)=>Math.max(0,Math.ceil((r.load?r.depart+r.duration:r.depart)-t));
export class Exchange{
 constructor(saved,line){
  this.state=saved?.trade||stock();
  this.state.transfer??={};
  restorePackets(this.state);
  this.ledger=line?.ledger||inland(saved?.home);
  if(line){
   restoreHome(this.ledger,saved?.home);
   line.freightClock=this.state.now;line.lastClock=this.state.now+26;
  }
 }
 record(){return {trade:this.state,home:homeRecord(this.ledger)}}
 note(text){
  const s=this.state,{day,clock}=portTime(s.now);
  s.journal.unshift(day+' / '+clock+'　'+text);
  if(s.journal.length>24)s.journal.pop();
 }
 store(port,kind){
  if(port==='dover'&&kind==='spares'||port==='boulogne'&&kind==='flour')return this.ledger;
  return this.state[port];
 }
 amount(port,kind){return this.store(port,kind)[kind]}
 quote(port,kind){
  const m=markets[port];
  if(!m||m.sell!==kind&&m.buy!==kind)return 0;
  const n=this.amount(port,kind);
  return price[kind]+(m.buy===kind?5:1)-Math.floor(Math.min(9,n)/3);
 }
 trade(port,command){
  const s=this.state,m=markets[port];
  if(!m)return false;
  const kind=command==='buy'?m.sell:m.buy,k=this.quote(port,kind),store=this.store(port,kind);
  if(command==='buy'&&!s.hold&&s.cash>=k&&store[kind]>0){
   store[kind]--;s.hold={kind,origin:port,id:++s.serial};s.cash-=k;
   this.note('«Бродяга» · № '+s.serial+' · '+goods[kind]+' · '+names[port]+' · −'+k);
  }else if(command==='sell'&&s.hold?.kind===kind&&store[kind]<12&&!s.transfer[port]){
   store[kind]++;s.cash+=k;this.note('«Бродяга» · № '+s.hold.id+' · '+names[port]+' · сдано · +'+k);s.hold=null;
  }else return false;
  return true;
 }
 advance(target,background){
  const s=this.state;
  while(s.now<Math.floor(target)){
   const t=++s.now;
   if(background)freightTick(this.ledger,t);
   this.produce(t);
   townTick(this,t);
   for(const r of s.routes)this.transfer(r,t);
  }
 }
 produce(t){
  const s=this.state,life=this.ledger.life;
  packetWork(s,t);
  for(const [port,job] of Object.entries(s.transfer)){
   if(this.obstructed?.(port,t-job.start)){
    job.start++;continue;
   }
   if(t-job.start>=15&&!job.unloaded){
    const store=this.store(port,job.kind);
    if(store[job.kind]+job.lots>12)continue;
    store[job.kind]+=job.lots;job.unloaded=true;s.received+=job.lots;
    this.note(names[port]+' · склад принял № '+job.id+' · '+goods[job.kind]+' × '+job.lots);
   }
   if(t-job.start>=29&&job.unloaded)delete s.transfer[port];
  }
  if(t%45===0&&s.tyne.spares&&s.tyne.coal<=9){
   s.tyne.spares--;s.tyne.coal+=3;s.mined+=3;
  }
  if(t%39===0&&s.dogger.flour&&s.dogger.fish<=8){
   s.dogger.flour--;s.dogger.fish+=4;s.caught+=4;
  }
  if(t%60===0&&s.helgoland.coal)s.helgoland.coal--;
  if(t%16===0&&s.dover.fish&&life.space('dover','food')>=2){
   s.dover.fish--;life.sites.dover.food+=2;life.event('Рыба с Доггер-банки передана в столовую Дувра.');
  }
  if(t%21===0&&s.boulogne.coal&&life.space('boulogne','fuel')>0){
   s.boulogne.coal--;life.sites.boulogne.fuel++;life.event('Тайнский уголь принят котельной мельницы.');
  }
 }
 transfer(r,t){
  const s=this.state;
  if(!r.load){
   if(t<r.depart)return;
   const kind=r.packet?oceanKind(r):r.from==='dogger'?'fish':r.from==='helgoland'?null:r.from==='esbjerg'&&r.to==='dogger'?'flour':markets[r.from].sell;
   const local=r.to==='helgoland'||r.from==='helgoland'||r.from==='dogger'||r.to==='dogger';
   const reserve=r.packet?2:kind==='spares'||kind==='flour'?1:0;
   const inbound=s.routes.reduce((sum,v)=>sum+(v.to===r.to&&v.load?.kind===kind?v.load.lots:0),0);
   const pending=s.transfer[r.to];
   const onPier=pending&&!pending.unloaded&&pending.kind===kind?pending.lots:0;
   const lots=kind?Math.max(0,Math.min(local?2:3,this.amount(r.from,kind)-reserve,12-this.amount(r.to,kind)-inbound-onPier)):0;
   if(lots)this.store(r.from,kind)[kind]-=lots;
   r.load={kind:lots?kind:null,lots,id:++s.serial};r.serial++;
   this.note(r.name+' № '+s.serial+' · '+names[r.from]+' → '+names[r.to]+' · '+(lots?goods[kind]+' × '+lots:'балласт'));
  }else if(t>=r.depart+r.duration){
   const {kind,lots,id}=r.load;
   if(lots){
    const store=this.store(r.to,kind);
    if(store[kind]+lots>12||s.transfer[r.to]){r.wait=true;return}
    if(r.to==='dover'||r.to==='boulogne'){
     store[kind]+=lots;s.received+=lots;
    }else s.transfer[r.to]={...r.load,start:t,unloaded:false};
    this.note(names[r.to]+' · квитанция № '+id+' · '+goods[kind]+' × '+lots);
   }
   const shuttle=['helgoland','dogger'].some(id=>id===r.from||id===r.to);
   [r.from,r.to]=[r.to,r.packet?nextCall(r):shuttle?r.from:circuit[r.to]];r.load=null;r.depart=t+18;r.wait=false;
  }
 }
}
