import {Passage,davit,racks,clamp} from './passage.js';
import {stop,readyForRig,ward,nextDoor,yardTask,basketPose,wheel} from './handling.js';
import {deck} from '../content/cruiserHull.js';
const signed=v=>(v>.05?'+':'')+v.toFixed(1);
export function wheelKeys(){
 return [['KeyW','Ход +'],['KeyS','Ход −'],['KeyA','↶'],['KeyD','↷'],['KeyQ','⇐'],['KeyR','⇒'],['ArrowUp','↑'],['ArrowDown','↓'],['Space','Стоп']]
 .map(([k,s])=>'<button data-walk="'+k+'">'+s+'</button>').join('');
}
export class WatchRoute{
 constructor(w,boots,draft,first){
  this.w=w;this.b=boots;
  const p=this.p=new Passage(w.id,draft?.passage);
  if(w.id!=='refit'&&draft&&!draft.passage&&w.stage>0){
   p.phase='job';p.x=p.to.x;p.y=p.to.y;p.z=p.to.z;
  }
  if(p.lower||p.hoist){
   Object.assign(boots,{x:davit,z:14.42,y:deck,high:true,yaw:-Math.PI/2,pitch:-.21});
  }else if(p.phase==='return'){
   const [x,z]=racks[p.order[3]];
   Object.assign(boots,{x,z:z-2,y:deck,high:true,yaw:-Math.PI/2,pitch:-.12});
  }else if(first&&p.index||p.phase==='flight'){
   Object.assign(boots,{x:wheel[0]+1.62,z:wheel[1],y:deck,high:true,yaw:Math.PI,pitch:-.12});
  }
  this.lastWrite=0;this.zoom=0;this.pan=0;
 }
 get active(){return !!yardTask(this.p,this.w)}
 get busy(){return this.p.atWheel||this.p.lower>0||this.p.hoist!==0}
 commands(){
  const {p,w,b}=this,t=yardTask(p,w);
  if(!t)return null;
  if(t.action==='mend'&&p.fixed===4&&(!p.shaft||p.serviced&(1<<p.shaft))){
   const options=[['mend',t.label]];
   if(!(p.serviced&2))options.push(['bow','К носовому винту']);
   if(!(p.serviced&4))options.push(['stern','К кормовому винту']);
   return options;
  }
  if(p.phase==='flight')return [...(p.ready?[['moor','Подать швартовы']]:[]),['pilot',p.pilot?'Ручное управление':'Лоцман до створа']];
  if(p.phase==='search'){
   const i=nextDoor(p,b);
   if(i===p.order[3]&&p.opened&(1<<i))return [['take','Забрать · '+p.order[1]]];
   return i>=0&&!(p.opened&(1<<i))?[['search','Открыть укладку']]:[];
  }
  return t.action&&(!t.site||b.near(t.site))?[[t.action,t.label]]:[];
 }
 action(k){return ward(this.p,this.w,this.b,k)}
 label(){
  const {p,b,w}=this,job=yardTask(p,w);
  if(!job)return null;
  const name=p.order?.[0]||'Немая банка';
  if(p.atWheel){
   const angle=Math.round(p.yaw*180/Math.PI+360)%360;
   const hud=String(angle).padStart(3,'0')+'°　'+p.speed.toFixed(1)+' м/с　'+Math.round(100*p.throttle)+' %　'+p.y.toFixed(1)+' м';
   return [hud,(p.pilot?'Лоцман · ':'')+name+' · '+Math.round(p.distance)+' м',
    job.text+'　По носу '+signed(p.dx)+' м · влево '+signed(p.dz)+' м · вверх '+signed(p.dy)+' м'];
  }
  if(p.hoist||p.lower){
   const pay=(deck-basketPose(p)[1]).toFixed(1);
   const name=['Средний винт · '+p.fixed+' / 4','Носовой винт','Кормовой винт'][p.shaft];
   return ['Спуск '+pay+' м　/　Стопор закрыт',name,job.text];
  }
  if(p.phase==='search'||p.phase==='return'){
   const i=nextDoor(p,b);
   const from=b.z<8?'На палубе':b.z<44?'Сходни':'На берегу';
   const where=p.part?'На борт · '+p.part:b.z<44?'По сходням на берег':i<0?'Найти · '+p.order[1]:racks[i][2]+(p.opened&(1<<i)?i===p.order[3]?' · '+p.order[1]:' · пусто':'');
   return [name+'　/　'+from,where,job.text];
  }
  const [x,z,h,label]=stop(job.site);
  return [name+'　/　'+(b.high?'Полётная палуба':'Ангар'),(+b.high===h?'':h?'↑ На палубу · ':'↓ В ангар · ')+label+' · '+Math.round(Math.hypot(b.x-x,b.z-z))+' м',job.text];
 }
 update(dt,external){
  const {p,b,w}=this;
  const phase=p.phase;
  const before=p.hoist;
  // A short touch can begin and end between two rendered frames.
  const input=p.phase==='flight'&&b.taps.size?new Set([...b.keys,...b.taps]):b.keys;
  p.step(dt,input);b.taps.clear();
  const look=(p.pilot||p.phase==='lines')?clamp(1-p.distance/90,0,1)*2.35:0;
  this.pan+=(look-this.pan)*(1-Math.exp(-7.6*dt));
  this.zoom=p.atWheel?Math.min(1,this.zoom+dt*1.65):0;
  b.travelOut=p.phase==='search';
  b.pier=p.phase==='search'||p.phase==='return';
  b.cradle=readyForRig(w)&&p.fixed<4||p.phase==='reef'&&b.z>8&&Math.abs(b.x-davit)<1.12;
  if(this.busy){
   if(p.atWheel){
    w.r.rotors.forEach((v,i)=>v.rpm=.91+p.climb*.018+p.turn*.12*(i%2?1:-1));
   }
  }else if(!external){
   const k=b.keys.has('KeyG'),job=k&&yardTask(p,w);
   const goal=k?(job?.site||w.task().site):null;
   b.step(dt,goal,w.visible);
   if(p.phase==='return'&&b.z<=5.61){
    p.phase='install';p.notice='';b.path=[];
   }
  }
  if(phase==='lines'&&p.phase==='search'){
   Object.assign(b,{x:wheel[0]+1.62,z:wheel[1],yaw:.68,pitch:-.12});b.keys.clear();b.path=[];
  }
  if(phase!==p.phase||before!==p.hoist||(p.atWheel||p.hoist&&!p.paused)&&p.time-this.lastWrite>=4){
   this.lastWrite=p.time;return true;
  }
  return false;
 }
 look(camera,m,focus){
  const {p,b}=this,V=BABYLON.Vector3;
  const view=(x,y,z,dx,dy,dz,fov)=>{
   V.TransformCoordinatesFromFloatsToRef(x,y,z,m,camera.position);
   V.TransformCoordinatesFromFloatsToRef(x+dx,y+dy,z+dz,m,focus);
   camera.fov=fov;camera.setTarget(focus);
  };
  if(p.atWheel){
   const u=this.zoom;
   const a=b.yaw-this.pan;
   view(b.x*(1-u)+(wheel[0]+1.87)*u,deck+1.66+.48*u,b.z*(1-u)+wheel[1]*u,Math.cos(a),Math.tan(b.pitch),Math.sin(a),1.22);
  }else if(this.busy){
   const [x,y,z]=basketPose(p);
   view(x,y+1.61,z,Math.cos(b.yaw),Math.tan(b.pitch),Math.sin(b.yaw),1.14);
  }else b.look(camera,m,focus);
 }
}
