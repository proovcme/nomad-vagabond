import {fittings,plaque} from './shipInteriors.js';
import {mountServiceEnsign} from './serviceEnsign.js';
import {part} from '../shore/machines.js';
import {buildGroundCrew,poseGroundCrew} from './groundCrew.js';
import {craft,Watch} from '../park/serviceFleet.js';

const dark='#102c3b',blue='#22526a',sea='#237f82',red='#bc412a',amber='#ec9935',ivory='#ffedc5',
  steel='#6d929c',silver='#c5d5ce',black='#172329',wood='#925634',light='#ffcd68';
const PI=Math.PI, sides=[-1,1];
const batch=(root,name)=>fittings(root.getScene(),root,name);

// Lofts between actual transverse stations. Port and starboard meet along
// the centre plane. Remove the near half without clipping other traffic.
function shell(root,stations,power,bands){
  const scene=root.getScene(),B=BABYLON;
  const pos=[],col=[],indices=[],normals=[];
  const shape=v=>Math.sign(v)*Math.abs(v)**power;
  const point=([x,y,w,h],j)=>{
    const a=PI*j/24;
    return [x,y+h*shape(Math.cos(a)),w*shape(Math.sin(a))];
  };
  for(let j=0;j<24;j++){
    const c=B.Color3.FromHexString(bands(j)).toLinearSpace().asArray();
    const start=pos.length/3;
    for(const row of stations){
      pos.push(...point(row,j),...point(row,j+1));
      col.push(...c,1,...c,1);
      const i=pos.length/3-2;
      if(i>start)indices.push(i-2,i-1,i,i,i-1,i+1);
    }
  }
  B.VertexData.ComputeNormals(pos,indices,normals);
  const mesh=new B.Mesh('Half plating',scene);
  const data=new B.VertexData();
  data.positions=pos;data.normals=normals;data.indices=indices;data.colors=col;
  data.applyToMesh(mesh);
  mesh.parent=root;mesh.isPickable=false;
  const m=mesh.material=new B.StandardMaterial('Painted skin',scene);
  m.backFaceCulling=false;m.twoSidedLighting=true;m.specularColor.set(.12,.12,.12);
  return point;
}
function rail(d,x,end,y,z){
  const n=Math.ceil((end-x)/2.2);
  for(let i=0;i<=n;i++)d.box(x+(end-x)*i/n,y+.47,z,.057,.96,.057,blue);
  for(const h of [.48,.96])d.pipe([x,y+h,z],[end,y+h,z],.037,h>.5?ivory:steel);
}
function glazing(d,x,y,z,n){
  for(let k=0;k<n;k++){
    const a=x+(k-(n-1)/2)*.94;
    d.box(a,y,z,.82,.81,.083,blue);
    d.box(a,y,z+Math.sign(z)*.046,.69,.66,.05,dark);
    d.box(a,y+.23,z+Math.sign(z)*.078,.62,.045,.02,steel);
  }
}
function rotor(parent,x,y,z,r,axis,animate,field='spin',dir=1){
  const hub=part(parent,'Propeller',x,y,z),d=batch(hub,'Screw blades');
  if(axis==='y')hub.rotation.z=PI/2;
  const turn=part(hub,'Rotating shaft'),f=batch(turn,'Variable pitch');
  d.pipe([-.32,0,0],[.32,0,0],.16*r,blue);d.finish();
  f.pipe([-.37,0,0],[.38,0,0],.118*r,amber);
  for(let i=0;i<3;i++){
    const a=i*PI*2/3,b=t=>[t*.16,Math.cos(a)*t*r,Math.sin(a)*t*r];
    f.bar(b(.09),b(.89),r*.072,black);
    f.bar(b(.89),b(.99),r*.073,amber);
  }
  f.finish();animate.push(s=>{if(!hub.shaft)turn.rotation.x=s[field]*dir});
  return {mesh:hub,turn,dir,get shaft(){return hub.shaft},set shaft(q){hub.shaft=q}};
}
function motor(d,x,y,z,n){
  const w=n*.52;
  d.box(x,y+.22,z,w+.25,.44,1.31,blue);
  for(let i=0;i<n;i++){
    const a=x+(i-(n-1)/2)*.52;
    d.pipe([a,y+.43,z],[a,y+1.3,z],.242,sea);
    d.box(a,y+1.31,z,.46,.17,.71,red);
    d.pipe([a,y+1.38,z],[a,y+1.58,z],.072,steel);
    d.pipe([a,y+1.19,z+.27],[a,y+.4,z+.55],.037,amber);
    d.oval(a,y+.24,z+.64,.23,.23,.13,steel);
  }
  d.pipe([x-w/2,y+1.56,z],[x+w/2,y+1.56,z],.092,steel);
}
function dial(d,x,y,z){
  d.pipe([x,y,z],[x,y,z+.095],.155,amber);
  d.pipe([x,y,z+.095],[x,y,z+.11],.132,ivory);
  for(let i=0;i<9;i++){
    const a=i*PI*.195-.86;
    d.box(x+.107*Math.cos(a),y+.107*Math.sin(a),z+.12,.015,.022,.012,dark);
  }
}
function consolePost(parent,id,x,y,animate){
  const post=part(parent,'Manifold',x,y,-.55),d=batch(post,'Gauge board');
  d.box(0,.086,-.36,3.8,.17,2.4,wood);
  d.box(-.61,.91,0,.88,1.7,.67,blue);
  d.box(-.61,1.38,.36,.83,.57,.11,black);
  dial(d,-.82,1.4,.42);dial(d,-.42,1.4,.42);
  d.pipe([-.61,1.73,0],[-.61,2.35,0],.083,red);
  d.pipe([-.13,1.3,.22],[.19,1.3,.22],.078,amber);
  for(let i=0;i<4;i++){
    d.box(-.88+.18*i,.88,.36,.117,.127,.1,i%2?red:ivory);
    d.pipe([-.93+i*.21,.19,.4],[-.93+i*.21,.68,.4],.045,i%2?amber:steel);
  }
  const pointer=part(post,'Indicator',-.82,1.4,.557),needle=batch(pointer,'Pressure');
  needle.box(0,.046,0,.016,.105,.017,red);needle.finish();
  const helm=part(post,'Valve wheel',.17,1.3,.22),w=batch(helm,'Wheel');
  w.hoop(0,0,0,.58,.041,red);
  for(let i=0;i<6;i++)w.pipe([0,0,0],[0,.28*Math.cos(i*PI/3),.28*Math.sin(i*PI/3)],.017,amber);
  w.finish();d.finish();
  const names={surcouf:'Анри',airship:'Адель',tanker:'Эмиль',submarine:'Леон'};
  const p=buildGroundCrew(post,names[id],id==='airship'?0:2,id==='tanker'?'fuel':'mechanic');
  p.root.position.set(.66,.177,.22);p.root.rotation.y=-PI/2;
  const V=BABYLON.Vector3;
  animate.push(s=>{
    if(!parent.isEnabled())return;
    const value=id==='airship'?s.rear:s.flow;
    helm.rotation.x=.84*value;
    pointer.rotation.z=-1.52*value;
    const m=helm.computeWorldMatrix(true);
    const grip=sign=>V.TransformCoordinates(new V(.02,.132,sign*.256),m);
    poseGroundCrew(p,s.time,0,false,{left:grip(-1),right:grip(1),lean:.10,lookDown:.1+.12*Math.sin(s.time)});
  });
}
function cistern(parent,x,y,w,h,c,animate,reverse=false){
  const body=part(parent,'Liquid',x,y,-1.06),tank=batch(body,'Level');
  tank.box(0,.5,0,w,1,1.91,c);tank.box(0,.988,0,w,.024,1.94,c===amber?light:silver);tank.finish();
  animate.push(s=>body.scaling.y=Math.max(.002,h*s.volume/80*(reverse?1-s.level:s.level)));
}
function tubeHull(id,root,side,inside,animate){
  const oil=id==='tanker',l=oil?39:27,r=oil?3.4:2.55,b=oil?6:2.85;
  const rows=(oil?[[ -1,.006,.42,.67],[-.96,.21,.78,.26],[-.85,.68,.98,.03],[-.69,.99,1,0],[.65,1,1,0],[.84,.85,.96,.04],[.97,.45,.73,.23],[1,.01,.48,.42]]
    :[[-1,.01,.01,0],[-.981,.41,.42,0],[-.92,.78,.77,0],[-.78,.98,.97,0],[-.62,1,1,0],[.45,1,1,0],[.69,.87,.86,0],[.86,.52,.52,0],[.98,.17,.16,0],[1,.09,.09,0]])
    .map(([t,w,h,y])=>[t*l,y*r,w*b,h*r]);
  const point=shell(side,rows,oil?.43:.94,j=>j<4?wood:j<6?ivory:j<8?sea:j<14?dark:j===14?ivory:red);
  const far=part(root,'Port');far.scaling.z=-1;
  side.getChildMeshes()[0].clone('Far plating',far);
  const d=batch(root,'Deck equipment'),f=batch(inside,'Section frames'),near=batch(side,'Removable rails');
  for(let i=1;i<rows.length;i++){
    for(const j of [0,24])f.bar(point(rows[i-1],j),point(rows[i],j),.093,amber);
  }
  const x0=oil?-29:-20,end=oil?30:18;
  f.box(0,-r+.58,-.92,end-x0,.18,2,steel);
  for(let x=x0;x<=end;x+=oil?2:1.55){
    f.box(x,0,-1.78,.11,r*1.76,.14,blue);
    f.box(x,r-.4,-.79,.11,.21,1.69,steel);
    f.box(x,-r+.48,-.81,.12,.24,1.76,blue);
  }
  const floor=-r+.72;
  for(const x of oil?[-29,-22,-12,-2.5,2.5,12,22,32]:[-20,-15,-9,-3,3,9,16]){
    f.box(x,.02,-.87,.17,2*r-.43,1.92,ivory);
    f.box(x,0,.105,.14,2*r-.41,.06,amber);
  }
  for(const x of oil?[-17,-7.25,7.25,17]:[-17.5,-12]){
    const width=oil?9.12:x===-17.5?4.7:5.7,h=oil?5.3:3.37;
    cistern(inside,x,floor,width,h,oil?amber:sea,animate,x>0);
    for(let i=0;i<10;i++)f.box(x-width/2+.24,floor+.26+i*h/10,.017,i%5?.21:.39,.046,.078,ivory);
    f.pipe([x+.42,floor+.21,.02],[x+.42,r,.02],.085,steel);
    f.bar([x-width*.47,floor+h,.01],[x+width*.47,floor+h,.01],.041,blue);
  }
  for(const y of [r-.2,floor+.17])f.pipe([x0,y,.034],[oil?22:14,y,.034],.064,y>0?red:blue);

  f.box(0,-1.33,-.77,5,.11,1.75,steel);
  for(let k=0;k<8;k++)f.box(1.65,-1.05+k*.4,-.53,.61,.077,.46,wood);
  for(const x of [1.32,1.98])f.pipe([x,-1.27,-.55],[x,2.55,-.55],.035,amber);
  const fly=part(inside,'Pump',-.4,oil?-2:-1.52,-.13),g=batch(fly,'Impeller');
  g.hoop(0,0,0,oil?.85:.41,.087,red,'z');
  for(let k=0;k<6;k++)g.bar([0,0,0],[.41*Math.cos(k*PI/3),.41*Math.sin(k*PI/3),0],.041,amber);
  g.finish();animate.push(s=>fly.rotation.z=s.aux);
  if(oil){
    for(const x of [-32,30]){
      d.box(x,3.72,0,9,.67,6.52,blue);
      d.box(x,4.14,0,9.33,.16,6.71,ivory);
      for(const z of [-1.6,1.6])d.pipe([x,4.17,z],[x,5.04,z],.46,red);
    }
    for(const s of sides){
      const deck=s>0?near:d;
      rail(deck,-28,28,r,s*4.68);
      for(let j=0;j<2;j++)deck.pipe([-27,r+.24+j*.33,s*2.35],[26,r+.24+j*.33,s*2.35],.146,j?steel:red);
      for(let x=-26;x<=26;x+=4){
        deck.box(x,r+.42,s*2.35,.116,.84,.83,blue);
        deck.pipe([x,r+.32,s*2.35],[x,r+.32,s*4.06],.113,steel);
        deck.hoop(x,r+.91,s*3.4,.61,.076,red,'y');
        deck.pipe([x,r+.29,s*3.4],[x,r+.91,s*3.4],.052,dark);
      }
      for(const x of [-20,21]){
        const z=s*8.46;
        deck.hoop(x,-.45,z,5.18,.19,blue,'y');
        for(const k of sides)deck.bar([x+2.6*k,1.5,s*5.2],[x,-.45,z],.17,steel);
        (root.emergencyFans??=[]).push(rotor(s>0?side:root,x,-.45,z,2.45,'y',animate,'spin',s));
      }
    }
    for(const x of [-17,-7,7,17]){
      d.pipe([x,r,0],[x,r+.39,0],1.27,steel);
      d.pipe([x,r+.39,0],[x,r+.55,0],1.11,red);
    }
    d.box(0,5.1,0,55,.22,1.48,steel);
    for(let x=-25;x<27;x+=4)d.box(x,4.21,0,.19,1.72,.24,blue);
    rail(d,-26,26,5.2,.7);
    for(const [x,w,n] of [[-2,9,3],[28,10,2]])for(let i=0;i<n;i++){
      const y=4.64+i*2.45,span=8-i*.81;
      d.box(x,y,0,w,2.43,span,ivory);
      d.box(x,y+1.21,0,w+.54,.19,span+.56,i===n-1?red:blue);
      for(const s of sides)glazing(d,x,y+.31,s*span/2,8);
    }
    d.pipe([30,8.32,0],[31,14,0],1.52,red);
    d.pipe([30.69,12.28,0],[30.85,13.2,0],1.544,ivory);
    d.pipe([30.85,13.2,0],[31,14,0],1.55,black);
    for(const x of [-24,21]){
      d.pipe([x,3.41,0],[x,15,0],.155,amber);
      d.pipe([x,13,-2.5],[x,13,2.5],.1,blue);
      for(const s of sides)d.bar([x,14.7,0],[x+4*s,3.52,s*3.66],.028,dark);
    }
    motor(f,25,-1.07,-.77,8);
    f.box(26,-1.19,-.71,7,.21,1.52,wood);
  }else{
    d.rounded(-1,2.46,0,38,.51,1.68,blue);
    d.rounded(-.4,3.93,0,7,2.89,2.24,sea);
    d.rounded(-.9,5.42,0,6.6,.24,2.49,ivory);
    d.rounded(-1.6,5.86,0,4,.78,2.18,blue);
    for(const s of sides){
      glazing(d,-1.1,4.72,s*1.12,4);
      d.box(21,0,s*1.89,3.01,.22,3.31,blue,.16*s);
      d.box(-18,1,s*2.99,2.43,.17,2.72,steel,-s*.2);
      rail(s>0?near:d,-14,12,2.72,s*.82);
    }
    const scope=part(root,'Retractable periscope',-1,5.62),p=batch(scope,'Periscope optics');
    p.pipe([0,-3.11,0],[0,3.48,0],.117,steel);
    p.pipe([0,3.47,0],[-.43,3.47,0],.157,dark);p.finish();
    animate.push(s=>scope.position.y=5.62-Math.min(2.94,s.depth*.19));
    d.pipe([.54,5.37,0],[.54,7.24,0],.15,black);
    d.box(23,.22,0,2.5,4.36,.26,blue);
    for(let i=0;i<8;i++){
      const x=-8.5+i*.67;
      f.box(x,-1.13,-.67,.56,1.23,1,dark);
      f.box(x,-.57,-.67,.56,.14,1.04,amber);
      f.pipe([x,-.51,-.47],[x,-.31,-.47],.082,red);
    }
    f.box(-6,-.19,-.66,5.85,.14,1.4,steel);
    motor(f,5.9,-1.21,-.78,8);
    for(let i=0;i<3;i++){
      f.box(-6,.29+i*.63,-.72,4.6,.19,1.17,wood);
      f.box(-6,.45+i*.63,-.72,4.5,.15,1.13,ivory);
      f.oval(-7.65,.59+i*.63,-.74,.71,.22,.85,silver);
    }
  }
  const sx=oil?29:12;
  f.pipe([sx-1,-.38,-.46],[sx+2,-.38,-.46],1.03,sea);
  for(let i=0;i<8;i++)f.hoop(sx-.81+i*.37,-.38,-.46,2.05,.094,i===7?amber:blue);
  f.pipe([sx+2,-.38,-.46],[l-.34,0,0],.147,steel);
  rotor(root,l+.28,0,0,oil?2.16:1.51,'x',animate);
  near.finish();d.finish();f.finish();
}
function rigid(root,side,inside,animate){
  const stations=[[-64,.02],[-63,3.8],[-60,7],[-55,9],[-46,10.8],[-36,11.67],[-24,12],[-12,12],[0,11.9],[12,11.52],[23,10.82],[34,9.34],[44,7.41],[53,5.12],[61,2.38],[64,.14]];
  const rows=stations.map(([x,r])=>[x,0,r,r]);
  const point=shell(side,rows,1,j=>j===10||j===16?amber:j>16?blue:j===14||j===15?sea:j%4===0?ivory:silver);
  const far=part(root,'Far envelope');far.scaling.z=-1;
  side.getChildMeshes()[0].clone('Far fabric',far);
  const d=batch(root,'Keel and empennage'),frame=batch(inside,'Duralumin rings'),skin=batch(side,'Seams');
  for(let i=1;i<rows.length;i++){
    const a=rows[i-1],b=rows[i];
    for(let j=0;j<=24;j+=3)skin.bar(point(a,j),point(b,j),.047,steel);
    if(i===1||i===rows.length-1)continue;
    for(let k=0;k<24;k++)skin.bar(point(b,k),point(b,k+1),.064,steel);
    const x=b[0],r=b[2];
    frame.box(x,0,0,.24,r*2,.24,blue);
    for(const s of sides){
      frame.bar([a[0],s*a[2],0],[x,s*r,0],.118,amber);
      frame.bar([a[0],s*(a[2]-.7),0],[x,s*(r-.7),0],.074,blue);
    }
    for(let k=0;k<10;k++){
      const y=(k/5-1)*r;
      frame.bar([x-.38,y,0],[x+.38,y+r*.2,0],.065,steel);
      frame.bar([x+.38,y,0],[x-.38,y+r*.2,0],.065,steel);
    }
    if(i>=4&&i<=13){
      const h=Math.min(a[2],r)-.73,w=x-a[0]-.38,m=(x+a[0])/2;
      frame.oval(m,0,-1.7,w,h*1.93,Math.min(w,h)*.79,i%2?'#8cb7ba':'#a7c7bc');
      frame.pipe([m,-h+.55,-.84],[m,-r+.17,-.84],.104,red);
      frame.bar([a[0],-a[2]+.82,.18],[x,r-.82,.18],.055,blue);
      frame.bar([a[0],a[2]-.82,.18],[x,-r+.82,.18],.055,blue);
    }
  }
  for(const s of sides){
    d.bar([42,0,0],[58,0,s*13],.47,blue);
    for(let i=0;i<18;i++){
      const x=41+i*1.07,h=5+i*.48;
      d.box(x,s*h/2,0,1.08,h,.48,i>14?red:i>11?ivory:sea);
      d.box(x,0,s*h/2,1.08,.38,h,i>14?red:sea);
    }
    for(let i=0;i<5;i++)d.bar([44+i*3,0,s*6],[55,s*10,0],.036,blue);
  }
  d.rounded(-2,-11.43,0,57,.41,1.89,blue);
  d.box(-32,-12.15,-1.21,9,3.07,.27,sea);
  d.rounded(-32,-13.59,0,10,.37,2.73,blue);
  skin.box(-32,-12.11,1.21,9,2.92,.21,ivory);
  glazing(skin,-32,-12.24,1.34,8);
  for(const x of [-36.45,-27.55])d.box(x,-12.32,0,.24,2.34,2.44,sea);

  for(const [x,y,z] of [[7,-10.7,9],[7,-10.7,-9],[31,-11.7,0]]){
    const mount=z>0?side:root;
    const gondola=batch(mount,'Twin Condors');
    for(const s of sides){
      for(const k of sides)gondola.bar([x+3*s,y+.71,z],[x+k*4,y+4.4,z*.66],.128,blue);
      rotor(root,x+5.25*s,y,z,2.33,'x',animate,s>0?'aux':'spin',s);
      d.pipe([x+3.4*s,y,z],[x+5.28*s,y,z],.141,steel);
    }
    gondola.rounded(x,y,z,9.46,1.71,2.12,sea);
    gondola.rounded(x,y+.9,z,9.24,.19,2.24,ivory);
    glazing(gondola,x,y+.09,z+1.077,7);
    gondola.finish();
    if(z>0){
      frame.box(x,y-.88,z,9.4,.15,2.02,blue);
      for(const s of sides)motor(frame,x+s*2.35,y-.74,z,7);
      frame.pipe([x-4.9,y,z],[x+4.9,y,z],.096,amber);
      frame.box(x,y+.96,z,8.6,.12,2.11,steel);
    }
  }
  d.finish();frame.finish();skin.finish();
  if(!(root.getScene().getEngine() instanceof BABYLON.NullEngine))
    plaque(root.getScene(),side,'Postal livery','POSTE    •    09',[-9,.78,12.05],0,25,3,blue);
}

function surcouf(root,side,inside,animate){
  const rows=[[-55,.36,.07,2],[-52,.5,1.31,3.55],[-44,.4,3.38,4],[-31,0,4.42,4.36],[-20,0,4.5,4.4],[19,0,4.5,4.4],[34,0,3.98,4.09],[44,0,2.77,3.07],[51,0,1.19,1.42],[55,0,.09,.38]];
  const point=shell(side,rows,.83,j=>j<4?steel:j<11?blue:j===11?ivory:j<16?dark:'#8c392b');
  const far=part(root,'Port');far.scaling.z=-1;
  side.getChildMeshes()[0].clone('Far plating',far);
  const d=batch(root,'Surcouf deck'),f=batch(inside,'Pressure hull'),n=batch(side,'Kiosk plating');
  d.rounded(-3,4.42,0,84,.34,4.36,steel);
  d.rounded(-2,4.67,0,78,.17,3.64,wood);
  for(const s of sides){
    const deck=s>0?n:d;
    for(let i=0;i<38;i++)deck.box(-39+i*2.07,4.29,s*2.2,1.18,.15,.11,dark);
    rail(deck,-41,-16,4.61,s*1.99);rail(deck,28,37,4.61,s*1.99);
    for(const x of [-39,43])d.box(x,.4,4.1*s,4.7,.32,5.67,blue,s*.21);
    d.bar([38,-1,s*2.41],[48,-1,s*2.68],.17,steel);
    rotor(root,48,-1,s*2.68,1.73,'x',animate,'spin',s);
  }
  d.oval(50,.14,0,5.1,7.16,.41,blue);
  for(const s of sides){
    const deck=s>0?n:d;
    for(const x of [-36,-32,-28,-24,36]){
      deck.pipe([x,4.61,s*1.11],[x,5.13,s*1.11],.19,dark);
      deck.pipe([x,5.12,s*1.11],[x,5.21,s*1.11],.27,steel);
    }
    for(let i=0;i<20;i++)deck.pipe([-21+i*2.17,2.31,s*3.89],[-21+i*2.17,2.31,s*4.05],.174,dark);
    for(let i=0;i<7;i++)deck.box(-3.33+i*.47,7.95,s*2.05,.29,.45,.06,dark);
    for(const x of [-39,39])deck.bar([x,4.76,s*1.25],[0,13.07,0],.022,dark);
  }
  d.rounded(-.35,7.1,0,9.3,4.78,4.06,blue);
  d.rounded(-.78,9.66,0,10.48,.46,4.26,ivory);
  d.rounded(-1.48,10.44,0,6.55,1.23,3.64,sea);
  d.rounded(-1.1,11.21,0,5.39,.38,3.71,steel);
  for(const s of sides)glazing(d,-1.45,10.51,s*1.83,5);
  for(const x of [-2.4,-1.05,.51,1.5]){
    const y=x===.51?16.1:14.2;
    d.pipe([x,10,0],[x,y,0],.148,steel);
    d.pipe([x,y,0],[x-.4,y,0],.15,dark);
  }
  d.pipe([-8,4.72,0],[-8,5.94,0],3.32,dark);
  d.rounded(-8,7.22,0,7.48,2.73,6.1,blue);
  d.rounded(-8,8.65,0,7.24,.19,5.92,steel);
  for(const s of sides){
    d.pipe([-10,7.36,s*.94],[-14,7.63,s*.94],.397,dark);
    d.pipe([-14,7.63,s*.94],[-21,8.12,s*.94],.229,steel);
    d.bore([-21,8.12,s*.94],[-21.45,8.15,s*.94],.251,steel,.108);
  }
  // An axial, removable half-cylinder. Door leaves slide clear of both floats.
  for(let i=0;i<24;i++){
    const a=PI*(i+.5)/12,y=6.85+2.17*Math.cos(a),z=2.17*Math.sin(a);
    (z>0?n:d).pipe([3.32,y,z],[16.29,y,z],.298,blue);
  }
  for(const x of [4,16.3])d.hoop(x,6.85,0,4.51,.23,steel);
  for(const s of sides){
    const door=part(root,'Hangar shutter',16.65,6.85,0),e=batch(door,'Steel leaf');
    for(let i=0;i<14;i++){
      const y=(i-6.5)*.303,w=Math.sqrt(4.5-y*y);
      e.box(0,y,s*w/2,.27,.31,w,sea);
    }
    e.box(.17,0,s*.14,.12,3.81,.12,amber);e.finish();
    animate.push(a=>door.position.z=s*2.4*Math.min(1,a.level/.13));
    d.box(15,4.84,s*.63,20,.13,.099,steel);
  }
  const carriage=part(root,'Hangar trolley',10,4.96),cart=batch(carriage,'Cradle');
  cart.box(0,.09,0,5.82,.17,1.56,red);
  for(const x of [-2.4,2.4])for(const s of sides)cart.pipe([x,0,s*.48],[x,0,s*.8],.145,dark);
  cart.finish();
  const crane=part(root,'Aircraft crane',33,4.72),arm=batch(crane,'Lattice jib');
  arm.pipe([0,0,0],[0,6.8,0],.39,blue);
  for(const s of sides){
    arm.bar([0,2.61,s*.54],[-10,7,s*.17],.14,amber);
    arm.bar([0,6.68,0],[-10,7,s*.17],.059,steel);
  }
  arm.finish();
  const wire=part(crane,'Wire',-10,7),c=batch(wire,'Falls');c.pipe([0,0,0],[0,-1,0],.041,dark);c.finish();
  const plane=part(root,'Besson MB.411'),p=batch(plane,'Scout floatplane');
  for(const s of sides)p.bar([0,2.31,0],[s*1.09,1.81,0],.028,dark);
  p.oval(0,1.56,0,7.79,.96,.93,silver);
  p.oval(-.48,.32,0,6.42,.49,.59,sea);
  p.pipe([-3.8,1.54,0],[-2.86,1.54,0],.47,blue);
  p.bar([-3.93,.44,0],[-3.93,2.66,0],.073,wood);
  p.oval(3.21,2.06,0,1.14,1.67,.14,red);
  p.oval(3,1.69,0,1.6,.15,2.38,silver);
  for(const x of [-1,.44]){
    p.oval(x,2.01,0,1.05,.49,.71,dark);
    p.bar([x,.53,0],[x,1.42,0],.081,blue);
  }
  for(const s of sides){
    const wing=part(plane,'Folding wing',-1.6,2.39,s*.39),w=batch(wing,'Fabric');
    w.oval(0,0,s*2.76,1.75,.195,5.86,ivory);
    w.oval(0,0,s*5.18,1.34,.212,.72,red);
    w.bar([0,0,s*3.86],[0,-1.39,s*3.86],.047,blue);
    w.oval(0,-1.4,s*3.86,1.29,.29,.26,sea);w.finish();
    p.bar([-1.98,1.74,s*.21],[-1.59,2.4,s*.39],.071,dark);
    animate.push(a=>wing.rotation.y=s*PI/2*(1-fraction(a.level,.48,.64)));
  }
  p.finish();
  const fraction=(v,a,b)=>{const u=Math.max(0,Math.min(1,(v-a)/(b-a)));return u*u*(3-2*u)};
  animate.push(a=>{
    const v=a.level,lift=fraction(v,.64,.76),turn=PI/2*fraction(v,.76,.91);
    carriage.position.x=10+13*fraction(v,.13,.48);
    crane.rotation.y=turn;
    plane.position.set(carriage.position.x+10*(1-Math.cos(turn)),5.16+2.64*lift-6.8*fraction(v,.91,1),10*Math.sin(turn));
    plane.rotation.y=turn;
    wire.scaling.y=11.72-plane.position.y-2.31;
    wire.setEnabled(v>=.48);
  });
  for(let i=1;i<rows.length;i++)for(const j of [0,24])f.bar(point(rows[i-1],j),point(rows[i],j),.12,amber);
  for(const x of [-43,-32,-21,-13,-4,4,14,32,41])f.box(x,0,-1.08,.24,7.36,2.22,steel);
  for(const y of [-3.3,-1.41,1.35,3.44])f.box(0,y,-.97,84,.18,2.12,steel);
  for(const s of sides){
    for(let i=0;i<5;i++)f.pipe([s*33,1.05+i*.46,-.44],[s*40,1.05+i*.46,-.44],.191,amber);
    for(let i=0;i<13;i++)f.box(s*(5+i*1.21),-2.33,-.64,1.09,1.45,1.35,i%2?sea:blue);
  }
  for(const x of [-29,-25,-19,-15,6,10])for(const y of [-.88,.18,1.94,2.97]){
    f.box(x,y,-.72,3.37,.24,1.34,wood);f.box(x,y+.21,-.72,3.26,.19,1.26,ivory);
    f.oval(x+.99,y+.4,-.79,.77,.24,.92,silver);
  }
  f.pipe([-8,1.42,-.75],[-8,4.43,-.75],1.61,sea);
  for(const x of [18,26])motor(f,x,-1.32,-.78,12);
  for(const x of [-37,37])f.pipe([x-3.8,-.4,-1],[x+3.8,-.4,-1],1.11,sea);
  d.finish();f.finish();n.finish();
}

export function serviceCraft(scene,id,parent=null){
  const root=new BABYLON.TransformNode(craft[id].name,scene);
  root.parent=parent;
  const panel=part(root,'Inspection shell'),interior=part(root,'Compartments');
  const animate=[];
  // Keep the crew rig out of the distant traffic until first inspection.
  let manned=false;
  const inside=interior;
  if(id==='airship')rigid(root,panel,inside,animate);
  else if(id==='surcouf')surcouf(root,panel,inside,animate);
  else tubeHull(id,root,panel,inside,animate);
  if(id==='surcouf'||id==='tanker'){
    const mast=id==='surcouf'?[.51,15.92,0]:[21,14.95,0];
    mountServiceEnsign(scene,root,BABYLON.Vector3.FromArray(mast),3.7,1.8);
  }
  const run=new Watch(id);
  if(id==='surcouf'){
    const signal=buildGroundCrew(root,'Жюль · крановщик',1,'marshal');
    signal.root.position.set(31,4.76,1.23);signal.root.rotation.y=-1.24;
    animate.push(s=>{
      const cam=scene.activeCamera;
      const seen=!cam||BABYLON.Vector3.DistanceSquared(cam.position,root.getAbsolutePosition())<180**2||scene.metadata?.fleetExhibit;
      signal.root.setEnabled(!!seen);
      if(seen)poseGroundCrew(signal,s.time,0,Math.abs(s.flow)>.1,{lookDown:.19*s.level});
    });
  }
  interior.setEnabled(false);
  return {root,run,interior,
    cut(open){
      if(open&&!manned){
        manned=true;
        const air=id==='airship';
        consolePost(inside,id,air?-32:0,air?-13.58:-1.28,animate);
      }
      panel.setEnabled(!open);interior.setEnabled(open);
    },
    render(state=run){
      for(const update of animate)update(state);
    }
  };
}
