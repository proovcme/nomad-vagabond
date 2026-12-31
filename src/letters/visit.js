import {testimony} from './ocean.js';
import {sites,stationInfo,operate,homecoming,log,halt} from './case.js';
import {admit,nearStand} from './route.js';
import {lowerLine} from './siding.js';
import {shift} from '../quays/shops.js';

export function investigation(scene,p,b,district){
 const rail=lowerLine(scene,p);
 const view=p.viewer={};
 let port,reply;
 function details(){
  const a=p.berth;
  if(!a||b.recall||b.errand||!b.high)return;
  if(a.station&&b.ashore){
   if(b.postDistance<3.6)return stationInfo(p.docket,halt,view);
   return {title:'Разъезд Ноль · '+Math.round(b.postDistance)+' м',hint:'В конце платформы звонит телефон. Идите по настилу к вагону.',actions:[]};
  }
  if(nearStand(b))return stationInfo(p.docket,a.id,view);
  const c=district.details();
  if(!c)return;
  if(sites[a.id]&&c.actions.some(([k])=>k==='pub')){
   c.actions.push(['inspect',sites[a.id].device]);
  }
  if(c.role==='pub'&&testimony(p.docket,a.id)&&c.actions.some(([k])=>k==='listen')){
   c.actions.push(['line','О нижней линии']);
   if(reply)c.hint=reply;
  }
  if(a.id==='wrecks'&&c.role==='shop'){
   const d=p.docket;
   if(d.sent&&!d.home){
    const working=shift('shop',p.exchange.state.now).serving;
    c.actions.unshift(['mother',working?'Передать ответ Розе':'Оставить в ящике']);
   }else c.actions.push(['case',d.home?'Письмо Лиз':'Письмо Розы']);
   if(reply)c.hint=reply;
  }
  return c;
 }
 function act(k){
  if(k==='inspect'){b.errand='inspect';return true}
  if(k==='line'){
   const d=p.docket,id=p.berth.id;
   reply=testimony(d,id);
   if(!d.witnesses.includes(id))d.witnesses.push(id);
   return true;
  }
  if(k==='mother'){
   const working=shift('shop',p.exchange.state.now).serving;
   p.docket.home=true;
   reply=working?homecoming:'Под конвертом два правых ботинка. На обороте конверта новый штемпель. J · Письмо.';
   return true;
  }
  reply='';
  if(operate(p.docket,p.berth?.id,k,view)){
   admit(p);
   if(k==='jack')p.stamps.add(halt);
   if(k==='send')p.exchange.note(log(p.docket));
   return true;
  }
  return false;
 }
 return {details,act,dispose:rail.dispose,update(eye,t){
  if(p.berth!==port){
   port=p.berth;view.error='';view.confirm='';reply='';
  }
  rail.update(eye,t);
 }};
}
