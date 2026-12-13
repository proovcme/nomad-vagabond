import {trimShip} from '../content/fleetTrim.js';
import { createLoftedHull, applyCruiserDeckMaterial } from './flightDeckCruiser.js';
import { installLiftPropellers } from './liftPropellers.js';
import { mountServiceEnsign } from './serviceEnsign.js';
import { mountShipFlak } from './navalFittings.js';
import { paintShipSteel } from './serviceFinish.js';

const COASTER_HATCH={min:-3.8,max:3.8,halfWidth:2.6};
const FORMS={
  coaster: [
    [-25,.10,3.45,-3.4],[-24,1.05,3.32,-3.7],[-22,2.30,3.19,-4.08],[-19.8,3.57,2.98,-4.35],
    [-17,4.46,2.14,-4.5],[-13,4.84,1.95,-4.63],[-8.5,5.05,1.85,-4.65],
    [-3.8,5.13,1.85,-4.65],[3.8,5.15,1.85,-4.65],[8,5.10,1.90,-4.65],[12,4.98,2.2,-4.55],
    [16,4.73,2.82,-4.2],[20,4.22,3.0,-3.6],[23,3.15,3.05,-2.65],[24.7,1.46,3.06,-1.9],[25,.30,3.06,-1.32]
  ],
  tug: [
    [-11,.10,2.65,-1.85],[-10.25,1.15,2.5,-2.23],[-9,2.12,2.32,-2.82],[-7.5,2.87,2.13,-3.25],
    [-5.5,3.35,1.78,-3.38],[-2.8,3.61,1.62,-3.45],[1.5,3.63,1.57,-3.43],
    [4.9,3.48,1.59,-3.27],[7.8,2.92,1.68,-2.94],[9.6,1.84,1.83,-2.31],[10.65,.61,2,-1.97],[10.78,.12,2,-1.4]
  ]
};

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
      x,halfBeamTop:beam,halfBeamMid:beam*.84,halfBeamKeel:beam*.28,yTop:top,yMid:-.36,yKeel:keel
    }));
    createLoftedHull(scene,name+'Hull',stations,{hull:body,crimson:tug?oxide:edge,white:enamel,deckSteel:deck},root,shadowGenerator,{
      decorate:false,solid:true,bowRake:tug?1.2:2.1,platedDeck:true,deckHatch:tug?null:COASTER_HATCH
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

    // Raised foredeck has its stringer, flat work area, capstan and bow roller.
    const bowX=tug?-8.1:-20.3,bowY=tug?1.92:2.54;
    const bowPlan=(tug?[[-2.65,0],[-1.4,-1.35],[.25,-2.01],[2.5,-2.53],[2.5,2.53],[.25,2.01],[-1.4,1.35]]:
      [[-4.3,0],[-2.1,-1.66],[.2,-3.10],[3.3,-4.07],[3.3,4.07],[.2,3.10],[-2.1,1.66]]);
    plateHouse(body,bowX,bowY,bowPlan,tug?.55:.84,.99);
    for(const sign of [-1,1]){
      const rail=form.filter(p=>p[1]>.6).map(([x,beam,y])=>[x,y+.85,sign*(beam-.13)]);
      tube(edge,rail,.045);
      for(let i=1;i<rail.length-1;i++){
        const [x,y,z]=rail[i];
        tube(metal,[[x,y-.84,z],[x,y,z]],.039,5);
      }
      const rub=form.map(([x,beam,y])=>[x,y-(tug?.65:.38),sign*(beam*.95+.045)]);
      tube(edge,rub,tug?.155:.064,7);
      const roller=pin(metal,bowX+.4,bowY+.94,sign*.7,tug?.38:.64,.47);
      roller.rotation.x=Math.PI/2;
      tube(edge,[[bowX+.9,bowY+1.04,sign*.69],[bowX+.15,bowY+.92,sign*.69],[bowX-1.3,bowY+.92,sign*.53]],.042);
    }
    shell(copper,bowX+.6,bowY+.49,0,[[.34,0],[.34,.34],[.25,.41],[.25,.64],[.34,.72],[.32,.79]]);
    // Hawse rings and a stowed anchor follow the sloping starboard shoulder.
    const anchorX=tug?-8.83:-21.45,anchorY=tug?1.46:2.12,anchorZ=tug?2.18:2.77;
    const hawse=add(metal,B.MeshBuilder.CreateTorus('hawsePipe',{diameter:.48,thickness:.095,tessellation:16},scene),anchorX,anchorY,anchorZ);
    hawse.rotation.x=Math.PI/2;hawse.rotation.y=-.36;
    const anchorScale=tug?.65:1;
    tube(edge,[[anchorX,anchorY,anchorZ],[anchorX+.75*anchorScale,anchorY-.68*anchorScale,anchorZ+.24*anchorScale]],.081);
    tube(metal,[[anchorX+.15*anchorScale,anchorY-.74*anchorScale,anchorZ+.38*anchorScale],
      [anchorX+.75*anchorScale,anchorY-.69*anchorScale,anchorZ+.24*anchorScale],
      [anchorX+.97*anchorScale,anchorY-.13*anchorScale,anchorZ-.05*anchorScale]],.075,8);
    const bridgeX=tug?-2.6:15.05,bridgeDeck=tug?1.65:2.83;
    plateHouse(body,bridgeX+.45,bridgeDeck-.18,clipped(tug?4.8:6.85,tug?5.8:8.65,.65),1.22);
    plateHouse(enamel,bridgeX,bridgeDeck+1.04,clipped(tug?3.9:5.4,tug?3.3:4.4,.58),1.58,.99);
    plateHouse(edge,bridgeX,bridgeDeck+2.62,clipped(tug?4.15:5.65,tug?3.55:4.7,.62),.16);
    const paneY=bridgeDeck+2.09, frontX=bridgeX-(tug?1.65:2.2);
    for(const z of [-1,0,1]){
      box(glass,frontX-.012,paneY,z*(tug?.83:1.23),.075,.69,tug?.65:.98);
      box(copper,frontX-.065,paneY-.39,z*(tug?.83:1.23),.15,.075,tug?.72:1.04);
    }
    for(const sign of [-1,1]){
      const sideZ=sign*(tug?1.94:2.69);
      box(glass,bridgeX-.48,paneY,sideZ,.93,.68,.075);
      box(rope,bridgeX+.88,bridgeDeck+1.76,sideZ,.56,1.30,.09);
      const wingZ=sign*(tug?2.27:3.10);
      box(edge,bridgeX+.02,bridgeDeck+1.04,wingZ,2.7,.17,tug?.75:.85);
      tube(metal,[[frontX+.18,bridgeDeck+1.77,wingZ],[frontX+.18,bridgeDeck+1.77,wingZ+sign*.32],
        [bridgeX+1.3,bridgeDeck+1.77,wingZ+sign*.32],[bridgeX+1.3,bridgeDeck+1.04,wingZ+sign*.32]],.038);
      pin(sign===1?lampPort:lampStarboard,bridgeX-.2,bridgeDeck+1.77,wingZ,.22,.28);
      for(let n=0;n<4;n++)box(metal,bridgeX+2.22+n*.26,bridgeDeck+.95-n*.23,wingZ,.26,.12,.47);
    }
    const funnelX=tug?.92:18.05,footY=tug?2.65:4.03,r=tug?.64:.82,h=tug?4.7:3.65;
    const funnel=shell(tug?copper:body,funnelX,footY,0,[[.96*r,0],[1.06*r,.17],[r,.8],[.84*r,h*.78]]);
    funnel.rotation.z=-.07;
    const cap=shell(edge,funnelX,footY,0,[[.84*r,h*.78],[.80*r,h],[.88*r,h+.09],[.74*r,h+.13],[.66*r,h-.32],[.62*r,h-.76]]);
    cap.rotation.z=-.07;
    const band=shell(tug?body:copper,funnelX,footY,0,[[.917*r,h*.50],[.884*r,h*.63]]);
    band.rotation.z=-.07;
    tube(copper,[[funnelX-.47,footY,.32],[funnelX-.88,footY+.92,.50],[funnelX-.78,footY+h*.82,.50]],.068);

    if(tug){
      // The stern remains clear to let the tow sweep across the curved towing horse.
      tube(edge,[[4.9,1.65,-2.4],[5.15,2.66,-1.65],[5.40,2.97,0],[5.15,2.66,1.65],[4.9,1.65,2.4]],.15,10);
      const winch=pin(metal,4.20,2.0,0,.96,1.5);winch.rotation.x=Math.PI/2;
      const winding=pin(rope,4.20,2.0,0,.985,.94);winding.rotation.x=Math.PI/2;
      tube(rope,[[4.18,2.48,0],[5.4,3.02,0],[7.1,1.94,.35],[8.7,1.94,.24]],.045);
      for(const sign of [-1,1]){
        for(let i=0;i<5;i++){
          const x=-5.9+i*2.25,z=sign*(3.40+.11*Math.sin(i));
          const pad=add(rope,B.MeshBuilder.CreateTorus('fender',{diameter:.83,thickness:.24,tessellation:16},scene),x,1.09,z);
          pad.rotation.x=Math.PI/2;
          tube(rope,[[x,2.11,z-sign*.16],[x,1.5,z]],.045);
        }
      }
      tube(rope,[[-10.96,2.24,-.18],[-11.12,1.83,0],[-10.96,2.24,.18]],.24,12);
      tube(metal,[[-4.2,2.05,0],[-3.7,7.6,0],[-3.47,8.65,0]],.09);
      tube(edge,[[-3.65,7.18,-1.25],[-3.65,7.18,1.25]],.043);
    }else{
      // Cover battens and cleats are scaled to the deck crew.
      for(const x of [-11.2,7.6]){
        plateHouse(hatch,x,1.84,clipped(5.54,6.1,.15),.37);
        for(let i=-3;i<=3;i++)box(metal,x+i*.78,2.245,0,.061,.095,5.42);
        for(const sign of [-1,1])for(const dx of [-2,-.67,.67,2])
          box(edge,x+dx,2.07,sign*2.73,.19,.16,.13);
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
      for(const mastX of [-16.38,10.85]){
        const tip=mastX+.66,boom=mastX+(mastX<0?5.6:-6.2);
        tube(metal,[[mastX,1.95,0],[tip,11.92,0],[tip+.19,13.05,0]],.14,9);
        if(!scene.metadata?.fleetExhibit){
          tube(metal,[[mastX+.09,2.8,0],[boom,8.0,0]],.104,8);
          tube(edge,[[tip,11.70,0],[boom,8.08,0],[boom,4.25,0]],.024);
        }
        for(const sign of [-1,1])tube(edge,[[tip,11.23,0],[mastX+1.0,1.98,sign*3.75]],.028);
        const capstan=pin(copper,mastX+1.42,2.33,.45,.58,.87);
        capstan.rotation.x=Math.PI/2;
      }
    }
    const stern=tug?8.95:23.0,flagBase=tug?1.8:3.1,flagHeight=tug?3.18:4.90;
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
    const rotors=(tug?[-4.6,5.4]:[-12.8,14.4]).map(x=>({
      x,y:tug?-4.1:-5.75,offset:tug?2.35:3.7,radius:tug?1.78:2.7,anchorY:tug?-1.98:-2.85,anchorZ:tug?1.8:2.7
    }));
    installLiftPropellers(root,rotors,{mount:edge,blade:metal});
    if(tug)mountShipFlak(root,[-6.45,2.43,0],{scale:.54,twin:false});
    else mountShipFlak(root,[22.3,3.04,0],{scale:.76,twin:false});
    trimShip(root,stations,name);
    return root;
  });
}

/** Steel harbour launch carried at the east mill's loading stage. */
export function buildGrainTender(scene,materials){
  const B=BABYLON,root=new B.TransformNode('eastGrainTender',scene);
  const hull=paintShipSteel(scene,'grainTenderOchre','#ce8e38',{
    panels:[2.6,.81],repair:[-3.05,.63,.85],patchSize:[1.5,.68],tile:3,wear:.97,
  });
  const deck=scene.getMaterialByName('cfCruiserDeckSteelMat');
  const keel=paintShipSteel(scene,'grainTenderKeel','#315c72',{
    panels:[2.4,.76],repair:[2.4,-.58,1],patchSize:[1.25,.4],tile:0,wear:.78,
  });
  const stations=[
    [-7.9,.05,1.55,-.7],[-7.1,.59,1.49,-.99],[-5.7,1.24,1.33,-1.31],
    [-3.7,1.78,1.16,-1.43],[-.2,1.88,1.06,-1.43],[3.5,1.82,1.06,-1.24],
    [5.8,1.56,1.11,-.96],[7.05,.87,1.17,-.66],[7.36,.22,1.17,-.60]
  ].map(([x,w,top,keel])=>({x,halfBeamTop:w,halfBeamMid:.86*w,halfBeamKeel:.24*w,yTop:top,yMid:.04,yKeel:keel}));
  createLoftedHull(scene,'tenderHull',stations,{hull,crimson:keel,white:materials.get('ivory'),deckSteel:deck},root,null,{decorate:false,solid:true,bowRake:1.2,platedDeck:true});
  const groups=new Map();
  const place=(mesh,finish,x,y,z)=>{
    mesh.position.set(x,y,z);
    if(!groups.has(finish))groups.set(finish,[]);
    groups.get(finish).push(mesh);
    return mesh;
  };
  const box=(mat,x,y,z,width,height,depth)=>place(B.MeshBuilder.CreateBox('tenderFitting',{width,height,depth},scene),mat,x,y,z);
  const rod=(mat,points,r)=>place(B.MeshBuilder.CreateTube('tenderPipe',{path:points.map(p=>B.Vector3.FromArray(p)),radius:r,tessellation:8},scene),mat,0,0,0);
  const cabin=(mat,shape,y,h,taper)=>{
    const n=shape.length,positions=[],indices=[],normals=[],uvs=[];
    for(const [level,s] of [[y,1],[y+h,taper]])for(const [x,z] of shape){positions.push(x*s-2.0,level,z*s);uvs.push(x/3,z/3+level); }
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      indices.push(i,j,i+n,j,j+n,i+n);
    }
    for(let i=1;i<n-1;i++)indices.push(n,n+i,n+i+1);
    B.VertexData.ComputeNormals(positions,indices,normals);
    const m=new B.Mesh('tenderWheelhouse',scene),data=new B.VertexData();
    Object.assign(data,{positions,indices,normals,uvs});data.applyToMesh(m);
    place(m,mat,0,0,0);
  };
  const plan=[[-1.44,-.63],[-.97,-1.04],[1.1,-1.04],[1.29,-.86],[1.29,.86],[1.1,1.04],[-.97,1.04],[-1.44,.63]];
  cabin('ivory',plan,1.07,1.55,.91);
  cabin('blue',plan.map(([x,z])=>[x*1.06,z*1.1]),2.63,.14,.97);
  for(const side of [-1,1]){
    box('glass',-3.32,2.17,side*.32,.065,.49,.53);
    box('glass',-2.49,2.17,side*.993,.72,.49,.057);
    box('ochre',-1.37,1.82,side*.995,.55,.99,.054);
    const rail=stations.slice(1,-1).map(s=>[s.x,s.yTop+.53,side*(s.halfBeamTop-.09)]);
    rod('alloy',rail,.031);
    for(const [x,y,z] of rail)rod('alloy',[[x,y-.54,z],[x,y,z]],.026);
    for(const x of [1,3.3,5.15]){
      const z=side*(x>4?1.55:1.8);
      const fender=place(B.MeshBuilder.CreateTorus('tenderRopeFender',{diameter:.48,thickness:.15,tessellation:12},scene),'apron',x,.81,z);
      fender.rotation.x=Math.PI/2;
      rod('ochre',[[x,1.18,z],[x,.98,z]],.028);
    }
  }
  for(let i=0;i<8;i++)
    box(i%2?'ochre':'alloy',3.1,1.15,(i-3.5)*.31,5.25,.08,.283);
  box('blue',3.33,1.38,0,1.33,.45,.79);
  rod('alloy',[[.16,1.16,-1.08],[.16,2.02,-1.08],[.43,2.17,-1.08]],.09);
  rod('blue',[[-4.48,1.31,0],[-4.15,4.55,0]],.048);
  rod('alloy',[[-4.27,3.48,-.7],[-4.27,3.48,.7]],.026);
  for(const [mat,parts] of groups){
    const m=B.Mesh.MergeMeshes(parts,true,true);
    m.parent=root;m.name='tender_'+mat;m.material=materials.get(mat);m.receiveShadows=true;
  }
  mountServiceEnsign(scene,root,new B.Vector3(6.4,2.23,0),1.06,.48);
  rodOnStern();
  function rodOnStern(){
    const pole=B.MeshBuilder.CreateCylinder('tenderFlagstaff',{height:1.17,diameter:.061},scene);
    pole.parent=root;pole.position.set(6.4,1.65,0);pole.material=materials.get('alloy');
  }
  const drive=installLiftPropellers(root,[-3.9,4].map(x=>({x,y:-1.96,offset:1.55,radius:1.15,anchorY:-.42,anchorZ:.78})),{mount:materials.get('alloy'),blade:materials.get('ochre')});
  drive.power=.35;
  for(const {mesh} of drive.rotors)mesh.name='tenderLiftPropeller';
  mountShipFlak(root,[-5.24,1.29,0],{scale:.40,twin:false});
  trimShip(root,stations,'tender');
  return root;
}
