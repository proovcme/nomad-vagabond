import {fittings} from './shipInteriors.js';
import {trimShip} from '../content/fleetTrim.js';
import { createLoftedHull, applyCruiserDeckMaterial } from './flightDeckCruiser.js';
import { installLiftPropellers } from './liftPropellers.js';
import { mountServiceEnsign } from './serviceEnsign.js';
import { paintShipSteel } from './serviceFinish.js';

const COASTER_HATCH={min:-3.8,max:3.8,halfWidth:2.6};
// HAER CA-67 corrected lines and CA-63 sheer. The origin stays at midships
// for the quay animation. Local negative X points towards the stem.
const FORMS={
  coaster:[
    [-33,.09,5.92,-3.22],[-32.4,.74,5.84,-4.58],[-31,1.66,5.58,-5.24],
    [-26.4,3.54,4.91,-5.39],[-20,5.29,4.34,-5.4],[-19.5,5.32,2.64,-5.4],
    [-13.2,5.95,2.21,-5.4],[-8,6.11,1.96,-5.4],[-3.8,6.17,1.85,-5.4],
    [3.8,6.17,1.85,-5.4],[13,6.1,2.03,-5.4],[16,6.04,3.31,-5.4],
    [22,5.93,3.51,-5.4],[26,5.67,3.65,-4.77],[28.24,5.51,3.69,-2.16],
    [31,4.67,3.89,-.21],[32.5,2.91,3.95,.62],[33,.27,4,.85]
  ],
  tug:[
    [-15.95,.09,2.41,-.49],[-15.72,.38,2.37,-1.23],[-15.21,.86,2.33,-1.76],
    [-14.4,1.48,2.25,-2.01],[-12.6,2.24,2.09,-2.04],[-10,2.85,1.83,-2.07],
    [-7.8,3.03,1.65,-2.1],[-5,3.18,1.41,-2.14],[-2,3.24,1.32,-2.17],
    [2,3.22,1.24,-2.23],[6,3.12,1.19,-2.29],[10,2.58,1.22,-2.32],
    [13.1,2.06,1.31,-2.36],[14.29,1.77,1.36,-2.33],[14.51,1.64,1.38,.69],[15.48,1.01,1.41,1.15],[15.95,.12,1.46,1.34]
  ]
};

function paddleBoxes(root){
  const scene=root.getScene(),wheels=[];
  const navy='#133a45',gold='#e59526',red='#bc482a',ivory='#ffedc5',oak='#93532d';
  const x=-3.55,y=1.03;
  for(const side of [-1,1]){
    const pod=new BABYLON.TransformNode('Sponson '+side,scene);
    pod.parent=root;pod.position.set(x,y,side*4.54);
    const wheel=new BABYLON.TransformNode('Paddle wheel '+side,scene);
    wheel.parent=pod;
    const frame=fittings(scene,pod,'Fan casing'),rotor=fittings(scene,wheel,'Paddle spokes and floats');
    const polar=(a,r,z)=>[Math.cos(a)*r,Math.sin(a)*r,z];
    for(const z of [-1.04,1.04]){
      for(const r of [1.32,2.22])rotor.hoop(0,0,z,2*r,.076,navy,'z');
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4;
        for(const lean of [-.23,.23])rotor.bar(polar(a+lean,.34,z),polar(a,2.14,z),.045,red);
        if(z>0){
          rotor.bar(polar(a,2.04,-1.12),polar(a,2.04,1.12),.132,oak);
          rotor.bar(polar(a,2.17,-1.12),polar(a,2.17,1.12),.087,gold);
        }
      }
    }
    rotor.pipe([0,0,-1.18],[0,0,1.18],.29,red);
    rotor.pipe([0,0,side*1.14],[0,0,-side*4.54],.153,gold);
    frame.box(0,.15,side*1.35,5.47,.31,.26,navy);
    frame.box(0,.38,side*1.35,5.39,.16,.29,gold);
    for(let i=0;i<32;i++){
      const a=i*Math.PI/32,b=a+Math.PI/32;
      for(const z of [-1.29,1.29])frame.bar(polar(a,2.48,z),polar(b,2.48,z),.074,navy);
      frame.bar(polar(a,2.49,-1.29),polar(a,2.49,1.29),.126,ivory);
      if(i%2)frame.bar(polar(a,.38,side*1.29),polar(a,2.43,side*1.29),.08,gold);
    }
    for(const s of [-1,1]){
      const X=s*2.59;
      frame.box(X,.12,0,.24,.31,2.82,navy);
      frame.bar([X,.13,side*1.33],[s*7.37,.13,-side*1.56],.089,navy);
      for(let i=0;i<8;i++){
        const dx=i*.56;
        frame.box(X+s*(dx+.25),.19,-side*(.14+dx*.29),.43,.123,2.62-dx*.58,oak);
      }
    }
    frame.pipe([0,0,side*1.22],[0,0,side*1.52],.49,navy);
    frame.hoop(0,0,side*1.53,.81,.068,gold,'z');
    frame.pipe([0,0,side*1.48],[0,0,side*1.56],.21,ivory);
    frame.finish();rotor.finish();wheels.push({side,pod,wheel});
  }
  root.paddles=wheels;
}

export function buildHarbourShips(scene,shadowGenerator){
  const B=BABYLON;
  const paint=(name,hex,roughness,metallic=0)=>{
    const material=new B.PBRMaterial('harbour'+name,scene);
    material.albedoColor=B.Color3.FromHexString(hex).toLinearSpace();
    material.roughness=roughness;
    material.metallic=metallic;
    return material;
  };
  const brick=paintShipSteel(scene,'harbourCoasterBrick','#a84531',{
    panels:[4.9,1.65],repair:[3.2,.91,3.15],patchSize:[4.1,1.22],tile:3,wear:.96,
  });
  const green=paintShipSteel(scene,'harbourTugBottleGreen','#25855b',{
    panels:[3.3,1.52],repair:[-4.8,.82,1.6],patchSize:[2.7,1.05],tile:1,wear:1.04,
  });
  const oxide=paintShipSteel(scene,'harbourIronOxide','#cf663c',{
    panels:[3.8,1.15],repair:[5.7,-1.56,2],patchSize:[2.25,.76],tile:0,wear:.82,
  });
  const enamel=paint('IvoryEnamel','#efe0b3',.84);
  const edge=paint('SootedIron','#2a353c',.89,.12);
  const metal=paint('GalvanizedSteel','#77878a',.78,.25);
  const glass=paint('PilotHouseGlazing','#31505c',.34,.17);
  const copper=paint('AgedBrass','#b49257',.76,.26);
  const hatch=paint('HatchCanvas','#67716a',.97);
  const rope=paint('Hemp','#7c6247',.98);
  const deck=paint('DeckPlate','#b1a797',.94,.1);
  const lampPort=paint('PortGlass','#bd3f2c',.52);
  const lampStarboard=paint('StarboardGlass','#459479',.52);
  lampPort.emissiveColor.set(.3,.05,.015);
  lampStarboard.emissiveColor.set(.04,.16,.097);
  const cruiserDeck=scene.getMaterialByName('cfCruiserDeckSteelMat');
  for(const mat of [deck,hatch]){
    mat.albedoTexture=cruiserDeck?.albedoTexture;
    mat.bumpTexture=cruiserDeck?.bumpTexture;
  }

  return Object.entries(FORMS).map(([name,form])=>{
    const tug=name==='tug';
    const root=new B.TransformNode(name,scene);
    const body=tug?green:brick;
    const stations=form.map(([x,beam,top,keel])=>({
      x,halfBeamTop:beam,halfBeamMid:beam*.84,halfBeamKeel:beam*.28,yTop:top,yMid:keel+(top-keel)*.43,yKeel:keel
    }));
    createLoftedHull(scene,name+'Hull',stations,{hull:body,crimson:tug?oxide:edge,white:enamel,deckSteel:deck},root,shadowGenerator,{
      decorate:false,solid:true,bowRake:tug?.05:.07,platedDeck:true,deckHatch:tug?null:COASTER_HATCH
    });

    const groups=new Map();
    const add=(mat,mesh,x=0,y=0,z=0)=>{
      mesh.position.set(x,y,z);
      if(!groups.has(mat))groups.set(mat,[]);
      groups.get(mat).push(mesh);
      return mesh;
    };
    const box=(mat,x,y,z,width,height,depth)=>add(mat,B.MeshBuilder.CreateBox('shipFitting',{width,height,depth},scene),x,y,z);
    const tube=(mat,points,radius,tessellation=6)=>add(mat,B.MeshBuilder.CreateTube('shipTubing',{
      path:points.map(p=>B.Vector3.FromArray(p)),radius,tessellation,cap:B.Mesh.CAP_ALL
    },scene));
    const pin=(mat,x,y,z,diameter,height)=>add(mat,B.MeshBuilder.CreateCylinder('shipCasting',{diameter,height,tessellation:12},scene),x,y,z);
    const shell=(mat,x,y,z,rings)=>add(mat,B.MeshBuilder.CreateLathe('formedFitting',{
      shape:rings.map(([radius,height])=>new B.Vector3(radius,height,0)),tessellation:24,sideOrientation:B.Mesh.DOUBLESIDE
    },scene),x,y,z);
    const clipped=(width,length,corner=.4)=>[
      [-length/2,-width/2+corner],[-length/2+corner,-width/2],[length/2-corner,-width/2],
      [length/2,-width/2+corner],[length/2,width/2-corner],[length/2-corner,width/2],
      [-length/2+corner,width/2],[-length/2,width/2-corner]
    ];
    // Folded plating with a narrower top and closed faces. Footprints are in deck coordinates.
    const plateHouse=(mat,x,y,path,height,taper=.96)=>{
      const n=path.length,positions=[],indices=[],uvs=[];
      for(const [dy,scale] of [[0,1],[height,taper]]){
        for(const [px,pz] of path){
          positions.push(px*scale,dy,pz*scale);
          uvs.push(px/4,pz/4+dy/6);
        }
      }
      for(let i=0;i<n;i++){
        const j=(i+1)%n;
        indices.push(i,j,i+n,j,j+n,i+n);
      }
      for(let i=1;i<n-1;i++)indices.push(0,i+1,i,n,n+i,n+i+1);
      const normals=[];
      B.VertexData.ComputeNormals(positions,indices,normals);
      const mesh=new B.Mesh('foldedPlating',scene),data=new B.VertexData();
      Object.assign(data,{positions,indices,normals,uvs});data.applyToMesh(mesh);
      return add(mat,mesh,x,y,0);
    };

    const trim=fittings(scene,root,name+' · deck fittings');
    const navy='#173745',oak='#9c582e',white='#ffedc3',gold='#eb9d32';
    for(const side of [-1,1]){
      const prev=form.map(([x,w,h])=>[x,h,side*(w-.055)]);
      for(let i=1;i<prev.length;i++){
        const a=prev[i-1],b=prev[i];
        if(tug&&a[0]>-8&&b[0]<5)continue;
        const at=(t,h)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+h,a[2]+(b[2]-a[2])*t];
        for(const h of [.41,.86])trim.bar(at(0,h),at(1,h),.036,h>.5?oak:navy);
        for(let j=0;j<Math.ceil((b[0]-a[0])/1.67);j++){
          const t=j/Math.ceil((b[0]-a[0])/1.67);
          trim.bar(at(t,0),at(t,.86),.038,navy);
        }
      }
    }
    function cabin(x,y,w,d,h,n,sharedRoof=false){
      plateHouse(enamel,x,y,clipped(d,w,Math.min(.52,d*.19)),h,.985);
      // The lower cabin runs under a single overhanging promenade deck.
      if(!sharedRoof)box(edge,x,y+h+.064,0,w+.31,.128,d+.34);
      for(const s of [-1,1]){
        for(let j=0;j<n;j++){
          const px=x+w*((j+.5)/n-.5),l=w/n*.66;
          trim.box(px,y+h*.63,s*d*.497,l,h*.39,.098,navy);
          trim.box(px,y+h*.42,s*d*.501,l+.07,.056,.127,gold);
          trim.box(px,y+h*.63,s*d*.503,.048,h*.39,.09,white);
        }
        for(let j=-1;j<=1;j++)box(glass,x+s*w*.497,y+h*.63,j*d*.22,.087,h*.41,d*.18);
      }
    }
    if(tug){
      paddleBoxes(root);
      plateHouse(green,-2.34,1.21,clipped(3.41,6.18,.56),1.96);
      box(edge,-3.37,3.34,0,4.45,.31,6.31);
      cabin(-3.23,3.49,1.93,2.49,1.54,3);
      for(const sign of [-1,1]){
        for(let i=0;i<=6;i++)trim.bar([-5.5+i*.67,3.46,sign*3.06],[-5.5+i*.67,4.31,sign*3.06],.025,navy);
        trim.bar([-5.5,4.31,sign*3.06],[-1.46,4.31,sign*3.06],.045,oak);
        for(let j=0;j<9;j++)trim.box(-5.4-j*.12,3.39-j*.207,sign*2.31,.2,.11,.73,oak);
        trim.bar([-5.55,4.18,sign*2.69],[-6.6,2.27,sign*2.69],.033,navy);
        trim.pipe([-7.01,10.48,0],[-13.49,2.41,sign*.91],.019,navy);
        trim.pipe([-7.01,10.48,0],[-5.41,4.26,sign*2.64],.018,navy);
        trim.pipe([1.98,7.93,0],[3.57,1.29,sign*2.42],.023,navy);
        trim.pipe([1.98,7.93,0],[-3.34,3.48,sign*2.88],.021,navy);
      }
      tube(metal,[[-7.32,1.53,0],[-6.5,14.99,0]],.081);
      tube(edge,[[-7,10.34,-1.7],[-7,10.34,1.7]],.047);
      for(const [lo,hi,r,c] of [[0,5.59,.88,copper],[5.59,6.18,.91,green],[6.18,8.13,.89,edge],[8.13,8.27,.96,metal]]){
        const part=pin(c,1.53,1.29,0,r*2,hi-lo);
        part.rotation.z=-.091;
        part.position.addInPlace(new B.Vector3(.091*(lo+hi)/2,.996*(lo+hi)/2,0));
      }
      trim.pipe([.84,1.35,0],[1.49,8.33,0],.089,navy);
      trim.box(10.43,1.36,0,1.71,.27,1.85,oak);
      for(const s of [-1,1])for(let i=0;i<3;i++)trim.hoop(9.9+i*.54,1.53,s*.41,.37,.056,gold,'y');
      tube(edge,[[7.14,1.21,-2.77],[7.14,2.47,-1.91],[7.14,2.69,0],[7.14,2.47,1.91],[7.14,1.21,2.77]],.09);
      pin(metal,5.16,1.67,0,.74,.87);
      tube(rope,[[5.16,1.94,0],[7.14,2.78,0],[14.19,1.67,.2]],.052);
      pin(copper,-12.88,2.39,0,.84,.68);
    }else{
      // Wapama: aft cabins above the machinery, high open waist forward.
      box(edge,17.92,5.26,0,27.7,.19,10.91);
      cabin(17.92,3.62,25.64,8.12,1.56,16,true);
      cabin(21.54,5.39,14.63,7.82,2.36,10);
      cabin(8.49,5.39,3.15,3.87,2.69,3);
      box(brick,10.58,3.45,0,11.44,3.22,8.41);
      for(const s of [-1,1]){
        for(let j=0;j<=16;j++){
          const x=4.5+j*1.68,z=s*5.25;
          trim.pipe([x,Math.min(3.93,1.77+(x-4.5)*.11),z],[x,6.23,z],.05,navy);
          if(j<16)trim.bar([x,6.23,z],[x+1.68,6.23,z],.041,oak);
        }
        for(let j=0;j<10;j++)trim.pipe([14.43+j*1.57,7.88,s*3.82],[14.43+j*1.57,8.77,s*3.82],.036,navy);
        trim.bar([14.43,8.77,s*3.82],[28.56,8.77,s*3.82],.047,oak);
        for(const x of [18.8,26.1]){
          trim.rounded(x,5.91,s*4.64,6.04,.59,1.48,oak);
          trim.rounded(x,6.27,s*4.64,6.41,.2,1.61,white);
          for(let j=-2;j<=2;j++)trim.box(x+j*.85,6.39,s*4.64,.15,.06,1.31,navy);
        }
        for(let j=0;j<14;j++)trim.box(-18.69+j*1.47,2.8-j*.045,s*4.46,.17,2.44,.2,oak);
      }
      pin(brick,11.46,8.19,0,1.55,5.66);
      pin(enamel,11.46,11.55,0,1.62,1.07);
      pin(edge,11.46,12.88,0,1.66,1.59);
      pin(metal,11.46,13.71,0,1.77,.12);
      for(const x of [-10.2,-16.3]){
        plateHouse(hatch,x,x===-10.2?2.16:2.39,clipped(5.43,5.72,.16),.32);
        for(let i=-3;i<=3;i++)box(metal,x+i*.78,x===-10.2?2.52:2.75,0,.061,.095,5.42);
      }
      const {min,max,halfWidth}=COASTER_HATCH;
      root.hatchLeaves=[];
      for(const sign of [-1,1]){
        box(edge,0,2.02,sign*(halfWidth+.13),max-min+.54,.59,.26);
        box(edge,0,.76,sign*halfWidth,max-min,1.90,.13);
        const hinge=new B.TransformNode('coasterHatchHinge'+sign,scene);
        hinge.parent=root;hinge.position.set(0,2.43,sign*(halfWidth+.035));
        const cover=B.MeshBuilder.CreateBox('coasterHatchLeaf'+sign,{width:max-min+.15,height:.20,depth:halfWidth+.012},scene);
        cover.parent=hinge;cover.position.z=-sign*(halfWidth+.033)*.5;
        cover.material=hatch;cover.receiveShadows=true;
        applyCruiserDeckMaterial(cover,hatch);
        root.hatchLeaves.push({hinge,sign});
      }
      for(const x of [min-.13,max+.13])box(edge,x,2.02,0,.26,.59,2*halfWidth);
      const seal=B.MeshBuilder.CreateBox('coasterSeal',{width:.48,height:.028,depth:.58},scene);
      seal.parent=root;seal.position.set(-2.85,2.552,0);seal.material=oxide;seal.isPickable=false;
      root.hatchSeal=seal;
      for(const x of [min-.08,max+.08])box(edge,x,.78,0,.15,1.85,2*halfWidth);
      box(edge,0,-.27,0,max-min,.14,2*halfWidth);
      root.derricks=[[-22.59,6.72,9.43,16.9],[6.91,8.33,-17.07,16.09]];
      for(const [x,y,reach,rise] of root.derricks){
        const top=x<0?28.72:29.44,foot=x<0?4.56:5.25;
        trim.pipe([x,foot,0],[x,top,0],.185,oak);
        for(let j=0;j<39;j++)trim.bar([x-.25,foot+j*.46,0],[x+.25,foot+j*.46,0],.032,navy);
        for(const s of [-1,1]){
          trim.pipe([x+s*.24,foot,0],[x+s*.24,foot+17.91,0],.035,navy);
          trim.pipe([x,top-.24,0],[s*31,s<0?5.83:5.41,0],.023,navy);
          trim.pipe([x,top-5,0],[x-.58,foot,s*4.16],.026,navy);
        }
        if(!scene.metadata?.fleetExhibit){
          trim.pipe([x,y,0],[x+reach,y+rise,0],.16,gold);
          trim.pipe([x,23,0],[x+reach,y+rise,0],.033,navy);
          trim.pipe([x+reach,y+rise,0],[x+reach,13.82,0],.037,navy);
          trim.hoop(x+reach,13.58,0,.5,.093,navy,'z');
        }
      }
      for(const y of [23.48,26.74,28.13])for(let i=0;i<12;i++){
        const at=j=>[-22.59+j*29.5/12,y-.81*Math.sin(j*Math.PI/12),0];
        trim.pipe(at(i),at(i+1),.027,navy);
      }
    }
    trim.finish();
    const stern=tug?13.72:32.34,flagBase=tug?1.34:3.98,flagHeight=tug?2.65:10.91;
    tube(metal,[[stern,flagBase,0],[stern+.27,flagHeight,0]],.063);
    mountServiceEnsign(scene,root,new B.Vector3(stern+.27,flagHeight,0),tug?1.25:1.8,tug?.59:.82);

    for (const [mat,parts] of groups){
      const mesh=B.Mesh.MergeMeshes(parts,true,true);
      mesh.name=name+'_'+mat.name;
      mesh.parent=root;mesh.material=mat;
      if(mat===hatch)applyCruiserDeckMaterial(mesh,mat);
      mesh.isPickable=false;mesh.receiveShadows=true;
      if([body,enamel,edge,hatch].includes(mat))shadowGenerator?.addShadowCaster(mesh,false);
    }
    const rotors=(tug?[-10.6,9.4]:[-16.8,17.4]).map(x=>({
      x,y:tug?-3.2:-6.45,offset:tug?2.35:3.7,radius:tug?1.78:2.7,anchorY:tug?-.71:-2.85,anchorZ:tug?1.8:2.7
    }));
    installLiftPropellers(root,rotors,{mount:edge,blade:metal});
    trimShip(root,stations,name);
    return root;
  });
}

/** Steel harbour launch carried at the east mill's loading stage. */
export function buildGrainTender(scene,materials,{tow=false}={}){
  const B=BABYLON,root=new B.TransformNode('eastGrainTender',scene);
  const hull=paintShipSteel(scene,'grainTenderOchre','#ce8e38',{
    panels:[2.6,.81],repair:[-3.05,.63,.85],patchSize:[1.5,.68],tile:3,wear:.97,
  });
  const deck=scene.getMaterialByName('cfCruiserDeckSteelMat');
  const keel=paintShipSteel(scene,'grainTenderKeel','#315c72',{
    panels:[2.4,.76],repair:[2.4,-.58,1],patchSize:[1.25,.4],tile:0,wear:.78,
  });
  const stations=[
    [-7.9,.05,1.63,-.35],[-7.62,.38,1.52,-.65],[-6.3,1.04,1.29,-.74],
    [-4.6,1.38,1.11,-.81],[-3.14,1.49,.97,-.86],[-.2,1.56,.88,-.95],
    [2.91,1.47,.85,-.91],[4.5,1.32,.89,-.62],[6.51,1.05,.94,-.31],[7.36,.91,.95,-.15]
  ].map(([x,w,top,keel])=>({x,halfBeamTop:w,halfBeamMid:.86*w,halfBeamKeel:.24*w,yTop:top,yMid:.04,yKeel:keel}));
  createLoftedHull(scene,'tenderHull',stations,{hull,crimson:keel,white:materials.get('ivory'),deckSteel:deck},root,null,{decorate:false,solid:true,bowRake:.08,platedDeck:true});
  const groups=new Map();
  const place=(mesh,finish,x,y,z)=>{
    mesh.position.set(x,y,z);
    if(!groups.has(finish))groups.set(finish,[]);
    groups.get(finish).push(mesh);
    return mesh;
  };
  const box=(mat,x,y,z,width,height,depth)=>place(B.MeshBuilder.CreateBox('tenderFitting',{width,height,depth},scene),mat,x,y,z);
  const rod=(mat,points,r)=>place(B.MeshBuilder.CreateTube('tenderPipe',{path:points.map(p=>B.Vector3.FromArray(p)),radius:r,tessellation:8},scene),mat,0,0,0);
  // The aft shelter is sunk below the rail. The long casing ahead
  // of it is also visible on the half-deck plan.
  box('ochre',4.24,1.13,0,2.38,.54,1.82);
  box('blue',4.24,1.49,0,2.49,.13,1.95);
  box('ivory',4.24,1.62,0,.93,.14,1.05);
  box('blue',4.24,1.72,0,1.03,.074,1.13);
  box('ivory',-.22,1.11,0,5.49,.39,1.76);
  box('blue',-.22,1.34,0,5.67,.092,1.86);
  for(const side of [-1,1]){
    for(let i=0;i<4;i++)box('glass',3.37+i*.57,1.23,side*.92,.42,.29,.05);
    for(const x of [-2.64,.01,1.29,1.91]){
      const port=place(B.MeshBuilder.CreateTorus('Rim',{diameter:.17,thickness:.035,tessellation:12},scene),'ochre',x,1.12,side*.89);
      port.rotation.x=Math.PI/2;
      box('glass',x,1.12,side*.891,.11,.11,.015);
    }
    const rail=stations.map(s=>[s.x,s.yTop+.067,side*(s.halfBeamTop-.039)]);
    rod('alloy',rail,.035);
    rod('alloy',[[.01,3.98,0],[.01,1.37,side*.93]],.013);
  }
  for(const [a,b,r,c] of [[0,1.37,.32,'ochre'],[1.37,1.77,.33,'blue'],[1.77,1.84,.39,'alloy']]){
    rod(c,[[-1.71+.113*a,1.4+a,0],[-1.71+.113*b,1.4+b,0]],r);
  }
  rod('alloy',[[.03,1.37,0],[.03,4.52,0]],.035);
  rod('alloy',[[-2.81,1.36,0],[.03,3.89,0],[2.65,.89,0]],.014);
  if(!tow)rod('alloy',[[-7.19,1.43,0],[-7.17,3.23,0]],.023);
  box('ivory',-4.1,1.23,0,.83,.26,.89);
  box('ochre',-4.1,1.39,0,.71,.081,.78);
  for(let i=0;i<5;i++)box('ochre',6.26,.98,(i-2)*.34,1.58,.086,.32);
  for(const [mat,parts] of groups){
    const m=B.Mesh.MergeMeshes(parts,true,true);
    m.parent=root;m.name='tender_'+mat;m.material=materials.get(mat);m.receiveShadows=true;
  }
  if(!tow)mountServiceEnsign(scene,root,new B.Vector3(7.31,3.07,0),1.06,.48);
  if(!tow)rodOnStern();
  function rodOnStern(){
    const pole=B.MeshBuilder.CreateCylinder('tenderFlagstaff',{height:2.17,diameter:.061},scene);
    pole.parent=root;pole.position.set(7.31,2.01,0);pole.material=materials.get('alloy');
  }
  const drive=installLiftPropellers(root,[-3.9,4].map(x=>({x,y:-1.96,offset:1.55,radius:1.15,anchorY:-.42,anchorZ:.78})),{mount:materials.get('alloy'),blade:materials.get('ochre')});
  drive.power=.35;
  for(const {mesh} of drive.rotors)mesh.name='tenderLiftPropeller';
  trimShip(root,stations,'tender');
  return root;
}
