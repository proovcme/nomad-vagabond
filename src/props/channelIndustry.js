import {reducer} from '../park/reducer.js';
import {pumpPose,arm,headRadius,crankX,crankY,throwRadius,pitman} from '../machineMotion.js';
import {mountServiceEnsign} from './serviceEnsign.js';
import {fittings} from './shipInteriors.js';
import {installLiftPropellers} from './liftPropellers.js';
import {finishes} from './islandStations.js';
import {makeSolid} from '../collisions.js?v=mission1';

// Both plants share the channel's fixed frame, so the deck, drill and ore face
// stay aligned. Local +X is the runway direction and the working end of the ladder.
const navy='#173848',ink='#102b39',steel='#3e6775',alloy='#86a19e',cream='#ffedbf',
  yellow='#edaa38',red='#bc432c',oxide='#8f392d',teal='#117578',glass='#1a4657',
  plank='#b8844c',coal='#443c41',ore='#bc6036',tau=2*Math.PI;
const sides=[-1,1];
function group(scene,name,parent,x=0,y=0,z=0){
  const node=new BABYLON.TransformNode(name,scene);
  node.parent=parent;node.position.set(x,y,z);
  return node;
}
function solid(root,name,x,y,z,width,height,depth){
  const hull=BABYLON.MeshBuilder.CreateBox(name,{width,height,depth},root.getScene());
  hull.parent=root;hull.position.set(x,y,z);
  hull.isVisible=hull.isPickable=false;
  makeSolid(hull);
  return hull;
}
function lift(root,xs,y,offset,radius,anchorY,anchorZ){
  const m=finishes(root.getScene());
  installLiftPropellers(root,xs.map(x=>({x,y,offset,radius,anchorY,anchorZ})),
    {mount:m.get('blue'),blade:m.get('ochre')},{cowled:true});
}
function railing(f,x,y,z,dx,dz){
  const count=Math.ceil(Math.hypot(dx,dz)/2.45);
  for(let i=0;i<=count;i++)f.box(x+dx*i/count,y+.53,z+dz*i/count,.084,1.06,.084,navy);
  for(const h of [.48,1.05])f.bar([x,y+h,z],[x+dx,y+h,z+dz],.049,h===1.05?cream:steel);
}
function bridge(f,x,y,z,w,d){
  f.rounded(x,y+.22,z,w+.6,.44,d+.6,navy);
  f.rounded(x,y+1,z,w,1.18,d,cream);
  f.rounded(x,y+2.18,z,w-.08,1.21,d-.08,glass);
  f.rounded(x,y+2.91,z,w+.77,.28,d+.77,cream);
  f.rounded(x,y+3.12,z,w+.5,.14,d+.5,red);
  for(const s of sides){
    for(let i=-1;i<=1;i++)f.box(x+i*(w-d)/2,y+2.19,z+s*d/2,.11,1.26,.14,yellow);
    for(let i=-2;i<=2;i++){
      const a=i*Math.PI/6;
      f.box(x+s*((w-d)/2+d*.495*Math.cos(a)),y+2.19,z+d*.495*Math.sin(a),.13,1.23,.13,cream);
    }
  }
  f.pipe([x,y+3.17,z],[x,y+7.7,z],.081,navy);
  f.bar([x,y+6,z-1.6],[x,y+6,z+1.6],.065,steel);
  f.oval(x,y+7.79,z,.34,.39,.34,red);
}
function workshop(f,x,z,w,d,h){
  f.box(x,h*.5-.087,z,w,h-.174,d,cream);
  f.box(x,h-.16,z,w+.45,.32,d+.45,navy);
  f.box(x,h+.1,z,w+.18,.18,d+.18,red);
  for(const s of sides){
    const zz=z+s*(d/2+.03);
    f.box(x,h*.58,zz,w-.6,h*.5,.1,glass);
    f.box(x,h*.61,zz,w-.52,.11,.14,alloy);
    for(let k=1;k<Math.floor(w);k++)f.box(x-w*.5+k,h*.58,zz,.095,h*.51,.17,cream);
    f.box(x,h*.17,zz,w+.08,.16,.13,teal);
    f.box(x+s*w*.5,1.58,z,.13,3.1,d*.56,steel);
    for(let i=0;i<6;i++)f.box(x+s*(w*.5+.09),.25+i*.49,z,.08,.08,d*.55,alloy);
  }
}
function tank(f,x,z,r,h){
  f.pipe([x,0,z],[x,h,z],r,cream);
  for(const k of [.1,.73,.92])f.pipe([x,h*k,z],[x,h*k+.27,z],r+.06,k>.5?red:steel);
  f.pipe([x,h,z],[x,h+.19,z],r+.16,navy);
  f.pipe([x,h+.18,z],[x,h+.5,z],r*.23,yellow);
  f.pipe([x-r*.6,h,z],[x-r*.6,h+1.18,z],.11,red);
}
// A repeated closed oval with constant arc-length spacing, including both drums.
const L=Math.hypot(35,23),R=1.68,angle=Math.atan2(-23,35),turn=R*Math.PI;
const circuit=2*(L+turn),release=2*L+1.67*turn,speed=3.4;
export function bucketPose(phase){
  const travel=(phase-Math.floor(phase))*circuit;
  let u,v,rotation;
  if(travel<L){u=travel;v=-R;rotation=0}
  else if(travel<L+turn){
    rotation=(travel-L)/R;u=L+R*Math.sin(rotation);v=-R*Math.cos(rotation);
  }else if(travel<2*L+turn){u=2*L+turn-travel;v=R;rotation=Math.PI}
  else{
    rotation=Math.PI+(travel-2*L-turn)/R;u=R*Math.sin(rotation);v=-R*Math.cos(rotation);
  }
  return {x:-2+u*Math.cos(angle)-v*Math.sin(angle),y:13+u*Math.sin(angle)+v*Math.cos(angle),
    rotation:angle+rotation,loaded:travel>L+turn&&travel<release,
    sinceDrop:((travel-release+circuit)%circuit)/speed};
}
// Broken, flat-shaded strata. Keep the same angular fracture in the hold and at the face.
function quarry(scene,parent,name){
  const B=BABYLON,parts=[];
  function boulder(x,y,z,w,h,d,c){
    const shape=B.VertexData.CreateIcoSphere({subdivisions:1,flat:true});
    const p=shape.positions;
    for(let i=0;i<p.length;i+=3){
      const t=1+.22*Math.sin(13*p[i]+5*p[i+1]+7*p[i+2]+9*x);
      p[i]=p[i]*t*w+x;p[i+1]=p[i+1]*h*t+y;p[i+2]=p[i+2]*d*t+z;
    }
    const color=B.Color3.FromHexString(c).toLinearSpace();
    shape.colors=Array.from({length:p.length/3},()=>[color.r,color.g,color.b,1]).flat();
    B.VertexData.ComputeNormals(p,shape.indices,shape.normals);
    parts.push(shape);
  }
  function finish(){
    const mesh=new B.Mesh(name,scene),[first,...rest]=parts;
    first.merge(rest,true).applyToMesh(mesh);
    mesh.material=scene.getMaterialByName('ironstone')||new B.PBRMaterial('ironstone',scene);
    mesh.material.metallic=.05;mesh.material.roughness=1;
    mesh.parent=parent;mesh.isPickable=false;
    return mesh;
  }
  return {boulder,finish};
}
function buildDredger(scene,root){
  const f=fittings(scene,root,'Deepworker · twin pontoons');
  // Open well between the bows allows the chain to pass through the deck.
  for(const s of sides){
    const z=s*5.25;
    f.rounded(-3,-3.68,z,55,2.38,5.04,oxide);
    f.rounded(-3,-1.62,z,56,2.65,5.88,navy);
    f.rounded(-3,-.48,z,56.15,.22,6.03,yellow);
    f.rounded(-3,-.13,z,56.29,.26,6.14,plank);
    for(let x=-27;x<22;x+=2.1)f.pipe([x,-1.51,s*8.15],[x,-1.51,s*8.25],.235,cream);
    railing(f,-28,0,s*8.14,23,0);
    railing(f,1,0,s*8.14,20,0);
    for(const x of [-25,-9,16,21]){
      f.box(x,.12,z,1.18,.24,.87,steel);
      f.pipe([x,.11,z],[x,.83,z],.29,ink);
      f.pipe([x,.83,z],[x,.94,z],.4,ink);
    }
    solid(root,'Dredger float',-3,-2.36,z,54,4.72,5.88);
    for(const [x,h] of [[-2,13],[20,10.5]]){
      for(const d of sides)f.bar([x+d*4.3,0,s*3.22],[x,h,s*2.7],.29,steel);
      for(let j=1;j<=4;j++){
        const w=4.3*(1-j/5);
        f.bar([x-w,h*j/5,s*(3.22-.104*j)],[x+w,h*j/5,s*(3.22-.104*j)],.122,yellow);
      }
    }
    f.bar([-2,13,s*2.68],[20,10.5,s*2.68],.15,navy);
    f.pipe([20,10.5,s*2.71],[27,-6.1,s*1.6],.088,ink);
    f.pipe([20,10.5,s*2.71],[10,5.11,s*1.6],.078,ink);
    f.bar([-2,13,s*1.59],[33,-10,s*1.59],.34,red);
    for(let j=0;j<=16;j++){
      const x=-2+35*j/16,y=13-23*j/16;
      f.bar([x-.59,y-.91,s*1.52],[x+.59,y+.91,s*1.52],.13,steel);
    }
  }
  f.box(-15.27,-1.94,0,29,3.83,4.42,navy);
  f.box(-15.1,-.068,0,28.76,.136,4.36,plank);
  workshop(f,-16.2,0,13,10,4.27);
  bridge(f,-13.6,4.44,0,8.74,5.46);
  solid(root,'Dredger works',-16.2,3.65,0,13,7.3,10);
  for(const z of [-2.4,2.4]){
    f.pipe([-20,4.42,z],[-20,12.31,z],1.09,yellow);
    for(const [y,c] of [[5,steel],[10,red],[11.52,ink]])f.pipe([-20,y,z],[-20,y+.84,z],1.14,c);
    f.pipe([-20,12.36,z],[-20,12.4,z],.93,ink);
  }
  tank(f,-26,0,2.16,4.86);
  f.bar([20,10.5,-3],[20,10.5,3],.29,navy);
  f.bar([-2,13,-3.2],[-2,13,3.2],.37,navy);
  const gearbox=root.gearbox=reducer(root,-2,13,3.54,1.32);
  const drums=[];
  for(const [x,y] of [[-2,13],[33,-10]]){
    const drum=group(scene,'Dredger tumbler',root,x,y);
    const d=fittings(scene,drum,'Dredger wheel');
    d.pipe([0,0,-1.28],[0,0,1.28],1.46,ink);
    for(const s of sides){
      const zz=s*1.99;
      d.hoop(0,0,zz,3.28,.29,yellow,'z');
      for(let i=0;i<8;i++)d.bar([.42*Math.cos(i*tau/8),.42*Math.sin(i*tau/8),zz],[1.56*Math.cos(i*tau/8),1.56*Math.sin(i*tau/8),zz],.12,red);
      d.pipe([0,0,s*1.19],[0,0,s*2.19],.47,steel);
    }
    d.finish();drums.push(drum);
  }
  // Hollow scoops. All buckets instance the same four-sided casting.
  const b=fittings(scene,root,'Dredger scoop');
  b.box(0,-.13,0,1.83,.26,2.44,steel);
  b.box(-.84,-.61,0,.2,.96,2.44,yellow);
  for(const s of sides){
    b.box(.02,-.64,s*1.17,1.6,.81,.14,yellow);
    b.box(.05,-1.03,s*1.17,1.7,.16,.18,cream);
    b.pipe([0,0,s*1.11],[0,0,s*1.4],.227,ink);
  }
  const bucket=b.finish();
  const rock=quarry(scene,root,'Ore load');
  rock.boulder(-.1,0,0,.79,.78,.99,ore);
  rock.boulder(.17,-.38,.37,.39,.39,.38,coal);
  const load=rock.finish();
  const casting=fittings(scene,root,'Scoop chain');
  for(const s of sides)casting.box(.5,0,s*1.34,1,.135,.145,steel);
  const connector=casting.finish();
  const buckets=Array.from({length:38},(_,i)=>{
    const mesh=i?bucket.createInstance('Scoop '+i):bucket;
    if(i)mesh.parent=root;
    const stone=i?load.createInstance('Lode '+i):load;
    stone.parent=root;
    const link=i?connector.createInstance('Chain '+i):connector;
    link.parent=root;
    return {mesh,stone,link,dropTime:null};
  });
  const ladder=solid(root,'Dredger ladder',15.5,1.5,0,43.1,4.65,3.9);
  ladder.rotation.z=Math.atan2(-23,35);
  // Guarded service walk beside the receiving hopper.
  f.box(-8.04,10.25,2.52,1.76,.18,6.16,navy);
  for(const z of [-.38,1.51,3.42,5.41]){
    f.bar([-8.68,10.4,z],[-8.68,11.35,z],.05,yellow);
    f.bar([-8.25,10.21,z],[-9.6,4.3,1.61],.104,steel);
  }
  f.pipe([-8.68,11.35,-.38],[-8.68,11.35,5.41],.064,yellow);
  for(const x of [-8.41,-7.76])f.pipe([x,0,-.55],[x,11.3,-.55],.053,steel);
  for(let i=1;i<32;i++)f.pipe([-8.41,i*.32,-.55],[-7.76,i*.32,-.55],.04,yellow);
  // Raised hopper, chute and an independently supported lighter.
  const a=[-5,10.7,1],end=[-5,4.2,18.9];
  f.box(-5,9.93,0,3.08,.54,4.7,ink);
  for(const s of sides){
    f.bar([-5+s*1.7,0,1.93],[-5+s*1.27,10.64,1.44],.175,steel);
    f.bar([-5+s*1.7,0,-2.73],[-5+s*1.27,10.64,-1.44],.175,steel);
    f.bar([a[0]+s*1.35,a[1]+.27,a[2]],[end[0]+s*1.35,end[1]+.27,end[2]],.24,yellow);
    f.bar([-5+s*1.35,0,7.2],[-5+s*1.35,6.4,13],.19,steel);
  }
  // Catch pan under the overturning buckets and side plates along the chute.
  for(const s of sides){
    f.bar([-5+s*1.17,10.48,-1.4],[-5+s*1.17,10.75,1.27],.16,red);
    f.bar([-5+s*1.19,10.72,1],[-5+s*1.19,4.22,18.9],.19,navy);
  }
  f.bar(a,end,.39,navy);
  for(let i=-1;i<=1;i+=2)f.bar([-5+i*.82,10.7,1],[-5+i*.82,4.2,18.9],.38,steel);
  f.finish();
  mountServiceEnsign(scene,root,new BABYLON.Vector3(-13.6,11.98,0),3.7,1.85);
  lift(root,[-21,12],-7.9,6.8,5.6,-3.5,5.3);
  const barge=group(scene,'Ore lighter',root,-4,-1.1,22);
  const g=fittings(scene,barge,'Ore lighter enamel');
  g.rounded(0,-2.55,0,39,2.6,9,red);
  g.rounded(0,-.91,0,40,1.93,10,teal);
  g.rounded(0,.08,0,40.1,.21,10.13,cream);
  for(const s of sides){
    g.box(0,1.15,s*4.17,26,2.15,.42,steel);
    g.box(0,2.27,s*4.17,26.4,.15,.57,yellow);
    g.box(s*13,1.15,0,.4,2.15,8,teal);
    for(let j=-12;j<=12;j+=3)g.box(j,1.16,s*4.44,.2,2.2,.22,cream);
    for(let j=0;j<10;j++)g.box(-11.4+j*2.54,.99,s*4.27,1.84,.083,.32,yellow);
  }
  const hold=quarry(scene,barge,'Ore in hold');
  for(let j=0;j<64;j++){
    const x=(j%11-5)*1.95+Math.sin(j)*.34,z=1.81*Math.sin(j*4.62);
    hold.boulder(x,1.81+.4*Math.sin(j*7.7)-.053*Math.abs(x),z,2.1,1.34,1.85,[coal,oxide,ore,'#735142'][j%4]);
  }
  hold.finish();
  bridge(g,-16,.18,0,4.7,3.8);
  g.finish();
  solid(barge,'Ore lighter hull',0,-.52,0,38,5.6,9.6);
  lift(barge,[-11,11],-6.3,4,3.6,-2.9,3.4);
  // A small exposed iron seam at the lower end of the ladder.
  const seam=quarry(scene,root,'Ferric outcrop');
  for(let i=0;i<34;i++){
    const a=i*2.4,r=Math.sqrt(i)*1.82;
    const x=42+Math.sin(a)*r,z=Math.cos(a)*r;
    seam.boulder(x,-17+i%3,z,3.66,6.6+Math.sin(a)*3.1,4.4,i%3?coal:'#774639');
    seam.boulder(x,-12+i%3,z,3.44,3.76,3.79,i%3?oxide:ore);
    if(i<14)seam.boulder(x,-23,z,3.6,6+i%4*2,4.61,i%3?coal:'#61433c');
  }
  for(const [x,y,z] of [[51,-25,8],[32,-23,-10],[34,-30,-7],[39,-36,3],[46,-34,3],[58,-14,2]])
    seam.boulder(x,y,z,1.38,1.67,1.54,coal);
  seam.finish();solid(root,'Iron deposit',41,-18,0,21,17,19);
  // Continue the very same load from the top tumbler to the receiving hold.
  const drop=bucketPose(release/circuit);
  const lipX=drop.x+.75*Math.sin(drop.rotation),lipY=drop.y-.75*Math.cos(drop.rotation);
  return (time,clock=time)=>{
    const distance=time*speed;
    gearbox.turn(distance/R);
    for(const m of drums)m.rotation.z=distance/R;
    buckets.forEach((unit,i)=>{
      const {mesh,stone,link}=unit;
      const p=bucketPose(distance/circuit+i/buckets.length);
      mesh.position.set(p.x,p.y,0);mesh.rotation.z=p.rotation;
      const next=bucketPose(distance/circuit+(i+1)/buckets.length);
      link.position.copyFrom(mesh.position);
      link.scaling.x=Math.hypot(next.x-p.x,next.y-p.y);
      link.rotation.z=Math.atan2(next.y-p.y,next.x-p.x);
      // A stopped chain cannot arrest a rock already falling into the barge.
      if(p.loaded)unit.dropTime=null;
      else if(unit.dropTime===null||p.sinceDrop<unit.lastAge)unit.dropTime=clock-p.sinceDrop;
      unit.lastAge=p.sinceDrop;
      const t=clock-unit.dropTime;
      stone.isVisible=p.loaded||t<4.64;
      if(p.loaded){
        stone.position.set(p.x+.75*Math.sin(p.rotation),p.y-.75*Math.cos(p.rotation),0);
        stone.rotation.z=p.rotation;stone.rotation.x=0;
      }else if(t<4.64){
        const fall=Math.min(1,t/.53),slide=Math.min(1,Math.max(0,(t-.53)/3.2));
        const chute=slide*(.32+.68*slide),exit=Math.max(0,t-3.73);
        stone.position.set(lipX+(-5-lipX)*fall,
          lipY+(11.78-lipY)*fall*fall-6.5*chute-3.41*exit-4.9*exit*exit,
          fall+17.9*chute+5.41*exit);
        stone.rotation.z=drop.rotation+fall*2;
        stone.rotation.x=chute*15;
      }
    });
  };
}

function buildPlatform(scene,root){
  const f=fittings(scene,root,'Steel Island · truss deck');
  // Main works, projecting berth, full-length landing strip.
  f.box(0,-1.34,0,84,2.52,32,teal);
  f.box(0,-.17,.19,84.5,.34,32.02,plank);
  f.box(0,-1.92,-26,124,3.55,20,navy);
  f.box(0,-.106,-26,124.4,.212,20.36,steel);
  solid(root,'Oilfield runway',0,-1.88,-26,124,3.76,20);
  solid(root,'Oilfield deck',0,-2.61,0,84,5.22,32);
  for(const z of [-35.8,-16,15.9]){
    const len=z===15.9?42:62;
    f.box(0,-.59,z,2*len,.32,.6,yellow);
    f.box(0,-5.24,z,2*len,.42,.53,navy);
    const n=z===15.9?12:16;
    for(let i=0;i<n;i++){
      const x=len*(2*i/n-1),step=2*len/n;
      for(const sign of sides){
        const dz=z+sign*.109;
        f.bar([x+step*.5,-5.2,dz],[x+(1+sign)*step*.5,-2.16,dz],.22,alloy);
      }
    }
  }
  for(const x of [-36,-18,0,18,36]){
    f.box(x,-5.23,-10,1.58,.81,52,steel);
    for(const z of [-33,-17,13]){
      f.box(x,-3.6,z,1.02,3.6,1.04,navy);
      f.bar([x,-5,z],[x+5,-1.8,z],.32,steel);
    }
  }
  for(const s of sides){
    f.box(0,.026,-26+8.8*s,122,.052,.23,cream);
    for(let i=-5;i<=5;i++){
      f.box(i*10,.17,-26+9.77*s,.57,.34,.47,yellow);
      f.box(i*10,.38,-26+9.77*s,.42,.13,.31,cream);
    }
    for(let i=-3;i<=3;i++)f.box(57*s,.026,-26+i*1.98,5.8,.051,.77,cream);
    for(const x of [-36,36])f.bar([x-3,.04,-26+3.1*s],[x+1,.04,-26],.042,yellow);
  }
  for(let i=-3;i<=3;i++)f.box(i*8,.025,-26,4.7,.05,.47,cream);
  // An open, tapering lattice, with two maintenance galleries below the crown.
  // Pipe rack, stop lines, walkways and the guide lights of the landing lane.
  for(let i=0;i<3;i++){
    const z=1.1+i*.84;
    f.pipe([1,1.27,z],[36,1.27,z],.28,i===1?red:steel);
    f.pipe([1,1.27,z],[1,0,z],.31,ink);
    for(let j=0;j<6;j++)f.pipe([5+j*5.31,1.27,z],[5.3+j*5.31,1.27,z],.37,yellow);
  }
  for(let i=0;i<6;i++)f.box(2.2+i*6,.46,1.92,.56,.92,3.36,navy);
  for(const x of [-43.7,43.7])for(let i=-4;i<=4;i++)f.box(x,.044,-26+1.67*i,1.12,.088,.95,yellow);
  for(const z of [-14.14,-15.31])f.box(0,.026,z,82.8,.052,.09,cream);
  for(let i=0;i<13;i++)f.box(-35+5.9*i,.32,20.78,2,.61,1.28,i%2?plank:oxide);
  const x0=-9;
  for(let j=0;j<10;j++){
    const y=5.9*j,r=7.6-j*.57,q=r-.57;
    const corner=(k,y,r)=>[x0+r*(k<2?1:-1),y,r*(k===0||k===3?1:-1)];
    for(let k=0;k<4;k++){
      const a=corner(k,y,r),b=corner((k+1)%4,y,r),c=corner(k,y+5.9,q),d=corner((k+1)%4,y+5.9,q);
      f.bar(a,c,.26,j>=8?red:navy);
      f.bar(c,d,.155,steel);
      f.bar(a,d,.109,j%2?steel:alloy);f.bar(b,c,.107,steel);
    }
    if(j===2||j===6||j===9){
      const size=q+1.58;
      for(const s of sides){
        f.box(x0,y+5.9,s*(size-.85),size*2,.48,1.7,yellow);
        f.box(x0+s*(size-.85),y+5.9,0,1.7,.48,size*2-3.41,yellow);
        railing(f,x0-size,y+6.14,s*size,2*size,0);
        railing(f,x0+s*size,y+6.14,-size,0,size*2);
      }
    }
    solid(root,'Derrick tier '+j,x0,y+2.95,0,r*2,5.9,r*2);
  }
  f.box(x0,60.09,0,4.4,1.88,3.73,red);
  f.box(x0,61.17,0,5.1,.35,4.38,cream);
  f.pipe([x0,61.1,0],[x0,65.6,0],.118,ink);
  f.oval(x0,65.9,0,.75,.91,.75,red);
  for(let j=0;j<5;j++)f.pipe([x0-1.42+.71*j,2,0],[x0-1.42+.71*j,59.1,0],.092,ink);
  const hoist=group(scene,'Oilfield travelling block',root,x0,32,0);
  const h=fittings(scene,hoist,'Travelling block');
  h.rounded(0,0,0,4.1,3.3,1.86,yellow);
  for(const s of sides)for(const y of [-.88,.78])h.box(0,y,s*.937,2.29,.21,.062,ink);
  h.pipe([0,-1.4,0],[0,-3.6,0],.6,steel);
  h.hoop(0,-3.8,0,1.96,.29,red,'z');h.finish();
  f.pipe([x0,-205,0],[x0,4.06,0],1.29,navy);
  for(let j=0;j<16;j++)f.pipe([x0,-4-j*12,0],[x0,-3-j*12,0],1.62,j%2?steel:yellow);
  solid(root,'Well casing',x0,-102,0,2.6,205,2.6);
  // A streamlined observation room looks across the runway.
  workshop(f,-29,-6,19,12,5.21);
  bridge(f,-30,5.39,-7,14.2,8.4);
  solid(root,'Oilfield control room',-29,4.3,-6,19,8.6,12);
  workshop(f,15,-7,21,10,6.14);
  solid(root,'Oilfield pump house',15,3.19,-7,21,6.38,10);
  for(const x of [7,15,23,31]){
    tank(f,x,7,3.53,7.27);
    solid(root,'Storage tank',x,3.8,7,7,7.6,7);
    f.pipe([x,3,10],[x,3,13],.29,red);
  }
  f.pipe([5,3,13],[37,3,13],.41,red);
  for(const x of [31,36]){
    f.pipe([x,0,-6],[x,15,-6],1.39,red);
    for(const y of [9,12,14.6])f.pipe([x,y,-6],[x,y+1,-6],1.45,y===14.6?ink:cream);
    solid(root,'Oilfield stack',x,7.8,-6,2.86,15.6,2.86);
  }
  // Mooring dolphins, manifold and articulated loading arm at the tanker berth.
  f.box(0,-1.02,19,70,2,6,navy);
  f.box(0,.021,19,70.2,.1,6.12,plank);
  solid(root,'Tanker berth',0,-1.04,19,70,2.08,6);
  for(const x of [-31,-21,-11,0,11,21,31]){
    f.pipe([x,-4.76,22],[x,.9,22],.83,red);
    f.pipe([x,.88,22],[x,1.19,22],1.07,yellow);
    f.hoop(x,-1.66,22.94,1.98,.61,ink,'z');
    f.bar([x,-4.53,22],[x,-1.13,15],.31,steel);
  }
  for(const s of sides){
    railing(f,s*42,0,-15,0,30);
    f.pipe([s*25,0,17],[s*25,8,17],.36,steel);
    f.pipe([s*25,8,17],[s*21,11,23],.35,yellow);
    f.pipe([s*21,11,23],[s*20,5,26],.28,red);
    f.box(s*40,1.4,12,6,2.8,6,teal);
    f.pipe([s*40,2.8,12],[s*40,3.31,12],4.7,cream);
    f.hoop(s*40,4.35,12,9.3,.14,navy,'y');
    for(let i=0;i<16;i++)f.box(s*40+4.65*Math.cos(i*tau/16),3.83,12+4.65*Math.sin(i*tau/16),.1,1.07,.1,navy);
    // Outboard searchlight, pedestal and glazed reflector.
    const sx=s*40;
    f.pipe([sx,3.3,12],[sx,4.76,12],.55,steel);
    f.pipe([sx,4.7,12],[sx,4.94,12],1.26,red);
    for(const k of sides)f.box(sx+1.23*k,5.69,12,.21,1.94,.38,navy);
    f.pipe([sx,6.12,10.94],[sx,6.75,13.21],1.23,teal);
    f.pipe([sx,6.73,13.16],[sx,6.87,13.64],1.38,navy);
    f.pipe([sx,6.87,13.62],[sx,6.91,13.76],1.16,cream);
    for(let j=0;j<10;j++)f.box(sx,.16+.33*j,2.1+j*.56,2.1,.33,.62,steel);
    solid(root,'Lookout gallery',s*40,1.67,12,7.8,3.34,7.8);
  }
  // Counterbalanced pump. Both pitmans share a pin and a crosshead.
  const jack=group(scene,'Oilfield walking beam',root,-28,6.5,6);
  const beam=fittings(scene,jack,'Walking beam');
  const gearbox=root.gearbox=reducer(root,-22.4,2.15,7.93,.84);
  const drive=group(scene,'Crankshaft',root,-28+crankX,6.5+crankY,6);
  const wheel=fittings(scene,drive,'Crank and balance weights');
  const link=group(scene,'Pitmans',root);
  const rods=fittings(scene,link,'Paired connecting rods');
  f.box(-24,.22,6,12,.44,4.2,navy);
  f.box(-22.4,1.27,6,2.54,1.84,1.86,teal);
  f.pipe([-22.4,2.15,4.62],[-22.4,2.15,7.38],.35,alloy);
  f.pipe([-20.98,1.21,6],[-19.08,1.21,6],.76,steel);
  for(let i=0;i<8;i++)f.hoop(-20.9+i*.23,1.21,6,1.52,.092,teal);
  f.pipe([-21.2,1.21,6],[-21.08,1.21,6],.32,yellow);
  f.box(-20,.54,6,2.35,.27,1.64,ink);
  for(const s of sides){
    const z=6+s*.78;
    for(const k of sides)f.bar([-28+k*2.39,.24,z],[-28,6.5,z],.17,steel);
    f.bar([-29.28,3.24,z],[-26.72,3.24,z],.1,alloy);
    beam.box(-.25,0,s*.74,11.92,.49,.32,red);
    for(const y of [-.29,.29])beam.box(-.25,y,s*.74,11.92,.12,.48,red);
    wheel.bar([-1.42,0,s*1.14],[throwRadius,0,s*1.14],.17,red);
    wheel.pipe([-1.03,0,s*.97],[-1.03,0,s*1.35],.77,navy);
    wheel.hoop(-1.03,0,s*1.36,1.29,.09,yellow,'z');
    wheel.pipe([throwRadius,0,s*1.09],[throwRadius,0,s*1.68],.19,alloy);
    rods.pipe([0,0,s*1.5],[0,pitman,s*1.5],.115,yellow);
    for(const y of [0,pitman])rods.pipe([0,y,s*1.36],[0,y,s*1.65],.29,red);
    for(let i=-5;i<5;i++){
      const point=j=>[-headRadius*Math.cos(.067*j),headRadius*Math.sin(.067*j),s*.78];
      beam.pipe(point(i),point(i+1),.115,yellow);
      if(i%2===0)beam.bar([-4.9,0,s*.78],point(i),.113,navy);
    }
  }
  beam.pipe([0,0,-1.25],[0,0,1.25],.55,teal);
  beam.pipe([arm,0,-1.74],[arm,0,1.74],.22,steel);
  for(let i=-4;i<=4;i+=2)beam.bar([i,0,-.8],[i,0,.8],.15,red);
  beam.finish();wheel.finish();rods.finish();
  const rod=group(scene,'Polished rod',root,-28-headRadius,0,6);
  const guide=fittings(scene,rod,'Pump rod');
  guide.pipe([0,-8.4,0],[0,0,0],.115,alloy);
  guide.box(0,0,0,.35,.21,1.91,yellow);
  const bridle=group(scene,'Bridle',root,-28-headRadius,6.5,6);
  const cables=fittings(scene,bridle,'Wire ropes');
  for(const s of sides)cables.pipe([0,0,s*.78],[0,-1,s*.78],.046,ink);
  cables.finish();
  f.pipe([-34.7,0,6],[-34.7,2.08,6],.4,navy);
  for(const y of [.23,1.36,1.91])f.pipe([-34.7,y,6],[-34.7,y+.13,6],.56,red);
  f.pipe([-34.7,1,6],[-34.7,1,12],.16,teal);
  f.pipe([-34.7,1,12],[-40,1,12],.16,teal);
  // A fixed rule beside the bridle. Its red strip starts at 5.50 m.
  f.box(-35.51,2.95,6.95,.36,5.9,.14,cream);
  f.box(-35.51,5.69,7.035,.36,.38,.04,red);
  for(let i=0;i<30;i++){
    const y=2.5+.1*i;
    f.box(-35.44,y,7.034,i%5===0?.266:.113,.028,.044,navy);
  }
  guide.box(-.61,0,1.103,.69,.059,.063,red);
  guide.box(0,0,1.001,.13,.14,.24,navy);
  for(const s of sides){
    f.box(-28,6.51,6+s*1.24,.69,.72,.24,navy);
    f.pipe([-28,6.51,6+s*1.36],[-28,6.51,6+s*1.46],.22,yellow);
    f.bar([-25.65,.43,6+s*1.91],[-19.17,.43,6+s*1.91],.074,yellow);
    for(let i=0;i<4;i++)f.pipe([-25.5+2*i,.42,6+s*1.91],[-25.5+2*i,1.38,6+s*1.91],.041,steel);
    f.pipe([-25.5,1.38,6+s*1.91],[-19.5,1.38,6+s*1.91],.062,yellow);
  }
  guide.finish();
  solid(root,'Pump beam envelope',-28,3.53,6,13,7.2,2.2);
  f.finish();
  mountServiceEnsign(scene,root,new BABYLON.Vector3(x0,65.48,0),5.28,2.56);
  lift(root,[-32,15,34],-10.5,14,8.62,-4.9,12);
  return t=>{
    hoist.position.y=30+19*Math.sin(t*.27);
    const phase=t*1.46,p=pumpPose(phase);
    jack.rotation.z=p.angle;
    drive.rotation.z=phase;gearbox.turn(phase);
    link.position.set(-28+p.x,6.5+p.y,6);
    link.rotation.z=p.link;
    rod.position.y=p.height;
    bridle.scaling.y=6.5-p.height;
  };
}

export function buildChannelIndustry(scene,channel){
  const site=(name,id,location,y,yaw,build)=>{
    const [x,z]=channel.toWorld(location);
    const root=group(scene,id,null,x,y,z);
    root.rotation.y=yaw;
    const update=build(scene,root);
    root.computeWorldMatrix(true);
    update(0);
    return {name,group:root,update};
  };
  const dredger=site('Рудокоп','channelDredger',[.52,50.43],49,-.41,buildDredger);
  const rig=site('Стальной остров','channelOilfield',[-.54,50.21],27,.22,buildPlatform);
  rig.velocity=BABYLON.Vector3.Zero();
  rig.runway={startX:-54,endX:55,centerZ:-26,halfWidth:10};
  rig.landingZone={localPos:new BABYLON.Vector3(0,0,-26),radius:10,heading:rig.group.getDirection(BABYLON.Axis.X)};
  return {dredger,rig,update(time){dredger.update(time);rig.update(time)}};
}
