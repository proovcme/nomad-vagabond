import {fittings,plaque} from '../props/shipInteriors.js';
import {Hoist} from './hoist.js';

const iron='#264959',black='#172d38',cream='#fae1aa',red='#aa3b24',brass='#e6a848',rust='#a45b34',steel='#729497';
export function part(parent,name,x=0,y=0,z=0){
  const node=new BABYLON.TransformNode(name,parent.getScene());
  node.parent=parent;node.position.set(x,y,z);
  return node;
}
function gear(f,x,y,z,r,c){
  f.hoop(x,y,z,2*r,.092*r,c,'z');
  f.hoop(x,y,z,1.81*r,.135*r,c,'z');
  f.pipe([x,y,z-.095],[x,y,z+.095],r*.23,c);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,s=Math.sin(a)*r,t=Math.cos(a)*r;
    f.bar([x,y,z],[x+s*.91,y+t*.91,z],r*.047,c);
    f.pipe([x+s*.18,y+t*.18,z-.106],[x+s*.18,y+t*.18,z],.017,brass);
  }
}
export function gantry(root,plate=false){
  const scene=root.getScene(),lift=new Hoist(),f=fittings(scene,root,'Palan postal · 600 kg');
  for(const z of [-.47,.47]){
    f.box(0,3.98,z,7.8,.22,.11,iron);
    for(const y of [3.84,4.12])f.box(0,y,z,7.8,.065,.24,black);
    for(let i=-6;i<=6;i++)f.box(i*.57,3.98,z-.065,.062,.28,.05,steel);
    for(const s of [-1,1]){
      f.box(s*3.67,1.96,z,.17,3.91,.16,iron);
      f.bar([s*3.66,3,z],[s*2.88,3.87,z],.071,red);
      f.box(s*3.66,.25,z,.34,.5,.31,black);
      for(let j=0;j<7;j++)f.oval(s*3.67,.66+j*.39,z-.085,.066,.066,.05,brass);
    }
  }
  for(const x of [-3.65,3.65])for(let i=0;i<5;i++)
    f.bar([x,.4+i*.62,-.43],[x,1.02+i*.62,.43],.052,steel);
  // Receiving bogie and steel protection around the intake.
  for(const x of [-2,2]){
    f.box(x,.044,0,1.93,.085,1.57,black);
    for(const sign of [-1,1])f.box(x+sign*.94,.092,0,.065,.08,1.6,brass);
    for(let i=-5;i<6;i++)f.box(x+i*.167,.094,-.76,.086,.02,.12,brass,.39);
  }
  for(const z of [-.57,.57]){
    f.box(2,.52,z,1.82,.22,.12,iron);
    for(const x of [1.38,2.62])gear(f,x,.31,z,.213,red);
  }
  f.box(2,.68,0,1.85,.12,1.43,brass);
  for(let i=0;i<9;i++)f.box(1.23+i*.19,.68,-.723,.09,.116,.032,black);
  f.finish();
  const car=part(root,'Runner'),load=part(root,'Suspended mail'),drum=part(car,'Winding drum',0,3.64,-.42);
  const c=fittings(scene,car,'Twin flanged wheels'),w=fittings(scene,drum,'Reeving');
  for(const sign of [-1,1]){
    c.box(0,3.68,sign*.46,1.24,.24,.14,red);
    for(const x of [-.46,.46])gear(c,x,3.93,sign*.65,.17,black);
    c.box(sign*.53,3.66,0,.16,.3,1.27,iron);
    for(let i=-2;i<=2;i++)c.oval(i*.228,3.72,sign*.541,.046,.046,.047,cream);
    w.hoop(0,0,sign*.12,.37,.056,brass,'z');
  }
  gear(w,0,0,-.18,.212,steel);
  w.pipe([0,0,-.14],[0,0,.14],.13,black);
  c.finish();w.finish();
  const ropes=[-.26,.26].map(z=>{
    const line=part(car,'Cable',0,3.55,z),b=fittings(scene,line,'Wire');
    b.pipe([0,0,0],[0,-1,0],.017,black);b.finish();return line;
  });
  if(plate){
    const sheet=fittings(scene,load,'Formed steel plate');
    const lashes=part(load,'Four slings'),sling=fittings(scene,lashes,'Wire rope slings');
    sheet.box(0,-.469,0,1.26,.082,1.1,steel);
    for(const s of [-1,1]){
      sheet.box(s*.48,-.382,0,.068,.106,1.07,iron);
      for(const z of [-.4,.4]){
        sheet.hoop(s*.48,-.307,z,.14,.026,brass,'z');
        sling.pipe([s*.48,-.284,z],[0,0,.26*Math.sign(z)],.018,black);
      }
    }
    const block=part(car,'Suspension beam'),cross=fittings(scene,block,'Crosshead');
    cross.pipe([0,0,-.36],[0,0,.36],.056,red);
    for(const z of [-.26,.26])cross.hoop(0,0,z,.128,.03,brass);
    cross.finish();
    sheet.finish();sling.finish();
    return {car,drum,render(a,hooked,done){
      lashes.setEnabled(hooked);
      car.position.x=a.x;drum.rotation.z=a.length*6.37;
      const length=done?1.86:a.length,angle=done?0:a.angle;
      for(const r of ropes){r.scaling.y=length;r.rotation.z=angle}
      block.position.set(length*Math.sin(angle),3.55-length*Math.cos(angle),0);
      load.position.set(a.loadX,a.bottom+.51,0);load.rotation.z=.14*a.angle;
      load.setEnabled(!done);
    }};
  }
  const a=fittings(scene,load,'Mail chest');
  const lid=part(load,'Hinged panel',0,-.441,-.392),panel=fittings(scene,lid,'Front planks');
  for(let i=-3;i<=3;i++){
    panel.box(.143*i,.325,0,.139,.644,.045,i%2?rust:'#c98845');
    a.box(.143*i,-.126,.36,.139,.68,.054,rust);
  }
  for(const s of [-1,1]){
    a.box(0,-.123+s*.355,0,1.044,.074,.84,rust);
    a.box(s*.477,-.125,0,.058,.68,.78,rust);
    a.box(s*.36,-.125,.39,.065,.82,.057,iron);
    panel.box(s*.36,.326,-.039,.065,.66,.044,iron);
    for(const z of [-.3,.3]){
      a.pipe([s*.36,.22,z],[0,.51,z],.021,black);
      panel.oval(s*.36,.326+z,-.062,.042,.042,.022,brass);
    }
    a.hoop(0,.51,s*.29,.16,.04,brass,'z');
    for(let i=0;i<8;i++){
      a.box(s*.211,-.411+i*.071,-.081,.389,.064,.502,i%3?cream:'#dbbc7e',.015*i*s);
    }
    a.box(s*.216,-.158,-.074,.039,.575,.544,red);
    a.oval(s*.216,-.158,-.356,.077,.077,.039,red);
  }
  a.pipe([0,.51,-.39],[0,.51,.39],.057,iron);
  a.finish();panel.finish();
  plaque(scene,lid,'Label','CALAIS   6',[0,.325,-.026],0,.55,.24,red);
  let opened=false;
  return {lift,open(){opened=lift.landed},update(dt,x,y,brake){
    if(opened)lid.rotation.x=Math.max(-1.64,lid.rotation.x-dt*3.3);
    lift.update(dt,x,y,brake);
    car.position.x=lift.x;drum.rotation.z=lift.length*6.37;
    for(const r of ropes){r.scaling.y=lift.length;r.rotation.z=lift.angle}
    load.position.set(lift.loadX,lift.bottom+.51,0);
    load.rotation.z=.14*lift.angle;
  }};
}

// A single throw drives the crosshead. The connecting rod keeps a fixed length.
export function engineHouse(root){
  const scene=root.getScene(),f=fittings(scene,root,'Dynamo and steam chest');
  const wheel=part(root,'Flywheel',-1,1.48,-.45),w=fittings(scene,wheel,'Balance rim');
  const piston=part(root,'Crosshead'),p=fittings(scene,piston,'Piston');
  const rod=part(root,'Connecting rod'),r=fittings(scene,rod,'Big end');
  f.box(0,.15,0,5.6,.3,1.48,black);f.box(0,.35,0,5.38,.14,1.37,red);
  for(let i=0;i<16;i++)f.oval(i*.33-2.47,.35,-.694,.055,.055,.042,brass);
  gear(w,0,0,0,.98,red);
  w.hoop(0,0,0,2.06,.104,steel,'z');
  w.pipe([0,0,0],[.45,0,-.15],.083,iron);
  w.pipe([.45,0,0],[.45,0,-.37],.09,brass);
  r.bar([0,0,0],[1.68,0,0],.061,steel);
  for(const x of [0,1.68])r.hoop(x,0,0,.217,.067,brass,'z');
  p.box(0,0,0,.32,.28,.18,red);
  p.pipe([0,0,0],[1.65,0,0],.061,steel);
  for(const y of [1.23,1.73])f.box(.82,y,-.68,1.64,.07,.29,iron);
  f.pipe([-1,1.48,-.56],[-1,1.48,.67],.161,iron);
  for(const x of [-1.4,-.6,1.89,2.43])f.box(x,.92,.02,.23,1.13,.83,iron);
  f.pipe([1.62,1.48,-.65],[2.65,1.48,-.65],.46,iron);
  for(let i=0;i<9;i++)f.hoop(1.64+i*.123,1.48,-.65,.91,.047,i%4?steel:brass);
  f.pipe([2.22,1.56,-.65],[2.22,2.25,-.65],.097,rust);
  f.pipe([2.22,2.25,-.65],[2.22,2.25,1.6],.097,rust);
  f.hoop(2.22,1.98,-.84,.39,.042,red,'z');
  for(const s of [-1,1]){
    f.bar([-1,.53,.2],[-1+s*.44,1.5,.2],.085,iron);
    f.pipe([s*2.49,.42,.49],[s*2.49,2.27,.49],.041,brass);
    f.pipe([s*2.49,2.27,.49],[s*2.49,2.27,.23],.043,brass);
    f.pipe([s*2.49,2.27,.21],[s*2.49,2.27,.32],.224,iron);
    f.pipe([s*2.49,2.27,.19],[s*2.49,2.27,.21],.192,cream);
    for(let i=-4;i<=4;i++){
      const a=i*.49;
      f.oval(s*2.49+.151*Math.sin(a),2.27+.151*Math.cos(a),.18,.016,.022,.021,black);
    }
    f.bar([s*2.49,2.27,.171],[s*2.49-.094,2.39,.171],.01,red);
  }
  for(const b of [f,w,p,r])b.finish();
  let rpm=0,angle=0;
  return {update(dt,on){
    rpm+=((on?5.8:0)-rpm)*(1-Math.exp(-dt*(on?.86:.55)));
    angle+=rpm*dt;wheel.rotation.z=angle;
    const dy=.45*Math.sin(angle),dx=Math.sqrt(1.68**2-dy**2),x=-1+.45*Math.cos(angle);
    piston.position.set(x+dx,1.48,-.67);
    rod.position.set(x,1.48+dy,-.72);rod.rotation.z=Math.atan2(-dy,dx);
    return rpm;
  }};
}
