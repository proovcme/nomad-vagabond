import {kit,node,rail,hull,consoleDesk,iron,sand,sea,rust,red,ink,gold} from '../park/eastKit.js';
import {installLiftPropellers} from '../props/liftPropellers.js';
import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';

function fishBoat(root){
  const skin=node(root,'Обшивка и крыша'),f=kit(root,'Траловая палуба'),s=kit(skin,'Обшивка');
  hull(s,[[-12,.6,.81,.21],[-9,-.21,2.4,2.54],[-5,-.4,2.48,3.54],[4,-.54,2.6,3.75],[9,-.26,2.1,3],[10,.24,1.55,2.46]],'#316e80');
  f.rounded(0,1.59,0,20.72,.45,6.45,rust);
  f.rounded(0,-2.14,0,14.18,.43,4.27,red);
  for(const z of [-1,1]){
    rail(f,0,1.82,z*3,14);
    f.bar([-8,1.35,z*2.35],[-11.87,1.46,0],.17,gold);
    for(let i=0;i<5;i++){
      const x=-5+i*2.48;
      s.hoop(x,.61,3.37*z,.85,.11,gold,'z');
      s.pipe([x,.61,z*3.23],[x,.61,z*3.39],.377,ink);
    }
    f.bar([6.7,1.82,z*2.61],[10.23,7.17,z*2.53],.18,iron);
    f.bar([2,1.82,z*2.7],[10.23,7.17,z*2.53],.092,gold);
    f.box(-3.12,3.76,z*2.13,5.63,3.92,.17,sand);
    for(let j=0;j<4;j++)f.box(-4.99+j*1.25,4.33,z*2.26,1.08,1.27,.12,ink);
    f.pipe([.7,1.78,z*1.3],[.7,8.52,z*1.3],.48,red);
    f.pipe([.7,7.86,z*1.3],[.7,8.54,z*1.3],.5,ink);
  }
  f.pipe([10.23,7.16,-2.73],[10.23,7.16,2.73],.22,gold);
  f.pipe([4,1.81,-2.07],[4,1.81,2.07],1,iron);
  for(let i=-6;i<=6;i++)f.hoop(4,1.81,i*.29,2.03,.181,ink,'z');
  f.box(-3.23,2.38,0,5.48,1.14,4.34,sea);
  f.box(-5.96,3.33,0,.18,2.02,4.31,sand);
  for(let i=-2;i<=2;i++)f.box(-5.98,4.9,i*.985,.112,1.75,.081,rust);
  s.box(-3.08,5.89,0,6.44,.36,5.07,sea);
  s.pipe([-4,6,0],[-4,13.74,0],.13,ink);
  s.bar([-4,11.46,-2.5],[-4,11.46,2.5],.09,ink);
  s.bar([-4,13.64,0],[-10,1.62,0],.038,ink);
  s.cloth([-4,13.66,0],[-1.24,13.47,-.28],1.22,red);
  const hold=Array.from({length:3},(_,j)=>{
    const crate=node(root,'Рыба на палубе',6.3,1.83,(j-1)*1.5),g=kit(crate,'Лоток');
    g.box(0,.13,0,2.6,.24,1.32,sand);
    for(const side of [-1,1]){
      g.box(0,.33,side*.65,2.6,.43,.075,sea);g.box(side*1.3,.33,0,.073,.43,1.34,sea);
      for(let i=0;i<3;i++){
        const x=side*.57,z=(i-1)*.39;
        g.oval(x,.48,z,.94,.33,.31,'#afccdd');
        g.oval(x,.58,z,.88,.17,.24,iron);
        for(const y of [-.13,.13])g.bar([x+.29,.48,z],[x+.54,.48+y,z],.05,gold);
      }
    }
    g.finish();return crate;
  });
  const post=node(root,'Эхолот',-5.31,2.92,0);post.rotation.y=-Math.PI/2;
  const panel=kit(post,'Курс и глубина'),read=consoleDesk(panel,0,0,0,['ХОД','СЕТЬ','КОСЯК']);
  panel.finish();s.finish();const mat=f.finish().material;
  installLiftPropellers(root,[-5,5].map(x=>({x,y:-1.84,offset:6.16,radius:3.26,anchorY:.21,anchorZ:2.55})),{blade:mat,mount:mat},{cowled:true});
  const hand=buildGroundCrew(root,'Матрос · Арман',2,'mechanic');
  hand.root.position.set(2.35,1.81,1.36);hand.root.rotation.y=1.58;
  return (id,t,state)=>{
    skin.setEnabled(id!=='fishCut');
    hold.forEach((tray,i)=>tray.setEnabled(i<state.hold));
    poseGroundCrew(hand,t,0,state.phase==='haul');
    read(state.atSea,state.depth/38,state.target/38);
  };
}
export function bank(world,life,views){
  const B=BABYLON,V=B.Vector3,scene=world.scene;
  const route=life.logistics.routes.find(r=>r.key==='chalkCoastRail');
  const start=route.d.stops[0].x;
  const base=new B.TransformNode('Бичи-Хед · рыбный мол',scene);
  base.position.copyFrom(V.TransformCoordinates(new V(start,start*route.r.grade,0),route.r.line.computeWorldMatrix(true)));
  base.rotation.y=route.r.line.rotation.y;
  const pier=kit(base,'Ледник');
  pier.box(0,.41,-21,6,.86,39,iron);
  pier.box(0,.53,-51,23,.68,22,ink);
  for(const z of [-41,-49,-58])for(const x of [-10.32,10.32]){
    pier.bar([0,-8,-19],[x,0,z],.41,sea);
    pier.box(x,1.4,z,1.17,1.46,1.22,gold);
  }
  pier.box(0,4,-48,17,6.22,10,red);
  for(let i=-3;i<=3;i++)pier.box(i*2.27,5.67,-53.12,1.82,1.89,.32,ink);
  pier.box(0,7.33,-48,18,.5,11,sea);
  for(let j=0;j<3;j++){
    pier.pipe([j*3-3,2,-55],[j*3-3,8.5,-55],1.28,iron);
    pier.oval(j*3-3,8.5,-55,2.55,1.51,2.55,sand);
  }
  pier.finish();
  const vessel=node(base,'«Зяблик»'),read=fishBoat(vessel);
  const swarm=node(vessel,'Косяк'),net=node(vessel,'Куток'),m=kit(net,'Сеть');
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8;
    m.bar([3.68*Math.cos(a),0,3.68*Math.sin(a)],[0,-4,0],.029,sand);
    if(!(i%4))m.bar([3.68*Math.cos(a),0,3.68*Math.sin(a)],[0,2,0],.055,gold);
  }
  for(let i=0;i<8;i++)m.hoop(0,-i*.45,0,7.46-i*.82,.053,i?iron:gold,'y');
  m.finish();
  const line=node(vessel,'Трал'),l=kit(line,'Ваер');l.pipe([0,0,0],[0,1,0],.083,sand);l.finish();
  const schools=[];
  for(let j=0;j<6;j++){
    const bunch=node(swarm,'Стайка'),f=kit(bunch,'Серебро');
    for(let i=0;i<8;i++){
      const x=Math.sin(6.7*i+j)*3.1,y=1.46*Math.cos(i*13.7),z=Math.cos(i*5.38)*1.77;
      f.oval(x,y,z,1.29,.34,.31,i%3?'#8edbd7':sand);f.oval(x,y+.086,z,1.15,.22,.28,iron);
      f.bar([x+.43,y,z],[x+.83,y+.22,z],.049,sand);f.bar([x+.43,y,z],[x+.83,y-.22,z],.049,sand);
    }
    f.finish();
    schools.push(bunch);
  }
  views.fish=[vessel,[1,1,0],[-22,10,27]];
  views.fishCut=[vessel,[0,1.1,0],[4,11,23]];
  views.fishCab=[vessel,[-9,4.11,0],[-3.73,4.58,0]];
  views.shoal=[swarm,[0,1,0],[13,7,17]];
  views.cannery=[base,[0,4,-48],[14,14,-76]];
  const winch=new V(10.23,7.16,0),dir=new V();
  return {base,update(id,t){
    const near=views[id]?.[0]===vessel||id==='shoal'||id==='cannery'||V.DistanceSquared(scene.activeCamera.position,base.position)<850**2;
    if(base.isEnabled(false)!==near)base.setEnabled(near);
    if(!near)return;
    const s=life.victuals.fish,u=s.atSea,a=u*u*(3-2*u);
    vessel.position.set(-68*a,-1.02-(base.position.y+79)*a+.34*Math.sin(t*.8),-73-260*a);
    vessel.rotation.y=-1.31*Math.sin(Math.PI*u*.5)+(s.phase==='back'?Math.PI*Math.min(1,4*u,4-4*u):0);vessel.rotation.z=.041*Math.sin(t*.91);
    read(id,t,s);
    net.position.set(15,-s.depth,0);swarm.position.set(15,-s.target,0);
    net.position.subtractToRef(winch,dir);dir.y+=2;
    line.position.copyFrom(winch);line.scaling.y=dir.length();
    line.rotationQuaternion=B.Quaternion.FromUnitVectorsToRef(B.Axis.Y,dir.normalize(),line.rotationQuaternion||B.Quaternion.Identity());
    // When the boat turns for home the observer stays aboard until the next bank.
    swarm.setEnabled(u>.65);
    views.shoal[0]=u>.65?swarm:vessel;
    views.shoal[2][0]=u>.65?13:-21;
    net.setEnabled(u>.9);line.setEnabled(u>.9);
    schools.forEach((g,j)=>{
      g.setEnabled(j*3<s.school);const h=j*2.4+t*.6;
      g.position.set(Math.sin(h)*4.66,Math.sin(h*2.7),Math.cos(h)*3.6);g.rotation.y=h+Math.PI;
    });
  },dispose(){base.dispose()}};
}
