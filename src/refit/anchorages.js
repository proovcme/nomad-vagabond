import {wreckPort} from './wrecks.js';
import {deck} from '../content/cruiserHull.js';
import {gate,clamp} from './passage.js';
import {satelliteNames} from './logbook.js';

// Moor small rotating outcrops to the station cables while they accept a liner.
// Leave the background rocks and all other machines in the ordinary world clock.
export function registerCoast(world){
 const small=new Set([...world.satelliteNodes.values()].map(s=>s.node));
 const saved=world.floatingOrbiters;
 world.floatingOrbiters=saved.filter(o=>!small.has(o.node));
 const ports=[];
 for(const a of world.islands){
  const name=a===world.industrialIsland?'Дувр':a===world.forestIsland?'Булонь-сюр-Мер':a.name;
  if(a.generated?.contains)ports.push(survey(name,name,a.group,a.generated,a.topY));
 }
 for(const [id,s] of world.satelliteNodes){
  ports.push(survey(id,satelliteNames[id]||id,s.original,s.island));
 }
 ports.push(wreckPort());
 return {ports,restore(){world.floatingOrbiters=saved}};
}
export function survey(id,name,node,g,raised){
 const matrix=node.computeWorldMatrix(true).m;
 const ox=matrix[12],oy=matrix[13],oz=matrix[14];
 const {radiusX:rx,radiusZ:rz}=g.geometry;
 // Town proxy meshes arrive asynchronously. Cache their footprints only for
 // a visited island, never traverse the scene during a walking step.
 let buildings;
 function wall(u,v,h){
  if(!buildings){
   buildings=node.getChildMeshes(false,m=>m.name.endsWith(' proxy')&&m.metadata?.portTown).map(m=>{
    m.computeWorldMatrix(true);
    return m.getBoundingInfo().boundingBox;
   });
  }
  for(const {minimumWorld:lo,maximumWorld:hi} of buildings){
   if(h+1.6<lo.y||h+.65>=hi.y)continue;
   if(u>=lo.x-.24&&u<=hi.x+.24&&v>=lo.z-.24&&v<=hi.z+.24)return true;
  }
  return false;
 }
 const face=['sky_sat_1','Этна','Мыс Гри-Не','Мер-де-Глас'].includes(id)?-1:1;
 // Project onto the real, rotated height field. Tilted outcrops need a second
 // inverse projection because local Y changes both world X and Z.
 const a=matrix[0],b=matrix[8],c=matrix[2],d=matrix[10],det=a*d-b*c;
 function ground(x,z,margin=.055){
  let h=0,u,v;
  for(let i=0;i<2;i++){
   const X=x-ox-matrix[4]*h,Z=z-oz-matrix[6]*h;
   u=(d*X-b*Z)/det;v=(a*Z-c*X)/det;
   if(!g.contains(u,v,margin))return null;
   h=g.getHeight(u,v);
  }
  return oy+u*matrix[1]+h*matrix[5]+v*matrix[9];
 }
 const radius=Math.max(rx,rz);
 const yard=id==='Порт-Авал',tower=id==='Башня Татлина';
 const high=yard||tower;
 const centerX=ox+(yard?42:tower?75:id==='Дувр'?-119:id==='Булонь-сюр-Мер'?-95:0);
 let lip=radius*1.35;
 while(lip>0&&ground(centerX,oz-face*lip,.11)==null)lip-=1;
 if(high)lip=yard?44:125;
 const height=high?oy+raised:ground(centerX,oz-face*lip);
 const depth=Math.hypot(rx*c,rz*d);
 const end=Math.max(59,depth*1.18-lip+46);
 const x=centerX-face*gate,z=oz-face*(lip+end);
 function surface(u,v){
  const wx=x+face*u,wz=z+face*v;
  if(yard&&Math.abs(wx-ox)<79&&Math.abs(wz-oz)<50)return height;
  if(tower&&Math.hypot(wx-ox,wz-oz)<159)return height;
  return ground(wx,wz);
 }
 // Place the postal pillar inland, clear of the rim and the pier itself.
 let box;
 for(const f of [.52,.35,.21,.11,0]){
  const u=gate+Math.min(14,lip*.23)*f*2,v=end+Math.max(3,lip*.84)*f;
  const h=surface(u,v);
  if(h!=null&&Math.abs(h-height)<15){box={x:u,z:v,y:h};break}
 }
 function blocked(u,v,h){
  if(id!=='Дувр'&&id!=='Булонь-сюр-Мер')return false;
  return wall(x+face*u,z+face*v,h);
 }
 return {id,name,face,blocked,angle:face===1?0:Math.PI,x,y:height-deck,z,end,box,surface,ox,oy,oz,radius,depth,ground};
}

// Spatially cache nearby spans and coastlines. The safety governor can
// arrest forward movement, but cannot teleport the hull to a safe height.
export function keelGuard(ports,spans=[]){
 let nearby=[],rails=[],cx=Infinity,cz=Infinity;
 function floorAt(x,z,c,s){
  let floor=-120;
  for(const a of nearby){
   const dx=x-a.ox,dz=z-a.oz;
   if(dx*dx+dz*dz>(a.radius*1.35+111)**2)continue;
   if(a.id==='Башня Татлина'&&(dx+65)**2+dz*dz<206**2)floor=Math.max(floor,480);
   if(dx*dx+dz*dz<(a.radius*.57)**2)floor=Math.max(floor,a.oy+83);
   for(let u=-96;u<=96;u+=32){
    const h=a.ground(x+c*u,z+s*u,-.02);
    if(h!=null)floor=Math.max(floor,h+64);
   }
  }
  for(const v of rails){
   for(let u=-96;u<=96;u+=32){
    const dx=x+u*c-v.x,dz=z+u*s-v.z,t=clamp((dx*v.dx+dz*v.dz)*v.inv,0,1);
    if((dx-t*v.dx)**2+(dz-t*v.dz)**2<(v.radius+21)**2)floor=Math.max(floor,v.top+23);
   }
  }
  return floor;
 }
 return (p,dt,x,y,z)=>{
  if(Math.abs(cx-p.x)+Math.abs(cz-p.z)>90){
   cx=p.x;cz=p.z;
   nearby=ports.filter(a=>Math.abs(a.ox-cx)+Math.abs(a.oz-cz)<a.radius*2+660);
   rails=spans.filter(v=>{
    const dx=cx-v.x,dz=cz-v.z,t=clamp((dx*v.dx+dz*v.dz)*v.inv,0,1);
    return (dx-t*v.dx)**2+(dz-t*v.dz)**2<(v.radius+470)**2;
   });
  }
  // Protected water off the berth is already surveyed for a parallel ship.
  const c=Math.cos(p.yaw),s=Math.sin(p.yaw);
  if(Math.abs(s)<.33&&nearby.some(a=>(a.x-p.x)**2+(a.z-p.z)**2<32**2))return;
  const floor=floorAt(p.x,p.z,c,s),lead=clamp(p.speed*3,-85,170);
  const ahead=Math.abs(lead)>9?floorAt(p.x-c*lead,p.z-s*lead,c,s):-120;
  const height=Math.max(floor,ahead);
  if(p.y>=height)return;
  p.notice='Впереди препятствие · набор высоты';
  if(y+.3<floor){
   p.x=x;p.z=z;p.speed*=Math.exp(-dt*2);p.drift*=Math.exp(-dt*2);
  }
  p.y=Math.max(p.y,Math.min(height,y+dt*13));
  p.climb=Math.max(0,p.climb);
 };
}
