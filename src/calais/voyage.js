import {MailLift,travel} from './lift.js';
import {places} from './case.js';
const clamp=v=>Math.min(1,Math.max(0,v));
const ease=t=>clamp(t)**2*(3-2*clamp(t));
export const deltaAngle=a=>Math.atan2(Math.sin(a),Math.cos(a));

// The launch takes off vertically. Above the masts the player can leave
// the course, take bearings and hand control back to the helmsman.
export function voyage(world,model,to){
  const B=BABYLON,V=B.Vector3,boat=model.skiff,p=boat.position,goal=model.sites[to].dock;
  const from=p.clone(),cruise=247,leaving=from.equals(model.sites.coach.dock);
  const swing=(camera,focus,remaining)=>{
    const anchor=model.sites.coach.dock;
    focus.copyFrom(anchor).addInPlaceFromFloats(0,remaining-travel-4,2);
    const back=17*Math.max(1,.95/world.scene.getEngine().getAspectRatio(camera));
    camera.position.copyFrom(focus).addInPlaceFromFloats(-back*.8,back*.45,-back*.65);
    camera.setTarget(focus);
  };
  const direction=()=>Math.atan2(goal.x-p.x,goal.z-p.z);
  const angle=direction(),initialYaw=boat.rotation.y,dockYaw=model.sites[to].root.rotation.y+Math.PI;
  let age=0,phase=leaving?-1:0,spd=0,last=0,landing=null,arrivalYaw=0;
  const wind={};
  return {to,manual:false,fast:false,orbit:0,
    get canSteer(){return phase===1},
    step(dt,keys){
      const step=dt*(this.fast&&!this.manual?4:1);
      age+=step;
      let bank=0;
      if(phase===-1){
        model.cable(travel*(1-ease(age/6)));
        if(age>=6){model.cable(null);age=0;phase=0}
      }else if(phase===0){
        p.y=from.y+(cruise-from.y)*ease(age/5);
        boat.rotation.y=initialYaw+deltaAngle(angle-initialYaw)*ease(age/4);
        if(age>=5){age=0;phase=1}
      }else if(phase===1){
        const d=Math.hypot(goal.x-p.x,goal.z-p.z);
        const turn=Number(keys.has('KeyA'))-Number(keys.has('KeyD'));
        const power=Number(keys.has('KeyW'))-Number(keys.has('KeyS'));
        if(turn||power){this.manual=true;this.fast=false}
        const diff=deltaAngle(direction()-boat.rotation.y);
        bank=this.manual?turn:Math.max(-1,Math.min(1,diff*1.6));
        boat.rotation.y+=bank*step*1.1;
        const target=this.manual?40+power*35:Math.min(70,Math.sqrt(d)*6)*Math.max(0,Math.cos(diff));
        spd+=(target-spd)*(1-Math.exp(-step*1.7));
        const yaw=boat.rotation.y;
        world.air.sample(p,world.simTime,wind);
        const bias=this.manual?.45:0;
        const nx=p.x+step*(Math.sin(yaw)*spd+wind.x*bias),nz=p.z+step*(Math.cos(yaw)*spd+wind.z*bias);
        if(Math.hypot(nx,nz)>3200){this.manual=false;spd=0}
        else {p.x=nx;p.z=nz}
        // The tall spiral is the only structure above the mail ceiling.
        const tower=world.channel.tower.group.position;
        const clearance=ease((575-Math.hypot(p.x-tower.x,p.z-tower.z))/328);
        p.y=cruise+clearance*252+Math.sin(age*1.4)*1.1;
        if(d<15){phase=2;age=0;landing=p.clone();arrivalYaw=boat.rotation.y;this.manual=false}
      }else if(phase===2){
        const u=ease(age/5);
        V.LerpToRef(landing,goal,u,p);
        boat.rotation.y=arrivalYaw+deltaAngle(dockYaw-arrivalYaw)*u;
        if(age>=5){
          if(to!=='coach')return true;
          phase=3;this.fast=false;this.lift=new MailLift();
          model.cable(0);
        }
      }else{
        const done=this.lift.step(dt);
        model.cable(travel-this.lift.remaining);
        return done;
      }
      boat.rotation.z+=(bank*.37-boat.rotation.z)*(1-Math.exp(-step*3));
      last=Math.hypot(goal.x-p.x,goal.z-p.z);
      return false;
    },
    camera(camera,focus){
      if(this.lift)return swing(camera,focus,this.lift.remaining);
      if(phase===-1)return swing(camera,focus,travel*ease(age/6));
      const yaw=boat.rotation.y+this.orbit;
      const back=17*Math.max(1,.95/world.scene.getEngine().getAspectRatio(camera));
      camera.position.copyFrom(p).addInPlaceFromFloats(-Math.sin(yaw)*back,back*.38,-Math.cos(yaw)*back);
      focus.copyFrom(p).addInPlaceFromFloats(0,1.56,0);
      camera.setTarget(focus);
    },
    message(){
      const a=deltaAngle(direction()-boat.rotation.y);
      return places[to][0]+' · '+(phase===-1?'поднимаем клеть':phase===0?'набираем высоту':phase===2?'спускаемся к причалу':
        Math.round(last)+' м · '+(this.manual?(Math.abs(a)<.08?'прямо':(a>0?'← ':'→ ')+Math.round(Math.abs(a)*180/Math.PI)+'°'):'по курсу'));
    }};
}
