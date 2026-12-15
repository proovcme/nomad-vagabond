import {HANGAR_FLEET_BAYS} from './hangarAirframes.js';
import {serviceRoom} from './serviceRooms.js';
import {shipCat} from './shipCat.js';
import {duty,tanks} from './shipService.js';
import {buildBridge} from './cruiserBridge.js';
import {buildPlant} from './cruiserPlant.js';
import {fittings,plaque} from '../props/shipInteriors.js';
import {galleries,deck,hangar,liftX,cargoX,cargoZ,wells} from './cruiserHull.js';
import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';

const ink='#152835', blue='#285264', steel='#507787', white='#f4e1b4', gold='#eba03e',
  red='#bd3926', amber='#ffce79', copper='#a65b36', oak='#8e563a';
const tau=Math.PI*2;

// All dimensions are local to the same datum as the walking deck. The
// lower rooms are an exhibition model, outside the playable volume.
export function buildSection(scene,ship,{stairs=false,walk=false}={}){
  const B=BABYLON;
  function node(name,parent){
    const n=new B.TransformNode(name,scene);n.parent=parent;return n;
  }
  const root=node('Longitudinal section',ship);
  // Room dimensions use the far lining as local zero. The cut face,
  // lift wells and hull all meet on the global centre plane, Z = 0.
  const equipment=fittings(scene,root,'Forepeak and mooring deck'),serviceMotions=[];
  for(const bay of [
    [-108,-99,-8.38,1.34,'water'],[-99,-90,-8.38,1.34,'chain'],
    [-90,-75,-8.38,-4.41,'pump'],[-90,-75,-4.41,1.34,'vent'],
    [-106,-94,1.34,4.71,'gear'],[-94,-86,1.34,4.38,'passage'],[-86,-75,1.34,3.86,'gear'],
    [71,82,-.76,2.94,'gear']
  ])serviceRoom(root,equipment,bay,serviceMotions);
  equipment.finish();
  const rooms=node('Inner half breadth',root);
  rooms.position.z=-6.14;
  let kit=fittings(scene,rooms,'Exposed frames');
  let {box,bar,pipe,hoop}=kit;
  // Inner lining follows the rise of the keel at both ends.
  const stations=[[-75,-8.95,3.8],[-57,-9.57,3.5],[48,-9.57,3],[53,-8.77,3],[61,-6.15,3],[71,-4.22,3],[82,-2.41,3]];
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
    if(y!==deck&&y!==hangar)box(x,y-.23,z/2+.065,b-a,.46,z-.13,blue);
    else{
      // The shell already supplies the entire deck. Only the exposed
      // fascia, behind the sawn edge and below the walking surface, is new.
      const lip=y-(y===deck?.28:.12);
      box(x,lip-.14,5.79,b-a-.1,.28,.36,ink);
      box(x,lip-.065,z+.052,b-a-.11,.062,.105,gold);
      return;
    }
    box(x,y-.24,z,b-a-.07,.42,.18,ink);
    box(x,y-.12,z+.08,b-a-.14,.139,.09,gold);
    for(let f=a+1;f<b;f+=2)box(f,y-.29,z+.11,.12,.17,.1,white);
  }
  const walls=new Map();
  function room(a,b,y,h,c){
    const x=(a+b)/2;
    floor(a,b,y);
    box(x,y+h/2,.435,b-a-.24,h-.08,.37,c);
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
      if(h>4&&a< -26){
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
  const sign=(text,x,y,w,z=6.01,parent=rooms)=>plaque(scene,parent,text,text,[x,y,z],0,w,.89);
  const teal='#328482', linen='#ffedc8';
  // The sealed forward spaces are continuous down to the lower deck.
  room(-75,-56,-8.51,12.25,steel);
  floor(-75,-63.27,3.8);floor(-60.73,-56,3.8);
  pipe([-62,-3.93,1],[-62,3.84,1],3.54,blue);
  for(const y of [-3.88,-1.12,1.66,3.44]){
    pipe([-62,y,1],[-62,y+.2,1],3.62,ink);
    hoop(-62,y+.24,1,7.23,.12,gold,'y');
  }
  for(let i=1;i<12;i++){
    const a=i*tau/24;
    box(-62+3.54*Math.cos(a),0,1+3.54*Math.sin(a),.105,7.5,.105,steel);
  }
  // Open shell and charge magazine below the forward barbette.
  // Left bay: vertical racks of 8-inch shells; right bay: cordite charge canisters.
  box(-69.1,-6.27,1.45,10.6,4.28,.16,ink);
  box(-58.4,-6.27,1.45,4.1,4.28,.16,ink);
  for(const yShelf of [-8.28,-6.28]){
    box(-69.1,yShelf,3.2,10.4,.14,3.1,steel);
    for(let sx=-73.8;sx<=-64.2;sx+=.86){
      pipe([sx,yShelf+.08,3.8],[sx,yShelf+1.04,3.8],.22,red);
      pipe([sx,yShelf+.26,3.8],[sx,yShelf+.42,3.8],.245,gold);
      pipe([sx,yShelf+1.04,3.8],[sx,yShelf+1.44,3.8],.17,linen);
      box(sx,yShelf+1.52,3.8,.16,.16,.16,linen);
    }
  }
  for(const yShelf of [-8.28,-6.92,-5.56]){
    box(-58.4,yShelf,3.2,3.9,.12,3.0,steel);
    for(const cx of [-59.5,-57.3]){
      pipe([cx-.72,yShelf+.44,3.8],[cx+.72,yShelf+.44,3.8],.24,linen);
      for(const dx of [-.42,0,.42])pipe([cx+dx-.06,yShelf+.44,3.8],[cx+dx+.06,yShelf+.44,3.8],.26,gold);
    }
  }
  // Overhead shell-handling monorail in the magazine
  box(-69.1,-4.34,3.8,10.2,.14,.18,gold);
  sign('ПОГРЕБ',-69.1,-4.95,5.2,5.88);
  floor(-75,-63.27,-3.92);floor(-60.73,-56,-3.92);
  const carriage=node('Exhibit platform',rooms);
  carriage.position.set(-62,-7.42,5.31);
  const tray=fittings(scene,carriage,'Travelling platform');
  tray.box(0,-.18,0,1.96,.29,1.31,ink);
  tray.box(0,-.018,0,1.89,.084,1.27,gold);
  for(const side of [-1,1]){
    tray.box(side*.86,-.18,.677,.13,.24,.062,white);
    box(-62+side*1.12,-.95,5.34,.14,14.25,.34,steel);
    box(-62+side*1.12,-.95,5.54,.069,14.22,.083,gold);
  }
  tray.finish();
  const cargo=node('Exhibit cargo',carriage);
  const prop=fittings(scene,cargo,'Painted cargo');
  prop.pipe([0,.045,0],[0,1.24,0],.412,'#b63c22');
  prop.pipe([0,.06,0],[0,.21,0],.43,gold);
  prop.pipe([0,1.22,0],[0,1.37,0],.42,white);
  prop.finish();
  const cap=B.MeshBuilder.CreateLathe('Painted crown',{
    shape:[[.41,1.37],[.36,1.54],[.22,1.77],[.09,1.87],[0,1.89]].map(([r,h])=>new B.Vector3(r,h,0)),tessellation:24
  },scene);
  cap.parent=cargo;cap.material=new B.StandardMaterial('Red lacquer',scene);
  cap.material.diffuseColor.set(.84,.16,.056);
  // Cutaway forward gun house (боевое отделение) inside the clipped turret shell
  box(-62,4.24,5.08,7.2,.2,1.85,steel);
  box(-62,4.34,5.96,7.1,.12,.14,gold);
  box(-62,5.88,4.16,6.8,3.1,.14,ink);
  // Trunnion cheek and elevating arc
  box(-64.25,5.15,5.12,.75,1.65,.62,blue);
  hoop(-63.4,5.35,5.28,1.05,.12,gold,'z');
  hoop(-62.9,4.95,5.48,.52,.07,white,'z');
  // Animated breech & hydraulic recoil cradle (aligned with exterior 8-inch barrels)
  const breech=node('Turret breech',rooms);
  breech.position.set(-64.25,6.04,5.31);
  const bk=fittings(scene,breech,'Breech and recoil cylinders');
  bk.pipe([1.25,0,0],[-1.55,0,0],.42,steel);
  bk.box(1.05,0,0,.55,1.02,.92,blue);
  bk.hoop(1.32,0,0,.94,.11,gold,'x');
  for(const dy of [.56,-.54]){
    bk.pipe([1.1,dy,.06],[-1.45,dy,.06],.16,blue);
    bk.pipe([1.35,dy,.06],[-1.65,dy,.06],.08,gold);
  }
  bk.finish();
  // Sliding breech block
  const breechBlock=node('Breech block',breech);
  const bb=fittings(scene,breechBlock,'Sliding breech block');
  bb.box(1.42,0,0,.28,.82,.72,gold);
  bb.box(1.52,0,.08,.1,.52,.14,red);
  bb.finish();
  // Rear rammer housing and telescoping rammer rod
  box(-59.1,6.04,5.25,.72,.78,.62,blue);
  hoop(-59.1,6.04,5.52,.44,.08,gold,'z');
  const rammer=node('Turret rammer',rooms);
  rammer.position.set(-59.1,6.04,5.31);
  const rm=fittings(scene,rammer,'Rammer rod');
  rm.pipe([0,0,0],[-1.95,0,0],.11,gold);
  rm.box(-2.0,0,0,.2,.44,.36,white);
  rm.finish();
  for(const s of [-1,1]){
    for(let i=0;i<16;i++)box(-62+s*1.12,-7.3+i*.82,5.607,.13,.116,.064,white);
  }
  const backdrop=fittings(scene,rooms,'Exhibit recess');
  backdrop.box(-62,-6.22,3.98,2.4,4.24,.39,ink);
  backdrop.finish();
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
    room(-41,-26.6,y,3.8,y< -1?'#ae7951':'#c8975e');
    box(-43.5,y+1.9,.63,4.92,3.62,.43,ink);
    floor(-46,-41,y,3.85);
    if(y< -1){
      stairs(-45.45,y,3.8);
      for(const x of [-39.42,-36.74,-34.06,-31.38,-28.7])bunk(x,y);
      locker(-27.19,y);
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
  room(27.1,41,-.92,3.8,'#88a79d');
  for(const x of [30,33,36])bunk(x,-.92,true);
  box(39,.45,2,2.2,2.74,1.4,white);
  box(39,.79,2.75,.41,1.56,.08,red);
  for(const s of [-1,1])box(39+s*.4925,.79,2.75,.575,.41,.08,red);
  sign('ЛАЗАРЕТ',34,2.46,6.45);
  room(41,52,-.92,3.8,copper);
  for(let j=0;j<8;j++)locker(42+j*1.24,-.92);
  room(35,52,-5.37,4.45,blue);
  const tank=tanks(root,43.5,-5.32,16.76,4.25);
  for(const [a,b,c,text] of [[27.1,35,teal,'ПРЕСНАЯ ВОДА']]){
    room(a,b,-5.37,4.45,blue);
    // Integral tanks: swash bulkheads, floors, vents and a separate
    // service main. Only the near skin is removed at the cut.
    const level=-3.24;
    const w=b-a;
    box((a+b)/2,(-5.34+level)/2,2.74,w-.41,level+5.34,3.32,c);
    for(let j=0;j<4;j++){
      const x=a+(j+.5)*w/4;
      const l=x-w/8+.15,r=x+w/8-.15;
      for(const h of [-4.5,-3.29,-2.06]){
        bar([l,h-.76,4.58],[r,h+.61,4.58],.065,steel);
        box(x,h-.76,4.66,r-l,.078,.18,ink);
      }
      box(x,level+.04,4.42,r-l,.08,.105,'#8be2cc');
      for(let k=0;k<4;k++)box(l+.25,level-.11-.26*k,4.45,k%2?.13:.24,.036,.044,white);
      if(j<3){
        box(x+w/8,-3.13,3.04,.18,4.18,3.77,steel);
        box(x+w/8,-3.13,4.99,.27,4.18,.09,ink);
        for(let k=0;k<6;k++)pipe([x+w/8,-5.03+.74*k,5.03],[x+w/8,-5.03+.74*k,5.09],.057,white);
      }
    }
    for(const x of [a+.74,b-.74]){
      pipe([x,-5.11,5.17],[x,-1.82,5.17],.129,copper);
      for(const y of [-4.87,-3.64,-2.19])pipe([x,y,5.17],[x,y+.114,5.17],.195,gold);
      box(x,-5.11,5.17,.53,.26,.56,ink);
      hoop(x,-2.73,5.37,.64,.082,red,'z');
      for(const s of [-1,1])bar([x-.21,-2.73+s*.21,5.37],[x+.21,-2.73-s*.21,5.37],.032,white);
    }
    pipe([a+.74,-1.82,5.17],[b-.74,-1.82,5.17],.129,copper);
    sign(text,(a+b)/2,-1.41,6.42);
  }
  floor(27.1,52,-8.52);
  for(const [a,b,y] of [[52,61,-5.36],[61,71,-3.57],[71,82,-1.84]]){
    room(a,b,y,2.89-y,blue);
    floor(a,b,-.87);
    for(let x=a+1.35;x<b-1;x+=2.26){
      for(let j=0;j<Math.floor((-.87-y)/1.82);j++)crate(kit,x,y+j*1.82,3,1.81);
      if(a<71&&x<b-3)crate(kit,x,-.87,3.83,1.72);
    }
  }
  sign('ПРОВИЗИЯ',66,2.17,7.34);
  // Unequal room lengths on the longitudinal profile of S-511-4.
  const plantWalls=[-26.6,-12.05,.35,14.9,27.1];
  ship.sectionLines.plant=plantWalls;
  const plantBays=plantWalls.slice(1).map((b,i)=>[plantWalls[i],b]);
  const plant=node('Steam plant',rooms), engineering=buildPlant(scene,plant,rooms.position.z);
  plant.position.x=-.66;
  plant.scaling.x=.994;
  for(const [a,b] of plantBays){
    room(a,b,-8.52,8.64,'#29404a');
    room(a,b,.12,2.94,blue);
    for(const h of [2.13,2.43])pipe([a,h,1.31],[b,h,1.31],.105,h>2.2?red:gold);
  }
  // Cut edge of the inner bottom. The floors follow the rise towards the
  // stern. The lightening holes are inset dark discs on the transverse webs.
  const beds=[[-75,-8.51],[48,-8.52],[52,-7.95],[61,-5.36],[71,-3.57],[82,-1.84]];
  for(let i=1;i<beds.length;i++){
    const [a,y]=beds[i-1],[b,h]=beds[i],length=b-a;
    const at=x=>y+(h-y)*(x-a)/length;
    const section=(x,v)=>[x,at(x)+v,5.51];
    bar(section(a,-.736),section(b,-.736),.267,steel);
    bar(section(a,-.978),section(b,-.978),.063,'#93392a');
    for(let j=0;j<length;j++){
      const x=a+j+.5;
      box(x-.46,at(x-.46)-.728,5.81,.063,.52,.059,ink);
      pipe([x,at(x)-.727,5.765],[x,at(x)-.727,5.806],.161,ink);
    }
  }
  // The aft double bottom rises under the stepped hold. Continue each
  // transverse floor from the underside of the shelves to the inner skin.
  for(const [a,b,y,top] of [[48,52,-8.52,-7.95],[52,61,-7.95,-5.36],[61,71,-5.36,-3.57],[71,82,-3.57,-1.84]]){
    const base=x=>y+(top-y)*(x-a)/(b-a);
    for(let x=a+.26;x<b;x+=.5){
      const h=top-base(x);
      if(h<.08)continue;
      if(a===52)continue; // stern tubes pass through the afterpeak
      box(x,top-.46-h/2,2.84,.5,h,5.04,blue);
      if(Math.floor(x*2)%4===0)box(x,top-.46-h/2,5.44,.09,h,.14,steel);
    }
    bar([a,y-.46,5.62],[b,top-.46,5.62],.066,ink);
  }
  // Deckhead girders, web brackets, riveted flanges and service passages.
  function girder(a,b,y,z){
    box((a+b)/2,y,z,b-a,.24,.21,steel);
    box((a+b)/2,y-.151,z,b-a,.062,.36,ink);
    for(let x=a+.23;x<b-.1;x+=.64)pipe([x,y,z+.101],[x,y,z+.137],.049,white);
    for(let x=a+.53;x<b-.68;x+=1.46)if(y<8||Math.abs(x-4*Math.round(x/4))>.24)box(x,y-.22,z-.72,.069,.18,1.3,steel);
  }
  girder(-56,-41,2.77,5.8);
  girder(-41,-33.5,2.72,5.8);
  girder(-20.5,82,2.72,5.8);
  for(const [a,b] of [[-41,-33.5],[-20.5,21.9],[26.1,84.8]])girder(a,b,9.18,5.81);
  for(const y of [-1.52,-5.32])girder(-41,-26.6,y,5.76);
  for(const [a,b] of plantBays){
    // Watertight access door, dogs, wheel, cable racks and ventilation trunk.
    const x=a+3.03;
    box(x,1.28,1.03,1.32,2.3,.21,ink);
    box(x,1.26,1.19,1.1,2.08,.14,steel);
    hoop(x,1.23,1.41,.56,.052,red,'z');
    for(const d of [-1,1]){
      bar([x-.19,1.23+d*.19,1.41],[x+.19,1.23-d*.19,1.41],.027,white);
      for(const h of [.46,1.26,1.97])box(x+d*.53,h,1.32,.19,.085,.081,gold);
    }
    pipe([a,2.19,2.17],[b,2.19,2.17],.239,steel);
    for(let j=0;j<6;j++){
      const px=a+.7+2.21*j;
      hoop(px,2.19,2.17,.49,.038,white);
      if(j===1)continue;
      box(px,1.33,1.51,.086,1.29,.21,ink);
      for(const h of [.96,1.12,1.28])box(px,h,1.84,.086,.055,.83,ink);
    }
    for(const h of [1.035,1.195,1.355])pipe([a+4.43,h,1.88],[b-.08,h,1.88],.055,h>1.3?gold:copper);
    for(const h of [.27,.43])pipe([a,h,4.96],[b,h,4.96],.054,blue);
    for(let j=0;j<5;j++)box(a+.85+j*2.83,.29,4.96,.093,.37,.229,steel);
    box(a+8.8,.86,2.86,3.98,1.48,1.07,blue);
    for(let j=0;j<5;j++){
      box(a+7.25+j*.77,.86,3.43,.689,1.31,.102,steel);
      for(const h of [1.09,1.18,1.27])box(a+7.25+j*.77,h,3.5,.4,.043,.05,ink);
      box(a+7.03+j*.77,.69,3.51,.074,.21,.062,white);
    }
  }
  for(const [a,b] of [[-41,-33.5],[-20.5,85]])floor(a,b,hangar);
  for(const [a,b] of [[-42,-33.5],[-20.5,86.8]])floor(a,b,deck);
  for(const [f,[lo,hi]] of walls){
    box(f,(lo+hi)/2,3,.21,hi-lo-.1,5.6,blue);
    box(f,(lo+hi)/2,5.83,.15,hi-lo-.17,.18,white);
  }
  // Keep the rear lining, floors and frames inside the narrowing forward
  // bilge. The near face of the longitudinal section stays on the centreline.
  const lining=kit.finish();
  const vertices=lining.getVerticesData('position');
  for(let i=0;i<vertices.length;i+=3){
    const x=vertices[i],y=vertices[i+1];
    if(x>=-52||y>4)continue;
    const depth=Math.min(6.6,3.54+(x+75)*.133);
    const z=vertices[i+2]+rooms.position.z;
    if(z<0)vertices[i+2]=z*depth/6.6-rooms.position.z;
  }
  lining.setVerticesData('position',vertices);
  kit=fittings(scene,root,'Hangar framing');
  ({box,bar,pipe,hoop}=kit);
  // Recessed hangar, including two moving platforms and clear openings.

  // Narrow travelling crane rails and triangular knees below the hangar roof.
  for(const z of [-6.47,-.37]){
    for(const [a,b] of [[-41,-33.5],[-20.5,21.9],[26.1,84]]){
      box((a+b)/2,8.13,z,b-a,.24,.31,ink);
      box((a+b)/2,8.292,z,b-a+.11,.084,.4,gold);
      for(let x=a+.5;x<b;x+=2)box(x,8.13,z+.16,.17,.22,.038,white);
    }
  }
  for(const x of stairs?[41,64]:[-7,41,64]){
    box(x,8.5,-3.54,1.06,.37,7.04,steel);
    box(x,8.11,-1.32,1.24,.49,1.15,gold);
    for(const s of [-1,1])pipe([x+s*.22,7.99,-1.36],[x,6.69,-1.36],.029,ink);
    hoop(x,6.47,-1.36,.4,.077,red,'z');
  }
  for(let x=78;x<=82.5;x+=2.21){
    crate(kit,x,hangar,-3.88,1.81);
    if(x>79)crate(kit,x,hangar+1.81,-3.88,1.81);
  }
  for(const [x,w] of [[-38,6.83],[8,6.51],[60,9.81]]){
    box(x,hangar+1,-2.4,w*.69,.21,1.17,oak);
    for(const s of [-1,1])box(x+s*w*.31,hangar+.445,-2.4,.15,.9,1.05,ink);
  }
  box(21.3,6.31,-8.71,126.6,6,.22,ink);
  for(let x=-40;x<85;x+=4){
    box(x,6.36,-8.42,.25,6,.42,steel);
    box(x+1.87,7.42,-8.46,3.32,1.27,.13,blue);
    box(x+1.87,7.78,-8.34,3.22,.42,.1,'#93b7b9');
    if((x> -34&&x< -20)||(x>20&&x<28))continue;
    // Leave clear openings in the cut face at the six parking positions.
    if(!HANGAR_FLEET_BAYS.some(bay=>Math.abs(x-bay.x)<5.2)){
      box(x,6.36,-.18,.16,6,.21,steel);
      bar([x,7.58,-.18],[x+1.5,9.26,-.18],.082,gold);
    }
    // Trim the transverse beams at the edge of the companionway.
    if(stairs&&x>=-5&&x<=6)box(x,9.07,-1.2,.24,.31,14.5,steel);
    else box(x,9.07,0,.24,.31,16.9,steel);
    box(x,8.86,-2,.48,.12,2.14,amber);
  }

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
  const lift=platform('Freight lift',cargoX,hangar,cargoZ,4.08,3.1);
  // Reeving stays attached to the car through its full stroke. The upper
  // sheave turns by cable travel / pitch radius in either direction.
  const cables=[];
  for(const [car,w,d] of [[elevator,12.88,11.56],[lift,4.08,3.1]]){
    for(const s of [-1,1])for(const side of [-1,1]){
      const x=car.position.x+s*(w/2-.23),z=car.position.z+side*(d/2+.116);
      const sheave=node('Lift sheave',root);
      sheave.position.set(x,deck-.46,z);
      const wheel=fittings(scene,sheave,'Rope drum');
      wheel.pipe([0,0,-.116],[0,0,.116],.265,ink);
      wheel.hoop(0,0,.124,.51,.061,gold,'z');
      for(const u of [-1,1])wheel.bar([-.16,u*.16,.144],[.16,-u*.16,.144],.032,steel);
      wheel.finish();
      const rope=node('Suspension cable',root);
      rope.position.set(x+s*.246,deck-.46,z);
      const c=fittings(scene,rope,'Hoist wire');
      c.pipe([0,-1,0],[0,0,0],.033,ink);c.finish();
      const bracket=fittings(scene,car,'Lift bracket');
      bracket.box(x-car.position.x,-.49,z-car.position.z,.61,.116,.51,blue);
      bracket.finish();
      cables.push(()=>{
        rope.scaling.y=deck-car.position.y+.03;
        sheave.rotation.z=s*(car.position.y-hangar)/.246;
      });
    }
  }
  kit.finish();
  const cat=shipCat(root,'cruiser',7.4,hangar+.04,-.48);
  const crew=[];
  for(const [x,y,z,job] of [[-37,-.92,5,'porter'],[-31,-.92,4.7,'mechanic'],[-43,-4.72,3,'dispatch'],
    [-13,hangar,5,'mechanic'],[23,hangar,5,'marshal'],[60,-.87,5,'porter'],[37,hangar,5,'mechanic']]){
    const person=buildGroundCrew(rooms,'Section hand '+x,Math.abs(x)%4,job);
    person.root.position.set(x,y,z);person.root.rotation.y=x%2?1:-1;crew.push(person);
  }
  const bridge=buildBridge(scene,root,engineering.cycle,galleries);
  let elapsed=0;
  return {root,cat,tank,bridge,plant,engineering,carriage,cargo,breech,breechBlock,rammer,elevator,lift,raised:true,up:false,update(dt,still,step=dt){
    const move=(mesh,up)=>{
      const shift=(up?deck:hangar)-mesh.position.y;
      const end=Math.min(mesh.position.y-hangar,deck-mesh.position.y);
      const speed=Math.min(2.84,Math.sqrt(Math.max(0,end)*5+.09));
      mesh.position.y+=Math.sign(shift)*Math.min(Math.abs(shift),still?10:dt*speed);
    };
    move(elevator,this.raised);move(lift,this.up);
    for(const follow of cables)follow();
    engineering.update(step);
    bridge.update(still?0:step);
    elapsed+=step;for(const spin of serviceMotions)spin(elapsed);tank.update(step);cat.update(still?0:elapsed);
    if(!still)crew.forEach((p,i)=>{
      if(i===0&&walk)duty(p,-39.67,-35.36,elapsed+1.24);
      else if(i===3)duty(p,-17,-8,elapsed);
      else if(i===6)duty(p,32,41,elapsed+5);
      else poseGroundCrew(p,elapsed+i,0,i%2===0);
    });
  }};
}
