import {fittings} from './shipInteriors.js';
import {ease} from '../atlanticLine.js';

const cream='#fff0ca',ink='#213847',gold='#ec9c2c',red='#bc3626';
const names=['Дувр','Остров печати','Стальной остров','Рудокоп','Дьеп','Порт-Авал','Булонь','«Бродяга»'];
const bright=[red,'#348892',gold,'#2d4d85'];

// A formation of geese. The first bird supplies three instanced meshes
// for the entire skein. Glide in rising air and flap out of phase.
function birds(root){
  const scene=root.getScene(),B=BABYLON,body=fittings(scene,root,'Grey geese');
  body.oval(0,0,0,.33,.32,.78,'#a79a86');
  body.oval(0,-.045,.04,.32,.234,.74,cream);
  body.bar([0,.034,-.22],[0,.191,-.72],.077,ink,true);
  body.oval(0,.19,-.75,.18,.176,.24,ink);
  body.oval(0,.155,-.739,.19,.084,.136,cream);
  body.oval(0,.18,-.9,.1,.076,.23,gold);
  body.oval(0,.019,.39,.31,.043,.31,ink);
  for(const s of [-1,1])body.oval(.087*s,.21,-.78,.036,.035,.038,'#101722');
  const shapes=[body.finish()];
  for(const s of [-1,1]){
    const f=fittings(scene,root,'Banded flight feathers');
    f.oval(s*.34,0,.014,.73,.079,.423,'#9b8a76');
    f.oval(s*.63,.014,.022,.47,.057,.342,cream);
    for(let i=0;i<6;i++)f.oval(s*(.75+.031*i),-.01,.18-i*.052,.54-i*.017,.041,.09,ink);
    shapes.push(f.finish());
  }
  const flock=Array.from({length:13},(_,i)=>shapes.map(shape=>{
    if(!i)return shape;
    const instance=shape.createInstance('Wild goose '+i);
    instance.parent=root;instance.isPickable=false;
    return instance;
  }));
  return (t,air)=>{
    for(let i=0;i<flock.length;i++){
      const group=flock[i],side=i%2?-1:1,n=Math.ceil(i/2);
      const phase=t*.87+i*.68,sway=Math.sin(phase);
      const beating=ease(.65+.85*sway-air.y*.55);
      const stroke=.146+beating*.66*Math.sin(t*10.4+i*1.72);
      const x=side*2.17*n*(1-.15*air.rain)+.34*sway;
      const y=.32*Math.sin(phase*.66)+.13*n+.069*Math.sin(t*10.4+i*1.72);
      const z=1.86*n+.37*Math.sin(phase*.52);
      for(const m of group)m.position.set(x,y,z);
      group[1].rotation.z=-stroke;group[2].rotation.z=stroke;
    }
  };
}

// A closed path through the actual island positions, with continuous
// velocity at each headland. Time is independent of the selected shot.
export function skyWatch(world,life,stops,homes){
  const B=BABYLON,V=B.Vector3,scene=world.scene;
  const root=new B.TransformNode('Wild geese above the Channel',scene);
  const fly=birds(root);
  const dieppe=world.channel.headlands.find(i=>i.name==='Дьеп').group.position;
  const points=[stops.dover,stops.tower,stops.rig,stops.mine,dieppe,stops.yard,stops.boulogne,stops.cruiser]
    .map((p,i)=>new V(p.x+[14,-261,64,178,42,-53,160,79][i],
      Math.max(p.y+86,[127,536,161,188,183,226,194,139][i]),p.z));
  const lengths=points.map((a,i)=>V.Distance(a,points[(i+1)%points.length]));
  const headings=points.map((_,i)=>points[(i+1)%8].subtract(points[(i+7)%8]).normalize());
  const total=lengths.reduce((x,y)=>x+y);
  const dir=new V(),air={};
  function point(t,out){
    let d=((t+2)*total/360)%total,i=0;
    while(i<7&&d>lengths[i])d-=lengths[i++];
    const j=(i+1)%8,u=d/lengths[i],a=headings[i],b=headings[j];
    V.LerpToRef(points[i],points[j],ease(u),out);
    const s=lengths[i]*u*(1-u);
    out.addInPlaceFromFloats(s*((1-u)*a.x-u*b.x),s*((1-u)*a.y-u*b.y),s*((1-u)*a.z-u*b.z));
    return i;
  }
  const kites=Object.values(homes).map(({root,marine},i)=>kite(root,marine,i));
  let where=0;
  const ids=Object.keys(homes);
  return {root,festival:null,kites:Object.fromEntries(ids.map((id,i)=>[id,kites[i].anchor])),
    get crossing(){return names[where]+' → '+names[(where+1)%8]},
    get action(){return air.y>.24?'Набирают высоту в восходящем потоке':air.rain>.55?'Клин сжимается в дождевой полосе':'Держатся за вожаком'},
    update(t,camera){
      where=point(t,root.position);
      point(t+.14,dir);dir.subtractInPlace(root.position);
      root.rotation.y=Math.atan2(-dir.x,-dir.z);
      root.rotation.x=Math.atan2(dir.y,Math.hypot(dir.x,dir.z));
      const close=!camera||V.DistanceSquared(camera,root.position)<520**2;
      if(close!==root.isEnabled())root.setEnabled(close);
      if(close)fly(t,world.air.sample(root.position,t+life.origin,air));
      this.festival=null;
      for(let j=0;j<kites.length;j++){
        const i=(j+Math.floor(t/90))%kites.length;
        if(kites[i].update(t,camera,world.air,life.origin)&&!this.festival)this.festival=ids[i];
      }
    }};
}

// A kite club at the messes. The colour identifies the island. The
// rooftop reel pays out the line only during a fair-weather lunch break.
function kite(parent,marine,i){
  const B=BABYLON,V=B.Vector3,scene=parent.getScene(),hub=new B.TransformNode('Kite reel',scene);
  hub.parent=parent;hub.position.set(-1.6,marine?7.3:17.1,-3.2);
  const k=fittings(scene,hub,'Paper kite'),tint=bright[i];
  for(const s of [-1,1]){
    k.bar([0,1.22,0],[s*.95,.18,0],.035,ink);
    k.bar([0,-1.34,0],[s*.95,.18,0],.035,ink);
    for(let j=0;j<20;j++){
      const a=j/20,b=(j+1)/20;
      const point=u=>[s*.95*u,1.22-1.04*u,0];
      k.cloth(point(a),point(b),2.56*(1-a),s<0?tint:cream);
    }
  }
  k.bar([0,1.24,0],[0,-1.4,0],.037,gold);
  for(let j=0;j<6;j++){
    k.bar([0,-1.36-j*.37,0],[0,-1.77-j*.37,0],.022,ink);
    k.box(0,-1.56-j*.37,0,.42,.159,.05,j%2?gold:tint);
  }
  k.finish();
  const line=B.MeshBuilder.CreateCylinder('Kite string',{height:1,diameter:.029,tessellation:4},scene);
  line.parent=parent;line.isPickable=false;line.rotationQuaternion=B.Quaternion.Identity();
  const at=hub.position.clone(),origin=V.TransformCoordinates(at,parent.computeWorldMatrix(true));
  const inv=B.Matrix.Invert(parent.getWorldMatrix()),w={},dir=new V();
  const anchor=new B.TransformNode('Kite camera',scene);
  anchor.parent=parent;anchor.position.copyFrom(at);
  return {anchor,update(t,camera,air,offset){
    const phase=t%90;
    const up=ease((phase-76-i*.44)/3)*ease((90-phase)/3);
    const near=up>0&&(!camera||V.DistanceSquared(camera,origin)<310**2);
    if(up)air.sample(origin,t+offset,w);
    const flying=up>0&&w.rain<.55&&w.speed>2,live=near&&flying;
    if(hub.isEnabled()!==live){hub.setEnabled(live);line.setEnabled(live)}
    if(!flying)return false;
    dir.set(w.x,0,w.z);V.TransformNormalToRef(dir,inv,dir);dir.normalize();
    hub.rotation.y=anchor.rotation.y=Math.atan2(dir.x,dir.z);
    hub.rotation.z=Math.sin(t*2+i)*.37;hub.rotation.x=-.44+.18*Math.cos(t*2.1);
    dir.scaleInPlace(up*(14+i+Math.sin(t)));dir.y=up*(19+i*2+Math.sin(t*2))+1;
    hub.position.copyFrom(at).addInPlace(dir);
    anchor.position.copyFrom(hub.position);
    line.position.copyFrom(dir).scaleInPlace(.5).addInPlace(at);
    line.scaling.y=dir.length();
    B.Quaternion.FromUnitVectorsToRef(B.Axis.Y,dir.normalize(),line.rotationQuaternion);
    return true;
  }};
}
