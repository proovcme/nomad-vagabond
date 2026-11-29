import {createLoftedHull,applyCruiserDeckMaterial} from './flightDeckCruiser.js';
import {installLiftPropellers} from './liftPropellers.js';
import {mountServiceEnsign} from './serviceEnsign.js';

export function buildCarrierGroup(scene,shadowGenerator){
  const B=BABYLON;
  const material=key=>scene.getMaterialByName('cfCruiser'+key+'Mat');
  const hull=material('Hull'),dark=material('HullDark'),steel=material('DeckSteel'),white=material('White');
  const oxide=material('Crimson'),brass=material('Brass');
  const group=new B.TransformNode('carrierGroup',scene);
  const ships=[['carrier','fleetCarrier',[
    [-87,.18,10,-5],[-79,5,9.9,-8],[-65,10,9.7,-9.8],[-42,13.2,9.6,-10.7],[-16,14.5,9.6,-11],
    [30,14.6,9.4,-11],[53,13.9,9.2,-10.2],[72,10.8,9.1,-8.2],[82,6,8.98,-5.4],[86,2.8,8.98,-3.2]
  ]],['torpedoBoat','fleetTorpedoBoat',[
    [-36,.11,4.9,-.9],[-31,1.62,4.52,-2.6],[-24,3.18,4.27,-3.24],[-15,4.07,4.14,-3.65],
    [-7,4.27,2.8,-3.7],[13,4.19,2.64,-3.4],[24,3.60,2.67,-3],[32,2.51,2.73,-2.36],[35,1.34,2.76,-1.76]
  ]]].map(([id,name,form])=>{
    const carrier=id==='carrier',root=new B.TransformNode(name,scene);
    root.parent=group;
    const stations=form.map(([x,w,y,k])=>({x,halfBeamTop:w,halfBeamMid:w*.87,halfBeamKeel:w*.29,yTop:y,yMid:.18,yKeel:k}));
    createLoftedHull(scene,name+'Hull',stations,{hull:carrier?hull:dark,crimson:oxide,white,deckSteel:steel},root,shadowGenerator,{
      decorate:false,platedDeck:true,bowRake:carrier?5:2.25
    });
    const batches=new Map();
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
    function solid(mat,outline,bottom,top){
      const n=outline.length,positions=[],indices=[],uvs=[],normals=[];
      for(const y of [bottom,top])for(const [x,z] of outline){positions.push(x,y,z);uvs.push(x/6,z/6);}
      for(let i=0;i<n;i++){
        const j=(i+1)%n;
        indices.push(i,j,i+n,j,j+n,i+n);
      }
      for(let i=1;i<n-1;i++)indices.push(0,i+1,i,n,n+i,n+i+1);
      B.VertexData.ComputeNormals(positions,indices,normals);
      const m=new B.Mesh('formedDeck',scene),data=new B.VertexData();
      Object.assign(data,{positions,indices,uvs,normals});data.applyToMesh(m);add(m,mat);
    }
    const clipped=(x,z,length,width,cut)=>{
      const a=x-length/2,b=x+length/2,c=z-width/2,d=z+width/2;
      return [[a,c+cut],[a+cut,c],[b-cut,c],[b,c+cut],[b,d-cut],[b-cut,d],[a+cut,d],[a,d-cut]];
    };
    if(carrier){
      // The starboard island leaves the deck axis completely clear.
      const plan=[[-78,-9.1],[-70,-15.9],[-57,-17.2],[-21,-18.1],[47,-17.7],
        [69,-16],[81,-12.6],[84,-9.7],[84,10.0],[79,13.8],[63,16.0],[29,18.2],
        [-35,17.6],[-64,15.1],[-78,8.8]];
      solid(steel,plan,13.05,14.18);
      solid(hull,clipped(8,13.1,29,7.4,2.6),14.13,18.35);
      solid(white,clipped(1.8,13.1,14.9,6.5,1.5),18.35,20.56);
      solid(dark,clipped(1.8,13.1,15.6,7.05,1.55),20.64,21.02);
      for(let i=0;i<4;i++)slab(dark,-5.3,19.65,11.25+i*1.08,.11,.86,.84);
      for(const side of [-1,1])for(let i=0;i<6;i++)slab(dark,-2.9+i*1.65,19.61,13.1+side*3.295,1.28,.81,.11);
      shell(hull,16.1,21.15,13,5.9,5.0,6.8,.66,-.14);
      shell(dark,16.54,24.31,13,1.43,5.13,5.17,.66,-.14);
      tube(dark,[[2,20.97,13],[4.23,29.3,13],[4.5,33.8,13]],.155);
      tube(dark,[[4.28,29,9.0],[4.28,29,17]],.091);
      mountServiceEnsign(scene,root,new B.Vector3(4.49,33.0,13),3.65,1.54);
      for(let x=-65;x<72;x+=10.5){
        if(Math.abs(Math.abs(x)-46)>8)slab(white,x,14.205,0,4.8,.05,.4);
      }
      for(const side of [-1,1]){
        for(const [start,end,z] of [[-69,-43,10.2],[42,77,11.45]])tube(white,[[start,14.24,side*z],[end,14.24,side*z]],.087);
        for(let j=0;j<9;j++)slab(dark,-43+j*10,9.65,side*13.15,6.8,3.0,.4);
        for(const x of [-67,-49,-26,0,26,50,70]){
          tube(dark,[[x,8.2,side*11.6],[x,12.93,side*16.1]],.43);
          tube(hull,[[x-2,8.65,side*11.7],[x+1.5,12.95,side*16.4]],.28);
        }
      }
      // Lift outlines sit flush on the painted flight deck.
      for(const x of [-46,46]){
        const y=14.23,z=5.4;
        for(const sign of [-1,1]){
          slab(brass,x+sign*5.3,y,0,.18,.055,z*2);
          slab(brass,x,y,sign*z,10.4,.055,.17);
        }
      }
    }else{
      solid(dark,clipped(-13,0,13.4,6.1,1.8),3.9,6.7);
      solid(white,clipped(-13.5,0,8.5,5.45,1.32),6.72,8.22);
      solid(dark,clipped(-13.5,0,9,5.88,1.43),8.24,8.49);
      for(const z of [-1.33,0,1.33])slab(dark,-17.79,7.74,z,.10,.55,.74);
      for(const side of [-1,1])for(const x of [-14.7,-13.3,-11.9])slab(dark,x,7.73,side*2.76,.91,.54,.10);
      shell(hull,1.5,6.33,0,6.9,2.83,3.71,.81,-.12);
      shell(dark,1.92,9.96,0,.79,2.95,2.99,.81,-.12);
      tube(dark,[[-16.2,8.48,0],[-14.2,15.2,0],[-13.8,17.1,0]],.117);
      tube(dark,[[-14.4,14.3,-2.42],[-14.4,14.3,2.42]],.065);
      mountServiceEnsign(scene,root,new B.Vector3(-14,16.7,0),2.0,.79);
      for(const x of [8,17]){
        shell(dark,x,3.06,0,.5,2.0,2.34);
        for(const z of [-.58,.58])tube(hull,[[x-2.0,3.8,z],[x+2.1,3.8,z]],.30);
      }
      for(const side of [-1,1]){
        const points=stations.slice(1,-1).map(s=>[s.x,s.yTop+.76,side*(s.halfBeamTop-.14)]);
        tube(dark,points,.05);
        for(const [x,y,z] of points)tube(dark,[[x,y-.74,z],[x,y,z]],.045);
      }
    }
    for(const [mat,pieces] of batches){
      const m=B.Mesh.MergeMeshes(pieces,true,true);m.parent=root;m.name=name+'_'+mat.name;
      m.material=mat;m.receiveShadows=true;m.isPickable=false;
      if(mat===steel)applyCruiserDeckMaterial(m,mat);
      shadowGenerator?.addShadowCaster(m,false);
    }
    const mounts=carrier?[-51,0,54].map(x=>({x,y:-12,offset:12.6,radius:8.4,anchorY:-4.3,anchorZ:8.3})):
      [-17,17].map(x=>({x,y:-4.4,offset:4.1,radius:3.52,anchorY:-1.6,anchorZ:2.42}));
    installLiftPropellers(root,mounts,{mount:dark,blade:steel});
    return root;
  });
  ships[1].position.set(-48,-12,77);
  return {root:group,ships};
}
