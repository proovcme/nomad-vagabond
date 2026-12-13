import {trimShip} from '../content/fleetTrim.js';
import {createLoftedHull,applyCruiserDeckMaterial} from './flightDeckCruiser.js';
import {installLiftPropellers} from './liftPropellers.js';
import {fleetDeckMaterial,buildCarrierAirWing} from './fleetFittings.js';
import {makeSolid} from '../collisions.js?v=mission1';
import {mountServiceEnsign} from './serviceEnsign.js';
import {aimShipFlak,mountHyperboloid,mountShipFlak,mountTorpedoRack,releaseShipTorpedo} from './navalFittings.js';
import {buildPursuitDestroyer} from './pursuitDestroyer.js';
import {paintShipSteel} from './serviceFinish.js';

class CarrierDeckPaint extends BABYLON.MaterialPluginBase {
  constructor(material) {
    super(material,'CarrierDeckPaint',210);
    this._enable(true);
  }
  getCustomCode(type) {
    if (type === 'vertex') return {
      CUSTOM_VERTEX_DEFINITIONS:'varying vec3 carrierDeckPoint;',
      CUSTOM_VERTEX_UPDATE_POSITION:'carrierDeckPoint = positionUpdated;',
    };
    return {
      CUSTOM_FRAGMENT_DEFINITIONS:`
        varying vec3 carrierDeckPoint;
        float carrierStripe(vec2 point, vec2 halfSize, vec2 pixel) {
          vec2 edge = 1.0 - smoothstep(halfSize - pixel, halfSize + pixel, abs(point));
          return edge.x * edge.y;
        }
      `,
      CUSTOM_FRAGMENT_UPDATE_ALBEDO:`
        if (carrierDeckPoint.y > 18.54) {
          vec2 p = carrierDeckPoint.xz;
          vec2 pixel = clamp(fwidth(p)*.55, vec2(.01), vec2(.85));
          vec2 lift = vec2(abs(p.x)-48.0,p.y);
          float liftPlate = carrierStripe(lift,vec2(5.55,5.35),pixel);
          surfaceAlbedo *= mix(vec3(1.0),vec3(.66,.73,.75),liftPlate);
          float border = carrierStripe(vec2(abs(lift.x)-5.55,lift.y),vec2(.12,5.35),pixel);
          border = max(border,carrierStripe(vec2(abs(lift.y)-5.35,lift.x),vec2(.12,5.55),pixel.yx));
          surfaceAlbedo = mix(surfaceAlbedo,vec3(.58,.32,.074),border);
          float center = carrierStripe(vec2(mod(p.x+92.15,10.3)-5.15,p.y),vec2(2.9,.165),pixel);
          center *= step(abs(p.x),87.0)*step(6.0,abs(lift.x));
          float ends = carrierStripe(vec2(abs(p.x)-90.0,mod(p.y+1.5,3.0)-1.5),vec2(.85,.52),pixel);
          ends *= step(1.5,abs(p.y))*step(abs(p.y),6.6);
          float stands = carrierStripe(vec2(min(min(abs(p.x-48.0),abs(p.x-61.0)),abs(p.x-73.0)),p.y-12.6),vec2(2.6,.12),pixel);
          surfaceAlbedo = mix(surfaceAlbedo,vec3(.84,.77,.61),max(max(center,ends),stands));
        }
      `,
    };
  }
}

export function buildCarrierGroup(scene,shadowGenerator){
  const B=BABYLON;
  const material=key=>scene.getMaterialByName('cfCruiser'+key+'Mat');
  const dark=material('HullDark'),steel=material('DeckSteel'),white=material('White');
  const teak=fleetDeckMaterial(scene);
  const flightDeck = teak.clone('carrierFlightDeckPaint');
  new CarrierDeckPaint(flightDeck);
  const carrierBlue=paintShipSteel(scene,'carrierShellBlue','#244969',{
    panels:[12,3.1],repair:[-40,8.85,7],patchSize:[6.9,2.7],tile:3,wear:.74,
  });
  const scoutGreen=paintShipSteel(scene,'torpedoBoatGreenSteel','#287e6a',{
    panels:[5.8,1.45],repair:[-16,1.83,2],patchSize:[3.65,1.18],tile:0,wear:.94,
  });
  const oxide=paintShipSteel(scene,'fleetHullOxide','#d65a3a',{
    panels:[8.5,2],repair:[12,-1.47,3],patchSize:[2.9,.80],tile:1,wear:.64,
  });
  const funnelOchre=paintShipSteel(scene,'fleetFunnelOchre','#dc9a41',{
    panels:[4.5,2.1],repair:[1.4,7.2,0],patchSize:[1.8,1],tile:1,wear:.4,
  });
  const group=new B.TransformNode('carrierGroup',scene);
  const forms=[['carrier','fleetCarrier',[
    [-106,.19,12.06,-4.8],[-102,2.00,12.03,-7.0],[-96,5.1,12.01,-9.7],[-83,8.8,12.0,-11.4],
    [-66,12.9,12.0,-12.85],[-43,16,12.0,-13.2],[-12,16.47,12.0,-13.35],
    [29,16.9,12.0,-13.28],[65,15.8,12.0,-12.1],[83,12.7,11.98,-9.45],
    [92,9.4,11.95,-7.0],[98,5.4,11.9,-4.85],[101,1.1,11.82,-3.5]
  ]],['torpedoBoat','fleetTorpedoBoat',[
    [-36,.11,4.9,-.9],[-31,1.62,4.52,-2.6],[-24,3.18,4.27,-3.24],[-15,4.07,4.14,-3.65],
    [-7,4.27,2.8,-3.7],[13,4.19,2.64,-3.4],[24,3.60,2.67,-3],[32,2.51,2.73,-2.36],[35,1.34,2.76,-1.76]
  ]]];
  const ships=forms.map(([id,name,form])=>{
    const carrier=id==='carrier',root=new B.TransformNode(name,scene);
    root.parent=group;
    const stations=form.map(([x,w,y,k])=>({x,halfBeamTop:w,halfBeamMid:w*.87,halfBeamKeel:w*.29,yTop:y,yMid:.18,yKeel:k}));
    const hull=carrier?carrierBlue:scoutGreen;
    const hullMesh=createLoftedHull(scene,name+'Hull',stations,{hull,crimson:oxide,white,deckSteel:steel},root,shadowGenerator,{
      decorate:false,solid:true,platedDeck:true,bowRake:carrier?5:2.25
    });
    hullMesh.isPickable=true;
    const batches=new Map();
    const structure=[];
    const shellMaterials=new Map();
    const add=(m,mat,x=0,y=0,z=0)=>{
      m.position.set(x,y,z);
      if(!batches.has(mat))batches.set(mat,[]);
      batches.get(mat).push(m);return m;
    };
    const slab=(mat,x,y,z,w,h,d)=>add(B.MeshBuilder.CreateBox('shipFitting',{width:w,height:h,depth:d},scene),mat,x,y,z);
    const tube=(mat,points,r)=>add(B.MeshBuilder.CreateTube('shipRigging',{path:points.map(p=>B.Vector3.FromArray(p)),radius:r,tessellation:7},scene),mat);
    const shell=(mat,x,y,z,height,top,bottom,width=1,tilt=0)=>{
      const m=add(B.MeshBuilder.CreateCylinder('shipFitting',{height,diameterTop:top,diameterBottom:bottom,tessellation:18},scene),mat,x,y,z);
      m.scaling.z=width;m.rotation.z=tilt;return m;
    };
    function solid(mat,outline,bottom,top,capTriangles=null){
      const n=outline.length,positions=[],indices=[],uvs=[],normals=[];
      for(const y of [bottom,top])for(const [x,z] of outline){positions.push(x,y,z);uvs.push(x/6,z/6);}
      for(let i=0;i<n;i++){
        const j=(i+1)%n;
        indices.push(i,j,i+n,j,j+n,i+n);
      }
      if (capTriangles) {
        // Separate cap vertices keep the deck flat shaded, including at the lip.
        positions.push(...positions);uvs.push(...uvs);
        for(const [a,b,c] of capTriangles) indices.push(2*n+a,2*n+c,2*n+b,3*n+a,3*n+b,3*n+c);
      } else {
        for(let i=1;i<n-1;i++)indices.push(0,i+1,i,n,n+i,n+i+1);
      }
      B.VertexData.ComputeNormals(positions,indices,normals);
      const m=new B.Mesh('formedDeck',scene),data=new B.VertexData();
      Object.assign(data,{positions,indices,uvs,normals});data.applyToMesh(m);
      if (mat===flightDeck) add(m,mat);
      else structure.push([m,mat]);
    }
    const clipped=(x,z,length,width,cut)=>{
      const a=x-length/2,b=x+length/2,c=z-width/2,d=z+width/2;
      return [[a,c+cut],[a+cut,c],[b-cut,c],[b,c+cut],[b,d-cut],[b-cut,d],[a+cut,d],[a,d-cut]];
    };
    function buildFlightDeck(){
      const deckY=18.55;
      // Abreast the lifts the hangar joins the hull with a continuous plated shoulder.
      // Some intervals are recessed galleries, so the side silhouette contains real openings.
      const rows=[
        [-104,1.10,1.33],[-94,5.91,6.18],[-83,8.87,10.4],[-66,12.92,13.9],[-55,14.74,15.58],[-43,16.03,17.17],
        [-38,16.13,17.49],[-27,16.29,17.85],[-21,16.4,18.16],[-10,16.56,18.51],[2,16.69,18.68],
        [17,16.8,18.72],[30,16.93,18.8],[41,16.6,18.33],[55,16.16,17.7],[66,15.67,17.16],
        [77,13.91,15.77],[88,10.81,14.32],[94,8.35,12.59],[98,5.4,10.23],[98.25,5.15,7.16]
      ];
      root.galleryRows=rows;
      const overhang=x=>.32+2*Math.max(0,1-Math.abs(x-9)/26);
      const port=(x,w)=>w+.35,starboard=(x,w)=>w+overhang(x);
      const cap=[
        ...rows.map(([x,,w])=>[x,-port(x,w)]),
        ...rows.slice().reverse().map(([x,,w])=>[x,starboard(x,w)])
      ];
      // The recessed edges make this outline concave. Triangulate row by row.
      const caps=[];
      for(let i=0;i<rows.length-1;i++){
        const right=cap.length-1-i;
        caps.push([i,i+1,right-1],[i,right-1,right]);
      }
      solid(flightDeck,cap,18.10,deckY,caps);
      for(const side of [-1,1]){
        const points=rows.map(([x,,w])=>[x,deckY-.43,side*((side===1?starboard:port)(x,w)-.10)]);
        tube(dark,points,.24);
        const lowerEdge=rows.map(([x,w])=>[x,12.12,side*w]);
        tube(dark,lowerEdge,.105);
        const edge=rows.slice(2,-3).map(([x,base,w])=>[x,17.64,side*(base+(w-base)*.916+.05)]);
        tube(carrierBlue,edge,.134);
        for(let i=0;i<rows.length-1;i++){
          const [x,a,b]=rows[i], [end,c,d]=rows[i+1];
          const gallery=[6,8,12,14].includes(i);
          const band=(lo,hi,setback,mat)=>panel(mat,[
            [x,lo,side*(a+(b-a)*(lo-11.96)/6.2-setback)],
            [end,lo,side*(c+(d-c)*(lo-11.96)/6.2-setback)],
            [end,hi,side*(c+(d-c)*(hi-11.96)/6.2-setback)],
            [x,hi,side*(a+(b-a)*(hi-11.96)/6.2-setback)]
          ],side);
          if(gallery){
            band(12.02,13.15,0,hull);
            band(16.91,18.10,0,hull);
            band(13.11,16.99,2.35,dark);
            for(const [at,beam,top] of [[x,a,b],[end,c,d]]){
              const braces=[[at,13.12,side*(beam+.15)],[at,16.96,side*(top-.35)]];
              tube(steel,braces,.14);
            }
            for(const y of [13.48,16.82])tube(dark,[[x,y,side*(a+.64)],[end,y,side*(c+.64)]],.14);
            for(let j=1;j<5;j++){
              const t=j/5,z=side*(a+(c-a)*t+.64),xx=x+(end-x)*t;
              tube(steel,[[xx,13.53,z],[xx,14.57,z]],.07);
            }
            tube(steel,[[x,14.59,side*(a+.64)],[end,14.59,side*(c+.64)]],.069);
          }else band(12.0,18.10,0,hull);
        }
        for(const [x,z] of [[-64,13.9],[-39,17.35],[32,18.76],[56,17.75]]){
          const dx=x<0?3.7:3.9;
          tube(hull,[[x-dx,12.4,side*(z-1.6)],[x-1.8,14.13,side*(z-.45)],[x+1.47,14.13,side*(z-.45)],[x+dx,15.1,side*(z-.55)]],.16);
        }
        for(const x of [-66,-58,19,27,64,71]){
          const k=rows.findIndex(r=>r[0]>=x),left=rows[k-1],right=rows[k],t=(x-left[0])/(right[0]-left[0]);
          const width=left[1]+(right[1]-left[1])*t;
          const top=left[2]+(right[2]-left[2])*t;
          const z=side*((width+top)/2+.12);
          const bezel=shell(steel,x,15.16,z,.17,.65,.69);
          bezel.rotation.x=Math.PI/2;
          const window=shell(dark,x,15.16,z+side*.10,.15,.47,.47);
          window.rotation.x=Math.PI/2;
        }
        // Conforming deck-edge safety galleries with thin rails and a series of stanchions.
        for(const [start,end,z] of [[-68,-43,12.78],[33,60,16.72]]){
          tube(white,[[start,deckY+.037,side*(z-.50)],[end,deckY+.037,side*(z-.50)]],.072);
        }
        for(const [start,end,z] of [[-73,-50,14.28],[32,58,17.05],[72,88,12.91]]){
          tube(dark,[[start,deckY+.99,side*z],[end,deckY+.99,side*z]],.052);
          for(let x=start;x<=end;x+=3.8)tube(steel,[[x,deckY+.015,side*z],[x,deckY+.99,side*z]],.053);
        }
      }
      panel(hull,[[-104,12,-1.10],[-104,12,1.10],[-104,18.1,1.33],[-104,18.1,-1.33]],1);
      panel(hull,[[98.25,12,5.15],[98.25,12,-5.15],[98.25,18.1,-7.16],[98.25,18.1,7.16]],1);
      solid(steel,clipped(10,14.8,38.8,8.9,3.25),deckY-.04,21.08);
      solid(steel,clipped(11,14.6,24,6.8,3),21.08,24.4);
      solid(white,clipped(2.60,14.5,17.4,7.4,1.68),23.57,26.26);
      solid(dark,clipped(2.58,14.5,18.2,7.91,1.78),26.19,26.67);
      for(let i=0;i<5;i++)slab(dark,-6.13,25.13,12.76+i*.85,.13,.79,.65);
      for(const side of [-1,1]){
        const z=14.5+side*3.72;
        for(let i=0;i<7;i++)slab(dark,-3.14+i*1.56,25.13,z,1.17,.79,.096);
        const railZ=14.8+side*4.30;
        tube(dark,[[-5.3,22.08,railZ],[24.5,22.08,railZ]],.057);
        for(let x=-5.3;x<=24.5;x+=3.73)tube(steel,[[x,21.03,railZ],[x,22.08,railZ]],.051);
      }
      shell(steel,-3.5,27.14,14.5,1.3,1.64,2.27,1);
      tube(dark,[[-3.5,27.67,13.29],[-3.5,27.67,15.71]],.066);
      shell(funnelOchre,18.12,25.8,12.96,7.2,5.14,6.46,.70,-.12);
      shell(dark,18.57,29.78,12.96,1.27,5.2,5.35,.70,-.12);
      tube(dark,[[3.2,26.27,13.0],[4.63,34.2,13.0],[5.24,39.12,13.0]],.145);
      tube(dark,[[4.63,34.19,9.4],[4.63,34.19,16.65]],.082);
      tube(dark,[[11,25.14,16.27],[4.63,34.19,16.65],[-4.0,26.26,15.59]],.047);
      mountServiceEnsign(scene,root,new B.Vector3(5.23,38.78,13),3.35,1.49);
    }
    function panel(mat,points,side){
      const ix=side===1?[0,2,1,0,3,2]:[0,1,2,0,2,3];
      const positions=points.flat(),normals=[];
      B.VertexData.ComputeNormals(positions,ix,normals);
      const m=new B.Mesh('hangarPlating',scene),vd=new B.VertexData();
      Object.assign(vd,{positions,indices:ix,normals,uvs:points.flatMap(([x,y])=>[x/11,y/6.1])});
      vd.applyToMesh(m);
      if(!shellMaterials.has(mat))shellMaterials.set(mat,[]);
      shellMaterials.get(mat).push(m);
    }
    if(carrier){
      buildFlightDeck();
      mountHyperboloid(root,[25.1,21.08,15.4]);
      for(const side of [-1,1]){
        mountShipFlak(root,[-54,17.75,side*15.3],{scale:1.27,gallery:true});
        mountShipFlak(root,[65,17.62,side*17.18],{scale:1.24,gallery:true});
      }
    }else{
      solid(hull,clipped(-13,0,13.4,6.1,1.8),3.9,6.7);
      solid(white,clipped(-13.5,0,8.5,5.45,1.32),6.72,8.22);
      solid(dark,clipped(-13.5,0,9,5.88,1.43),8.24,8.49);
      for(const z of [-1.33,0,1.33])slab(dark,-17.79,7.74,z,.10,.55,.74);
      for(const side of [-1,1])for(const x of [-14.7,-13.3,-11.9])slab(dark,x,7.73,side*2.76,.91,.54,.10);
      shell(funnelOchre,1.5,6.33,0,6.9,2.83,3.71,.81,-.12);
      shell(dark,1.92,9.96,0,.79,2.95,2.99,.81,-.12);
      tube(dark,[[-16.2,8.48,0],[-14.2,15.2,0],[-13.8,17.1,0]],.117);
      tube(dark,[[-14.4,14.3,-2.42],[-14.4,14.3,2.42]],.065);
      mountServiceEnsign(scene,root,new B.Vector3(-14,16.7,0),2.0,.79);
      mountTorpedoRack(root,[9.2,2.635,0],{count:2,scale:.94,yaw:.46});
      mountTorpedoRack(root,[18.7,2.65,0],{count:2,scale:.94,yaw:-.46});
      mountShipFlak(root,[-24,4.26,0],{scale:.91,twin:false});
      mountShipFlak(root,[28,2.70,0],{scale:.87,twin:false});
      for(const side of [-1,1]){
        const points=stations.slice(1,-1).map(s=>[s.x,s.yTop+.76,side*(s.halfBeamTop-.14)]);
        tube(dark,points,.05);
        for(const [x,y,z] of points)tube(dark,[[x,y-.74,z],[x,y,z]],.045);
      }
    }
    for(const [mat,pieces] of batches){
      const m=B.Mesh.MergeMeshes(pieces,true,true);m.parent=root;m.name=name+'_'+mat.name;
      m.material=mat;m.receiveShadows=true;m.isPickable=false;
      if(mat===steel||mat===flightDeck)applyCruiserDeckMaterial(m,mat);
      if(mat===flightDeck){makeSolid(m);m.isPickable=true;}
      shadowGenerator?.addShadowCaster(m,false);
    }
    for(const [mesh,mat] of structure){
      mesh.parent=root;mesh.name=name+'Superstructure_'+mat.name;
      mesh.material=scene.metadata?.fleetExhibit?mat.clone(mesh.name):mat;mesh.receiveShadows=true;
      makeSolid(mesh);shadowGenerator?.addShadowCaster(mesh,false);
    }
    for(const [mat,plates] of shellMaterials){
      const wall=B.Mesh.MergeMeshes(plates,true,true);
      wall.name=name+'HangarSide_'+mat.name;wall.parent=root;wall.material=mat;
      wall.receiveShadows=true;makeSolid(wall);shadowGenerator?.addShadowCaster(wall,false);
    }
    const mounts=carrier?[-51,0,54].map(x=>({x,y:-12,offset:12.6,radius:8.4,anchorY:-4.3,anchorZ:8.3})):
      [-17,17].map(x=>({x,y:-4.4,offset:4.1,radius:3.52,anchorY:-1.6,anchorZ:2.42}));
    installLiftPropellers(root,mounts,{mount:dark,blade:steel},{cowled:carrier});
    trimShip(root,stations,carrier?'carrier':'swift');
    return root;
  });
  const [carrier,scout]=ships;
  // The fleet carrier is a larger class than the 199 m aviation cruiser.
  carrier.scaling.setAll(1.25);
  scout.position.set(42,-23,154);
  const escorts=[[-118,-17,94],[106,-15,-100]].map(([x,y,z],i)=>{
    const escort=buildPursuitDestroyer(scene,`fleetDestroyer${i+1}`);
    escort.parent=group;
    escort.position.set(x,y,z);
    ships.push(escort);
    return {escort,z};
  });
  const wing=buildCarrierAirWing(carrier);
  return {root:group,ships,wing,escorts,update(time){
    escorts.forEach(({escort,z},i)=>{escort.position.z=z+5*Math.sin(time*.14+i*Math.PI);});
    wing.update(time);
  },guard(position){
    return escorts.map(({escort})=>({escort,muzzle:aimShipFlak(escort,position)}));
  },launchTorpedo(position,dt){
    for(const {escort} of escorts){
      const torpedo=releaseShipTorpedo(escort,position,dt);
      if(torpedo)return torpedo;
    }
    return null;
  }};
}
