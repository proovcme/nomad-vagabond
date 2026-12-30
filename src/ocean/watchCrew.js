import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';
import {clip} from '../sim/cloudOcean.js';

const trades={
  switch:'mechanic',motor:'mechanic',shop:'mechanic',shaft:'mechanic',battery:'mechanic',
  tanks:'fuel',pump:'fuel',oil:'fuel',fuel:'fuel',radio:'dispatch',chart:'dispatch',bridge:'dispatch',
  lounge:'traveller',suite:'traveller',dining:'traveller',coach:'traveller'
};
// Share just one rig per uniform across the entire flotilla. Shift positions
// are derived from simulation time, including after leaving a ship.
export function watchCrew(root,low){
  const pool=new Map();
  let next=0,last=null;
  function hide(){
    for(const person of pool.values())if(person.root.isEnabled(false))person.root.setEnabled(false);
  }
  function update(deck,s,cut){
    if(!deck){if(last)hide();last=null;return}
    const {walk,base}=deck,d=walk.d;
    if(last===d&&s.time<next)return;
    next=s.time+(low?.078:.041);last=d;
    const shift=s.a.sortie??s.duty.team;
    const visible=new Set(),near=walk.room,number=d.rooms.indexOf(near);
    const count=cut?(low?1:3):1;
    for(let i=0;i<count;i++){
      const index=(number+i)%d.rooms.length;
      const room=d.rooms[index],duty=trades[room.type]||'porter';
      const rest=room.type==='bunks'||room.type==='galley';
      if(rest&&(s.duty.relief||room.type==='galley'&&s.duty.rest!=='камбуз'))continue;
      const team=rest?1-shift:shift;
      const key=duty+team;
      if(visible.has(key))continue;
      if(d.compact&&d.h<1.6)continue;
      const w=(d.hi-d.lo)/d.rooms.length;
      const gap=Math.min(d.width-.37,...d.furniture.filter(b=>b.side>0&&Math.abs(b.x-room.x)<w*.5).map(b=>b.left));
      const lane=d.outside?(s.id==='covert'?7.66:d.width-.46):Math.min(1.7,gap-.33);
      if(!cut&&lane<.4&&Math.abs(room.x-walk.x)<1.65)continue;
      const t=s.time+team*8.34+index*3.1+s.a.len*.31+d.index;
      const active=s.duty.relief||room.type==='motor'&&Math.abs(s.a.rpm)>.1||room.type==='sick'&&s.patients>0||room.type==='radio'&&s.fix;
      const length=Math.min(w-2.12,d.outside?6:4.7);
      const duration=length/1.05,wait=active?4.7:2.5;
      const phase=t%(2*(duration+wait)),back=phase>=duration+wait;
      const elapsed=phase%(duration+wait),u=clip(elapsed/duration,0,1);
      const x=(d.outside?d.lo+w*.29:room.x)+length*(back?.5-u:u-.5),speed=clip(Math.min(elapsed,duration-elapsed)*5,0,1);
      if(!cut&&Math.abs(x-walk.x)<.65&&Math.abs(walk.z-lane)<.55)continue;
      let person=pool.get(key);
      if(!person){
        person=buildGroundCrew(root,'Вахта · '+key,pool.size,duty,{flags:false});
        pool.set(key,person);
      }
      visible.add(key);
      const figure=person.root;
      if(figure.parent!==base)figure.parent=base;
      if(!figure.isEnabled(false))figure.setEnabled(true);
      const scale=Math.min(1,(d.h-.13)/1.82);
      figure.scaling.setAll(scale);
      figure.position.set(x,d.y+.01,d.shift+lane);
      const turn=clip((duration-elapsed+.3)*2.1,0,1);
      figure.rotation.y=(back?-1:1)*Math.PI*turn/2;
      const pose={travel:length*u,lean:active?.16:.042*speed,lookDown:turn?.04:.28,roll:s.a.bank*.36};
      if(!d.outside&&elapsed>duration+.17&&gap-lane<.58){
        const target=person.grip??=new BABYLON.Vector3();
        target.set(x+.15,d.y+scale*(1.09+.097*Math.sin(t*2.7)),d.shift+gap-.05);
        BABYLON.Vector3.TransformCoordinatesToRef(target,base.computeWorldMatrix(),target);
        pose.right=target;
      }
      poseGroundCrew(person,t,speed,elapsed>duration,pose);
    }
    for(const [duty,person] of pool)if(!visible.has(duty)&&person.root.isEnabled(false))person.root.setEnabled(false);
  }
  // Release the parent before an interior is evicted from the geometry cache.
  function detach(base){
    for(const {root:person} of pool.values())if(person.parent===base){
      person.setEnabled(false);person.parent=root;
    }
  }
  return {update,detach};
}
