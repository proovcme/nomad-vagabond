import {districts} from './districts.js';
import {portTime} from '../channelLife.js';

const day=720;
const hours={shop:[5,20],pub:[7,26]};
const vendors=Object.values(districts);
export function shift(role,t){
 const [open,close]=hours[role];
 const elapsed=(t+240-open*30+day)%day;
 const duration=(close-open)*30;
 // Walk from the stair door to the till before the first sale.
 const travel=3;
 const distance=elapsed<duration?0:Math.min(1,(elapsed-duration)/travel,(day-elapsed)/travel);
 return {serving:elapsed<duration,distance,coming:elapsed>day-travel,opens:open};
}
export function groceries(exchange,id){
 const state=exchange.state;
 const stalls=state.stalls??={};
 return stalls[id]??={shelf:6,kitchen:8,served:0,delivery:null};
}
// Bulk food is broken down into 48 wrapped parcels. A wholesale lot is
// charged to the port once, including for distant counters. A shortage
// postpones delivery and never draws down the last crew rations.
export function restock(x,id,shop){
 if(shop.shelf>2)return;
 const local={horta:'coffee',dakar:'oil',belem:'coffee'}[id];
 if(local){
  const source=x.state[id];
  if(source[local]>1){source[local]--;shop.shelf+=6}
  return;
 }
 const north=['tyne','helgoland','dogger','esbjerg'].includes(id);
 const depot=north?'esbjerg':id==='Дувр'?'dover':id==='Булонь-сюр-Мер'?'boulogne':
  districts[id].serial%2?'boulogne':'dover';
 const source=north?x.state[depot]:x.ledger.life.sites[depot];
 const kind=north?'fish':'food';
 const reserve=x.state.wholesale??={};
 if(!reserve[depot]){
  if(source[kind]<=(source.rations||1)+1)return;
  source[kind]--;reserve[depot]=48;
 }
 reserve[depot]-=6;shop.shelf+=6;
}
export function round(t,area){
 // A porter does one round each port hour, offset by quay.
 const local=t+240,base=Math.floor(local/30)*30;
 const elapsed=local-base-(area.serial%5);
 return {elapsed,on:base%day>=210&&base%day<600&&elapsed>=0&&elapsed<25};
}
export function townTick(exchange,t){
 // No per-resident ticking off screen. Only five departure groups per hour.
 const second=t%30;
 if(second!==0&&second>4&&(second<12||second>16))return;
 for(const area of vendors){
  const {id}=area;
  if(second===0&&t%180===120)restock(exchange,id,groceries(exchange,id));
  const {elapsed,on}=round(t,area);
  if(!on||elapsed!==0&&elapsed!==12)continue;
  const shop=groceries(exchange,id);
  if(elapsed===0&&shop.shelf>0&&shop.kitchen<=4&&!shop.delivery){
   shop.shelf--;shop.delivery={start:t};
  }
  if(elapsed===12){
   if(shop.delivery){shop.kitchen+=4;shop.delivery=null}
   if(shop.kitchen>0){shop.kitchen--;shop.served++}
  }
 }
}
export function counter(x,area,role){
 const s=x.state,shop=groceries(x,area.id),pub=role==='pub',shiftNow=shift(role,s.now);
 const title=area[role]+' · '+portTime(s.now).clock;
 const actions=[];
 const name=pub?area.host:area.clerk;
 if(!shiftNow.serving)return {title,hint:'Смена закончилась. '+name+' вернётся в '+shiftNow.opens+':00.',actions};
 let hint=name+' · '+s.cash+' фр.　';
 if(pub){
  hint+=area.meal+' · осталось '+shop.kitchen;
  if(s.parcel&&s.parcel.from!==area.id&&shop.kitchen+(shop.delivery?4:0)<=8)actions.push(['deliver','Сдать посылку · +4 фр.']);
  if(shop.kitchen>0&&s.cash>=1)actions.push(['dine','Заказать · 1 фр.']);
  actions.push(['listen','Спросить о городе']);
 }else{
  hint+=area.goods+' · на полке '+shop.shelf;
  if(s.parcel)hint+=' · сдайте посылку в другом порту';
  else if(shop.shelf&&s.cash>=2)actions.push(['parcel','Взять посылку · 2 фр.']);
  actions.push(['ask','Спросить о поставках']);
 }
 return {title,hint,actions};
}
export function business(x,area,role,key){
 if(!counter(x,area,role).actions.some(a=>a[0]===key))return '';
 const s=x.state,shop=groceries(x,area.id);
 let receipt;
 if(key==='listen')return area.host+' — '+area.tale;
 if(key==='ask'){
  if(shop.delivery)return area.clerk+' — Носильщик уже взял свёрток для кухни.';
  if(s.parcel)return 'В сумке '+districts[s.parcel.from].goods+'. Ищите кухню в другом порту, где осталось не больше восьми порций.';
  return area.clerk+' — Отнесите посылку в кабак другого порта. Там дадут четыре франка, если в кладовой есть место.';
 }
 if(key==='parcel'){
  s.cash-=2;shop.shelf--;s.parcel={from:area.id,id:++s.serial};
  receipt='Посылка № '+s.parcel.id+' · '+area.goods+'. Отвезите в кабак другого порта. −2 фр.';
 }else if(key==='deliver'){
  receipt='Принята посылка № '+s.parcel.id+' из «'+districts[s.parcel.from].shop+'». +4 фр.';
  shop.kitchen+=4;s.cash+=4;s.parcel=null;
 }else{
  shop.kitchen--;shop.served++;s.cash--;
  receipt=area.meal+' · −1 фр. «'+area.pub+'»';
 }
 x.note(receipt);return receipt;
}
