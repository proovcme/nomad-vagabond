import {workboats} from './workboats.js';
import {smoke} from './smoke.js';
import {kit,node,red,gold,sand,iron,ink,rust} from '../park/eastKit.js';
import {poseGroundCrew,buildGroundCrew} from '../props/groundCrew.js';
import {seaRescue} from './boats.js';
import {ruins} from '../districts/ruins.js';
import {smooth,clamp} from '../rail/dispatch.js';

function pump(parent){
  const n=node(parent,'Летучая пожарная помпа'),k=kit(n,'Клёпаная цистерна и лафет');
  k.rounded(0,-.55,0,6.6,.96,2.7,red);
  k.box(0,0,0,6.48,.13,2.88,iron);
  k.pipe([-2.6,.66,-.3],[-.65,.66,-.3],1.16,red);
  for(const x of [-2.46,-1.62,-.8])k.hoop(x,.66,-.3,1.15,.095,gold);
  k.box(-2,.77,1.04,1.9,1.41,.57,red);
  k.box(-2,1.2,1.35,1.76,.51,.06,ink);
  k.box(-2,1.56,1.04,2,.1,.76,sand);
  for(let i=0;i<9;i++)k.box(.3+i*.32,.3,1.35,.04,.5,.12,sand);
  for(const y of [.07,.57])k.box(1.58,y,1.35,3.04,.05,.09,gold);
  const props=[];
  for(const s of [-1,1]){
    k.bar([s*2,-.44,0],[s*4,-.44,0],.37,iron);
    k.hoop(s*4,-.47,0,2.05,.14,sand,'y');
    const p=node(n,'Несущий винт',s*4,-.44,0),b=kit(p,'Лопасти');
    b.box(0,0,0,1.91,.08,.28,ink);b.box(0,0,0,.28,.08,1.91,ink);b.finish();props.push(p);
  }
  k.pipe([.29,.21,-.46],[.29,1.11,-.46],.22,gold);
  k.pipe([.29,1.11,-.46],[.29,1.2,-1.48],.16,ink);k.finish();
  const stream=node(n,'Ствол'),f=kit(stream,'Струя');
  let last=[0,0,0];
  for(let i=1;i<=16;i++){
    const u=i/16,q=[.02*Math.sin(i),u*(1-u)*7,-u*8];
    f.bar(last,q,.091+u*.14,'#dcf6fc');last=q;
  }
  f.finish();stream.position.set(.29,1.2,-1.48);
  let crew;
  return {n,move(active,run,d,water,t,near){
    n.setEnabled(active);if(!active)return;
    n.position.set(1,4.7+run*6,d+5+run*37);
    for(const p of props)p.rotation.y=t*27;
    stream.setEnabled(water);stream.rotation.y=Math.sin(t*1.6)*.18;
    stream.scaling.z=(d+3.6)/8;
    stream.rotation.x=-Math.atan2(4.4,d+3.6);
    if(near&&!crew)crew=['mechanic','fuel'].map((role,i)=>{
      const h=buildGroundCrew(n,'Расчёт '+i,i,role);
      h.root.position.set(.89+i*1.45,.07,.07);h.root.rotation.y=Math.PI;
      const cap=kit(h.neck,'Латунная каска');
      cap.oval(0,.224,0,.38,.26,.38,gold);cap.oval(0,.156,0,.46,.045,.49,ink);cap.finish();
      return h;
    });
    if(crew)for(const h of crew){h.root.setEnabled(near);if(near)poseGroundCrew(h,t,0,true,{crouch:.28})}
  }};
}
function residents(base){
  const people=['porter','dispatch','mechanic','fuel'].map((role,i)=>buildGroundCrew(base,'Эвакуация '+i,i,role));
  return (j,t)=>{
    for(const [i,p] of people.entries()){
      const q=j?j.sheltered/j.site.people:0;
      const u=q*2.7-i*.5;
      p.root.setEnabled(u>0&&u<1);
      if(!p.root.isEnabled())continue;
      const x=(i-1.5)*Math.min(4,j.site.box.halfX*.52);
      p.root.position.set(x-(x+j.site.box.halfX+.7)*clamp((u-.24)/.76),0,j.site.box.halfZ+.6+(j.site.street?.76:2.13)*clamp(u/.24));
      p.root.rotation.y=(u>.24?-Math.PI/2:0)+(j.allClear?Math.PI:0);
      poseGroundCrew(p,t,1,false);
    }
  };
}
function wreck(base,a,owned){
  const part=a.box;
  if(a.kind==='home'||a.kind==='factory')return ruins(base,part,owned);
  const rubble=node(base,'Аварийный участок'),f=kit(rubble,'Сломанные связи');
  if(a.section){
    const len=part.halfX,bridge=a.kind==='bridge';
    for(const s of [-1,1]){
      const y=bridge?-9:3.26;
      for(const z of [-1,1]){
        f.bar([len*s,4,z],[5*s,y,z],.19,iron);
        f.bar([len*s,.23,2*z],[6*s,y-4,2*z],.31,ink);
        for(let i=0;i<7;i++){
          const u=i/7,v=(i+1)/7;
          f.bar([s*(len-(len-5)*u),4+(y-4)*u,2*z],[s*(len-(len-5)*v),.23+(y-4)*v,2*z],.23,rust);
        }
      }
      f.box(s*(len-1),5,0,.22,1.65,3,red);
      f.box(s*(len-1),5,0,.24,.31,2.71,sand);
    }
    if(!bridge)f.box(0,1.83,0,2*len,2.6,3.7,ink);
  }else if(a.vessel){
    f.box(.2,2.36,0,7,.35,2.9,ink);
    for(let i=0;i<10;i++)f.bar([3-i*.64,2.45,-1.41],[2.45-i*.58,2.55+i%3*.42,1.64],.4,i%2?rust:iron);
  }else return ()=>{};
  f.finish();
  return j=>rubble.setEnabled(!!j);
}
export function rescueScene(world,views,c){
  const B=BABYLON,V=B.Vector3,root=new B.TransformNode('Гражданская оборона',world.scene);
  const eye=node(root,'Выездной пост');
  views.civil=[eye,[0,4,0],[16,12,24]];
  const visuals=new Map();
  function attach(a){
    const owned=[];
    const base=node(root,a.name),blaze=node(base,'Очаг'),display=smoke(blaze,owned);
    const pile=wreck(base,a,owned);
    const teams=[];
    const tow=a.salvage?workboats(base,a):null;
    const rescue=a.navy?seaRescue(base,a):null;
    let crowd;
    return (j,near,t)=>{
      const hit=j?.blocked,job=hit&&j.age>1?j:null;
      base.setEnabled(!!j);
      if(a.parts)for(const part of a.parts){
        part.scaling.y=hit?Math.max(.018,1-smooth(j.age/1.1)):1;
      }
      if(a.span)a.span.mesh.visibility=job?0:1;
      base.position.copyFrom(a.point);base.rotation.y=a.yaw;
      pile(job);
      if(!j){
        if(a.navy){delete a.navy.firstDrop;delete a.rescueHeight}
        base.dispose();
        for(const m of owned)m.dispose();
        visuals.delete(a);
        return;
      }
      if(rescue)rescue(t,near);
      tow?.(t,near);
      const on=!!j.heat;
      blaze.setEnabled(on);
      if(on){
        blaze.position.x=a.navy?a.navy.shafts[a.navy.last].x:a.kind==='bridge'?a.box.halfX*.49:0;
        display(a,j,t,a.navy?a.deck+4:a.vessel?3:a.kind==='bridge'?-4:a.section?4:1.75);
      }
      if(near&&a.people&&!crowd&&(a.kind==='home'||a.kind==='factory'))crowd=residents(base);
      crowd?.(near?j:null,t);
      for(let i=0;i<Math.max(j.engines.length,teams.length);i++){
        const e=j.engines[i],car=teams[i]??=pump(base);
        car.move(!!e,e?e.travel/12:0,a.box.halfZ,!!j.spray&&!e?.travel,t,near);
        if(a.kind==='bridge')car.n.position.x+=a.box.halfX*.49;
        if(a.navy){car.n.position.x+=blaze.position.x;car.n.position.y+=a.deck+4}
        else if(a.vessel)car.n.position.y+=a.loaded?4:1;
        if(i){car.n.position.x-=7;car.n.position.y+=1}
      }
    };
  }
  return {frame(id){
    const a=c.current,d=a.box,boats=a.navy&&a.rescueHeight&&(a.followBoats&&a.navy.rafts||a.navy.lost);
    const span=boats?34:a.effect?Math.max(26,d.halfZ*2,d.height*1.52,d.halfX*2):a.salvage?Math.max(19,d.halfX*1.7)+(a.navy.active?15:0):a.navy?d.halfX*1.06:a.kind==='line'?29:a.kind==='bridge'||a.kind==='rail'?d.halfX*.93:
      a.kind==='factory'?Math.max(31,d.halfX*1.32):a.vessel?Math.max(16,d.halfX*1.96):a.kind==='home'?(a.avenue?Math.max(28,d.height*1.72):28):19;
    eye.position.copyFrom(a.point);eye.rotation.y=a.yaw;
    if(boats){
      eye.position.y+=a.rescueHeight;
      eye.position.x+=Math.sin(a.yaw)*(d.halfZ+18);
      eye.position.z+=Math.cos(a.yaw)*(d.halfZ+18);
    }else if(a.navy?.lost)eye.position.y+=50;
    views.civil[1][1]=a.effect?d.height*.35:a.navy?0:a.kind==='home'?(a.avenue?Math.max(6,d.height*.39):6):a.kind==='factory'?6:3;
    const from=views.civil[2];
    from[0]=span*(a.kind==='home'?-.57:a.vessel?-.74:.66);from[1]=span*.62+2;from[2]=span*1.13;
    if(a.navy&&!boats){from[0]=-.56*span;from[1]=span*.48;from[2]=1.53*span}
    if(a.salvage&&a.salvage.progress>.85){from[0]=-.72*span;from[1]=span*.61;from[2]=1.31*span}
    else if(a.manifest&&a.id!=='ship/coaster'&&!boats){from[0]=-span;from[1]=span*.78;from[2]=-1.21*span}
    if(a.id==='fleet/colossus'&&!boats){from[0]=-.68*span;from[1]=span*.68;from[2]=-1.51*span}
    if(a.navy?.lost&&!boats){from[0]=0;from[1]=151;from[2]=155}
    for(const j of c.calls.values())if(!visuals.has(j.site))visuals.set(j.site,attach(j.site));
    for(const [q,draw] of visuals){
      const job=c.calls.get(q.id);
      const near=V.DistanceSquared(world.scene.activeCamera.position,q.point)<110**2||q.navy&&a===q&&id==='civil';
      draw(job,near,world.simTime);
    }
  },dispose(){
    for(const draw of visuals.values())draw(null);
    root.dispose();
  }};
}
