import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';
import {node,kit,hull,rail,iron,sand,sea,red,ink,gold,rust} from '../park/eastKit.js';
import {shine} from '../under/town.js';
import {raider} from '../guard/sky.js';

const sides=[-1,1],tau=2*Math.PI;
function weapon(deck,x,z,number,owned){
  const ring=node(deck,'Поворотная платформа',x,0,z),g=kit(ring,'Расчёт');
  g.pipe([0,.13,0],[0,.54,0],3.24,ink);
  for(let i=0;i<32;i++){
    const a=tau*i/32;
    g.box(Math.sin(a)*3,.58,Math.cos(a)*3,.08,.08,i%4?.17:.38,gold,a);
  }
  g.hoop(0,.63,0,6.26,.08,sand,'y');
  for(const s of sides){
    g.box(s*.86,1.58,0,.39,2.1,2.28,sea);
    g.pipe([s*.94,2.3,0],[s*1.28,2.3,0],.57,iron);
    g.hoop(s*1.31,2.3,0,.93,.071,gold);
    g.box(s*1.79,1.24,-.91,.73,.19,.68,rust);
    g.pipe([s*1.79,.5,-.91],[s*1.79,1.22,-.91],.1,iron);
    g.box(s*1.7,1.97,1.16,1.99,2.84,.12,sea);
    g.box(s*1.7,3.54,1.16,1.99,.23,.14,ink);
    g.hoop(s*1.54,1.94,-.44,.83,.07,gold);
    for(let i=0;i<5;i++)g.pipe([s*2,.6,-1.7+i*.23],[s*2,1.47,-1.7+i*.23],.092,gold);
  }
  g.finish();
  const pitch=node(ring,'Люлька',0,2.32,0),tube=node(pitch,'Откат'),b=kit(tube,'Ствол и затвор');
  b.box(0,0,-.96,.79,.78,2.14,ink);
  for(const [a,z,r,col] of [[-.36,2.9,.34,sea],[2.9,4.4,.251,iron],[4.4,8.35,.17,ink],[8.35,8.91,.224,iron]]){
    b.pipe([0,0,a],[0,0,z],r,col);b.hoop(0,0,z,r*2,.05,gold,'z');
  }
  b.pipe([0,0,8.91],[0,0,8.94],.151,ink);
  for(const s of sides)b.pipe([s*.33,-.36,-1.52],[s*.33,-.36,2.41],.14,iron);
  b.finish();
  const flash=node(tube,'Вспышка',0,0,9),f=kit(flash,'Пламя');
  f.oval(0,0,1.17,1.6,1.4,4.61,gold);
  for(let j=0;j<7;j++)f.bar([0,0,0],[Math.cos(j*2.7),Math.sin(j*2.7),4+j*.43],.12,sand);
  shine(f.finish(),'Порох',6,3,.43,owned);
  let team;
  return {ring,pitch,update(r,t,near){
    if(near&&!team){
      team=['marshal','mechanic'].map((role,i)=>{
        const man=buildGroundCrew(ring,'Орудие '+number+' · '+role,number*2+i,role,{flags:false});
        man.root.position.set(i?1.32:-1.35,.53,-2.16);man.root.rotation.y=i?-.56:.55;
        return man;
      });
    }
    team?.forEach((man,i)=>{
      if(man.root.isEnabled(false)!==near)man.root.setEnabled(near);
      if(near)poseGroundCrew(man,t+.38*number,0,!!r.danger||!!r.reloading,
        {crouch:r.flash*.99,lean:i&&r.reloading?.28:.06,lookDown:i&&r.reloading?.46:0});
    });
    ring.rotation.y=r.yaw;pitch.rotation.x=-r.tilt;
    tube.position.z=-.69*(r.flash/.62)**2;
    flash.setEnabled(r.flash>.39);
  }};
}

function searchlight(deck,owned){
  const B=BABYLON,base=node(deck,'Светолов',0,0,10),g=kit(base,'Вилка');
  g.pipe([0,0,0],[0,1.11,0],1.43,ink);
  g.hoop(0,1.12,0,2.61,.14,gold,'y');
  for(const s of sides){
    g.box(1.33*s,2.21,0,.22,2.81,.61,sea);
    g.hoop(1.51*s,3.13,0,.77,.13,rust);
  }
  g.finish();
  const lens=node(base,'Зеркало',0,3.16,0),m=kit(lens,'Корпус');
  m.pipe([0,0,-1.34],[0,0,.95],1.14,iron);
  for(let i=0;i<7;i++)m.hoop(0,0,-1.22+i*.36,2.33,.092,i===6?gold:ink,'z');
  m.pipe([0,0,.951],[0,0,.998],1.04,sand);m.finish();
  const arc=node(lens,'Дуга'),k=kit(arc,'Линза');k.pipe([0,0,1],[0,0,1.03],1.03,sand);
  shine(k.finish(),'Дуга',4,4,3.11,owned);
  const beam=B.MeshBuilder.CreateCylinder('Конус света',{height:280,diameterBottom:2,diameterTop:28,tessellation:24},deck.getScene());
  beam.parent=arc;beam.position.z=141;beam.rotation.x=Math.PI/2;beam.isPickable=false;
  const mat=shine(beam,'Луч',1,.91,.64,owned);
  mat.alphaMode=B.Engine.ALPHA_ADD;mat.alpha=.18;mat.disableDepthWrite=true;
  return {lens,update(r,t){
    base.rotation.y=r.yaw;
    lens.rotation.x=-r.tilt;
    arc.setEnabled(r.light);
  }};
}

function balloon(deck,x){
  const drum=node(deck,'Барабан',x,1.31,-7),w=kit(drum,'Стальной канат');
  w.pipe([-1.26,0,0],[1.26,0,0],.75,iron);
  for(let j=-10;j<=10;j++)w.hoop(j*.112,0,0,1.56,.075,j%10?ink:gold);
  for(const s of sides){
    w.pipe([s*1.17,0,0],[s*1.26,0,0],1.04,sea);
    w.bar([s*1.29,-.9,0],[s*1.29,.9,0],.083,red);
  }
  w.finish();
  const sail=node(deck,'Змейковый аэростат'),bag=kit(sail,'Оболочка','canvas');
  const profile=[[-12,.12],[-11,1.65],[-9,2.81],[-6,3.46],[0,3.61],[5,3.16],[9,2],[13,.32]];
  hull(bag,profile.map(([x,r])=>[x,0,r,r]),'#d5bc8e');
  for(const [a,y] of profile.slice(1,-1))bag.hoop(a,0,0,y*2,.079,iron);
  for(let i=0;i<12;i++){
    const a=tau*i/12;
    const at=([u,v])=>[u,Math.cos(a)*v,Math.sin(a)*v];
    for(let j=1;j<profile.length;j++)bag.bar(at(profile[j-1]),at(profile[j]),.041,rust);
  }
  for(const s of sides){
    bag.oval(9,0,2.49*s,8,1.14,5.51,sea);
    bag.oval(9,0,4.59*s,5,.79,1.28,red);
    for(const a of [-6,5])bag.bar([a,-2.61,s*1.83],[0,-5,0],.076,iron);
  }
  bag.oval(9,2.34,0,8,5.92,1.14,red);bag.finish();
  const cable=node(deck,'Трос',x,1.31,-7),c=kit(cable,'Проволока');
  c.pipe([0,0,0],[0,1,0],.063,ink);c.finish();
  return {sail,drum,update(r,t){
    const phi=(x<0?1:-1)*.063*Math.sin(t*.9)+r.drift;
    drum.rotation.x=r.cable/.78;cable.rotation.z=-phi;cable.scaling.y=r.cable;
    sail.position.set(x+r.cable*Math.sin(phi),6.31+r.cable*Math.cos(phi),-7);
    sail.rotation.y=.18*Math.sin(t*.38);sail.rotation.x=.064*Math.sin(t*.61);
  }};
}

export function barrage(deck,owned){
  // The outboard pair shares one director, magazine and salvo counter
  // with the two guns on the command deck. Walkways clear the lift fans.
  const stations=[[-14,8],[14,8],[-10.5,35],[10.5,35]];
  const guns=stations.map(([x,z],i)=>weapon(deck,x,z,i+1,owned)),lamp=searchlight(deck,owned);
  const bags=sides.map(s=>balloon(deck,s*24));
  const pad=kit(deck,'Поворотные тумбы');
  for(const s of sides){
    for(const j of sides)pad.box(s*24+j*1.45,.84,-7,.42,1.68,1.33,sea);
    pad.box(s*24,.21,-7,4.19,.42,3.4,iron);
    pad.pipe([s*14,0,8],[s*14,.19,8],3.64,rust);
    const x=s*10.5;
    for(const [mid,w] of [[6.5,5],[21,18]])rail(pad,s*mid,0,14.6,w);
    pad.box(x,-.35,22.2,3,.68,14.2,iron);
    pad.rounded(x,-.64,35,13.2,1.26,12.4,sea);
    pad.pipe([x,-.04,35],[x,.19,35],3.64,rust);
    pad.box(x,-1.62,35,10,.78,9,ink);
    for(const k of sides){
      const edge=x+k*1.41;
      pad.pipe([edge,1,14.55],[edge,1,29.3],.063,sand);
      pad.bar([edge,-2.64,12],[edge,-.45,31],.32,iron);
      for(let j=0;j<=7;j++){
        pad.box(edge,.45,15+j*2,.09,1.11,.09,j%2?red:sand);
        pad.bar([edge,-.34,15+j*2],[edge,-2.23+j*.23,16+j*2],.14,rust);
      }
      pad.box(x+k*5.82,.48,35,.49,1,10.4,iron);
      rail(pad,x+k*3.93,0,29.2,4.87);
      for(let j=0;j<3;j++){
        const a=x+k*4.82,b=32.4+j*1.65;
        pad.box(a,.51,b,1.24,1,1.34,ink);
        pad.box(a,1.05,b,1.31,.1,1.41,sea);
        for(const v of sides)pad.box(a+v*.45,1.11,b,.084,.08,1.39,gold);
      }
    }
    rail(pad,x,0,40.93,11.4);
    for(let j=0;j<6;j++)pad.box(x,.01,16+j*2.15,.095,.019,1.11,sand);
    pad.pipe([x,-1.91,36],[x,-3.35,14],.51,iron);
  }
  pad.finish();
  const formation=node(deck,'Налёт на завод');
  let planes=[];
  return {guns,bag:bags[1],lamp,formation,update(r,t,near){
    guns.forEach(g=>g.update(r,t,near));bags.forEach(b=>b.update(r,t));lamp.update(r,t);
    formation.setEnabled(!!r.raid);
    if(!r.raid)return;
    const a=r.raid;
    while(planes.length<a.count){
      const m=raider(deck.getScene());m.root.parent=formation;owned.push(m.mat);planes.push(m);
    }
    formation.position.set(r.point.x,r.point.y,r.point.z);
    planes.forEach((v,j)=>{
      const active=j<a.count;
      v.root.setEnabled(active);if(!active)return;
      const out=j<a.turned;
      if(!out)v.left=0;
      else if(!v.left)v.left=a.t;
      const age=out?Math.max(0,a.t-v.left):a.exit;
      const s=j===1?-1:1;
      v.root.position.set((j-1)*39+s*age*25,4*j+age*7,j*31+age*27);
      v.root.rotation.set(out?s*.52:0,-Math.PI/2+(out?Math.min(3,age*.99)*s:0),0);
      v.tick(t);
    });
  }};
}
