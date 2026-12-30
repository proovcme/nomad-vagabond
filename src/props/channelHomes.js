import {fittings,plaque} from './shipInteriors.js';

// +Z from the front door to the works. Local X runs along the gallery.
// The deck ends flush with the existing quay, pontoon or platform.
const cream='#f7e3bb',ink='#15334a',gold='#ecac38',red='#bb3e28',sea='#316e76',
  brick='#a05338',glass='#244858',light='#ffda82',plank='#a7724a',iron='#3e5a69';
const homes={
  dover:['Дома у Западного мола','WEST PIER',-39,-41,brick,4],
  boulogne:['Двор мельников','LES MEUNIERS',-39,-41,sea,4],
  mine:['Кормовой кубрик','FOYER  32',-37.5,0,red,1],
  rig:['Дом вахты','FOYER  48',-48.5,-6,sea,2],
};
const colours=[red,sea,plank,iron];
const clamp=v=>Math.max(0,Math.min(1,v));
function node(parent,name,x,y,z){
  const n=new BABYLON.TransformNode(name,parent.getScene());
  n.parent=parent;n.position.set(x,y,z);
  return n;
}
function sign(root,text,x,y,z,w){
  const scene=root.getScene();
  if(!(scene.getEngine() instanceof BABYLON.NullEngine))plaque(scene,root,text,text,[x,y,z],0,w,.78);
}

// Four rooms per gallery. Curtains are individual to the watch. No local
// lights or material changes on the housing blocks during a shift change.
export function buildHomes(parent,id){
  const [name,label,x,z,paint,levels]=homes[id],marine=id==='mine'||id==='rig';
  const root=node(parent,name,x,0,z),scene=root.getScene();
  root.rotation.y=marine?Math.PI/2:0;
  const f=fittings(scene,root,label),top=3.25*(levels+1);
  f.box(0,-.52,-1,17.6,1.04,15,iron);
  f.box(0,-1.23,-1,17.7,.45,15.2,paint);
  for(const s of [-1,1]){
    f.bar([s*7,-1.44,-7],[s*7,-4.7,7.8],.31,ink);
    f.bar([s*7,-1.44,2],[s*7,-4.7,7.8],.22,gold);
    if(s===1)f.box(8.65,.98,-.95,.09,.09,14.7,cream);
    else{
      f.box(-8.65,.98,-3,.09,.09,10,cream);
      f.box(-8.65,.98,5.2,.09,.09,2.4,cream);
    }
    for(let i=0;i<8;i++)f.box(8.65*s,.5,-8+i*2,.082,1,.082,ink);
    if(marine)f.rounded(0,-2.16,s*4.7,17,1.85,4,ink);
  }
  const house=node(root,label+' · жильё',0,0,0),walls=fittings(scene,house,label+' · фасад');
  walls.box(0,top/2,-4.08,16.35,top,8.16,marine?cream:paint);
  walls.box(0,top+.18,-3.91,16.96,.36,9.12,cream);
  walls.box(0,top+.46,-3.87,16.5,.21,8.86,paint);
  // Side stair windows and roof service head.
  walls.box(-5.3,top+1.46,-5.27,4.44,2.38,4,paint);
  walls.box(-5.3,top+2.72,-5.27,4.9,.24,4.4,cream);
  for(const s of [-1,1]){
    walls.box(s*8.21,top/2,-4.6,.15,top-.9,1.68,glass);
    for(let i=1;i<=levels;i++)walls.box(s*8.32,3.25*i,-4.6,.14,.12,1.98,gold);
    walls.pipe([s*7.9,.18,.15],[s*7.9,top,.15],.089,iron);
    walls.pipe([5.5+s*.72,top,-5.31],[5.5+s*.72,top+2.95,-5.31],.39,iron);
    walls.pipe([5.5+s*.72,top+2.57,-5.31],[5.5+s*.72,top+2.87,-5.31],.43,red);
  }
  // A passenger wicket between the rail posts faces the tender's aft deck.
  f.box(-9.45,-.22,3,1.56,.44,2.09,ink);
  for(const a of [2,4]){
    f.box(-9.51,1.04,a,1.66,.08,.08,gold);
    f.box(-10.23,.54,a,.08,1.13,.09,cream);
    f.box(-10.23,1.16,a,.16,.28,.16,red);
  }
  const windows=[];
  for(let i=0;i<4;i++){
    const cx=i*4-6;
    walls.box(cx,1.16,.057,1.31,2.32,.19,colours[i]);
    walls.box(cx,1.66,.163,.98,.85,.047,glass);
    walls.box(cx+.43,1.08,.22,.11,.11,.14,gold);
    for(const s of [-1,1]){
      walls.box(cx+s*1.29,1.58,.13,.86,1.36,.27,glass);
      walls.box(cx+s*1.29,.87,.27,1.05,.12,.43,cream);
    }
    for(let j=1;j<=levels;j++){
      const y=j*3.25;
      walls.box(cx,y+1.49,.117,3.41,2.1,.24,glass);
      walls.box(cx,y+1.55,.29,.12,2.25,.12,cream);
      walls.box(cx,y+2.26,.3,3.52,.1,.12,cream);
      walls.box(cx,y+.26,.25,3.56,.21,.56,paint);
    }
    // A curtain drawn across the window leaves a thin strip of light.
    const pane=fittings(scene,house,label+' lamp '+i);
    pane.box(cx+.81,4.61,.25,1.42,1.54,.04,light);
    pane.box(cx-.72,4.61,.25,1.29,1.54,.04,light);
    const win=pane.finish();
    win.material.emissiveColor=new BABYLON.Color3(.44,.22,.048);
    windows.push(win);
  }
  for(let j=1;j<=levels;j++){
    const y=3.25*j;
    walls.box(0,y-.07,.82,16.2,.19,1.76,marine?paint:cream);
    walls.box(0,y+.98,1.62,16,.077,.088,gold);
    for(let i=-8;i<=8;i++)walls.box(i,y+.49,1.62,.056,1,.056,ink);
    for(const a of [-6.6,3.4]){
      walls.box(a,y+.24,1.28,1.36,.46,.54,plank);
      for(let k=0;k<4;k++)walls.box(a-.47+k*.32,y+.57,1.29,.28,.21+k*.059,.28,k%2?'#557255':'#849654');
    }
    if(j%2){
      walls.bar([-4,y+2.04,1.42],[3,y+1.87,1.42],.022,ink);
      for(let k=0;k<6;k++){
        const a=-3.9+k*1.06,b=y+2.04-k*.026;
        walls.cloth([a,b,1.42],[a+.84,b-.02,1.46],k%2?1.18:.82,[cream,'#87a8b1',red][k%3]);
      }
    }
  }
  // Common mess hatch on the way out. Leave the centre of the walk free.
  walls.box(0,2.71,1.67,5.86,.19,1.11,ink);
  walls.finish();
  sign(house,label,0,2.71,2.25,5.78);
  const hatch=fittings(scene,root,label+' tea stall');
  hatch.box(3.21,.56,5.66,4.8,1.12,1.4,paint);
  hatch.box(3.21,1.17,5.66,5.05,.13,1.62,plank);
  for(const s of [-1,1])hatch.box(3.21+s*2.26,1.53,6.14,.11,3.06,.11,ink);
  for(let i=0;i<11;i++)hatch.box(.77+i*.49,2.99,5.61,.49,.21,2.17,i%2?cream:red);
  hatch.pipe([1.62,1.21,5.7],[1.62,2.04,5.7],.32,gold);
  for(let k=0;k<5;k++)hatch.pipe([2.62+k*.42,1.22,5.26],[2.62+k*.42,1.43,5.26],.11,cream);
  hatch.finish();
  f.box(-3.23,.87,5.33,4.02,.16,1.08,plank);
  for(const s of [-1,1]){
    f.box(-3.23+s*1.75,.41,5.33,.16,.82,.86,ink);
    f.box(-3.23,.48,5.33+s*.84,4.12,.14,.45,plank);
    for(const a of [-1,1])f.box(-3.23+a*1.6,.23,5.33+s*.84,.14,.46,.39,iron);
  }
  f.finish();
  const blind=fittings(scene,root,label+' shutter');
  blind.box(3.2,2.04,4.91,4.62,1.56,.12,iron);
  for(let i=0;i<6;i++)blind.box(3.2,1.4+i*.25,4.82,4.62,.052,.09,ink);
  const closed=blind.finish();
  const point=(u,v)=>marine?[x+v,z-u]:[x+u,z+v];
  const ramp=node(root,label+' gangway',-10.19,0,3.04);
  const gate=fittings(scene,ramp,label+' gangway');
  gate.box(-1.39,0,0,2.84,.104,1.57,iron);
  for(const s of [-1,1])gate.box(-1.39,.063,.76*s,2.84,.08,.11,gold);
  gate.finish();
  ramp.rotation.z=-Math.PI/2;
  const berth=BABYLON.Vector3.TransformCoordinates(new BABYLON.Vector3(-14.2,-1.34,-1.09),root.computeWorldMatrix(true));
  const yaw=root.rotation.y+parent.rotation.y+Math.PI/2;
  return {root,house,top,name,point,windows,marine,berth,yaw,ramp,
    update(open){if(closed.isEnabled()===open)closed.setEnabled(!open)}};
}

// Distances in metres from the door, including every turn. Both the person
// camera and the soles of the boots use the same path through the shift.
export function walkToWork(home,watch,x,z,end){
  const door=watch*4-6,exit=home.marine?7.2:6.62;
  const pts=[home.point(door,.45),home.point(door,3.12),home.point(exit,3.12),
    home.point(exit,6.5),...(home.marine?[]:[[-44.57,-31.6],[-44.65,-27.1]]),[x,z],home.marine?[end,z]:[x,end]];
  let length=0,canteen;
  const legs=pts.slice(1).map(([a,b],i)=>{
    const [u,v]=pts[i],dx=a-u,dz=b-v,d=Math.hypot(dx,dz),start=length;
    length+=d;
    if(i===1)canteen=length;
    return {start,d,dx,dz,u,v,yaw:Math.atan2(dx,dz)};
  });
  const speed=Math.max(1.37,(length-canteen)/31);
  return {length,canteen,speed,at(distance,reverse){
    const l=legs.find(l=>distance<=l.start+l.d)||legs.at(-1),q=clamp((distance-l.start)/l.d);
    return {x:l.u+q*l.dx,z:l.v+q*l.dz,yaw:l.yaw+(reverse?Math.PI:0)};
  }};
}

// A port day is 720 seconds. The late shift sleeps after work, the early
// shifts sleep the night before. No stateful timers: time-lapse and pause
// produce the same occupants, lights and meal queue.
export function watchAt(path,watch,t){
  const age=(t+720-watch*180)%720,phase=age%90;
  const {length,canteen,speed}=path;
  const active=age<180,leave=720-length/speed;
  const bed=[426,293,211,211][watch];
  const asleep=age>=bed&&age<bed+240;
  let distance=0,reverse=false;
  if(active){
    const outbound=age>=90?canteen+phase*speed:length;
    const inbound=canteen+Math.max(0,77-phase)*speed;
    distance=Math.min(length,outbound,inbound);
    reverse=distance===inbound;
  }else if(age>=leave){
    distance=(age-leave)*speed;
  }else if(age<180+canteen/speed){
    distance=canteen-(age-180)*speed;
    reverse=true;
  }else if(!asleep){
    // Read on the gallery after the bell or take the air before leaving.
    const from=age<bed?201:bed+245,to=age<bed?Math.min(bed-3,274):leave-4;
    distance=2.14*clamp(Math.min(age-from,to-age)/1.67);
    reverse=to-age<1.67;
  }
  const moving=distance>0&&(active?distance<length&&phase<77:distance!==2.14);
  const inside=distance===0,reading=!active&&!inside&&!moving&&age<bed;
  return {age,phase,active,inside,asleep,reading,moving,reverse,distance,atWork:active&&distance===length};
}
