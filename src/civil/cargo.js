import {merchants} from './merchants.js';
import {DamageControl} from '../sim/damageControl.js';
import {Salvage} from '../sim/salvage.js';
import {cloudTop} from '../park/cloudDeck.js';
import {manifest} from './manifest.js';
import {smooth} from '../rail/dispatch.js';

export function registerCargo(c,quay){
  const {world,life}=c,V=BABYLON.Vector3,y=life.renewal;
  const dock={store:y.store,ready:()=>y.closed?'Шквал у мола':
    life.grid.power('yard','works','repair')===false?'Мол без тока':
      life.grid.byId.yard.heat?.cold?'Мол без тепла':''};
  const berth=new V(-69,0,26);
  merchants(c);
  const ships=c.assets.filter(a=>a.kind==='ship'&&!a.navy);
  for(const a of ships){
    const v=a.vessel,m=a.mount;
    const wheels=m.emergencyFans||m.liftDrive.rotors;
    const crew=a.crew||(v===y?15:v===life.bunker?22:8);
    const n=a.navy=new DamageControl(wheels.map(w=>w.mesh.position),crew,text=>{
      life.sim.report('defence',a.area.id,a.name,text,'Аварийный мол',undefined,'civil');
      life.event(a.name+' · '+text);
    });
    a.deck=a.manifest||v===life.bunker?1:v===y?-2:-2.6;
    const manifestBook=a.manifest||manifest(life,v);
    a.loaded=manifestBook.count;
    const job=a.salvage=v.salvage=new Salvage(n,manifestBook,dock,40);
    const origin=new V(),dest=new V(),rot=new V(),pos=new V(),inv=new BABYLON.Matrix();
    let moved=false;
    const top=p=>cloudTop(p,world.simTime,world.scene.metadata.graphicsQuality==='low');
    const locate=()=>V.TransformCoordinatesToRef(berth,quay.computeWorldMatrix(true),dest);
    a.available=()=>!n.lost&&(!a.inRange||a.inRange());
    a.clearance=()=>a.point.y-a.offset.y-top(a.point);
    a.impact=hit=>{
      if(!n.active){
        job.begin();
        m.computeWorldMatrix(true).getTranslationToRef(origin);
        locate();
        job.crossing=Math.max(26,V.Distance(origin,dest)/32);
        n.ceiling=Math.max(0,origin.y-top(origin));
      }
      const dx=hit.x-a.position.x,dz=hit.z-a.position.z;
      const co=Math.cos(a.position.yaw),si=Math.sin(a.position.yaw);
      n.hit(dx*co-dz*si,dx*si+dz*co);
      wheels.forEach((w,i)=>w.shaft=n.shafts[i]);
    };
    a.undo=()=>{
      if(!moved)return;
      m.position.copyFrom(pos);m.rotation.copyFrom(rot);moved=false;
    };
    a.apply=()=>{
      if(!n.active||moved)return;
      pos.copyFrom(m.position);rot.copyFrom(m.rotation);moved=true;
      const u=job.progress;
      locate();
      const p=m.position;
      V.LerpToRef(origin,dest,smooth((u-.17)/.66),p);
      const rise=smooth(Math.min(u,1-u)/.17);
      p.y+=(Math.max(400,origin.y,dest.y)-p.y)*rise;
      if(!n.lost)n.ceiling=Math.max(0,p.y-top(p));
      p.y-=n.drop;
      const course=Math.atan2(dest.z-origin.z,origin.x-dest.x);
      const yaw=quay.getWorldMatrix().m;
      const turn=(from,to,t)=>from+Math.atan2(Math.sin(to-from),Math.cos(to-from))*smooth(t);
      const parent=m.parent?.computeWorldMatrix(true);
      const frame=parent?Math.atan2(parent.m[8],parent.m[10]):0;
      if(parent){parent.invertToRef(inv);V.TransformCoordinatesToRef(p,inv,p)}
      m.rotation.y=turn(turn(rot.y+frame,course,u/.17),Math.atan2(yaw[8],yaw[10]),(u-.83)/.17)-frame;
      m.rotation.x=n.roll*(1-smooth((u-.92)/.08));m.rotation.z=n.pitch*(1-smooth((u-.92)/.08));
      if(n.lost){m.setEnabled(false);a.onLost?.()}
    };
    a.release=()=>{
      a.undo();a.close(false);
      for(const w of wheels)w.shaft=undefined;
      if(n.lost)m.setEnabled(true);
    };
  }
  c.fleet.push(...ships);
}
