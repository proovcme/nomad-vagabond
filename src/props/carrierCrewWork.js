import {poseGroundCrew} from './groundCrew.js';
import {easeCrew} from './crewMotion.js';

function fitting(scene,parent,name,material,points,radius){
  const B=BABYLON;
  const mesh=B.MeshBuilder.CreateTube(name,{path:points.map(p=>B.Vector3.FromArray(p)),radius,tessellation:10,cap:B.Mesh.CAP_ALL},scene);
  mesh.parent=parent;mesh.material=material;mesh.isPickable=false;mesh.metadata={visualOnly:true};
  return mesh;
}

export function buildCarrierCrewWork(base,steel,brass,rubber,red){
  const B=BABYLON,parent=base.group,scene=parent.getScene();
  const mount=(name,p)=>{const n=new B.TransformNode(name,scene);n.parent=parent;n.position.set(...p);return n;};
  const bolt=mount('vagHangarCowlingFastener',[0,0,0]);
  const wrench=mount('vagHangarServiceSpanner',[0,0,0]);
  wrench.parent=bolt;
  const fastener=B.MeshBuilder.CreateCylinder('vagHangarFastenerHead',{diameter:.119,height:.042,tessellation:6},scene);
  fastener.parent=bolt;fastener.rotation.x=Math.PI/2;fastener.material=steel;fastener.isPickable=false;fastener.metadata={visualOnly:true};
  const jaw=fitting(scene,wrench,'vagHangarSpannerHead',steel,[[.043,.019,.025],[.038,-.031,.025],[0,-.048,.025],[-.038,-.028,.025],[-.043,.019,.025]],.013);
  jaw.receiveShadows=true;
  fitting(scene,wrench,'vagHangarSpannerHandle',steel,[[0,-.040,.025],[.008,-.115,.055],[.008,-.277,.074]],.016);
  const toolCase=mount('vagHangarToolTray',[0,0,0]);
  const panels=[['Bottom',[.52,.065,.30],[0,.044,0]],['Front',[.52,.12,.028],[0,.105,.139]],['Back',[.52,.12,.028],[0,.105,-.139]],
    ['Left',[.028,.12,.25],[-.246,.105,0]],['Right',[.028,.12,.25],[.246,.105,0]]];
  for(const [name,size,pos] of panels){
    const [width,height,depth]=size;
    const part=B.MeshBuilder.CreateBox('vagHangarTray'+name,{width,height,depth},scene);
    part.parent=toolCase;part.position.set(...pos);part.material=red;part.isPickable=false;part.metadata={visualOnly:true};
  }
  fitting(scene,toolCase,'vagHangarTrayFile',steel,[[-.15,.097,-.067],[.13,.097,.056]],.018);
  fitting(scene,toolCase,'vagHangarTrayDriver',brass,[[-.14,.098,.082],[.04,.099,.030],[.164,.099,-.066]],.016);

  const nozzle=mount('vagDeckFuelNozzle',[12.9,4.4,7.12]);
  fitting(scene,nozzle,'vagDeckFuelSpout',brass,[[0,0,0],[.087,.024,0],[.155,.02,.043],[.183,-.04,.071]],.035);
  fitting(scene,nozzle,'vagDeckFuelGuard',steel,[[0,-.015,.023],[.032,-.083,.015],[.127,-.076,.025],[.155,.01,.040]],.013);
  const catchCan=B.MeshBuilder.CreateLathe('vagFuelCatchCan',{shape:[[0,0],[.14,0],[.155,.039],[.151,.63],
    [.10,.68],[.074,.68],[.073,.62]].map(([r,y])=>new B.Vector3(r,y,0)),tessellation:16},scene);
  catchCan.parent=parent;catchCan.position.set(13.24,3.38,6.80);catchCan.material=red;
  catchCan.isPickable=false;catchCan.metadata={visualOnly:true};
  const outlet=new B.Vector3(12.58,4.515,7.40);
  const hosePath=Array.from({length:13},()=>B.Vector3.Zero());
  function hoseCurve(){
    const tip=nozzle.position;
    for(let i=0;i<hosePath.length;i++){
      const u=i/(hosePath.length-1);
      hosePath[i].set(outlet.x+(tip.x-outlet.x)*u, .0, outlet.z+(tip.z-outlet.z)*u+.14*Math.sin(u*Math.PI));
      hosePath[i].y=Math.max(3.48,outlet.y+(tip.y-outlet.y)*u-.75*Math.sin(Math.PI*u));
    }
  }
  hoseCurve();
  const hose=B.MeshBuilder.CreateTube('vagDeckConnectedFuelHose',{path:hosePath,radius:.036,tessellation:8,updatable:true},scene);
  hose.parent=parent;hose.material=rubber;hose.isPickable=false;hose.metadata={visualOnly:true};
  bolt.setEnabled(false);toolCase.setEnabled(false);nozzle.setEnabled(false);hose.setEnabled(false);
  return {bolt,wrench,toolCase,nozzle,hose,hosePath,hoseCurve};
}

export function updateCarrierCrewWork(base,scene,time,visible){
  const B=BABYLON;
  const {deckMarshal,hangarMechanic,hangarRunner,deckHand}=base.serviceCrew;
  const {bolt,wrench,toolCase,nozzle,hose,hosePath,hoseCurve}=base.serviceCrewWork;
  const fighter=visible&&scene.getTransformNodeByName('parkedAircraft_fighter');
  const attacker=visible&&scene.getTransformNodeByName('parkedAircraft_attacker');
  const front=Boolean(fighter&&fighter.isEnabled());
  const ready=Boolean(visible&&(front||attacker?.isEnabled()));
  for(const node of [hangarMechanic.root,bolt,toolCase])if(node.isEnabled(false)!==ready)node.setEnabled(ready);
  for(const node of [deckMarshal.root,hangarRunner.root,deckHand.root,nozzle,hose])if(node.isEnabled(false)!==visible)node.setEnabled(visible);
  if(!visible)return;
  const matrix=base.group.computeWorldMatrix(true);
  const world=(x,y,z)=>B.Vector3.TransformCoordinates(new B.Vector3(x,y,z),matrix);
  if(ready){
    const point=front?1.05:19.04,side=front?1:-1;
    // Cowling surface points were sampled on the actual parked fighter and attacker.
    bolt.position.set(-9.04,4.72,point+side*.018);
    bolt.rotation.y=front?0:Math.PI;
    toolCase.position.set(-8.50,3.38,point+side*.92);
    const stroke=((time+1.2)%6.8);
    const tightening=stroke<4.8;
    const phase=(stroke%1.2)/1.2;
    const turn=.64*easeCrew(phase/.53)-.64*easeCrew((phase-.64)/.36);
    wrench.rotation.z=-.76-(tightening?turn:.18);
    wrench.position.z=tightening?0:.115*Math.sin(Math.PI*easeCrew((stroke-4.8)/2));
    hangarMechanic.root.position.set(-9.02,3.38,point+side*.57);
    hangarMechanic.root.rotation.y=front?Math.PI:0;
    const grip=B.Vector3.TransformCoordinates(new B.Vector3(.008,-.226,.089),wrench.computeWorldMatrix(true));
    poseGroundCrew(hangarMechanic,time,0,true,{
      right:grip,left:world(-9.04+side*.24,4.61,point+side*.038),lean:.23,lookDown:.18,roll:side*.055,crouch:.22,
      sway:.037*Math.sin(phase*Math.PI*2),
    });
  }
  // The fuelman drains the service nozzle into the catch can and returns it to its bracket.
  const fuelCycle=(time%9.5)/9.5,pull=easeCrew((fuelCycle-.12)/.18)*(1-easeCrew((fuelCycle-.70)/.22));
  deckHand.root.position.set(13.13,3.38,6.77);
  nozzle.position.set(13.22-.13*pull,4.49-.24*pull,7.17-.37*pull);
  nozzle.rotation.set(0,-.42+.88*pull,.23-.93*pull);
  hoseCurve();
  B.MeshBuilder.CreateTube(hose.name,{path:hosePath,instance:hose},scene);
  poseGroundCrew(deckHand,time,0,true,{right:world(nozzle.position.x,nozzle.position.y,nozzle.position.z),
    left:world(13.02,4.21,7.04),lean:.22,crouch:.22+.52*pull,lookDown:.20+.16*pull});
  poseGroundCrew(deckMarshal,time,0,(time%7)<4.2,{signalSide:-1});
  const run=time*.43;
  hangarRunner.root.position.set(-15.5+2.5*Math.sin(run),3.38,7.35+.55*Math.cos(run));
  hangarRunner.root.rotation.y=Math.atan2(2.5*Math.cos(run),-.55*Math.sin(run));
  poseGroundCrew(hangarRunner,time,Math.hypot(Math.cos(run),.28*Math.sin(run)),true,{travel:time*.78});
}
