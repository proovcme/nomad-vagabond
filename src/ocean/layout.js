import {clip} from '../sim/cloudOcean.js';

// Working deck in local frame. x bounds, floor, half breadth, clear height.
// The same furniture footprints feed the mesh builder and the walker.
const sections={
  diver:[-15.6,15.6,-1.13,2.52,2.45,'radio tanks bunks battery motor'],
  rescue:[-12,12,-1.17,2.24,2.34,'winch sick galley motor'],
  hospital:[-30,30,-1.35,4,2.72,'triage sick surgery sick pharmacy galley bunks motor'],
  dock:[-35,35,-1.28,7,2.8,'winch shop stores crane switch tanks motor'],
  runner:[-18,18,-1.22,2.72,2.5,'radio tanks oil oil battery motor'],
  miner:[-16,16,-1.22,2.8,2.5,'bunks mines mines winch motor'],
  sweep:[-11,11,-1.23,1.94,2.27,'winch net bunks motor'],
  ramp:[-18,18,-1.32,3.54,2.7,'crane garage stores bunks motor'],
  liner:[-36,36,-1.3,4,2.77,'radio lounge dining galley suite suite bunks motor'],
  whale:[-18,18,-1.16,2.94,2.48,'chart radio lab net galley motor'],
  fitter:[-11,11,-1.28,2.08,2.34,'shaft shop stores motor'],
  covert:[-41,42,-14.05,3,2.95,'radio bunks fuel crane winch switch shop motor'],
  tanker:[-6.85,5.2,-1.05,1.15,2.03,'radio fuel pump'],
  mayo:[-8.8,6.6,-1.09,1.36,2.09,'chart bunks lock fuel'],
  mail:[-4.77,3.4,-.79,.93,1.55,'radio post'],
  geddes:[-18,14,-1.15,4,2.84,'lounge dining suite post pump motor'],
  ball:[-6.1,5.55,-.84,1.16,1.99,'switch coach coach'],
  shed:[-45,45,.11,3.65,3.42,'switch shop crane stores winch'],
  tug:[-4.3,3.4,-.73,.92,1.47,'radio winch']
};
export const rooms={
  bridge:['Мостик','desk','radio','cab'],catwalk:['Галерея','tools','switch'],
  toolsRoom:['Инструментальная','tools','locker'],
  radio:['Радиорубка','radio','desk','work'],tanks:['Цистерны','tank','pump','fill'],
  battery:['Аккумуляторная','battery','switch','empty'],motor:['Машинное отделение','engine','pump','stop'],
  bunks:['Кубрик','bunk','locker'],winch:['Лебёдочная','drum','locker','work'],
  sick:['Лазарет','bed','bed','work'],galley:['Камбуз','stove','table'],
  triage:['Приёмная','desk','bed','work'],surgery:['Операционная','bed','medical'],
  pharmacy:['Аптека','medical','locker'],shop:['Слесарная','tools','locker','work'],
  stores:['Кладовая','boxes','boxes','work'],crane:['Пост подъёмника','drum','switch','work'],
  switch:['Щитовая','switch','battery','stop'],oil:['Наливной трюм','tank','barrel','work'],
  mines:['Минный погреб','mine','mine','work'],net:['Тральный пост','drum','tools','work'],
  garage:['Грузовая палуба','tools','boxes','work'],lounge:['Салон','sofa','sofa','work'],
  dining:['Ресторан','table','table'],suite:['Каюта первого класса','bed','desk'],
  chart:['Штурманская','desk','radio','work'],lab:['Лаборатория','medical','desk','work'],
  shaft:['Винтовая мастерская','engine','tools','work'],fuel:['Баки','tank','pump','work'],
  pump:['Насосная','pump','switch','work'],lock:['Узлы сцепки','drum','tools','work'],
  post:['Почтовый отсек','boxes','desk','work'],coach:['Вагон','seat','seat','work']
};
export const hasPassage=id=>Object.hasOwn(sections,id);
export function plan(id,entry=sections[id]){
  if(!entry)return null;
  const [lo,hi,y,width,h,list]=entry;
  const kinds=list.split(' '),pitch=(hi-lo)/kinds.length;
  const compact=width<1.6;
  const d={lo,hi,y,width,h,doors:[],furniture:[],rooms:[],shift:id==='shed'?15:0,compact};
  for(let i=0;i<kinds.length;i++){
    const start=lo+pitch*i,type=kinds[i],[name,port,star,job]=rooms[type];
    const x=start+pitch*.5;
    d.rooms.push({type,name,x,job});
    if(i)d.doors.push({x:start,open:false,slide:0,gap:compact?.53:.7});
    for(const side of [-1,1]){
      if(type==='catwalk'||type==='bridge'&&pitch>20)continue;
      const kind=side<0?port:star,n=Math.max(1,Math.floor(pitch/2.62));
      const depth=Math.min(width-(compact?.48:.76),kind==='bed'||kind==='table'?1.54:1.26);
      for(let j=0;j<n;j++){
        const span=(pitch-.87)/n,w=Math.min(3.54,span-.09),u=x+(j-(n-1)*.5)*span;
        const z=side*(width-depth*.5-.06);
        d.furniture.push({kind,x:u,z,side,w,depth,lo:u-w*.5,hi:u+w*.5,left:z-depth*.5,right:z+depth*.5});
      }
    }
  }
  return d;
}
export class Walk{
  constructor(layout){
    this.d=layout;this.x=layout.lo+.74;this.z=0;this.stride=0;
    this.radius=layout.compact?.17:.245;
    this.keys=new Set();this.crouch=false;
  }
  get room(){return this.d.rooms[this.d.doors.filter(v=>v.x<this.x).length]}
  get door(){return this.d.doors.find(v=>Math.abs(v.x-this.x)<1.75)}
  get eye(){return Math.min(this.d.h-.24,this.crouch?1.09:1.62)+.016*Math.sin(this.stride*5)}
  use(){
    const v=this.door;
    if(v){
      if(v.open&&Math.abs(v.x-this.x)<this.radius+.14)return 'Отойдите от створки';
      v.open=!v.open;return v.open?'Открыта переборка':'Задраено';
    }
    return this.room.job;
  }
  blocked(x,z){
    const r=this.radius;
    for(const v of this.d.doors)if(Math.abs(x-v.x)<r+.086&&(Math.abs(z)+r>v.gap||v.slide<.98))return true;
    for(const b of this.d.furniture)if(x>b.lo-r&&x<b.hi+r&&z>b.left-r&&z<b.right+r)return true;
    return false;
  }
  move(dx,dz){
    const d=this.d,r=this.radius;
    const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.085));
    for(let i=0;i<steps;i++){
      const x=clip(this.x+dx/steps,d.lo+.15+r,d.hi-.15-r),z=clip(this.z+dz/steps,-d.width+.1+r,d.width-.1-r);
      const oldX=this.x,oldZ=this.z;
      if(!this.blocked(x,this.z))this.x=x;
      if(!this.blocked(this.x,z))this.z=z;
      this.stride+=Math.hypot(this.x-oldX,this.z-oldZ);
    }
  }
  tick(dt,yaw){
    for(const v of this.d.doors)v.slide=clip(v.slide+dt*(v.open?1:-1)*1.6,0,1);
    const down=k=>Number(this.keys.has(k)),u=down('KeyW')-down('KeyS'),v=down('KeyD')-down('KeyA');
    if(u||v){
      const step=dt*(this.crouch?1.3:down('ShiftLeft')?4.6:2.55)/Math.hypot(u,v);
      this.move(step*(u*Math.cos(yaw)+v*Math.sin(yaw)),step*(u*Math.sin(yaw)-v*Math.cos(yaw)));
    }
  }
}
