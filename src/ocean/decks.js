import {plan,Walk} from './layout.js';
import {register} from './register.js';
import {clip} from '../sim/cloudOcean.js';

// Heights are in the same ship-local frame as the cutaway. Small craft have
// a single pressure cabin. The passenger blocks use the 2.65 m frame pitch.
export function shipPlans(id){
  const main=plan(id);
  if(!main)return [];
  main.label=id==='covert'?'Киль':id==='shed'?'Цех':'Главная';
  main.main=true;
  const levels=[main];
  function add(label,y,h,w,lo,hi,list,outside=false){
    const deck=plan(id,[lo,hi,y,w,h,list]);
    Object.assign(deck,{label,outside,shift:main.shift});
    levels.push(deck);
  }
  const l=register[id][1],r=id==='dock'?6:Math.min(5.5,l*.074);
  const larger=id==='liner'||id==='hospital',sub=id==='diver'||id==='runner';
  if(larger){
    const sick=id==='hospital',w=4.25,e=l*.338;
    add('Трюм',-4.34,2.77,3.2,-e,e,sick?'stores battery tanks pump':'oil stores stores pump');
    add('Служебная',1.72,2.67,4.52,-e,e,sick?'lab stores bunks radio':'bunks post stores shop');
    add('С',4.74,2.39,w,-e,e,sick?'triage sick surgery sick pharmacy':'dining suite suite suite galley');
    add('В',7.39,2.39,w,-e,e,sick?'lab sick sick sick bunks':'suite suite lounge suite suite');
    add('А',10.04,2.39,w,-e,e,sick?'radio sick sick lab':'radio suite suite lounge');
    add('Шлюпочная',12.76,2.45,3.86,-e,e,'bridge',true);
  }else if(id==='covert'){
    add('Гондола',-18.74,2.24,2.2,-47.6,-22,'chart radio bridge');
    for(const y of [-10.65,-4.2,2.25,8.7])add('Обход газовых ячеек',y,2.12,1.52,-32,28,'catwalk');
    add('Ангар',11.35,2.63,3.9,-25,0,'shop crane fuel');
    add('Полётная',17.52,2.5,8.85,-49,55,'bridge',true);
  }else if(id==='geddes'){
    add('Машинная',-4.38,2.73,2.74,-15,11,'fuel switch stores');
    add('Смотровая',2.03,2.34,3.1,-15,11,'chart lounge bridge');
  }else if(id==='shed'){
    add('Крановый путь',7.12,2.51,2.21,-48,42,'catwalk');
    add('Пульт',16.26,2.52,2.13,-50,33,'bridge switch crane');
  }else if(!['tug','tanker','mayo','mail','ball'].includes(id)){
    const end=l*.32;
    if(r>3.74)add('Трюм',-r*.95,Math.min(2.56,r*.95+main.y-.2),2.15,-end,end,'stores tanks pump');
    if(r>3.1)add('Промежуточная',main.y+main.h+.21,Math.min(2.55,(sub?r+.1:r*.78+.32)-main.y-main.h-.39),2.1,-end,end,
      id==='dock'?'crane toolsRoom winch':id==='ramp'?'garage crane stores':id==='runner'?'bunks oil post':'chart stores radio');
    add('Верхняя',sub?r+.1:r*.78+.32,2.4,sub?1.77:r*.81,-l*.35,l*.35,'bridge',true);
  }
  levels.sort((a,b)=>a.y-b.y);
  for(let i=0;i<levels.length;i++){
    const d=levels[i];d.index=i;d.total=levels.length;
    if(!i)continue;
    const low=levels[i-1],lo=Math.max(d.lo,low.lo)+1.62,hi=Math.min(d.hi,low.hi)-1.62;
    const prefer=lo+1.02;
    let x=lo,best=Infinity;
    for(let u=lo;u<=hi;u+=.16){
      if([low,d].some(v=>v.doors.some(door=>Math.abs(door.x-u)<1.02)))continue;
      if(low.down&&Math.abs(low.down.x-u)<2.65)continue;
      if(Math.abs(u-prefer)<best){best=Math.abs(u-prefer);x=u}
    }
    const link={x,z:-.85,low,high:d,rise:d.y-low.y,open:false,angle:0};
    low.up=d.down=link;
    for(const v of [low,d])v.furniture=v.furniture.filter(b=>{
      if(b.side>0||b.hi<x-1.02||b.lo>x+1.02)return true;
      if(x-b.lo>b.hi-x)b.hi=x-1.02;
      else b.lo=x+1.02;
      b.w=b.hi-b.lo;b.x=(b.hi+b.lo)*.5;
      return b.w>1.17;
    });
  }
  const top=levels.at(-1);
  if(top.outside){
    const block=(x,z,w,depth,kind)=>top.furniture.push({x,z,w,depth,kind,lo:x-w/2,hi:x+w/2,left:z-depth/2,right:z+depth/2});
    if(id==='covert'){
      block(6,0,18,14.4,'lift');
      for(const x of [3,8,13,18])block(x,-7.98,.39,.39,'bitt');
    }else{
      const positions=larger?[.45,.64,.82]:[.5,.75];
      for(const t of positions){
        const x=top.lo+(top.hi-top.lo)*t;
        if(larger&&t!==.82)block(x,0,2.8,2.8,'stack');
        else block(x,top.width-.62,1.14,.91,'bitt');
      }
      if(!larger)block(-l*.108,0,2.22,1.28,'conning');
      for(const side of [-1,1])block(top.hi-1.3,side*top.width*.47,.65,.63,'wheel');
    }
    top.furniture=top.furniture.filter(b=>Math.abs(b.x-top.down.x)>b.w*.5+1.35);
  }
  return levels;
}

// A single path search per request on an open deck. Avoid funnels, coamings
// and the aircraft lift. Inside, the centre aisle is always continuous.
function weatherRoute(w,target){
  const step=.23,d=w.d;
  const nx=Math.ceil((d.hi-d.lo)/step),nz=Math.ceil(2*d.width/step);
  const x=i=>d.lo+(i%nx)*step,z=i=>-d.width+Math.floor(i/nx)*step;
  const valid=i=>x(i)>d.lo+.41&&x(i)<d.hi-.41&&Math.abs(z(i))<d.width-.36&&!w.blocked(x(i),z(i));
  const queue=new Int32Array(nx*nz),parent=new Int32Array(nx*nz).fill(-1);
  let cost=Infinity,start=0;
  for(let i=0;i<parent.length;i++){
    const r=(x(i)-w.x)**2+(z(i)-w.z)**2;
    if(r<cost&&valid(i)){cost=r;start=i}
  }
  parent[start]=start;queue[0]=start;
  let end=1;
  for(let k=0;k<end;k++){
    const i=queue[k];
    if(Math.hypot(x(i)-target,z(i))<step){
      const path=[];
      let last=0;
      for(let j=i;j!==start;j=parent[j]){
        if(j-parent[j]!==last)path.push({x:x(j),z:z(j)});
        last=j-parent[j];
      }
      return path;
    }
    for(const n of [i-1,i+1,i+nx,i-nx])if(parent[n]===-1&&valid(n)){
      parent[n]=i;queue[end++]=n;
    }
  }
  return [];
}
export class Passage extends Walk{
  constructor(levels){
    super(levels.find(d=>d.main));
    this.levels=levels;this.route=null;
  }
  get hatch(){
    return [this.d.up,this.d.down].find(v=>v&&Math.abs(this.x-v.x)<1.18);
  }
  get label(){
    const d=this.d;
    return d.label+' · '+(d.index+1)+'/'+d.total;
  }
  get rise(){return this.lift||0}
  blocked(x,z){
    for(const v of [this.d.up,this.d.down])if(v&&Math.abs(v.x-x)<.86&&z<-.16)return true;
    return super.blocked(x,z);
  }
  move(dx,dz){if(!this.route)super.move(dx,dz)}
  use(){
    if(this.route)return 'На трапе';
    return super.use();
  }
  request(up){
    const link=up?this.d.up:this.d.down;
    if(!link||this.route)return;
    this.keys.clear();
    this.route={link,path:this.d.outside?weatherRoute(this,link.x):[],sign:up?1:-1,target:up?link.high:link.low,stage:'walk',time:0};
  }
  toggle(){
    const v=this.hatch;
    if(v&&!this.route)v.open=!v.open;
  }
  tick(dt,yaw){
    for(const d of this.levels){
      const v=d.up;
      if(v)v.angle=clip(v.angle+(v.open?1:-1)*dt*1.35,0,1);
    }
    const route=this.route;
    if(!route){super.tick(dt,yaw);return}
    const {link,target,sign}=route;
    if(route.stage==='walk'){
      if(this.keys.size){this.route=null;return}
      super.tick(dt,yaw);
      if(route.path.length){
        const p=route.path.at(-1),dx=p.x-this.x,dz=p.z-this.z;
        if(Math.hypot(dx,dz)<.022)route.path.pop();
        else super.move(clip(dx,-dt*3,dt*3),clip(dz,-dt*3,dt*3));
        return;
      }
      if(Math.abs(this.z)>.03){super.move(0,clip(-this.z,-dt*2,dt*2));return}
      const dx=link.x-this.x;
      if(Math.abs(dx)>.03){
        const door=this.door;
        if(door&&(door.x-this.x)*dx>0)door.open=true;
        super.move(clip(dx,-dt*3.1,dt*3.1),0);return;
      }
      link.open=true;
      if(link.angle>.99)route.stage='climb';
      return;
    }
    route.time+=dt;
    const t=route.time,pace=link.rise/1.26,u=clip((t-.53)/pace,0,1);
    const over=clip(Math.min(t,pace+1.06-t)/.53,0,1);
    this.z=link.z*over;
    this.x=link.x+sign*(u-.5)*over*.55;
    this.lift=sign*u*link.rise+.026*Math.sin(u*link.rise*20);
    if(t>=pace+1.06){
      this.d=target;this.z=0;this.x=link.x;this.lift=0;
      this.radius=target.compact?.17:.245;
      this.route=null;this.keys.clear();
    }
  }
}
