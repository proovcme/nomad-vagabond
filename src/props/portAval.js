import {strideLength} from './crewMotion.js';
import {garageCinema} from './avalCinema.js';
import {fittings,plaque} from './shipInteriors.js';
import {buildGeneratedIsland} from '../islandGenerator.js?v=mission1';
import {makeSolid} from '../collisions.js?v=mission1';
import {buildGroundCrew,poseGroundCrew} from './groundCrew.js';

const navy='#123448',steel='#335e70',blue='#387e89',glass='#21475a',ivory='#ffebbf',
  sand='#d7af7b',red='#c63c23',rust='#943623',gold='#efa129',lamp='#ffda7c',ink='#132738';
const sat=x=>Math.max(0,Math.min(1,x));
function node(parent,name,x=0,y=0,z=0){
  const n=new BABYLON.TransformNode(name,parent.getScene());
  n.parent=parent;n.position.set(x,y,z);return n;
}
function sign(root,label,x,y,z,w,h,color=navy){
  const scene=root.getScene();
  if(!(scene.getEngine() instanceof BABYLON.NullEngine))
    plaque(scene,root,label,label,[x,y,z],Math.PI,w,h,color);
}

function gantry(root,x,index){
  const scene=root.getScene(),base=node(root,'Portique '+index,x,0,-20);
  const c=fittings(scene,base,'Riveted gantry');
  for(const s of [-1,1]){
    const z=s*23;
    c.box(0,1.35,z,10,1.7,2.52,navy);
    for(const dir of [-1,1]){
      const foot=dir*3.8;
      c.box(foot,2.38,z,2.23,.56,2.21,gold);
      c.bar([foot,2.5,z],[dir*1.72,37,z],.51,gold);
      for(let j=0;j<7;j++){
        const a=3.71-j*.288;
        c.bar([dir*a,2.97+j*4.85,z],[-dir*(a-.29),7.82+j*4.85,z],.145,gold);
      }
      c.bar([dir*1.99,26,z],[dir*1.99,37,s*12],.41,gold);
      c.box(dir*1.92,36.98,0,.82,1.15,59,gold);
      c.box(dir*1.92,41.34,0,.69,.76,59,gold);
    }
    for(const y of [10,23,36])c.box(0,y,z,8.17,.54,3.8,navy);
    for(let i=0;i<16;i++){
      const z=-29+i*3.62;
      c.bar([s*1.92,i%2?41:37.5,z],[s*1.92,i%2?37.5:41,z+3.62],.21,gold);
    }
  }
  c.box(0,38.94,-29.47,5.51,4.78,.41,red);
  sign(base,'0'+index,0,38.94,-29.7,5.24,4.33,red);
  c.box(0,33.85,-23,4.12,3.99,4.22,red);
  c.box(0,34.41,-23,4.22,1.64,4.34,glass);
  c.box(0,36.03,-23,4.7,.32,4.71,ivory);
  makeSolid(c.finish());
  const trolley=node(base,'Trolley',0,36.31);
  const k=fittings(scene,trolley,'Cable drum');
  k.box(0,0,0,4,.86,4.29,navy);
  k.pipe([-1.83,-.63,0],[1.83,-.63,0],.73,rust);k.finish();
  const wires=node(trolley,'Cables'),ropes=fittings(scene,wires,'Hoist lines');
  for(const s of [-1,1])ropes.pipe([s*1.3,0,0],[s*1.3,-1,0],.056,ink);
  ropes.finish();
  const hook=node(trolley,'Sling'),h=fittings(scene,hook,'Spreader beam');
  h.box(0,0,0,3.64,1,.91,gold);
  for(const s of [-1,1]){
    h.bar([s,0,0],[s*4,-2.61,0],.08,ink);
    h.box(s*4,-2.74,0,.3,.66,1.68,rust);
  }
  h.box(0,-2.82,0,11.63,.32,1.41,steel);h.finish();
  return (t,park)=>{
    const phase=t*.17+index*Math.PI;
    trolley.position.z=park?18:12*Math.sin(phase);
    hook.position.y=park?-3:-6.1-9*Math.pow(Math.sin(phase),4);
    wires.scaling.y=-hook.position.y;
  };
}

function mailShip(root){
  const scene=root.getScene(),ship=node(root,'«Июнь»',0,4,-20);
  const keel=fittings(scene,ship,'Mail ship frames');
  const plates=Array.from({length:4},(_,i)=>fittings(scene,ship,'Riveters '+i));
  const beam=x=>Math.min(11,1.24+(63-Math.abs(x))*.56);
  // Raised bow, exposed frames, continuous keel. The four gangs plate
  // adjacent bays in turn. At launch the whole ship clears both cranes.
  for(let i=0;i<32;i++){
    const x=-62+i*4,w=beam(x),r=i<6?(6-i)*.54:0;
    const frame=plates[Math.floor(i/8)];
    keel.box(x,0,0,4.01,1.04,w*1.17,rust);
    keel.box(x,11.43+r,0,4.01,.52,2*w,ivory);
    for(const s of [-1,1]){
      keel.bar([x,0,s*w*.54],[x,4,s*w],.34,red);
      keel.box(x,7.56+r/2,s*w,.58,7.9+r,.52,navy);
      keel.bar([x,5.25,s*w],[x,11.35+r,s*w*.3],.19,steel);
      keel.box(x,11.11+r,s*w,4.02,.52,.65,gold);
      keel.box(x,12.24+r,s*w,.082,1.21,.087,navy);
      keel.bar([x-2,12.79+r,s*beam(x-2)],[x+2,12.79+r,s*beam(x+2)],.072,ivory);
      frame.box(x,7.56+r/2,s*(w+.09),3.97,6.52+r,.277,steel);
      frame.box(x,9.3+r,s*(w+.27),3.97,.28,.12,ivory);
      frame.pipe([x,8.1+r,s*w],[x,8.1+r,s*(w+.38)],.523,gold);
      frame.pipe([x,8.1+r,s*(w+.38)],[x,8.1+r,s*(w+.42)],.383,navy);
    }
    keel.box(x,2,0,3.97,3.36,w*1.46,red);
  }
  for(const [x,y,w,d] of [[5,13.65,46,16],[-1,17.55,32,14],[-10,21.39,17,12]]){
    keel.box(x,y,0,w,3.84,d,ivory);
    keel.box(x,y+1.93,0,w+1,.32,d+1,navy);
    for(let i=0;i<Math.floor(w/2.6);i++)for(const s of [-1,1])
      keel.box(x-w/2+1.65+i*2.6,y+.37,s*d/2,1.84,1.53,.195,glass);
    keel.box(x-w/2,y+.46,0,.213,1.61,d-.75,glass);
  }
  for(const x of [6,15]){
    keel.pipe([x,19,0],[x,27,0],2.96,red);
    keel.pipe([x,25,0],[x,26,0],3,ivory);
    keel.pipe([x,27,0],[x,28,0],3,ink);
  }
  for(const x of [-36,38]){
    keel.pipe([x,11.6,0],[x,27.7,0],.23,navy);
    keel.pipe([x,24,-6],[x,24,6],.182,navy);
    for(const s of [-1,1])keel.bar([x,27,0],[x+s*11,12,s*7],.058,navy);
    keel.cloth([x,27.65,0],[x+5,27.1,.4],2.04,red);
  }
  const fans=[];
  for(const x of [-31,32])for(const s of [-1,1]){
    const z=s*13.7;
    keel.bar([x,4,s*9],[x,-1,z],.66,navy);
    keel.hoop(x,-1,z,9.63,.39,navy,'y');
    const hub=node(ship,'Mail rotor',x,-1,z),prop=fittings(scene,hub,'Lift fan');
    for(let i=0;i<3;i++)prop.box(0,0,0,8.96,.21,.65,gold,i*Math.PI/3);
    prop.pipe([0,-.52,0],[0,.52,0],.837,red);
    prop.finish();fans.push(hub);
  }
  makeSolid(keel.finish());
  const skins=plates.map(p=>{const m=p.finish();makeSolid(m);return m});
  return (time,story)=>{
    const age=story?.departure==null?0:time-story.departure;
    const u=sat(Math.min(age,360-age)/64);
    // Slip out lengthwise before climbing. Past the horizon the ship is absent.
    ship.position.x=-920*u*u;
    ship.position.y=4+3.6*Math.sin(u*Math.PI)+75*sat((u-.38)/.62);
    ship.setEnabled(u<1);
    fans.forEach((f,i)=>f.rotation.y=(i%2?1:-1)*time*(u?5:.18));
    skins.forEach((m,i)=>m.setEnabled(i<(story?.panels??0)));
  };
}

// The first gallery over the tobacconist. The stair, treads, railings
// and worker all share the same rises and landings.
function workersGallery(root){
  const scene=root.getScene(),f=fittings(scene,root,'Logis des chantiers');
  const rise=.175,run=.3,n=22,flight=rise*n,base=.79,top=base+flight*2;
  const start=37,turn=start-run*n;
  f.box(29.78,base+flight-.11,32.35,1.56,.22,3.24,steel);
  f.box(37.73,top-.12,34.12,1.65,.24,3.1,steel);
  f.box(30.7,top-.12,35.14,14.4,.24,1.89,ivory);
  for(const [x,z,height] of [[29.2,31,flight],[29.2,33.7,flight],[38.31,32.77,2*flight],[38.31,35.42,2*flight]]){
    f.box(x,base+height/2,z,.17,height,.17,navy);
  }
  for(let j=0;j<2;j++){
    const a=j?turn:start,d=j?1:-1,z=31.54+j*1.6,y=base+flight*j;
    for(let i=0;i<n;i++)f.box(a+d*run*(i+.5),y+rise*(i+1)-.05,z,run,.1,1.43,sand);
    for(const s of [-1,1]){
      const zz=z+s*.7;
      f.bar([a,y-.14,zz],[a+d*n*run,y+flight-.14,zz],.088,navy);
      f.bar([a,y+1.12,zz],[a+d*n*run,y+flight+1.12,zz],.045,gold);
      for(let i=0;i<=n;i+=2)f.box(a+d*i*run,y+rise*i+.5,zz,.056,1.24,.056,navy);
    }
  }
  for(const [a,b,y] of [[[29.08,30.81],[29.08,33.9],base+flight],[[38.43,32.5],[38.43,35.57],top],
      [[23.54,34.24],[36.91,34.24],top]]){
    f.bar([a[0],y+1,a[1]],[b[0],y+1,b[1]],.052,gold);
    const count=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1]));
    for(let k=0;k<=count;k++)f.box(a[0]+(b[0]-a[0])*k/count,y+.5,a[1]+(b[1]-a[1])*k/count,.065,1,.065,navy);
  }
  for(const x of [25,31,35]){
    f.box(x,top+1.17,35.88,1.54,2.38,.22,blue);
    f.box(x,top+1.68,35.75,1.13,.91,.08,glass);
    f.box(x+.49,top+1.08,35.68,.105,.11,.14,gold);
    f.bar([x,top-1.42,36],[x,top-.18,34.26],.109,navy);
  }
  f.bar([25.2,top+2.35,34.42],[30.4,top+2.26,34.42],.031,steel);
  for(let i=0;i<5;i++){
    const a=25.46+i*.94;
    f.cloth([a,top+2.34-i*.016,34.42],[a+.83,top+2.32-i*.016,34.39],i%2?.83:1.16,[red,sand,ivory,blue,ivory][i]);
  }
  makeSolid(f.finish());
  const room=fittings(scene,root,'Lampe de Jeanne');
  room.box(25,top+1.68,35.69,1.04,.84,.05,lamp);
  const window=room.finish();
  window.material.emissiveColor=new BABYLON.Color3(.46,.22,.07);
  const points=[[25,top,35.47],[25,top,34.99],[37.7,top,34.99],[37.7,top,33.14],
    [start,top,33.14],[turn,base+flight,33.14],[29.7,base+flight,33.14],[29.7,base+flight,31.54],
    [turn,base+flight,31.54],[start,base,31.54],[38,base,31.54],[38,base,28.32],
    [38,.31,27.88],[34,.31,16],[34,.02,14.36],[34,.02,5.3]];
  let length=0;
  const segments=points.slice(1).map(([x,y,z],i)=>{
    const [a,b,c]=points[i],dx=x-a,dy=y-b,dz=z-c,len=Math.hypot(dx,dy,dz),at=length;
    length+=len;
    return {a,b,c,dx,dy,dz,len,at};
  });
  return function visit(t,p,live){
    const hour=t%720,back=hour>=180,distance=Math.min(length,Math.max(0,(back?180+length/1.26-hour:hour)*1.26));
    const lit=live&&(hour>180+length/1.26&&hour<410||hour>681);
    if(window.isEnabled()!==lit)window.setEnabled(lit);
    if(!distance)return null;
    const leg=segments.find(l=>distance<=l.at+l.len)||segments.at(-1),q=sat((distance-leg.at)/leg.len);
    p.position.set(leg.a+leg.dx*q,leg.b+leg.dy*q,leg.c+leg.dz*q);
    p.rotation.y=Math.atan2(leg.dx,leg.dz)+(back?Math.PI:0);
    return {walking:distance<length,distance:back?-distance:distance};
  };
}

function street(root){
  const scene=root.getScene(),f=fittings(scene,root,'Avenue du Courrier');
  const shops=[
    [-64,15,12,'POSTE',ivory,red],[-48,15,18,'CINÉMA',blue,navy],
    [-30,19,13,'ATELIER LECLERC',sand,red],[-8,24,24,'HÔTEL  ATLAS',ivory,navy],
    [13,17,10,'LE MERLE BLEU',blue,red],[30,15,16,'TABAC',sand,navy],
    [46,15,14,'BAGAGES',ivory,red],[62,15,19,'DOUANE',blue,navy],
  ];
  f.box(0,.15,26,158,.28,23,steel);
  f.box(0,.49,33.26,158,.57,9.9,sand);
  for(let i=-37;i<=37;i++){

    f.box(i*2,.64,28.31,1.95,.32,.16,i%2?navy:ivory);
  }
  // Back wall behind the small joints between adjacent shop fronts.
  // Each infill leaves with its building when a shop collapses.
  for(const [i,[x,w]] of shops.entries()){
    const end=shops[i+1]?shops[i+1][0]-shops[i+1][1]/2:x+w/2;
    f.box((x-w/2+end)/2,5.51,36.8,end-x+w/2,9.78,.32,steel);
  }
  for(const [x,w,h,title,wall,c] of shops){
    f.box(x,h/2+.63,43,w,h,13,wall);
    f.box(x,h+.78,43,w+.36,.51,13.66,c);
    f.box(x,h+1.37,43,w-.56,.84,11,ivory);
    f.box(x+3,h+2.35,44,1.81,2.2,1.78,rust);
    for(const s of [-1,1])f.box(x+s*(w/2-.39),h/2+.49,36.4,.51,h,.62,c);
    f.box(x,3.1,36.4,w-2,4.22,.44,glass);
    for(let j=-2;j<=2;j++){
      const X=x+j*(w-2)/5;
      f.box(X,3.21,36.11,(w-2)/5-.19,3.59,.23,j?glass:navy);
      if(j){
        f.box(X,1.65,35.95,(w-2)/5-.12,.15,.36,navy);
        f.box(X,4.21,35.952,(w-2)/5-.1,.13,.114,glass);
        f.box(X,3.21,35.948,.092,3.59,.138,glass);
        for(let i=0;i<3;i++){
          const h=.41+.25*i;
          f.box(X-.82+.72*i,1.71+h/2,35.882,.41,h,.101,c);
        }
      }else{
        for(const s of [-1,1]){
          f.box(X+s*.69,2.38,35.98,1.31,3.13,.14,navy);
          f.box(X+s*.69,2.83,35.887,1.12,1.94,.09,blue);
          f.box(X+s*.155,2.13,35.81,.061,.55,.092,gold);
        }
      }
    }
    for(let y=9.33;y<h-.53;y+=3.57){
      f.box(x,y,36.43,w-1.6,2.11,.35,glass);
      for(let j=-3;j<=3;j++){
        const X=x+j*(w-1.6)/7;
        f.box(X,y,36.195,(w-1.6)/7-.18,1.89,.16,((j+x+y|0)%4||(x===-8&&!j&&Math.abs(y-12.9)<.01))?steel:glass);
        f.box(X,y-1.12,36.12,(w-1.6)/7,.17,.71,ivory);
      }
    }
    f.box(x,6.67,36.29,w-.83,1.94,.76,c);
    sign(root,title,x+(x===-8?1.66:0),6.67,35.881,w-(x===-8?5:1.34),1.82,c);
    if(x===30)continue;
    for(let i=0;i<17;i++){
      const X=x+(i-8)*(w-1)/17,t=i%2?ivory:c;
      f.box(X,5.49,34.85,(w-1)/17,.18,2.57,t);
      f.box(X,5.26,33.61,(w-1)/17,.41,.119,t);
    }
  }
  // Rounded stair tower with a clock and a tall illuminated hotel sign.
  f.pipe([-18.3,.76,36.43],[-18.3,28,36.43],2,ivory);
  for(let i=0;i<7;i++)f.pipe([-18.3,3.1+i*3.52,36.43],[-18.3,3.55+i*3.52,36.43],2.08,red);
  f.pipe([-18.3,25.6,34.67],[-18.3,25.6,34.23],1.61,navy);
  f.pipe([-18.3,25.6,34.227],[-18.3,25.6,34.14],1.36,ivory);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    f.box(-18.3+1.13*Math.sin(a),25.6+1.13*Math.cos(a),34.085,.129,.15,.1,navy);
  }
  const hands=[1,.72].map(r=>{
    const pivot=node(root,'Atlas clock',-18.3,25.6,34-r*.058);
    const hand=fittings(scene,pivot,'Enamel hands');
    hand.box(0,r/2,0,.103,r,.095,navy);hand.finish();
    return pivot;
  });
  const window12=node(root,'Room 12',-8,12.9,36.048);
  const lit=fittings(scene,window12,'Lamp in room 12');
  lit.box(0,0,0,2.96,1.88,.112,lamp);lit.finish();
  const flag=node(root,'Signal to the Meridian',-8,26.92,37.22);
  const pennant=fittings(scene,flag,'Hotel pennant');
  pennant.pipe([0,-1.34,0],[0,5.5,0],.123,navy);
  pennant.cloth([0,5.42,0],[6,5.01,.81],2.87,red);pennant.finish();
  for(let i=-6;i<=6;i++){
    const x=12*i;
    f.pipe([x,.72,28.94],[x,5.36,28.94],.1,navy);
    f.pipe([x,5.3,28.94],[x,5.3,28.23],.104,navy);
    f.oval(x,4.98,28.24,.62,.65,.62,lamp);
    f.pipe([x,.74,28.94],[x,1.26,28.94],.23,navy);
  }
  for(const x of [5.27,11,15,19]){
    f.pipe([x,.72,32],[x,1.58,32],.136,navy);
    f.pipe([x,1.58,32],[x,1.67,32],.672,ivory);
    if(x<7)continue;
    for(const s of [-1,1]){
      f.box(x+s*1.13,1.23,32,.59,.152,.59,red);
      f.box(x+s*1.38,1.61,32,.122,.74,.592,red);
      for(const q of [-1,1])f.box(x+s*1.13,.99,32+q*.244,.086,.45,.092,navy);
      f.pipe([x+s*.34,1.68,32],[x+s*.34,1.87,32],.094,navy);
    }
    f.pipe([x,1.68,32],[x,2.13,32],.086,blue);
  }
  makeSolid(f.finish());
  const bag=node(root,'Recovered case',-6,.79,34.43);
  const luggage=fittings(scene,bag,'Travel case');
  luggage.box(0,.47,0,1.41,.94,.58,rust);
  for(const s of [-1,1])luggage.box(s*.431,.47,0,.078,.988,.607,sand);
  luggage.hoop(0,.95,0,.319,.036,ink,'z');luggage.finish();
  sign(bag,'12',0,.47,-.311,.588,.357,navy);
  const square=fittings(scene,root,'Paved square');
  for(let i=-9;i<=9;i++){
    square.box(i*8,.296,21.5,.095,.013,13.4,sand);
    if(i%3)continue;
    for(const z of [16,26])square.box(i*8,.36,z,4.2,.11,.41,ivory);
  }
  for(const x of [-55,-17,23,50,62]){
    for(const d of [-1,1])square.box(x+d*1.3,.57,26.8,.18,.55,.69,navy);
    for(let i=0;i<4;i++)square.box(x,.852,26.53+i*.18,3.54,.12,.15,rust);
    for(let i=0;i<3;i++)square.box(x,1.06+i*.19,27.18,3.54,.159,.108,rust);
  }
  for(let i=0;i<4;i++){
    square.box(67+i*1.43,.822,24.3,1.31,1.06,1.18,i%2?rust:sand);
    for(const side of [-1,1])square.box(67+i*1.43+side*.4,.822,24.3,.102,1.13,1.23,navy);
  }
  square.finish();
  return (time,story,live)=>{
    hands[0].rotation.z=time*Math.PI/15;
    hands[1].rotation.z=(time/30+8)*Math.PI/6;
    flag.setEnabled(!!story&&time>=630);
    flag.rotation.y=.1*Math.sin(time*2.6);
    window12.setEnabled(live&&!!story&&(time>=342||story.mail==='hotel'));
    bag.setEnabled(story?.berth===null);
  };
}

// Port time drives the rendezvous even if no one is looking. On every mail
// round the hall porter takes the fresh sheet to Moreau. Only the first one
// contains his daughter's transmission. After the launch they watch the quay.
function regulars(root,postView){
  const scene=root.getScene(),V=BABYLON.Vector3;
  const father=buildGroundCrew(root,'Henri Moreau',2,'farmer',{seated:false});
  const clerk=buildGroundCrew(root,'Atlas night clerk',1,'porter',{portrait:'driver'});
  const radio=node(root,'Bluebird receiver',5.27,1.67,32);
  radio.scaling.setAll(.64);
  const receiver=fittings(scene,radio,'Café · table radio');
  receiver.box(0,.34,.13,1.02,.68,.44,rust);
  receiver.box(0,.42,-.11,.88,.36,.06,navy);
  for(let i=-3;i<=3;i++)receiver.box(i*.105,.42,-.15,.04,.32,.03,sand);
  for(const s of [-1,1])receiver.pipe([s*.34,.14,-.09],[s*.34,.14,-.17],.063,gold);
  receiver.bar([.39,.62,.24],[.54,1.34,.24],.021,ink);
  receiver.finish();
  const sheet=node(root,'Evening edition');
  const paper=fittings(scene,sheet,'Folded newspaper');
  paper.box(0,0,0,.49,.326,.027,ivory);
  paper.box(0,.096,-.016,.402,.052,.01,navy);
  for(let i=0;i<5;i++)paper.box(0,.035-.032*i,-.016,.39,.013,.01,steel);
  paper.box(0,.096,.016,.402,.052,.01,navy);
  for(let i=0;i<5;i++)paper.box(0,.035-.032*i,.016,.39,.013,.01,steel);
  paper.finish();
  // Distinct silhouettes on the close camera. The spectacles,
  // hair and cap are rigid fittings on the existing animated head joints.
  const silver='#c4c0af',brown='#482d23';
  const face=fittings(scene,father.neck,'Moreau · reading glasses');
  for(const s of [-1,1]){
    face.hoop(s*.038,.177,.109,.063,.0045,brown,'z');
    face.bar([s*.069,.18,.11],[s*.101,.184,.007],.0024,brown);
    face.oval(s*.092,.193,.026,.026,.066,.048,silver);
    face.oval(s*.02,.125,.11,.053,.022,.021,silver,-s*.18);
    face.oval(s*.039,.209,.092,.057,.011,.014,silver,s*.08);
  }
  face.bar([-.009,.179,.11],[.009,.179,.11],.0026,gold);
  face.finish();
  const scarf=fittings(scene,father.torso,'Wool scarf');
  scarf.hoop(0,.554,0,.219,.063,red,'y');
  scarf.bar([-.067,.546,.102],[-.117,.274,.161],.041,red);
  for(let i=0;i<3;i++)scarf.box(-.11,.302+.016*i,.197,.082,.007,.012,ivory);
  scarf.finish();
  const watch=fittings(scene,father.arms[0].hand,'Eight minutes');
  watch.pipe([0,.021,0],[0,.049,0],.047,brown);
  watch.pipe([-.051,.035,0],[-.044,.035,0],.027,gold);
  watch.pipe([-.055,.035,0],[-.051,.035,0],.022,ivory);
  watch.bar([-.056,.035,0],[-.056,.05,.01],.002,navy);
  watch.finish();
  const tunic=fittings(scene,clerk.torso,'Atlas · concierge');
  for(const s of [-1,1]){
    for(let i=0;i<5;i++)tunic.oval(.056*s,.16+i*.058,.155,.018,.018,.015,gold);
    tunic.bar([s*.065,.504,.124],[s*.172,.48,.06],.014,gold);
  }
  tunic.box(-.093,.393,.157,.088,.028,.012,ivory);
  tunic.finish();
  const hat=fittings(scene,clerk.neck,'Atlas · pillbox');
  hat.pipe([0,.218,0],[0,.322,0],.13,navy);
  for(const y of [.23,.307])hat.pipe([0,y,0],[0,y+.008,0],.132,gold);
  hat.oval(0,.264,.131,.032,.044,.009,gold);
  hat.finish();
  father.root.scaling.set(1.055,1.016,1.04);
  clerk.root.scaling.set(.985,1.061,1);
  const smooth=x=>{const u=sat(x);return u*u*(3-2*u)};
  function act(p,t,walking,travel,lean,nod,glance,reach,left,right){
    const contact={travel,lean,lookDown:nod,sway:.009*Math.sin(t*1.6)};
    if(reach>0){
      const matrix=p.root.computeWorldMatrix(true);
      for(const [side,dest] of [[-1,left],[1,right]]){
        if(!dest)continue;
        const local=V.Lerp(new V(side*.235,.78,.08),dest,reach);
        contact[side<0?'left':'right']=V.TransformCoordinates(local,matrix);
      }
    }
    poseGroundCrew(p,t,walking,false,contact);
    p.neck.rotation.y=glance+.037*Math.sin(t*1.32);
    p.neck.rotation.z=.025*Math.sin(t*.89);
  }
  return (time,story,near,delivered)=>{
    const phase=time%90;
    const post=sat(Math.min(phase-17,55-phase)/13);
    const visit=sat(Math.min(phase-51,89-phase)/12);
    const X=7.32-visit*13.82;
    postView.at[0]=X-.38;postView.eye[0]=X-.87;
    for(const node of [father.root,clerk.root])if(node.isEnabled()!==near)node.setEnabled(near);
    sheet.setEnabled(near&&(time<90||!!delivered)&&phase>=16&&phase<49);
    if(!near)return;
    const interval=(a,b,d=.75)=>smooth((phase-a)/d)*smooth((b-phase)/d);
    const hasPaper=time<90||delivered;
    const lift=hasPaper?interval(30.6,35.6):0,take=hasPaper?interval(32.4,48.5):0,read=hasPaper?interval(34,45.4,1.45):0;
    const check=interval(10,15)||interval(45.4,50.7);
    const meet=interval(28.6,43.7,1.45);
    const walk=interval(50.5,63.8)||interval(76.4,89.7);
    const toDoor=interval(62.5,77.4,1.22);
    const clerkYaw=2.93-1.36*interval(16.2,43.4,1.25)+1.78*interval(42,56,1.28);
    clerk.root.position.set(-8+14.49*post,.775,33.54);
    clerk.root.rotation.y=clerkYaw;
    father.root.position.set(X,.775,33.54);
    father.root.rotation.y=Math.PI+1.57*meet+1.57*interval(50.5,63.7)-1.57*interval(76.3,89.7)-Math.PI*toDoor;
    const nod=.11*Math.sin(phase*5)*interval(30,33);
    act(clerk,time,interval(16.6,30.45)||interval(41.7,55.55),phase<38?post*14.49:(2-post)*14.49,.05+.1*lift,.05+.3*lift+nod,.31*meet,
      lift,null,new V(.004,1.085,.391));
    const atWindow=toDoor*(story?.berth===null ? .38 : -.58);
    const lower=new V(-.012,1.14,.391);
    const reading=new V(.182,1.21,.335);
    const hand=V.Lerp(lower,reading,read);
    act(father,time,walk,13.82*(phase<69?visit:2-visit),.08+.094*read+.06*check,.08+.45*read+.51*check+atWindow,
      -.23*meet+.14*read+.18*check,Math.max(take,check),
      check?new V(.035,1.21,.268):V.Lerp(new V(-.26,.79,.09),new V(-.182,1.21,.335),read),
      check?new V(.08,1.17,.304):hand);
    if(!sheet.isEnabled())return;
    // The sheet stays in street space while the hands meet. Its centre
    // tracks the actual wrist transforms rather than snapping to a new parent.
    const wrist=p=>p.arms[1].hand.computeWorldMatrix(true).getTranslation().subtractInPlace(root.getAbsolutePosition());
    const blend=smooth((phase-33.55)/.76);
    const centre=V.Lerp(wrist(clerk),wrist(father),blend);
    const yaw=father.root.rotation.y;
    centre.x-=Math.cos(yaw)*.18*read;
    centre.z+=Math.sin(yaw)*.18*read;
    centre.y-=.107*(1-Math.max(lift,read));
    sheet.position.copyFrom(centre);
    sheet.rotation.set(.1+.29*read,Math.PI+(yaw-Math.PI)*read,.09*(1-read));
  };
}

export function buildPortAval(world){
  const B=BABYLON,{scene,channel}=world;
  const group=new B.TransformNode('Port-Aval',scene);
  const [x,z]=channel.toWorld([.94,50.34]);
  group.position.set(x,88,z);
  const generated=buildGeneratedIsland(scene,{seed:'Port-Aval',style:'industrial',
    radiusX:108,radiusZ:79,depth:93,topY:1.6,fractured:true,parent:group});
  makeSolid(generated.rock);makeSolid(generated.terrain);
  const root=node(group,'Floating graving dock',0,25,0);
  const dock=fittings(scene,root,'Port-Aval · quay');
  dock.box(0,-6,0,162,11.44,103,navy);
  dock.box(0,-17.84,0,154,12.28,95,steel);
  for(let i=-9;i<=9;i++){
    for(const s of [-1,1]){
      dock.box(i*8,-17.82,s*47.52,1,12.26,1.52,navy);
      dock.box(i*8+3,-14,s*47.56,4.2,1.46,.28,ink);
    }
  }
  dock.box(0,-.18,0,162.6,.36,103.6,'#718587');
  for(const s of [-1,1]){
    dock.box(0,-1.47,s*51.57,162,1.42,.4,ivory);
    dock.box(0,-3,s*51.57,162,.71,.46,red);
    for(let i=-13;i<=13;i++){
      const X=i*6;
      dock.box(X,-5.24,s*51.78,.59,10.36,.71,steel);
      dock.bar([X,-8.84,s*52],[X+5.88,-3.69,s*52],.249,steel);
      dock.box(X,.54,-20+s*4,2.4,1.07,1.6,rust);
    }
    dock.box(0,.29,-20+s*23,154,.56,.58,ink);
    for(let i=-25;i<=25;i++)dock.box(i*3,.05,-20+s*19,1.98,.095,.34,gold);
  }
  for(const X of [-71,-57,41,59,68]){
    for(let i=0;i<4;i++){
      dock.box(X,1.58,8+i*1.52,6,3.11,1.48,i%2?rust:sand);
      dock.box(X,1.69,8+i*1.52,6.11,.36,1.51,navy);
    }
  }
  makeSolid(dock.finish());
  sign(root,'PORT-AVAL',0,-4.75,-52.48,33,5.08);
  const cranes=[gantry(root,-42,1),gantry(root,28,2)];
  const postView={at:[6.94,1.99,33.5],eye:[6.45,2.37,30.77]};
  const vessel=mailShip(root),town=street(root),locals=regulars(root,postView);
  const cinema=garageCinema(root),visit=workersGallery(root);
  const people=['traveller','mechanic','porter','dispatch','traveller','mechanic','porter','traveller']
    .map((job,i)=>{
      const p=buildGroundCrew(root,'Quay watch '+i,i%4,job);
      // Below ~40 pixels a head and torso share a single silhouette.
      const far=p.far=node(root,'Distant walker '+i);
      const coat=[red,blue,navy,rust][i%4];
      const body=fittings(scene,far,'Street coat');
      const face=['#d19970','#a97457','#deb285','#c79168'][i%4];
      body.oval(0,1.202,0,.444,.535,.294,coat);
      body.oval(0,.964,0,.395,.41,.31,coat);
      body.oval(0,1.54,.013,.202,.257,.206,face);
      body.oval(0,1.644,0,.229,.109,.254,coat);
      body.oval(0,1.609,.094,.222,.035,.16,coat);
      body.oval(0,1.4,.026,.267,.082,.241,ivory);
      for(const side of [-1,1])body.oval(side*.182,1.27,0,.141,.227,.162,coat);
      body.finish();
      p.stride=[-1,1].map(side=>{
        const hip=node(far,'Stride',side*.096,.853,0),leg=fittings(scene,hip,'Work trousers');
        leg.pipe([0,.01,0],[0,-.766,0],.078,navy);
        leg.oval(0,-.779,.044,.154,.134,.284,ink);
        leg.oval(side*.134,.232,0,.118,.584,.132,coat);
        leg.oval(side*.134,-.076,.016,.085,.134,.096,face);
        leg.finish();return hip;
      });
      return p;
    });
  function update(time,camera){
    const life=channel.traffic?.life,story=life?.meridian;
    const t=life?Math.max(0,time-life.origin):time;
    const near=!camera||B.Vector3.DistanceSquared(group.position,camera)<385**2;
    const stalled=life?.press.backlog&&!life.press.stock;
    // The hoists park outboard before the hull moves under the beams.
    for(const crane of cranes)crane(t,story?.departure!=null||stalled);
    const hot=id=>{
      const h=life?.grid?.local?.address(id);
      return !h||life.grid.local.live(h);
    };
    vessel(t,story);town(t,story,hot('hotel'));
    const eye=root.getAbsolutePosition();
    const aroundCafe=near&&(!camera||(camera.x-eye.x)**2+(camera.z-eye.z-33)**2+(camera.y-eye.y)**2<105**2);
    locals(t,story,aroundCafe,life?.post.read);
    cinema(t,hot('cinema')?life?.aval:null,camera);
    const resident=visit(t,people[7].root,hot('homes'));
    people.forEach((p,i)=>{
      if(!near||i===7&&!resident){
        if(p.root.isEnabled())p.root.setEnabled(false);
        if(p.far.isEnabled())p.far.setEnabled(false);
        return;
      }
      let distance,walking;
      if(i===7){
        ({distance,walking}=resident);
      }else{
        const street=i<5,span=street?31:40,phase=(t+i*17.6)%(span*2+8);
        const back=phase>=span+4,leg=phase%(span+4);walking=leg<span;
        distance=Math.min(span,leg);
        p.root.position.set((street?-44+i*15:-64+(i-5)*42)+(back?span-distance:distance),
          street ? .78 : .02,street?29.31+i*.39:5.72+i*.1);
        p.root.rotation.y=(back?-1:1)*Math.PI/2+Math.PI*sat((leg-span)*1.6);
      }
      const distance2=camera?B.Vector3.DistanceSquared(camera,p.root.computeWorldMatrix(true).getTranslation()):0;
      const close=distance2<38**2;
      if(p.root.isEnabled()!==close)p.root.setEnabled(close);
      if(p.far.isEnabled()===close)p.far.setEnabled(!close);
      if(close)poseGroundCrew(p,t+i,Number(walking),!walking,{travel:distance});
      else{
        p.far.position.copyFrom(p.root.position);
        p.far.rotation.y=p.root.rotation.y;
        p.stride[0].rotation.x=walking ? .336*Math.cos(distance*2*Math.PI/strideLength-.19):0;
        p.stride[1].rotation.x=-p.stride[0].rotation.x;
      }
    });
  }
  const views={
    yard:{at:[0,14,-16],eye:[-104,59,-161]},
    slip:{at:[3,17,-20],eye:[-26,10,-49]},
    town:{at:[-3,16.3,35],eye:[-45,21,10]},
    cafe:{at:[5,3.24,33],eye:[11,3.05,24.9]},
    post:postView,
    cinema:{at:[-30,3.48,34],eye:[-27,3.97,22.4]},
    homes:{at:[31,6.6,34],eye:[24,7.44,14]},
    hotel:{at:[-8,6.35,36],eye:[-13,5,16]},
  };
  update(0,scene.activeCamera?.position);
  return {name:'Порт-Авал',biomeLabel:'Почтовая верфь',group,root,generated,radius:108,topY:25,views,update};
}
