import {releaseFittings} from '../refit/patina.js';
import {deck} from '../content/cruiserHull.js';
import {gate} from '../refit/passage.js';
import {districts} from './districts.js';
import {centre,front,roleFor,onSquare} from './plan.js';
import {frontage} from './architecture.js';
import {room} from './rooms.js';
import {neighbours} from './people.js';
import {business,counter,groceries} from './shops.js';

export function market(scene,p,b){
 const q=new BABYLON.Vector3();
 let block,people,until=-1,receipt='',speaking=-1;
 function clear(){
  if(!block)return;
  if(people){people.node.setEnabled(false);people.node.parent=null}
  releaseFittings(block.node);block=null;until=-1;
 }
 function build(a){
  const area=districts[a.id],node=new BABYLON.TransformNode('Пассаж · '+a.name,scene);
  node.position.set(a.x+a.face*gate,a.y+deck,a.z+a.face*centre(a));
  node.rotation.y=-a.angle;
  const fronts=[-1,1].map(s=>frontage(scene,node,area,s,true));
  block={a,area,node,fronts,trays:[]};
 }
 function update(time,camera){
  const a=p.berth;
  if(block&&block.a!==a)clear();
  if(!a||a.station)return;
  if(!block)build(a);
  const {node,area,fronts,trays}=block;
  // Amortise shop, saloon and rig construction over separate frames.
  if(trays.length<2){
   const i=trays.length;
   trays.push(room(scene,fronts[i],area,!!i));return;
  }
  if(camera){
   const v=camera.position;camera.getDirectionToRef(BABYLON.Axis.Z,q);
   const x=node.position.x-v.x,z=node.position.z-v.z;
   const inView=x*x+z*z<47*47&&(x*q.x+z*q.z)*(scene.useRightHandedSystem?-1:1)>-11;
   if(!inView){if(people?.node.isEnabled())people.node.setEnabled(false);return}
  }
  const stock=groceries(p.exchange,area.id);
  if(!people)people=neighbours(scene);
  if(people.node.parent!==node)people.node.parent=node;
  if(!people.node.isEnabled())people.node.setEnabled(true);
  people.step(time,area,stock,until>time?speaking:-1,time+7-until);
  trays[0].setEnabled(stock.shelf>0);trays[1].setEnabled(stock.kitchen>0);
 }
 function location(){
  const a=p.berth;if(!a||a.station||!b.high||b.recall||b.errand)return;
  const area=districts[a.id],x=b.x-gate;
  if(onSquare(b)&&Math.abs(x)>front){
   const role=roleFor(x);
   if(Math.abs(x)>front+2.7&&Math.abs(b.z-centre(a))<2.1)return {area,role};
   return {area,inside:role};
  }
  if(Math.abs(x)<4.49&&b.z>=centre(a)-6&&b.z<=a.end+.9&&(!b.ashore||Math.abs(x)<1.46))return {area};
 }
 function details(){
  const place=location();
  if(!place)return;
  const {area,role,inside}=place;
  if(role){
   const info=counter(p.exchange,area,role);
   if(until>p.exchange.state.now&&speaking===(role==='pub'?1:0))info.hint=receipt;
   return {...info,role};
  }
  if(inside)return {title:area[inside],hint:'Подойдите к стойке. G — вернуться на корабль.',actions:[]};
  return {title:'Торговая пристань',hint:area.shop+' · '+area.pub,actions:[['shop','К лавке'],['pub','В кабак']]};
 }
 function act(key){
  const place=location();if(!place)return false;
  if(place.role){
   const text=business(p.exchange,place.area,place.role,key);
   if(!text)return false;
   receipt=text;until=p.exchange.state.now+7;speaking=place.role==='pub'?1:0;
  }else if(key==='shop'||key==='pub'){
   b.errand=key==='shop'?-1:1;until=-1;
  }else return false;
  return true;
 }
 return {update,act,details,dispose(){clear();people?.node.dispose()}};
}
