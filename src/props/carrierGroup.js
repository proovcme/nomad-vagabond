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
          // T-shaped elevator from the 1923 upper-deck plan.
          vec2 lift = vec2(p.x-13.35,p.y+1.08);
          vec2 throat = vec2(p.x-22.87,p.y+1.08);
          float liftPlate = max(carrierStripe(lift,vec2(4.44,8.58),pixel),
                                carrierStripe(throat,vec2(5.14,2.92),pixel));
          float inside = max(carrierStripe(lift+vec2(-.115,0.),vec2(4.32,8.35),pixel),
                             carrierStripe(throat+vec2(.24,0.),vec2(5.14,2.69),pixel));
          surfaceAlbedo *= mix(vec3(1.0),vec3(.58,.68,.72),liftPlate);
          surfaceAlbedo = mix(surfaceAlbedo,vec3(.78,.45,.10),max(0.,liftPlate-inside));
          float center = carrierStripe(vec2(mod(p.x+103.15,10.3)-5.15,p.y),vec2(2.9,.165),pixel);
          center *= step(-55.0,p.x)*step(p.x,87.0)*(1.-liftPlate);
          float ends = carrierStripe(vec2(min(abs(p.x+57.0),abs(p.x-90.0)),mod(p.y+1.5,3.0)-1.5),vec2(.85,.52),pixel);
          ends *= step(1.5,abs(p.y))*step(abs(p.y),6.6);
          float stands = carrierStripe(vec2(min(min(abs(p.x-48.0),abs(p.x-61.0)),abs(p.x-73.0)),p.y-9.6),vec2(2.6,.12),pixel);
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
    // S-584-183, main profile only. The separate stern at left is an alternative.
    [-106,.19,15.92,12.85],[-100,2.52,15.43,10.12],[-98.9,3.01,15.31,-.85],[-97,3.82,15.19,-2.14],
    [-83,7.73,14.86,-2.14],[-66,11.55,14.62,-2.14],[-50,13.16,14.56,-2.14],
    [-49.9,13.17,12,-2.14],[-43,13.59,12,-2.14],[-12,14.05,12,-2.14],
    [29,14.12,12,-2.14],[65,11.48,12,-2.14],[81,8.1,12,-2.14],[87,6.6,12,1.71],
    [93.4,4.7,12,1.71],[93.5,4.66,12,4.91],[98,3.1,12,5.28],[101,1.1,12,6.25]
  ]],['torpedoBoat','fleetTorpedoBoat',[
    [-36,.11,5.39,-.9],[-31,1.62,4.91,-2.6],[-24,2.91,4.51,-3.24],[-15,3.41,4.4,-3.65],[-9,3.55,4.46,-3.7],
    [-6,3.56,2.54,-3.7],[13,3.36,2.49,-3.4],[24,2.98,2.49,-3],[32,2.05,2.58,-2.36],[35,.73,2.65,-1.76]
  ]]];
  const ships=forms.map(([id,name,form])=>{
    const carrier=id==='carrier',root=new B.TransformNode(name,scene);
    root.parent=group;
    const stations=form.map(([x,w,y,k])=>({x,halfBeamTop:w,halfBeamMid:w*.87,halfBeamKeel:w*.29,yTop:y,yMid:carrier?Math.max(4.5,k+(y-k)*.33):.18,yKeel:k}));
    const hull=carrier?carrierBlue:scoutGreen;
    const hullMesh=createLoftedHull(scene,name+'Hull',stations,{hull,crimson:oxide,white,deckSteel:steel},root,shadowGenerator,{
      decorate:false,solid:true,platedDeck:true,bowRake:carrier?1.15:2.25
    });
    hullMesh.isPickable=true;
    const batches=new Map();
    const structure=[];
    let island=false;
    const shellMaterials=new Map();
    const add=(m,mat,x=0,y=0,z=0)=>{
      m.position.set(x,y,z);
      if(island){structure.push([m,mat]);return m}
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
      // Widths are read independently from the upper and hangar plans.
      const rows=[
        [-50,13.16,13.21],[-43,13.59,13.67],[-38,13.66,13.81],[-27,13.83,13.95],
        [-21,13.92,14.05],[-10,14.06,14.15],[2,14.08,14.18],[17,14.1,14.2],
        [30,14.05,14.16],[41,13.24,14.07],[55,12.21,13.96],[66,11.27,13.79],
        [77,8.95,13.51],[88,6.3,13.26],[94,4.43,13.02],[98,3.1,12.67],[98.25,2.93,11.74]
      ];
      root.galleryRows=rows;
      const port=(x,w)=>w+.35,starboard=(x,w)=>w+.33;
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
      // The short port extension reaches ahead of the island, with a diagonal
      // return at its starboard edge. It is not a full-width square bow.
      solid(flightDeck,[[-62.8,-11.45],[-60.28,-13.02],[-50,-13.56],[-50,10.12],[-62.8,3.8]],
        18.10,deckY,[[0,1,2],[0,2,3],[0,3,4]]);
      for(const z of [-11.4,-7.2,-2.83,2.4]){
        tube(steel,[[-62.42,14.61,z],[-62.42,18.1,z],[-55.43,14.62,z]],.148);
        tube(steel,[[-56,14.61,z],[-56,18.1,z],[-50,14.62,z]],.148);
      }
      tube(dark,[[-62.74,18.06,-11.4],[-62.74,18.06,3.8],[-50,18.06,10.12]],.157);
      for(const side of [-1,1]){
        const points=rows.map(([x,,w])=>[x,deckY-.43,side*((side===1?starboard:port)(x,w)-.10)]);
        tube(dark,points,.24);
        const lowerEdge=rows.map(([x,w])=>[x,12.12,side*w]);
        tube(dark,lowerEdge,.105);
        const edge=rows.slice(2,-3).map(([x,base,w])=>[x,17.64,side*(base+(w-base)*.916+.05)]);
        tube(carrierBlue,edge,.134);
        for(let i=0;i<rows.length-1;i++){
          const [x,a,b]=rows[i], [end,c,d]=rows[i+1];
          const gallery=[-38,-21,30,55].includes(x);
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
        for(const [x,z] of [[-39,13.84],[32,14.18],[56,13.95]]){
          const dx=x<0?3.7:3.9;
          tube(hull,[[x-dx,12.4,side*(z-1.6)],[x-1.8,14.13,side*(z-.45)],[x+1.47,14.13,side*(z-.45)],[x+dx,15.1,side*(z-.55)]],.16);
        }
        for(const x of [-46,-41,19,27,64,71]){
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
        for(const [start,end,z] of [[-49,-27,13.15],[33,60,13.57]]){
          tube(white,[[start,deckY+.037,side*(z-.50)],[end,deckY+.037,side*(z-.50)]],.072);
        }
        for(const [start,end,z] of [[-49,-28,13.36],[32,58,14.11],[72,88,12.91]]){
          tube(dark,[[start,deckY+.99,side*z],[end,deckY+.99,side*z]],.052);
          for(let x=start;x<=end;x+=3.8)tube(steel,[[x,deckY+.015,side*z],[x,deckY+.99,side*z]],.053);
        }
      }
      panel(hull,[[-50,12,-13.16],[-50,12,13.16],[-50,18.1,13.21],[-50,18.1,-13.21]],1);
      panel(hull,[[98.25,12,2.93],[98.25,12,-2.93],[98.25,18.1,-11.74],[98.25,18.1,11.74]],1);
      // Keep the offset island independent of the hangar clipping plane.
      island=!!scene.metadata?.fleetExhibit;
      // S-584-183. Short island forward of the broad, separate stack.
      solid(steel,clipped(-15,11.72,53,6.41,2.4),deckY-.04,20.78);
      solid(steel,clipped(-29,11.72,18,5.81,1.6),20.78,23.38);
      for(const side of [-1,1]){
        const z=11.72+side*3.06;
        tube(dark,[[-40,21.72,z],[10,21.72,z]],.052);
        for(let x=-40;x<11;x+=2.5)tube(steel,[[x,20.77,z],[x,21.72,z]],.049);
        tube(steel,[[-22.11,18.57,11.72+side*2.7],[-28.8,37.66,11.72]],.23);
      }
      tube(dark,[[-28.5,23.39,11.72],[-28.8,37.66,11.72],[-29.3,40.31,11.72]],.205);
      tube(dark,[[-28.6,36.69,6.52],[-28.6,36.69,16.92]],.108);
      island=false;
      mountServiceEnsign(scene,root,new B.Vector3(-29.22,40.1,11.72),3.35,1.49);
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
      // The glass bridge and the stack share a batched visual material.
      // Give each its own contact envelope to keep the space between them open.
      if(!scene.metadata?.fleetExhibit){
        for(const [part,x,z,w,d,bottom,top] of [
          ['Bridge',-29.7,11.72,16.4,6.13,23.38,28.46],
          ['Stack',-6.51,11.72,14.88,5.74,20.78,34.79]
        ]){
          const contact=B.MeshBuilder.CreateBox(name+'Superstructure_'+part,{width:w,depth:d,height:top-bottom},scene);
          contact.parent=root;contact.position.set(x,(bottom+top)/2,z);
          contact.isVisible=false;contact.isPickable=false;makeSolid(contact);
        }
      }
      mountHyperboloid(root,[.92,20.78,11.72]);
      for(const side of [-1,1]){
        mountShipFlak(root,[60.2,18.53,side*12.84],{scale:1.27,gallery:true});
        mountShipFlak(root,[69.42,18.54,side*12.68],{scale:1.24,gallery:true});
      }
    }else{
      solid(hull,clipped(-11.93,0,7.1,4.55,1.15),4.21,6.88);
      solid(white,clipped(-12,0,6.48,4.04,1.07),6.89,9.08);
      solid(dark,clipped(-12,0,6.75,4.31,1.11),9.09,9.39);
      for(const z of [-1.33,0,1.33])slab(dark,-15.24,8.19,z,.10,.55,.74);
      for(const side of [-1,1])for(const x of [-13.6,-12.26,-10.9])slab(dark,x,8.19,side*2.04,.91,.54,.10);
      shell(funnelOchre,-5.89,6.35,0,6.52,3.17,3.81,.81,-.21);
      shell(dark,-5.17,9.78,0,.79,3.22,3.28,.81,-.21);
      tube(dark,[[-9.04,9.34,0],[-8.21,16.3,0],[-7.61,19.27,0]],.117);
      tube(dark,[[-8.45,14.3,-2.42],[-8.45,14.3,2.42]],.065);
      tube(dark,[[14.8,2.67,0],[16.4,12.47,0]],.097);
      tube(dark,[[16.08,10.6,-1.76],[16.08,10.6,1.76]],.069);
      tube(dark,[[-8.21,16.3,0],[16.4,12.46,0]],.031);
      slab(steel,5.84,4.76,0,25.79,.22,1.24);
      for(const sign of [-1,1]){
        tube(dark,[[-6.85,5.35,sign*.59],[18.6,5.35,sign*.59]],.036);
        for(let x=-6.66;x<18.65;x+=1.38)tube(dark,[[x,4.86,sign*.59],[x,5.35,sign*.59]],.033);
        for(const x of [1.32,6.3,14.18,17.52])tube(hull,[[x,2.46,sign*.61],[x,4.67,sign*.61]],.089);
      }
      solid(hull,clipped(17.78,0,3.37,3.82,.48),2.49,4.73);
      mountServiceEnsign(scene,root,new B.Vector3(-7.66,18.8,0),2.0,.79);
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
    const mounts=carrier?[-51,0,54].map(x=>({x,y:-5,offset:12.6,radius:8.4,anchorY:4.3,anchorZ:7.3})):
      [-17,17].map(x=>({x,y:-4.4,offset:4.1,radius:3.52,anchorY:-1.6,anchorZ:2.42}));
    installLiftPropellers(root,mounts,{mount:dark,blade:steel},{cowled:carrier});
    trimShip(root,stations,carrier?'carrier':'swift');
    return root;
  });
  const [carrier,scout]=ships;
  // The fleet carrier is a larger class than the 199 m aviation cruiser.
  carrier.scaling.setAll(214.6/207);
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
