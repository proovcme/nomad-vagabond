import {instrument} from '../letters/instruments.js';
import {sites} from '../letters/case.js';
import {platform,frontage} from '../quays/architecture.js';
import {districts} from '../quays/districts.js';
import {centre,walkable,onSquare,span} from '../quays/plan.js';
import {forge,releaseFittings} from './patina.js';
import {deck} from '../content/cruiserHull.js';
import {clamp,gate} from './passage.js';
import {Boots} from './boots.js';
import {plaque} from '../props/shipInteriors.js';

const iron='#1d3946',teal='#305e68',brass='#dc9b41',cream='#ffeecc',red='#a03121';
const woods=['#97603b','#ab744a','#a16b47','#a57952'];
function pier(scene,node,a){
 const f=forge(scene,node,'Мостовые фермы и тумбы');
 const end=a.end+1,n=Math.ceil((end-25)/.45);
 for(let i=0;i<n;i++)f.box(gate,-.098,25+(i+.5)*(end-25)/n,4.24,.19,(end-25)/n-.009,woods[i%4]);
 for(const s of [-1,1]){
  const x=gate+2*s;
  const z0=centre(a);
  for(const h of [-1.76,-.24,.57,1.05]){
   if(h<0||a.station)f.pipe([x,h,25],[x,h,end],.12,teal);
   else for(const [lo,hi] of [[25,z0-span],[z0+span,end]])f.pipe([x,h,lo],[x,h,hi],.044,brass);
  }
  const bays=Math.ceil((end-25)/3);
  for(let i=0;i<=bays;i++){
   const z=25+(end-25)*i/bays;
   f.pipe([x,-1.81,z],[x,!a.station&&Math.abs(z-z0)<span?-.16:1.07,z],.061,teal);
   if(i<bays)f.bar([x,-1.71,z],[x,-.18,z+(end-25)/bays],.079,iron);
  }
  const u=gate+s*5;
  f.bar([gate,-.61,26],[u,-.61,26],.24,iron);
  f.pipe([u,-.86,26],[u,1,26],.29,teal);
  f.pipe([u,.84,26],[u,1.13,26],.36,brass);
  for(let j=0;j<4;j++)f.hoop(u,.24+j*.119,26,.679,.097,woods[0],'y');
  f.pipe([x,0,29],[x,4.36,29],.097,iron);
  for(let j=0;j<4;j++)f.pipe([x,1.12+j*.8,29],[x,1.52+j*.8,29],.103,cream);
  f.oval(x,4.54,29,.46,.54,.46,s<0?red:'#51ab82');
 }
 // The range mast also supports the outer end of the landing bridge.
 const m=gate-3.1;
 for(const s of [-1,1]){
  f.pipe([m+s*1.1,-3,38],[m+s*.28,16,38],.138,red);
  for(let i=0;i<8;i++)f.bar([m+s*(1-i*.09),i*2,38],[m-s*(.91-i*.09),i*2+2,38],.061,cream);
  f.pipe([m,15.8,38],[gate+s*2,-.26,25],.044,iron);
  f.pipe([m,15.8,38],[gate+s*2,-.26,end],.055,iron);
 }
 for(let i=0;i<6;i++)f.box(m,16+i*.4,38,2.4,.4,.18,i%2?red:cream);
 const u=gate+2.01;
 f.pipe([u,1,34],[u,3.8,34],.066,brass);
 f.case(gate,3.54,34,4.4,.83,.14,teal);
 plaque(scene,node,a.name,a.name.toUpperCase(),[gate,3.54,33.91],Math.PI,4.05,.72,iron);
 f.finish();
}
function dispatch(scene,parent,a){
 const B=BABYLON,post=new B.TransformNode('Полевая почта',scene);
 post.parent=parent;post.position.set(a.box.x,a.box.y-a.y-deck,a.box.z);
 const f=forge(scene,post,'Почтовая колонка');
 f.pipe([0,-.57,0],[0,.32,0],.46,iron);
 f.pipe([0,.31,0],[0,1.67,0],.343,red);
 for(const h of [.31,.42,1.54,1.65])f.hoop(0,h,0,.7,.044,brass,'y');
 f.case(0,1.38,-.332,.486,.119,.1,iron);
 f.oval(0,1.68,0,.88,.29,.88,red);
 f.pipe([0,1.8,0],[0,1.96,0],.046,brass);
 f.pipe([.087,1.54,.18],[.087,4.35,.18],.044,iron);
 for(let j=0;j<11;j++)f.box(a.id==='wrecks'?-.02-j*.113:.14+j*.113,4.07+.039*Math.sin(j),.18+.08*Math.cos(j*.7),.12,.54,.039,j<4?red:cream);
 f.finish();plaque(scene,post,'Почта','ПОЧТА',[0,1.04,-.35],Math.PI,.49,.33,iron);
 const k=forge(scene,post,'Письмо');
 k.case(0,1.39,-.422,.284,.172,.12,cream);k.oval(0,1.394,-.49,.065,.065,.022,red);
 return k.finish();
}
export function coastScene(scene,ports){
 const B=BABYLON,root=new B.TransformNode('Лоцманская служба',scene);
 const docks=new Map();
 function build(a){
  const node=new B.TransformNode(a.name,scene);node.parent=root;
  node.position.set(a.x,a.y+deck,a.z);node.rotation.y=-a.angle;
  pier(scene,node,a);
  if(a.station){docks.set(a,{node,shells:[]});return}
  const envelope=dispatch(scene,node,a);
  const base=new B.TransformNode('Торговые ряды',scene);
  base.parent=node;base.position.set(gate,0,centre(a));
  platform(scene,base,districts[a.id].style);
  const shells=[-1,1].map(s=>frontage(scene,base,districts[a.id],s,false));
  docks.set(a,{node,envelope,shells});
 }
 const ramp=new B.TransformNode('Перекидные сходни',scene);ramp.parent=root;
 const f=forge(scene,ramp,'Сходни');
 for(let i=0;i<42;i++)f.box(0,-.052,(i+.5)*.465,2.86,.122,.45,woods[i%4]);
 for(const s of [-1,1]){
  for(let i=0;i<=10;i++)f.pipe([s*1.36,-.14,i*1.93],[s*1.36,1.1,i*1.93],.046,iron);
  for(const h of [.62,1.09])f.pipe([s*1.36,h,0],[s*1.36,h,19.3],.043,brass);
  f.pipe([s*1.36,-.23,0],[s*1.36,-.23,19.3],.17,teal);
  f.pipe([s*16,.23,7],[s*5,.65,20.26],.095,woods[0]);
 }
 f.finish();
 let last=0;
 return {update(p){
  const a=p.berth||p.to;
  const distance=port=>Math.hypot(p.x-port.x,p.z-port.z);
  if(!docks.has(a)&&(p.berth||distance(a)<750))last=0;
  if(p.time>=last){
   last=p.time+.4;
   if(!docks.has(a)&&(p.berth||distance(a)<750))build(a);
   // Bound resident quays even in the dense central group. Never dispose
   // the landing bridge under a visitor choosing their next destination.
   const close=ports.filter(port=>port!==a&&distance(port)<610)
    .sort((u,v)=>distance(u)-distance(v)).slice(0,3);
   for(const [port,item] of docks){
    if(port===a&&(p.berth||distance(a)<940)||close.includes(port))continue;
    releaseFittings(item.node);docks.delete(port);
   }
   const missing=close.find(port=>!docks.has(port));
   if(missing)build(missing);
  }
  const item=docks.get(a);
  if(item?.envelope)item.envelope.setEnabled(!p.stamps.has(a.id));
  if(item&&p.berth&&sites[a.id]&&p.docket){
   if(!item.instrument){
    item.booth=new B.TransformNode('Стол дежурного',scene);
    item.booth.parent=item.node;
    item.instrument=instrument(scene,item.booth,a);
   }
   item.instrument(p.docket,p.viewer);
  }
  for(const [port,quay] of docks){
   if(quay.booth&&p.berth!==port){
    releaseFittings(quay.booth);quay.instrument=quay.booth=null;
   }
   for(const m of quay.shells){
    if(m.isEnabled(false)===(p.berth===port))m.setEnabled(p.berth!==port);
   }
  }
  ramp.setEnabled(p.rope>.54);
  if(p.rope>.54){
   ramp.position.set(a.x+gate*a.face,a.y+deck+.024,a.z+5.73*a.face);
   ramp.rotation.y=-a.angle;ramp.scaling.z=clamp((p.rope-.54)/.46,.01,1);
  }
 },get count(){return docks.size},dispose(){releaseFittings(root);docks.clear()}};
}

// Follow the path walked by the player on recall, including detours around
// structures. A route is local to the current mooring, not the chosen course.
export class ShoreBoots extends Boots{
 constructor(){super();this.trail=[];this.recall=false}
 get ashore(){return !!this.port&&this.high&&!!this.inland}
 get onBridge(){return this.high&&this.z>5.63&&(Math.abs(this.x-gate)<2.1||onSquare(this))}
 get postDistance(){return Math.hypot(this.x-this.port.box.x,this.z-this.port.box.z)}
 move(dx,dz,log){
  const a=this.port;
  if(!a||!this.high||!this.ashore&&!this.onBridge&&(Math.abs(this.x-gate)>1.1||this.z+dz<=5.63)){
   super.move(dx,dz,log);return;
  }
  const x=this.x,z=this.z,u=x+dx,v=z+dz;
  if(!a.station&&!this.inland&&(onSquare(this)||Math.abs(v-centre(a))<=span)){
   const can=(X,Z)=>walkable(X-gate,Z-centre(a))&&
    !(sites[a.id]&&X>gate+1.79&&Z>centre(a)+4.2&&Z<centre(a)+5.7);
   if(can(u,z))this.x=u;
   if(can(this.x,v))this.z=v;
   this.y=deck;
  }else if(v<a.end&&(!this.inland||Math.abs(x-gate)<1.86&&z>=a.end-.25)){
   const limit=v<25?1.13:1.75;
   if(z>=a.end&&Math.abs(u-gate)>limit){
    this.land(u,v,a);
   }else if(Math.abs(x-gate)<=limit+.09||dz>=0){
    if(this.inland)this.trail.length=0;
    this.inland=false;this.x=clamp(u,gate-limit,gate+limit);this.z=Math.max(v,5.51);this.y=deck;
   }else this.x=u;
  }else if(!this.land(u,v,a))this.land(x,v,a)||this.land(u,z,a);
  this.distance+=Math.hypot(this.x-x,this.z-z);
  if(!this.recall&&this.ashore){
   const q=this.trail.at(-1);
   if(!q||Math.hypot(this.x-q[0],this.z-q[1])>.7){
    const loop=this.trail.findIndex(pt=>Math.hypot(pt[0]-this.x,pt[1]-this.z)<.43);
    if(loop>=0)this.trail.length=loop+1;
    else this.trail.push([this.x,this.z]);
   }
  }
 }
 land(x,z,a){
  const h=a.surface(x,z);
  if(h==null||Math.abs(h-a.y-this.y)>1.12||(!this.recall&&a.blocked(x,z,h))||Math.hypot(x-a.box.x,z-a.box.z)<.7)return false;
  this.inland=true;this.x=x;this.z=z;this.y=h-a.y;return true;
 }
 guide(dt){
  const a=this.port;
  let dest;
  if(this.recall){
   while(this.trail.length&&Math.hypot(this.x-this.trail.at(-1)[0],this.z-this.trail.at(-1)[1])<.15)this.trail.pop();
   if(!this.ashore&&onSquare(this)&&Math.abs(this.x-gate)>.21){
    dest=Math.abs(this.x-gate)>5.27&&Math.abs(this.z-centre(a))>.05?[this.x,centre(a)]:[gate,centre(a)];
   }else dest=this.trail.at(-1)||[gate,4.6];
   if(!this.ashore&&!this.onBridge&&this.z<=5.63)return true;
  }else{
   if(this.ashore)return true;
   dest=this.z<3.8?[this.x,4]:Math.abs(this.x-gate)>.15?[gate,4]:[gate,a.end+.17];
  }
  const [x,z]=dest,d=Math.hypot(x-this.x,z-this.z),u=Math.min(1,dt*7/Math.max(.001,d));
  const diff=Math.atan2(z-this.z,x-this.x)-this.yaw;
  this.yaw+=clamp(Math.atan2(Math.sin(diff),Math.cos(diff)),-dt*4,dt*4);
  this.pitch+=(-.07-this.pitch)*Math.min(1,dt*6);
  this.move((x-this.x)*u,(z-this.z)*u,{});
  return false;
 }
}
