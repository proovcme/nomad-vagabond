import {buildGeneratedIsland} from '../islandGenerator.js';
import {kit,node,loft,girder,rail,iron,ink,sand,sea,red,gold,rust} from '../park/eastKit.js';
import {Mooring} from '../rail/drift.js';
import {channelHeadlands} from '../content/channelGeography.js';
import {aerial,mirror} from './listening.js';

// Use the same mooring integrator as the railway. The station moves with
// Dungeness, the outlier has its own anchor and samples its own air column.
function skyline(world,root,watch,views,owned){
  const B=BABYLON,V=B.Vector3,inv=new B.Matrix(),point=new V();
  const rock=node(root,'Страж · сигнальный остров',-103,17,1190);
  const a={name:'Страж',x:-103,y:17,z:1190,rx:14,ry:36,rz:26,yaw:0};
  const land=kit(rock,'Меловая порода','quay');
  const crown=node(rock,'Оголовок',0,32,0);
  owned.push(buildGeneratedIsland(root.getScene(),{parent:crown,seed:'Страж',coast:'shingle',coastSide:1,radiusX:a.rx,radiusZ:a.rz,
    depth:46,topY:0,fractured:true,chalk:true}));
  land.box(0,32,0,9,.88,14,iron);
  land.box(0,34,4,6,3.8,5,sand);land.box(0,36.1,4,6.6,.38,5.6,red);
  for(const d of [-1,1]){
    land.box(d*3.03,34,4,.09,1.49,3.4,ink);
    for(let i=0;i<4;i++)land.box(d*3.1,34,2.4+i,.09,1.5,.11,sand);
    land.bar([d*2,42.9,0],[d*8,32,0],.086,iron);
    land.bar([0,44,0],[0,32,d*11],.086,iron);
  }
  land.hoop(0,43.89,0,4.54,.08,sand,'y');
  for(let i=0;i<12;i++){
    const u=i*Math.PI/6,x=2.28*Math.cos(u),z=2.28*Math.sin(u);
    land.bar([x,42.7,z],[x,43.9,z],.085,ink);
  }
  land.pipe([0,32,0],[0,42,0],1.85,sand);land.pipe([0,36,0],[0,38,0],1.91,red);
  land.pipe([0,42,0],[0,43,0],2.42,ink);land.pipe([0,43,0],[0,45,0],1.34,gold);
  land.pipe([0,45,0],[0,46,0],1.82,red);
  for(const z of [-8,8]){
    land.pipe([0,10,z],[0,-40,z],1.25,iron);
    land.bar([0,-36,z],[0,-12,-z],.71,red);
    land.pipe([0,-32,z],[0,-37,z],2.08,sea);
  }
  land.finish();
  const screws=[-8,8].map(z=>{
    const n=node(rock,'Несущий винт',0,-39,z),g=kit(n,'Лопасти');
    for(let i=0;i<3;i++)g.bar([0,0,0],[7*Math.cos(i*2.094),.15,7*Math.sin(i*2.094)],.76,rust);
    g.finish();return n;
  });
  views.shadowRock=[rock,[0,14,0],[79,66,-89]];
  rock.computeWorldMatrix(true);
  const mooring=new Mooring(3.21),base=rock.getAbsolutePosition().clone();
  const station=world.channel.headlands.find(i=>i.name==='Дандженесс');
  const cliffs=[];
  watch.islands.push(a);
  for(const island of world.channel.headlands){
    const c=channelHeadlands.find(p=>p.name===island.name);
    if(!c||station===island)continue;
    const shape={name:c.name,rx:c.size[0],ry:c.depth/2,rz:c.size[1]};
    cliffs.push({group:island.group,shape});watch.islands.push(shape);
  }
  if(world.channel.tower?.group){
    const shape={name:'Татлин',rx:228,ry:71,rz:208};
    watch.islands.push(shape);cliffs.push({group:world.channel.tower.group,shape});
  }
  let refresh=0;
  return dt=>{
    mooring.load(world.air.sample(base,world.simTime),world.simTime);
    for(let left=dt;left>0;left-=.1)mooring.step(Math.min(.1,left));
    root.computeWorldMatrix(true).invertToRef(inv);
    V.TransformCoordinatesToRef(point.copyFrom(base).addInPlaceFromFloats(...mooring.d),inv,rock.position);
    Object.assign(a,{x:rock.position.x,y:rock.position.y,z:rock.position.z});
    for(const n of screws)n.rotation.y=world.simTime*4;
    const raid=watch.raid;
    if(!raid.stations.length&&raid.life.districts){
      raid.stations=raid.life.districts.rows.map(row=>({row,x:0,y:0,z:0}));
    }
    if((refresh-=dt)>0)return;
    for(const b of raid.stations){
      V.TransformCoordinatesToRef(b.row.p,inv,point);
      b.x=point.x;b.y=point.y+33;b.z=point.z;b.yaw=Math.atan2(inv.m[8],inv.m[10]);
    }
    refresh=.18;
    for(const {group,shape} of cliffs){
      const m=group.computeWorldMatrix(true).multiply(inv);
      shape.x=m.m[12];shape.y=m.m[13]-shape.ry;shape.z=m.m[14];
      shape.yaw=Math.atan2(m.m[8],m.m[10]);
    }
  };
}

export function coastline(world,root,views,watch,owned){
  const move=skyline(world,root,watch,views,owned);
  const f=kit(root,'Денж · подкосы и переходы','quay');
  const site=node(root,'Станция малых высот',aerial.x,0,aerial.z);
  const deck=kit(site,'Станина CHL');
  for(const x of [-280,-185]){
    for(const d of [-1,1]){
      rail(f,x,0,85+17*d,21);
      f.bar([x+d*8,0,102],[x+d*8,-7,89],.36,sea);
      f.bar([x+d*8,-7,89],[x+d*8,0,69],.36,sea);
    }
    f.box(x,-.35,85,22,.7,35,iron);
    for(const d of [-1,1])f.bar([x+d*9,-.6,100],[-180,-3,0],.72,sea);
  }
  f.box(-232.5,-.35,90,73,.68,5,iron);rail(f,-232.5,0,92,73);rail(f,-232.5,0,88,73);
  for(let j=0;j<9;j++){
    const x=-277+j*11;
    f.bar([x,0,89],[x+5,-6,89],.36,sea);f.bar([x+5,-6,89],[x+11,0,89],.36,sea);
  }
  f.box(-185,-.3,60,6,.6,19,iron);
  f.bar([-280,-7,89],[-185,-7,89],.76,ink);
  girder(deck,0,0,0,20,3);
  deck.box(0,20,0,9,.48,9,iron);deck.box(0,21.39,0,5,2.4,5,sea);
  deck.pipe([0,22,0],[0,26,0],.83,rust);
  deck.hoop(0,22.64,0,3.8,.26,gold,'y');
  for(let j=0;j<39;j++)deck.bar([-1,.5*j,3.2],[0,.5*j,3.2],.06,sand);
  for(const x of [-1,0])deck.bar([x,0,3.2],[x,20,3.2],.09,red);
  rail(deck,0,20.2,4.2,8.4);rail(deck,0,20.2,-4.2,8.4);
  const turn=node(site,'Поворотная решётка',0,aerial.y,0),r=kit(turn,'Диполи');
  for(const y of [-2,0,2])r.bar([-6,y,0],[6,y,0],.16,iron);
  for(let j=-6;j<=6;j++){
    r.bar([j,-2,0],[j,2,0],.094,sand);
    if(j<6)r.bar([j,-2,0],[j+1,2,0],.052,iron);
    if(j%2)for(const y of [-1,1]){
      r.bar([j,y,0],[j,y,1.3],.09,ink);
      r.bar([j-.82,y,1.3],[j+.82,y,1.3],.09,gold);
    }
  }
  for(const x of [-5,5])r.bar([0,-3,0],[x,0,0],.27,sea);
  deck.finish();r.finish();
  views.chl=[site,[0,19,0],[23,28,30]];
  const ear=node(root,'Зеркала Денжа',mirror.x,0,mirror.z),m=kit(ear,'Сборный бетон','quay');
  const horns=[];
  for(const [x,radius] of [[0,4.57],[-8.3,3.05]]){
    const y=radius+2.43;
    const rim=(q,z)=>Array.from({length:48},(_,i)=>[x+radius*q*Math.cos(i*Math.PI/24),y+radius*q*Math.sin(i*Math.PI/24),z]);
    const shell=Array.from({length:12},(_,i)=>rim(i/11,1.58*(i/11)**2));
    loft(m,[rim(0,-.8),rim(1.05,1.2),rim(1.05,1.64),...shell.reverse()],'#b3a68e');
    m.hoop(x,y,1.58,2*radius,.16,'#e0caa2','z');
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8;
      m.bar([x+radius*Math.cos(a),y+radius*Math.sin(a),1.56],[x+radius*.95*Math.cos(a),y+radius*.95*Math.sin(a),1.38],.096,iron);
    }
    m.box(x,.45,.43,2*radius,.9,7.44,iron);
    for(const d of [-1,1]){
      m.bar([x+d*radius*.58,.9,-2.5],[x+d*radius*.57,y+.85,.2],.69,'#958872');
      m.bar([x+d*radius*.58,.9,1.55],[x+d*radius*.57,y+.85,.2],.43,'#958872');
      m.bar([x+d*radius*.38,.9,4],[x,y,4],.12,ink);
    }
    const pivot=node(ear,'Рупор',x,y,4),g=kit(pivot,'Труба');
    g.pipe([0,0,-1.34],[0,0,.34],.128,iron);
    for(let i=0;i<6;i++)g.pipe([0,0,-1.16-i*.084],[0,0,-1.25-i*.084],.13+.053*i,rust);
    g.hoop(0,0,-1.67,.79,.07,gold,'z');g.finish();horns.push(pivot);
  }
  f.box(-191,0,75,12,.06,14,iron);
  m.finish();f.finish();
  views.mirrors=[ear,[-4,5.3,0],[3,7,21]];
  return {move,pose(){
    turn.rotation.y=watch.angle*Math.PI/180;
    for(const pivot of horns)pivot.rotation.y=watch.horn*Math.PI/180;
  }};
}
