import {apron} from './crossing.js';
import {clamp} from './dispatch.js';

// Islands joined by continuous viaducts share their mooring. Displacements
// are in world metres. Integrate the mass on its springs, never the scenery.
export class Mooring {
  constructor(phase){
    this.phase=phase;this.d=[0,0,0];this.v=[0,0,0];this.target=[0,0,0];
  }
  load(w,t){
    const a=this.phase;
    this.target[0]=clamp(w.x*.94+8*Math.sin(.046*t+a),-19,19);
    this.target[1]=clamp(w.y*.65+2.9*Math.sin(.059*t+a),-4,4);
    this.target[2]=clamp(w.z*.94+8*Math.cos(.038*t+a),-19,19);
  }
  step(h){
    for(let i=0;i<3;i++){
      this.v[i]+=((this.target[i]-this.d[i])*.019-.24*this.v[i])*h;
      this.d[i]+=this.v[i]*h;
    }
  }
}

export function moorings(world,path,ferry){
  const groups=[new Mooring(.4),new Mooring(2.4),new Mooring(4.5)];
  const south=groups[0].d,originals=[],frozen=[];
  function remember(root,d){
    const p=root.position.clone();
    originals.push({root,d,p});
    for(const m of root.getChildMeshes())if(m.isWorldMatrixFrozen){
      m.unfreezeWorldMatrix();frozen.push(m);
    }
    return p;
  }
  const islands=world.channel.headlands;
  for(const island of islands){
    const moor=groups[island.name==='Остров Уайт'?2:island.shore===0?1:0];
    island.drift=moor.d;
    moor.anchor=remember(island.group,moor.d);
  }
  let link;
  for(const r of world.channel.railways){
    const d=islands.find(i=>i.name===r.stationNames[0])?.drift;
    if(!d)continue;
    remember(r.line,d);
    if(r.name==='picardyRail'){
      const yaw=r.line.rotation.y,len=r.length;
      link={line:r.line,len,dx:len*Math.cos(yaw),dz:-len*Math.sin(yaw)};
    }
  }
  const at=path.at;
  path.at=x=>{
    const p=at(x);
    if(x<=path.gap[0]+apron)for(let i=0;i<3;i++)p[i]+=south[i];
    return p;
  };
  const platforms=path.stations.slice(0,4).map(s=>[s,s.root.position.clone()]);
  ferry.drift=south;
  return {
    load(){
      for(const m of groups)if(m.anchor)m.load(world.air.sample(m.anchor,world.simTime),world.simTime);
    },
    step(h){for(const m of groups)m.step(h)},
    apply(){
      for(const {root,d,p} of originals)root.position.set(p.x+d[0],p.y+d[1],p.z+d[2]);
      if(link){
        // The secondary bridge extends on sliding bearings at Boulogne.
        const {line,len}=link,x=link.dx-south[0],z=link.dz-south[2];
        line.rotation.y=-Math.atan2(z,x);
        line.rotation.z=-Math.atan2(south[1],Math.hypot(x,z));
        line.scaling.x=Math.hypot(x,z,south[1])/len;
      }
      path.westRoot.position.set(...south);path.cable?.(...south);
      for(const [s,p] of platforms){
        s.px=p.x+south[0];s.py=p.y+south[1];s.pz=p.z+south[2];
        s.root.position.set(s.px,s.py,s.pz);
      }
    },
    dispose(){
      for(const m of groups)m.d.fill(0);
      this.apply();
      for(const i of islands)delete i.drift;
      for(const m of frozen)if(!m.isDisposed()){m.computeWorldMatrix(true);m.freezeWorldMatrix()}
      path.at=at;
    }
  };
}

// A catenary baked in world coordinates. Express it once in the fixed
// terminal's frame, then rotate/stretch that frame as the other end moves.
export function spanRig(mesh,moving,fixed){
  const B=BABYLON,frame=new B.TransformNode('Натяжная станция',mesh.getScene());
  frame.position.copyFrom(fixed);
  const x=moving.x-fixed.x,z=moving.z-fixed.z,y=moving.y-fixed.y;
  const length=Math.hypot(x,z,y);
  function set(dx,dy,dz){
    frame.rotation.set(0,-Math.atan2(dz,dx),Math.atan2(dy,Math.hypot(dx,dz)));
    frame.scaling.x=Math.hypot(dx,dy,dz)/length;
  }
  set(x,y,z);
  mesh.unfreezeWorldMatrix();mesh.setParent(frame);
  return (a=0,b=0,c=0)=>set(x+a,y+b,z+c);
}
