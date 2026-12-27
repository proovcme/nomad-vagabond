import {kit,node,girder,iron,ink,gold,sand,rust,red,sea} from '../park/eastKit.js';
import {liner} from './liner.js';
import {duration} from './crossing.js';

// Fixed tower on the outer end of the station. Its approach axis is
// independent of the yaw of the moving observation fort.
function tower(base){
  const f=kit(base,'Булонь · почтовая опора');
  girder(f,0,-94,0,90,2.4);
  f.pipe([0,-94,0],[0,-4,0],1.74,sea);
  for(let i=0;i<14;i++)f.pipe([0,-93+i*6.6,0],[0,-92.68+i*6.6,0],2.08,gold);
  f.pipe([0,-6,0],[0,-2.14,0],5.81,ink);
  f.pipe([0,-2.14,0],[0,-1.89,0],6.1,rust);
  for(let i=0;i<30;i++){
    const a=i*Math.PI/15;
    f.box(5.9*Math.sin(a),-1.42,5.9*Math.cos(a),.081,.98,.081,sand);
    f.box(5.86*Math.sin(a),-.91,5.86*Math.cos(a),1.25,.071,.071,gold,a);
  }
  f.box(0,-1.61,.91,4.2,.56,3.54,sea);
  const drum=node(base,'Лебёдка',0,-.52,1.52),reel=kit(drum,'Ручьи барабана');
  reel.pipe([-1.24,0,0],[1.24,0,0],.57,ink);
  for(let i=-10;i<=10;i++)reel.hoop(i*.098,0,0,1.16,.081,rust);
  for(const s of [-1,1]){
    f.box(s*1.32,-.96,1.52,.23,1.28,1.56,iron);
    reel.pipe([s*1.04,0,0],[s*1.18,0,0],.79,gold);
    for(let i=0;i<6;i++)reel.bar([s*1.2,0,0],[s*1.2,.71*Math.cos(i*1.047),.71*Math.sin(i*1.047)],.05,ink);
    f.pipe([s*.58,-1.9,-1.7],[s*.58,.07,-1.7],.14,sea);
    f.oval(s*.58,.084,-1.7,.35,.32,.32,gold);
  }
  const gun=node(base,'Линемёт',0,0,-1.7),g=kit(gun,'Ствол');
  g.pipe([0,0,.47],[0,0,-2.685],.25,iron);
  g.bore([0,0,-2.68],[0,0,-2.79],.3,gold,.17);
  for(const z of [.33,-.46])g.pipe([0,0,z],[0,0,z-.11],.3,gold);
  g.finish();reel.finish();f.finish();
  return {drum,gun};
}
function lights(root,ship){
  const B=BABYLON,scene=root.getScene(),V=B.Vector3;
  const tex=new B.DynamicTexture('Иней',128,scene,false);
  const ctx=tex.getContext(),grad=ctx.createRadialGradient(64,64,0,64,64,63);
  for(const [r,a] of [[0,1],[.07,.89],[.17,.37],[.4,.11],[1,0]])grad.addColorStop(r,'rgba(255,255,255,'+a+')');
  ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);tex.update();tex.hasAlpha=true;
  const fog=new B.StandardMaterial('Френель',scene);fog.disableLighting=true;fog.emissiveColor.set(.62,.85,1);
  fog.alphaMode=B.Engine.ALPHA_ADD;fog.disableDepthWrite=true;fog.backFaceCulling=false;fog.alpha=.085;
  const lamp=fog.clone('Сигнальный огонь');lamp.emissiveTexture=tex;lamp.opacityTexture=tex;
  lamp.alpha=1;lamp.emissiveColor.set(1,.8,.42);
  const flares=[];
  for(const [x,y,z,diameter] of [[0,1,24,29],[76,46,0,14],[-88,41,0,14],[98,6,9,10],[-99,7,9,10]]){
    const l=B.MeshBuilder.CreatePlane('Засветка',{size:diameter},scene);
    l.material=lamp;l.billboardMode=B.Mesh.BILLBOARDMODE_ALL;l.parent=ship;l.position.set(x,y,z);l.isPickable=false;
    flares.push(l);
  }
  const beams=[];
  for(const s of [-1,1]){
    const pivot=node(ship,'Луч дозора',s*86,10,7);
    const cone=B.MeshBuilder.CreateCylinder('Рассеяние',{height:179,diameterTop:24,diameterBottom:.78,tessellation:20},scene);
    cone.parent=pivot;cone.position.z=89.5;cone.rotation.x=Math.PI/2;cone.material=fog;cone.isPickable=false;
    beams.push(pivot);
  }
  // Cotton-like wake strips. One mesh for all exhaust trails, fixed budget.
  const wake=new B.Mesh('Иней на следе',scene),pos=[],idx=[],uv=[],rgba=[],paths=[];
  const mist=fog.clone('Аэрозоль');mist.emissiveColor.set(.57,.82,1);mist.alpha=.46;
  for(const [x,y,z,length,w] of [[-49,34,0,141,10],[-12,34,0,138,9],[25,34,0,125,8],[-95,-16,31,168,8],[-95,-16,-31,168,8]]){
    paths.push({x,y,z,length,w});
    for(let j=0;j<=32;j++)for(let k=0;k<5;k++){
      const n=pos.length/3,opacity=(1-j/32)**1.62*[0,.38,.78,.34,0][k];
      pos.push(x,y,z);uv.push(j/32,k/4);rgba.push(1,1,1,opacity);
      if(j&&k)idx.push(n-6,n-5,n,n-6,n,n-1);
    }
  }
  const buffer=new Float32Array(pos);
  Object.assign(new B.VertexData(),{positions:buffer,indices:idx,uvs:uv,colors:rgba}).applyToMesh(wake,true);
  wake.hasVertexAlpha=true;wake.material=mist;wake.parent=ship;wake.isPickable=false;
  return {update(r){
    const t=r.age;
    flares[0].scaling.setAll(r.phase==='call'?(r.flash?1.47:.04):.48);
    beams.forEach((b,i)=>{b.rotation.y=(i?1:-1)*(.49+.51*Math.sin(t*.359));b.rotation.x=-.24-.24*Math.sin(t*.41+i)});
    let n=0;
    for(const {x,y,z,length,w} of paths)for(let j=0;j<=32;j++){
      const u=j/32,b=u*17-t*2+z,swirl=Math.sin(b)+.4*Math.cos(3*b);
      const h=w*(.3+1.28*u)*(.91+.14*swirl);
      for(let k=-2;k<=2;k++){
        buffer[n++]=x-length*u;
        buffer[n++]=y+(y>0?31:-9)*Math.sqrt(u)+k*h+swirl*4*u;
        buffer[n++]=z+r.gust*u*2+Math.cos(b)*u*6+h*(1-Math.abs(k));
      }
    }
    wake.updateVerticesData('position',buffer,true);
  },dispose(){fog.dispose();lamp.dispose();mist.dispose();tex.dispose()}};
}
export function assembly(world,station,views){
  const B=BABYLON,V=B.Vector3,scene=world.scene;
  const root=new B.TransformNode('Булонь · нулевая вахта',scene);
  root.position.copyFrom(V.TransformCoordinates(new V(63,94,-8),station.root.computeWorldMatrix(true)));
  root.rotation.y=.28;
  const access=node(root,'Переход к станции',0,-94,0);
  access.rotation.y=station.root.absoluteRotationQuaternion.toEulerAngles().y-root.rotation.y;
  const span=kit(access,'Почтовый мост');
  span.box(-22,.1,0,47,.35,4,iron);
  for(const z of [-1.77,1.77]){
    for(const y of [-3,1.26])span.bar([-45,y,z],[0,y,z],.15,gold);
    for(let i=0;i<15;i++){
      span.bar([-3*i,1.26,z],[-3*i,-3,z],.11,iron);
      span.bar([-3*i,i%2?-3:0,z],[-3*i-3,i%2?0:-3,z],.17,sea);
    }
  }
  span.finish();
  const ship=liner(root),{drum,gun}=tower(root),fx=lights(root,ship.root);
  const sack=node(root,'Депеша'),bag=kit(sack,'Почтовый цилиндр');
  bag.hoop(0,-.19,0,.79,.112,ink,'z');
  bag.pipe([0,-.48,0],[0,-2.43,0],.72,red);
  for(const y of [-.47,-1.22,-1.49,-2.46])bag.pipe([0,y,0],[0,y-.12,0],.78,gold);
  bag.box(0,-1.53,.71,.87,.53,.06,sand);
  bag.box(0,-1.52,.751,.71,.063,.029,ink);
  bag.finish();
  const shot=node(root,'Линемёт · кошка'),g=kit(shot,'Кошка');
  g.pipe([0,0,-1.01],[0,0,1],.21,red);
  for(const s of [-1,1])g.bar([0,0,-1],[s*.71,0,-.34],.12,gold);
  g.finish();
  const path=Array.from({length:41},(_,j)=>new V(0,0,-j));
  const rope=B.MeshBuilder.CreateTube('Линь',{path,radius:.132,tessellation:6,updatable:true},scene);
  const ropeMat=rope.material=new B.StandardMaterial('Трос',scene);
  rope.parent=root;ropeMat.emissiveColor.set(.92,.56,.14);rope.isPickable=false;
  const frame=ship.root,room=ship.wireless.room;
  views.meridian=[frame,[0,9,0],[69,18,224]];
  views.receiver=[root,[0,8,-135],[0,1.31,4.31]];
  views.radioCut=[room,[0,1.45,.1],[4,6.2,8.52]];
  views.radioDesk=[room,[0,1.11,4],[0,1.66,.25]];
  views.hawser=[sack,[0,-1,0],[6,2.31,8.74]];
  views.signalTower=[root,[0,2,-33],[-14,6,24]];
  return {root,update(r,id){
    frame.position.set(r.x,r.y,r.z);
    const a=r.age;
    drum.rotation.x=(1-r.remaining)*188;gun.rotation.y=-r.aim/140;gun.rotation.x=.21;
    ship.wireless.update(id,r.flash,r.strain);fx.update(r);
    const s=r.shot,u=s?s.t/duration:1;
    const end=s?new V(s.x*u+s.drift*u*u,s.y*u+12.56*u*(1-u),-140*u):new V(r.x,r.y-2.4,r.z+24);
    const active=['haul','letter','shot'].includes(r.phase);
    rope.setEnabled(active||r.breaks>0&&!r.choice);
    shot.setEnabled(!!s);if(s)shot.position.copyFrom(end);
    const sag=s?4*u:10-r.strain*.055;
    const location=(p,t)=>p.set(end.x*t+(s?0:r.gust*t*(1-t)*.63),end.y*t-sag*4*t*(1-t),end.z*t-3.7*(1-t));
    if(rope.isEnabled()){
      for(let i=0;i<path.length;i++)location(path[i],i/(path.length-1));
      B.MeshBuilder.CreateTube('Линь',{path,instance:rope},scene);
    }
    if(!s)location(sack.position,r.remaining);
    sack.rotation.z=Math.sin(a*2.7)*.14*r.remaining;
    sack.setEnabled(r.phase!=='gone'||r.out<6);
    views.receiver[1][0]=r.aim;
    views.signalTower[1][0]=r.x*.24;
  },dispose(){
    fx.dispose();ropeMat.dispose();ship.lights.material.dispose();
    for(const m of root.getChildMeshes())if(m.name==='Литера'||m.parent?.metadata?.independentVisibility||m.parent?.parent?.metadata?.independentVisibility)m.material.dispose(false,true);
    root.dispose();
  }};
}
