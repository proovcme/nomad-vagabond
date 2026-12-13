import {fittings,plaque} from '../props/shipInteriors.js';
import {deck,hangar,liftX,cargoX,wells} from './cruiserHull.js';
import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';

const ink='#152835', blue='#285264', steel='#507787', white='#f4e1b4', gold='#eba03e',
  red='#bd3926', amber='#ffce79', copper='#a65b36', oak='#8e563a';
const tau=Math.PI*2;

// All dimensions are local to the same datum as the walking deck. The
// lower rooms are an exhibition model, outside the playable volume.
export function buildSection(scene,ship){
  const B=BABYLON;
  function node(name,parent){
    const n=new B.TransformNode(name,scene);n.parent=parent;return n;
  }
  const root=node('Longitudinal section',ship);
  const kit=fittings(scene,root,'Exposed frames');
  const {box,bar,pipe,hoop}=kit;
  // Inner lining follows the rise of the keel at both ends.
  const stations=[[-88,-8.78,4.52],[-79,-8.95,3.8],[-57,-9.57,3.5],[48,-9.57,3],[53,-8.77,3],[61,-6.15,3],[71,-4.22,3],[84,-2.04,3]];
  for(let i=1;i<stations.length;i++){
    const [a,k,h]=stations[i-1],[b,l,j]=stations[i];
    for(let x=a;x<b;x++){
      const t=(x+.5-a)/(b-a),bottom=k+(l-k)*t,top=Math.min(h+(j-h)*t,x>=-56?2.91:3.24);
      box(x+.5,(bottom+top)/2,-.12,1,top-bottom,.42,ink);
      if(x%3===0)box(x+.5,(bottom+top)/2,.2,.17,top-bottom-.19,.42,steel);
    }
    for(const y of [.23,.7])pipe([a,k+y,1],[b,l+y,1],.18,y>.4?copper:gold);
  }
  function floor(a,b,y,z=5.75){
    const x=(a+b)/2;
    if(y!==deck&&y!==hangar)box(x,y-.23,z/2,b-a,.46,z,blue);
    else{
      // The shell already supplies the entire deck. Only the exposed
      // fascia, behind the sawn edge and below the walking surface, is new.
      const lip=y-(y===deck?.28:.12);
      box(x,lip-.14,(z+4.32)/2,b-a-.1,.28,z-4.32,ink);
      box(x,lip-.065,z+.052,b-a-.11,.062,.105,gold);
      return;
    }
    box(x,y-.24,z,b-a-.07,.42,.18,ink);
    box(x,y-.12,z+.13,b-a-.14,.139,.12,gold);
    for(let f=a+1;f<b;f+=2)box(f,y-.29,z+.11,.12,.17,.1,white);
  }
  const walls=new Map();
  function room(a,b,y,h,c){
    const x=(a+b)/2;
    floor(a,b,y);
    box(x,y+h/2,.45,b-a-.24,h-.08,.32,c);
    box(x,y+.52,.7,b-a,1,.28,blue);
    for(const f of [a,b]){
      const span=walls.get(f)||[Infinity,-Infinity];
      walls.set(f,[Math.min(y,span[0]),Math.max(y+h,span[1])]);
      bar([f,y+h-1,5.55],[f+(f===a?1:-1),y+h,5.55],.08,gold);
    }
    for(let f=a+1.6;f<b-.6;f+=3.2){
      box(f,y+h/2,.83,.11,h,.18,steel);
      box(f,y+h-.36,3.8,1.56,.22,.93,ink);
      box(f,y+h-.52,4,1.22,.13,.69,amber);
      if(h>4){
        pipe([f,y+h-1.6,.89],[f,y+h-1.6,1],.48,ink);
        hoop(f,y+h-1.6,1.03,.86,.084,gold,'z');
      }
    }
  }
  function stairs(x,y,h){
    const n=Math.ceil(h/.3);
    for(const z of [4.02,5.42]){
      for(const u of [0,1.08])bar([x,y+u,z],[x+h,y+h+u,z],.067,u?gold:steel);
      for(let j=0;j<=4;j++)pipe([x+h*j/4,y+h*j/4,z],[x+h*j/4,y+h*j/4+1.08,z],.044,white);
    }
    for(let i=0;i<n;i++)box(x+(i+.5)*h/n,y+i*h/n,4.72,h/n,.12,1.47,oak);
  }
  function crate(parts,x,y,z,size){
    parts.box(x,y+size/2,z,size,size-.06,size,oak);
    for(const u of [-.42,.42]){
      parts.box(x+u*size,y+size/2,z,size*.1,size,size*1.04,gold);
      parts.box(x,y+(.5+u)*size,z+size*.535,size*.96,.082*size,.076,white);
    }
    parts.bar([x-.38*size,y+.1*size,z+.54*size],[x+.38*size,y+.9*size,z+.54*size],.05*size,gold);
  }
  const sign=(text,x,y,w,z=6.01,parent=root)=>plaque(scene,parent,text,text,[x,y,z],0,w,.89);
  const teal='#328482', linen='#ffedc8';
  // The flaring forepeak is a closed compartment at the cut plane.
  for(let i=0;i<16;i++){
    const x=-90.5+i;
    box(x,2.43,3.98,1,3.56,1.01,steel);
    box(x,-1.61,3.98,1,4.52,1.01,blue);
    box(x,-6.285,3.98,1,4.83,1.01,'#8b3931');
    box(x,-2.16,4.51,.1,12.58,.11,ink);
  }
  for(const y of [-8.44,-3.93,.62,4.08]){
    box(-83,y,4.63,16,.14,.24,gold);
    if(y<4)for(let i=0;i<4;i++)bar([-90.81+4*i,y,4.64],[-87.22+4*i,y+(y>0?3.46:4.54),4.64],.084,steel);
  }
  // The sealed forward spaces are continuous down to the lower deck.
  room(-75,-56,-8.51,12.25,steel);
  floor(-75,-56,3.8);
  pipe([-62,-3.93,1],[-62,3.84,1],3.54,blue);
  for(const y of [-3.88,-1.12,1.66,3.44]){
    pipe([-62,y,1],[-62,y+.2,1],3.62,ink);
    hoop(-62,y+.24,1,7.23,.12,gold,'y');
  }
  for(let i=1;i<12;i++){
    const a=i*tau/24;
    box(-62+3.54*Math.cos(a),0,1+3.54*Math.sin(a),.105,7.5,.105,steel);
  }
  for(const x of [-70.1,-61.03]){
    box(x,-6.27,3,8.94,4.29,5.25,blue);
    for(const y of [-7.98,-4.58])box(x,y,5.65,8.8,.14,.12,red);
    for(let i=-4;i<=4;i++)box(x+i,-6.27,5.69,.062,4.17,.08,steel);
    sign('ПОГРЕБ',x,-6.23,5.82);
  }
  floor(-75,-56,-3.92);
  for(const y of [-3.92,-.1]){
    if(y< -1)floor(-75,-66,y+3.82,3.79);stairs(-71.6,y,3.82);
    for(let j=0;j<3;j++)crate(kit,-73.72,y+1.02*j,2.54,1);
  }
  // Two mess decks, galley and accommodation.
  function bunk(x,y,hospital=false){
    for(const dx of [-1.17,1.17])for(const z of [2.8,4.14])
      pipe([x+dx,y,z],[x+dx,y+(hospital?1.14:2.86),z],.052,ink);
    for(const u of hospital?[.56]:[.39,1.31,2.23]){
      box(x,y+u,3.5,2.43,.16,1.48,ink);
      box(x,y+u+.14,3.5,2.36,.16,1.41,linen);
      box(x+.4,y+u+.25,3.5,1.54,.18,1.48,hospital?teal:u===1.31?blue:red);
      box(x-.86,y+u+.31,3.5,.51,.23,1.2,white);
      box(x+.91,y+u+.22,3.5,.094,.27,1.51,amber);
      for(const h of [0,.45])bar([x-1.21,y+u+h,4.31],[x-.78,y+u+h,4.31],.04,gold);
    }
  }
  function locker(x,y){
    box(x,y+1.23,2,1.04,2.46,1.21,blue);
    for(let i=0;i<4;i++)box(x,y+1.91+.1*i,2.62,.55,.04,.06,white);
    box(x-.32,y+1.12,2.64,.08,.28,.08,gold);
  }
  // An opaque service bay ends the foredeck. Keep the companionway
  // between this partition and the entire accommodation block.
  // Show the cut face of the stepped deck, without a second top plate.
  box(-47.51,4.39,4.24,10.64,2.18,.12,blue);
  box(-47.51,5.51,4.34,10.62,.11,.14,gold);
  for(let i=0;i<5;i++)box(-51.77+2.13*i,4.43,4.35,.105,2.02,.16,steel);
  room(-56,-46,-8.52,11.44,blue);
  for(let i=0;i<5;i++){
    const x=-55+2*i;
    box(x,-2.79,3.21,1.93,11.16,4.1,i%2?steel:blue);
    box(x,-2.83,5.34,.08,11.22,.13,ink);
  }
  for(const y of [-7.93,-4.73,-.93,2.38]){
    box(-51,y,5.44,9.79,.21,.17,ink);
    box(-51,y+.055,5.56,9.77,.061,.084,gold);
  }
  for(const y of [-8.52,-4.72,-.92]){
    room(-41,-26,y,3.8,y< -1?'#ae7951':'#c8975e');
    box(-43.5,y+1.9,.63,4.92,3.62,.43,ink);
    floor(-46,-41,y,3.85);
    if(y< -1){
      stairs(-45.45,y,3.8);
      for(const x of [-39.42,-36.74,-34.06,-31.38,-28.7])bunk(x,y);
      locker(-26.84,y);
    }
  }
  sign('КУБРИКИ',-33.5,-4.83,6.12);
  for(const x of [-38.83,-34.94]){
    box(x,-.05,3,3.55,.18,1.73,white);
    for(const dx of [-1.3,1.3])box(x+dx,-.53,3,.13,.78,1.54,oak);
    for(const z of [1.77,4.23]){
      box(x,-.44,z,3.57,.14,.56,red);
      for(const d of [-1,1])box(x+d,-.69,z,.19,.46,.39,ink);
    }
    for(const dx of [-1,0,1]){
      pipe([x+dx,.04,3.36],[x+dx,.11,3.36],.31,linen);
      pipe([x+dx+.36,.04,2.92],[x+dx+.36,.34,2.92],.115,teal);
    }
  }
  sign('СТОЛОВАЯ',-36.94,2.47,6.28);
  box(-32.8,.74,2.19,.18,3.31,3.54,blue);
  box(-32.8,.74,4,.2,3.31,.1,gold);
  for(const x of [-31.08,-28]){
    box(x,-.33,2.7,2.89,1.18,1.87,ink);
    box(x,-.26,3.67,1.89,.57,.11,copper);
    pipe([x,.26,2.7],[x,1.09,2.7],.65,copper);
    pipe([x,1.09,2.7],[x,1.22,2.7],.71,white);
    pipe([x,2.03,2.7],[x,2.97,2.7],.35,steel);
    box(x,1.94,2.7,2.62,.29,1.84,blue);
  }
  sign('КАМБУЗ',-29.54,2.47,5.56);
  // Aft sick bay, service spaces and separate liquid stores.
  room(28,41,-.92,3.8,'#88a79d');
  for(const x of [30,33,36])bunk(x,-.92,true);
  box(39,.45,2,2.2,2.74,1.4,white);
  box(39,.79,2.75,.41,1.56,.08,red);
  for(const s of [-1,1])box(39+s*.4925,.79,2.75,.575,.41,.08,red);
  sign('ЛАЗАРЕТ',34,2.46,6.45);
  room(41,52,-.92,3.8,copper);
  for(let j=0;j<8;j++)locker(42+j*1.24,-.92);
  for(const [a,b,c,text] of [[28,41,teal,'ПРЕСНАЯ ВОДА'],[41,52,'#b55d32','ТОПЛИВО']]){
    room(a,b,-8.52,7.6,blue);
    const n=2,d=(b-a)/n;
    for(let j=0;j<n;j++){
      const x=a+(j+.5)*d;
      pipe([x,-5,1],[x,-5,5],2.47,c);
      for(const z of [1.5,4.5,5.04])hoop(x,-5,z,4.88,.18,z===5.04?gold:ink,'z');
      pipe([x,-5,5],[x,-5,5.25],.89,steel);
      hoop(x,-5,5.26,1.68,.16,white,'z');
      for(let i=0;i<8;i++){
        const angle=i*tau/8;
        pipe([x+.69*Math.cos(angle),-5+.69*Math.sin(angle),5.24],[x+.69*Math.cos(angle),-5+.69*Math.sin(angle),5.38],.068,ink);
      }
      box(x,-7.90,3,4.02,1.1,4.24,ink);
      pipe([x,-2.61,3],[x,-1.68,3],.29,white);
    }
    pipe([a,-1.68,3],[b,-1.68,3],.29,c);
    sign(text,(a+b)/2,-1.41,8.22);
  }
  for(const [a,b,y] of [[52,61,-5.36],[61,71,-3.57],[71,82,-1.84]]){
    room(a,b,y,2.89-y,blue);
    floor(a,b,-.87);
    for(let x=a+1.35;x<b-1;x+=2.26){
      for(let j=0;j<Math.floor((-.87-y)/1.82);j++)crate(kit,x,y+j*1.82,3,1.81);
      if(x<b-3)crate(kit,x,-.87,3.83,1.72);
    }
  }
  sign('ПРОВИЗИЯ',66,2.17,7.34);
  // Alternating boiler and engine rooms. Branches curve outboard
  // under the hangar, then rise alongside it within a common casing.
  const plant=node('Steam plant',root), machinery=fittings(scene,plant,'Machinery');
  const rotors=[], ducts=[];
  for(let i=0;i<4;i++){
    const a=-26+i*13.5,x=a+6.75;
    room(a,a+13.5,-8.52,8.64,'#29404a');
    room(a,a+13.5,.12,2.94,blue);
    for(const h of [.72,1.32,1.92])pipe([a,h,4],[a+13.5,h,4],.15,h===1.32?red:gold);
    const m=machinery;
    m.box(x,-8.135,3.12,12.81,.61,5.34,ink);
    m.box(x,-7.75,3.12,12.67,.16,5.32,white);
    if(!(i%2)){
      sign('КОТЕЛЬНАЯ  '+(i/2+1),x,-.55,8.37,6.1,plant);
      for(const f of [x-2.95,x+2.95]){
        m.pipe([f,-5.06,.5],[f,-5.06,5.05],2.54,'#803f2c');
        m.hoop(f,-5.06,5.07,5,.25,gold,'z');
        for(const v of [-1,0,1]){
          m.pipe([f+v*1.37,-5.59,5.04],[f+v*1.37,-5.59,5.25],.6,ink);
          m.hoop(f+v*1.37,-5.59,5.29,1.04,.14,red,'z');
        }
        m.pipe([f,-3.8,5],[f,-3.8,5.24],.58,white);
        m.bar([f,-3.8,5.27],[f+.28,-3.49,5.27],.058,ink);
        m.pipe([f,-3.15,2],[f,-1.6,2],.78,copper);
        m.pipe([f,-1.65,2],[x,-1.65,2],.73,copper);
      }
      const end=i?.65:-3.88;
      const path=[[x,-1.65,2],[x,-1.65,-5.5],[x,-1.41,-7.45],[x,.1,-9.41],
        [x,2.8,-10.64],[x,4.94,-10.64],[x+(end-x)*.14,6.96,-10.64],
        [end+(x-end)*.17,8.09,-10.64],[end,9.25,-10.64],[end,11.44,-10.64]];
      const tube=B.MeshBuilder.CreateTube('Uptake',{path:path.map(p=>B.Vector3.FromArray(p)),radius:1.04,tessellation:20},scene);
      tube.material=new B.StandardMaterial('Hot copper',scene);
      tube.material.diffuseColor.set(.58,.184,.04);tube.parent=plant;
      for(let j=1;j<path.length;j++){
        const q=B.Vector3.FromArray(path[j]),p=B.Vector3.FromArray(path[j-1]);
        m.pipe(B.Vector3.Lerp(p,q,.8).asArray(),B.Vector3.Lerp(p,q,.86).asArray(),1.1,gold);
      }
      ducts.push(tube);
    }else{
      sign('МАШИНЫ  '+((i+1)/2),x,-.55,7.28,6.1,plant);
      for(const f of [x-3.55,x,x+3.55]){
        m.pipe([f,-7.73,2.6],[f,-2.96,2.6],1.6,teal);
        for(const h of [-7.53,-6.22,-3.71,-3.19])m.pipe([f,h,2.6],[f,h+.16,2.6],1.69,h===-3.71?gold:ink);
        m.pipe([f,-3.13,2.6],[f,-1.75,2.6],.35,white);
        for(const s of [-1,1])m.pipe([f+s*.92,-7.63,4],[f+s*.92,-3.4,4],.086,gold);
      }
      m.pipe([a,-1.75,2.6],[a+13.5,-1.75,2.6],.37,white);
      const wheel=node('Generator '+i,plant);wheel.position.set(x,-5.05,4.89);
      const w=fittings(scene,wheel,'Generator rotor');
      for(const d of [4.71,4.21])w.hoop(0,0,0,d,.29,d>4.5?gold:ink,'z');
      for(let j=0;j<8;j++){
        const angle=tau*j/8;
        w.bar([.48*Math.cos(angle),.48*Math.sin(angle),0],[2.25*Math.cos(angle),2.25*Math.sin(angle),0],.17,j?red:white);
      }
      w.pipe([0,0,-1.81],[0,0,.42],.59,copper);
      w.hoop(0,0,.42,1.1,.14,white,'z');
      w.finish();rotors.push(wheel);
    }
  }
  machinery.finish();
  // Recessed hangar, including two moving platforms and clear openings.
  floor(-41,-33.5,hangar);floor(-20.5,85,hangar);
  // Narrow travelling crane rails and triangular knees below the hangar roof.
  for(const z of [-6.47,5.87]){
    for(const [a,b] of [[-41,-33.5],[-20.5,21.9],[26.1,84]]){
      box((a+b)/2,8.13,z,b-a,.24,.31,ink);
      box((a+b)/2,8.292,z,b-a+.11,.084,.4,gold);
      for(let x=a+.5;x<b;x+=2)box(x,8.13,z+.16,.17,.22,.038,white);
    }
  }
  for(const x of [-7,32,72]){
    box(x,8.5,-.3,1.06,.37,12.88,steel);
    box(x,8.11,4.9,1.24,.49,1.15,gold);
    for(const s of [-1,1])pipe([x+s*.22,7.99,4.96],[x,6.69,4.96],.029,ink);
    hoop(x,6.47,4.96,.4,.077,red,'z');
  }
  for(let x=69;x<=81;x+=2.21){
    crate(kit,x,hangar,1.55,1.81);
    if(x>74)crate(kit,x,hangar+1.81,1.55,1.81);
  }
  for(const [x,w] of [[-38,6.83],[8,6.51],[51,9.81]]){
    box(x,hangar+1,2.4,w*.69,.21,1.17,oak);
    for(const s of [-1,1])box(x+s*w*.31,hangar+.445,2.4,.15,.9,1.05,ink);
  }
  box(21.3,6.31,-8.71,126.6,6,.22,ink);
  for(let x=-40;x<85;x+=4){
    box(x,6.36,-8.42,.25,6,.42,steel);
    box(x+1.87,7.42,-8.46,3.32,1.27,.13,blue);
    box(x+1.87,7.78,-8.34,3.22,.42,.1,'#93b7b9');
    if((x> -34&&x< -20)||(x>20&&x<28))continue;
    box(x,6.36,5.68,.16,6,.21,steel);
    bar([x,7.58,5.68],[x+1.5,9.26,5.68],.082,gold);
    box(x,9.07,0,.24,.31,16.9,steel);
    box(x,8.86,2,.48,.12,2.14,amber);
  }
  for(const [a,b] of [[-42,-33.5],[-20.5,21.9],[26.1,86.8]])floor(a,b,deck);
  for(const [x,w,z,d] of wells){
    for(const s of [-1,1])for(const t of [-1,1])box(x+w*s/2,6.47,z+t*(d/2+.24),.078,6.28,.092,gold);
  }
  function platform(name,x,y,z,w,d){
    const lift=node(name,root);lift.position.set(x,y,z);
    const p=fittings(scene,lift,name+' car');
    p.box(0,-.315,0,w,.41,d,red);
    p.box(0,-.055,0,w,.11,d,steel);
    for(const s of [-1,1])p.box(s*(w/2-.16),.021,0,.21,.042,d-.04,gold);
    if(name==='Freight lift'){crate(p,-.95,0,.14,1.28);crate(p,.32,0,-.43,1.08)}
    p.finish();return lift;
  }
  const elevator=platform('Aircraft elevator',liftX,deck,0,12.88,11.56);
  const lift=platform('Freight lift',cargoX,hangar,7.7,4.08,3.1);
  // Adjacent rooms share one bulkhead, even when deck heights differ.
  for(const [f,[lo,hi]] of walls){
    box(f,(lo+hi)/2,3,.21,hi-lo-.1,5.6,blue);
    box(f,(lo+hi)/2,5.83,.15,hi-lo-.17,.18,white);
  }
  kit.finish();
  const crew=[];
  for(const [x,y,z,job] of [[-37,-.92,5,'porter'],[-31,-.92,4.7,'mechanic'],[-43,-4.72,3,'dispatch'],
    [-13,hangar,5,'mechanic'],[23,hangar,5,'marshal'],[60,-.87,5,'porter'],[37,hangar,5,'mechanic']]){
    const person=buildGroundCrew(root,'Section hand '+x,Math.abs(x)%4,job);
    person.root.position.set(x,y,z);person.root.rotation.y=x%2?1:-1;crew.push(person);
  }
  let elapsed=0;
  return {root,plant,elevator,lift,raised:true,up:false,update(dt,power,still){
    const move=(mesh,up)=>{
      const shift=(up?deck:hangar)-mesh.position.y;
      mesh.position.y+=Math.sign(shift)*Math.min(Math.abs(shift),still?10:dt*2.39);
    };
    move(elevator,this.raised);move(lift,this.up);
    for(const r of rotors)r.rotation.z+=dt*power*3.47;
    for(const t of ducts)t.material.emissiveColor.set(power*.36,power*.052,0);
    elapsed+=dt;
    if(!still)crew.forEach((p,i)=>poseGroundCrew(p,elapsed+i,0,i%2===0));
  }};
}
