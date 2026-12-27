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
  step(h,pull=0){
    for(let i=0;i<3;i++){
      this.v[i]+=((this.target[i]*(i===1?1:1-.78*pull)-this.d[i])*.019-.24*this.v[i])*h;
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
  const keys=['Мыс Ла-Аг','Барфлёр','Этрета','Дьеп','Булонь-сюр-Мер','Бичи-Хед','Дандженесс'];
  const offsets=keys.map(()=>[0,0,0]);
  const levels=keys.map(()=>0);
  const links=[];
  for(const island of islands){
    const moor=groups[island.name==='Остров Уайт'?2:island.shore===0?1:0];
    const index=keys.indexOf(island.name);
    island.drift=offsets[index]||moor.d;
    moor.anchor=remember(island.group,island.drift);
  }
  // The Boulogne rock is a main island. Its mooring fixes horizontal
  // position, while its vertical reaction is integrated like the others.
  if(world.forestIsland?.group&&!islands.includes(world.forestIsland))remember(world.forestIsland.group,offsets[4]);
  for(const r of world.channel.railways){
    const [a,b]=r.stationNames.map(name=>keys.indexOf(name));
    if(a<0||b<0)continue;
    remember(r.line,offsets[a]);
    const angle=r.line.rotation.y,len=r.length;
    links.push({r,a,b,len,dx:len*Math.cos(angle),dz:-len*Math.sin(angle)});
  }
  const at=path.at,platforms=path.stations.map(s=>[s,s.root.position.clone()]);
  const along=x=>{
    const stops=path.stations;
    for(let i=1;i<4;i++)if(x<=stops[i].x){
      const u=clamp((x-stops[i-1].x-85)/(stops[i].x-stops[i-1].x-170));
      return levels[i-1]+u*(levels[i]-levels[i-1]);
    }
    return x<=path.gap[0]+apron?levels[3]:levels[4];
  };
  path.at=x=>{
    const p=at(x);
    if(x<=path.gap[0]+apron)for(let i=0;i<3;i++)p[i]+=south[i];
    p[1]+=along(x);
    return p;
  };
  ferry.drift=offsets[3];
  return {
    load(){
      for(const m of groups)if(m.anchor)m.load(world.air.sample(m.anchor,world.simTime),world.simTime);
    },
    step(h,trim){for(const m of groups)m.step(h,trim.pull)},
    apply(trim){
      for(const [i,d] of offsets.entries()){
        const p=trim?.posts[i],v=i===4?null:i>4?groups[1].d:south;
        levels[i]=p?.level||0;
        d[0]=v?.[0]||0;d[1]=(v?.[1]||0)+(p?.z||0);d[2]=v?.[2]||0;
      }
      for(const {root,d,p} of originals)root.position.set(p.x+d[0],p.y+d[1],p.z+d[2]);
      for(const {r,a,b,len,dx,dz} of links){
        const {line}=r,west=offsets[a],east=offsets[b];
        const lift=trim?.posts[a].ram||0;
        line.position.y+=lift;
        const x=dx+east[0]-west[0],z=dz+east[2]-west[2],dy=east[1]-west[1]+(trim?.posts[b].ram||0)-lift;
        line.rotation.y=-Math.atan2(z,x);
        line.rotation.z=Math.atan2(dy,Math.hypot(x,z));
        line.scaling.x=Math.hypot(x,z,dy)/len;
        if(line.liftDrive)line.liftDrive.collective=trim?1+trim.posts[a].force/3200:1;
      }
      path.westRoot.position.set(...south);path.cable?.(...south);
      for(const [i,[s,p]] of platforms.entries()){
        const d=offsets[i];
        s.px=p.x+d[0];s.py=p.y+d[1]+(trim?.posts[i].ram||0);s.pz=p.z+d[2];
        s.root.position.set(s.px,s.py,s.pz);
      }
      // Affine height correction at both bearings of each short span.
      for(const {mesh,x,end,a,b,matrix} of path.beams){
        const dz=b[2]-a[2],dx=b[0]-a[0],rise=along(x);
        const slope=(along(end)-rise)/(dx*dx+dz*dz);
        matrix.setRowFromFloats(0,1,dx*slope,0,0);
        matrix.setRowFromFloats(2,0,dz*slope,1,0);
        matrix.setRowFromFloats(3,0,rise-(a[0]*dx+a[2]*dz)*slope,0,1);
        mesh.setPreTransformMatrix(matrix);
      }
      if(trim)for(const d of world.channel.traffic.life.logistics.trials){
        const line=d.bridge;
        line.position.y=(line.datum??=line.position.y)+levels[d.a];
        line.rotation.z=Math.atan2(levels[d.a+1]-levels[d.a],d.length+24);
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
