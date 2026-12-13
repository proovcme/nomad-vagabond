import {createLoftedHull} from './flightDeckCruiser.js';
import {fittings} from './shipInteriors.js';
import {loadFlight} from './fleetFittings.js';
import {trimShip} from '../content/fleetTrim.js';

// Spring Styles S-511-3, longitudinal profile and weather deck, 2 Nov 1939.
// Overall length is estimated from the 640 ft waterline, not a quoted LOA.
export function buildScout(scene){
  const B=BABYLON,root=new B.TransformNode('Shkval',scene);
  const stations=[
    [-100,.12,7.77,-7.42],[-96,1.53,7.45,-7.66],[-84,4.14,6.91,-7.66],
    [-65,7.41,6.26,-7.66],[-48,8.93,5.83,-7.66],[-32,9.94,5.41,-7.66],
    [-22,10.03,5.1,-7.66],[3,10.12,5.1,-7.66],[36,9.88,5.1,-7.66],
    [54,9.23,5.1,-7.66],[69,8.18,5.1,-7.66],[72,7.93,5.1,-6.46],
    [85,7.4,5.1,-4.58],[95,5.84,5.1,-3.65],[100,.19,5.1,-3.05]
  ].map(([x,w,yTop,yKeel])=>({x,yTop,yKeel,yMid:-.6,halfBeamTop:w,halfBeamMid:w*.94,halfBeamKeel:w*.37}));
  const mat=name=>scene.getMaterialByName('cfCruiser'+name+'Mat');
  createLoftedHull(scene,'scoutHull',stations,{hull:mat('HullDark'),crimson:mat('Crimson'),white:mat('White'),deckSteel:mat('DeckSteel')},
    root,null,{decorate:false,bowRake:2.67,platedDeck:true});
  const k=fittings(scene,root,'Shkval · deck fittings');
  const {box,rounded,pipe,bar}=k;
  const navy='#193447',blue='#356578',cream='#ffedcd',gold='#e89c35',red='#bc4431';
  // A low continuous deckhouse, broken by the two engine uptakes.
  box(4.5,6.29,0,66.6,2.4,10.2,blue);
  box(4.5,7.53,0,67,.16,10.54,cream);
  box(-14.11,9.63,0,18.3,4.04,9.32,blue);
  box(25.1,8.94,0,10.2,2.68,7.14,navy);
  for(const s of [-1,1]){
    for(let i=1;i<stations.length;i++){
      const a=stations[i-1],b=stations[i];
      const at=(t,h)=>[a.x+(b.x-a.x)*t,a.yTop+(b.yTop-a.yTop)*t+h,s*(a.halfBeamTop+(b.halfBeamTop-a.halfBeamTop)*t)*.973];
      for(const h of [.46,.91])bar(at(0,h),at(1,h),.045,cream);
      const n=Math.ceil((b.x-a.x)/2.17);
      for(let j=0;j<n;j++)pipe(at(j/n,0),at(j/n,.92),.041,blue);
    }
    for(let x=-27;x<37;x+=2.16)box(x,6.72,s*5.14,1.14,.58,.13,navy);
    for(let x=-19;x<26;x+=2.3)bar([x,5.27,s*5.31],[x,7.43,s*6.02],.13,gold);
    // Fairleads and skylights on the aft aircraft deck.
    for(const x of [70,80,90])box(x,5.31,s*4.82,1.56,.39,.61,gold);
    for(const x of [-83,-71])box(x,x===-83?7.2:6.91,s*1.72,2.7,.74,1.03,blue);
  }
  // The cut through the wheelhouse must leave the centreline rig intact.
  const spars=new B.TransformNode('Shkval rigging',scene);spars.parent=root;
  const mast=fittings(scene,spars,'Raked masts, stays and signal yards');
  const tips=[];
  for(const [x,h] of [[-9.63,39.4],[20.45,32.8]]){
    const at=(y,z=0)=>[x+.088*(y-7.58),y,z];
    tips.push(at(h-.34));
    mast.pipe(at(7.58),at(h),.154,navy);
    for(const sign of [-1,1]){
      mast.pipe(at(7.58,sign*3.48),at(22.8),.129,blue);
      mast.pipe(at(7.58,sign*4.76),at(h-.5),.033,navy);
      for(const [level,half] of [[h-9.6,4.76],[h-5.8,3.54]]){
        mast.bar(at(level),at(level,sign*half),.083,blue);
        mast.pipe(at(level,sign*half),at(level+2.25),.04,navy);
      }
    }
    const [X,Y]=at(21.3);
    mast.oval(X,Y,0,2.1,.24,2.1,gold);
    mast.hoop(X,Y+.81,0,2.03,.087,navy,'y');
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      mast.bar([X+Math.cos(a),Y,Math.sin(a)],[X+Math.cos(a),Y+.81,Math.sin(a)],.048,cream);
    }
  }
  mast.pipe(...tips,.046,navy);
  mast.finish();
  // Faceted silhouette, with a swept face and a recessed lower rim.
  // Keep the decorative shells separate from the clipped bridge material.
  for(const [x,y,s] of [[-50.7,6.39,1],[-39.16,9.13,1],[49.1,5.61,-1]]){
    const podium=fittings(scene,root,'Shkval · plinth');
    podium.rounded(x,(y+4.9)/2,0,7.94,y-4.9,7.93,navy);
    podium.rounded(x,y-.05,0,8.09,.21,8.08,gold);
    podium.finish();
    const outline=[[-4.92,-2.16],[-3.61,-3.78],[3.47,-4.13],[4.58,-3.21],[4.58,3.21],[3.47,4.13],[-3.61,3.78],[-4.92,2.16]];
    const mesh=new B.Mesh('Shkval · folded shell',scene),data=new B.VertexData();
    const positions=[],indices=[],normals=[],colors=[];
    for(const [h,scale,shift,shade] of [[0,.94,0,.52],[.27,1,0,.93],[2.43,.93,1.1,1],[2.62,.89,1.22,.81]]){
      for(const [dx,z] of outline){
        positions.push(x+s*(dx*scale+(dx<0?shift:0)),y+h,z*s*scale);
        colors.push(.07*shade,.18*shade,.24*shade,1);
      }
    }
    for(let i=0;i<24;i++){
      const n=i%8===7?i-7:i+1;
      indices.push(i,n,i+8,n,n+8,i+8);
    }
    for(let i=1;i<7;i++)indices.push(24,24+i,25+i);
    B.VertexData.ComputeNormals(positions,indices,normals);
    Object.assign(data,{positions,indices,normals,colors});data.applyToMesh(mesh);
    mesh.convertToFlatShadedMesh();mesh.parent=root;
    const finish=new B.StandardMaterial('Shkval · blue enamel',scene);
    finish.backFaceCulling=false;finish.specularColor.setAll(.09);mesh.material=finish;
    const rim=fittings(scene,root,'Shkval · top trim');
    for(const sign of [-1,1]){
      rim.bar([x-3.48*s,y+.43,3.75*sign],[x+3.46*s,y+.43,4.09*sign],.068,cream);
      for(let j=0;j<5;j++)rim.box(x+(j-.9)*s,y+1.81,sign*(3.74+j*.052),.32,.19,.15,navy);
    }
    rim.rounded(x+1.61*s,y+2.7,1.69,1.39,.17,1.14,navy);
    for(const z of [-1.57,0,1.57])rim.pipe([x-3.39*s,y+1.62,z],[x-11.69*s,y+1.79,z],.254,navy);
    rim.finish();
  }
  // Travelling cradle on parallel skids, bollards and paired vent cowls.
  for(const side of [-1,1]){
    for(let i=0;i<9;i++){
      const a=70+i*2.35,z=4.47*side;
      bar([a,5.2,z],[a+2.35,6.26,z],.086,blue);
      bar([a,6.26,z],[a+2.35,5.2,z],.086,blue);
    }
    bar([70,6.28,side*4.47],[91.15,6.28,side*4.47],.115,navy);
    for(const x of [-24.5,31.54,39.3,59.22]){
      const z=side*5.87;
      pipe([x,5.22,z],[x,7.71,z],.51,blue);
      pipe([x,7.71,z],[x-.94,7.71,z],.54,cream);
      pipe([x-.95,7.71,z],[x-1.08,7.71,z],.46,navy);
    }
  }
  for(const z of [-4.47,4.47]){
    bar([70,5.18,z],[90,5.18,z],.13,cream);
    for(let i=0;i<8;i++)box(71+i*2.54,5.16,z*.5,.087,.07,4.37,blue);
  }
  const support=fittings(scene,root,'Derrick foundation');
  for(const s of [-1,1]){
    support.bar([98.31,5.11,s*1.08],[96.59,13.43,0],.3,blue);
    support.bar([98.31,5.11,s*1.08],[92.24,5.11,s*1.08],.2,blue);
    support.bar([92.24,5.11,s*1.08],[96.59,13.43,0],.23,blue);
  }
  support.finish();k.finish();
  trimShip(root,stations,'scout');
  const swivel=new B.TransformNode('Aircraft derrick',scene);
  swivel.parent=root;swivel.position.set(96.59,13.43,0);
  const rig=fittings(scene,swivel,'Lattice jib');
  for(const s of [-1,1])rig.bar([0,s*.44,0],[-8.75,1.44+s*.15,0],.18,gold);
  for(let i=0;i<10;i++){
    const a=j=>[-.875*j,.144*j+(j%2?1:-1)*(.44-.029*j),0];
    rig.bar(a(i),a(i+1),.115,navy);
  }
  rig.finish();
  const cable=new B.TransformNode('Suspension',scene);
  cable.parent=swivel;cable.position.set(-8.75,1.44,0);
  const line=fittings(scene,cable,'Hoist wire');
  line.pipe([0,0,0],[0,-1,0],.062,navy);line.finish();
  const plane=new B.TransformNode('Shipboard aircraft',scene);
  plane.parent=swivel;plane.scaling.setAll(.77);plane.rotation.y=Math.PI/2;
  const sling=fittings(scene,plane,'Sling');
  for(const s of [-1,1])sling.pipe([0,5.18,0],[s*2.7,1.17,0],.061,red);
  sling.finish();
  root.flight=loadFlight(root,[{root:plane}]);
  root.hoist=(up,angle)=>{
    swivel.rotation.y=angle;cable.scaling.y=5.24-4.35*up;
    plane.position.set(-8.75,1.44-cable.scaling.y-3.99,0);
  };
  root.hoist(0,0);
  return root;
}
