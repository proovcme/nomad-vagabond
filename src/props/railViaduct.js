import { makeSolid } from '../collisions.js?v=mission1';
import { installLiftPropellers } from './liftPropellers.js';
import { applyCliffLight, paintedCliffTexture } from './cliffPaint.js';

// A continuous rim joins the turf to stepped, fissured rock. Both pieces go into the horizon batches.
export function cliffMaterial(scene,rock=false){
  const B=BABYLON,granite=rock===true,chalk=rock==='chalk';
  const name=chalk?'channelChalk':granite?'jointedRoseGranite':'horizonSunlitSandstone';
  const existing=scene.getMaterialByName(name);
  if(existing)return existing;
  const mat=new B.PBRMaterial(name,scene);
  const painted=scene.metadata?.paintedIllustration;
  mat.albedoTexture=painted ? paintedCliffTexture(scene)
    : new B.Texture('./assets/textures/nomad/'+(chalk?'channel-chalk.webp':granite?'rose-granite.webp':'viaduct-rock.webp'),
      scene, false, true, B.Texture.TRILINEAR_SAMPLINGMODE);
  mat.albedoTexture.anisotropicFilteringLevel=8;
  mat.albedoColor=B.Color3.FromHexString(chalk?(painted?'#f8e9d4':'#ffffff'):granite?'#f1e7e4':'#fff1da').toLinearSpace();
  mat.roughness=.98;mat.metallic=0;mat.specularIntensity=.25;
  applyCliffLight(mat,scene);
  return mat;
}

function orientCliff(positions,indices,normals){
  let signedVolume=0;
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i]*3,b=indices[i+1]*3,c=indices[i+2]*3;
    signedVolume+=positions[a]*(positions[b+1]*positions[c+2]-positions[b+2]*positions[c+1])
      +positions[a+1]*(positions[b+2]*positions[c]-positions[b]*positions[c+2])
      +positions[a+2]*(positions[b]*positions[c+1]-positions[b+1]*positions[c]);
  }
  if(signedVolume>0)indices.reverse();
  BABYLON.VertexData.ComputeNormals(positions,indices,normals);
}

export function fractureGeometry(seed, radius, depth, edge, rock=false){
  const granite=rock===true,chalk=rock==='chalk';
  const B=BABYLON,count=edge.length,phase=seed%817*.47;
  const points=[],colors=[],uvs=[],indices=[],normals=[];
  // Use a few persistent joint sets down the entire face. Intersecting faults
  // leave long fins below the rim, deep slots and a broad off-centre foot.
  const rings=chalk ? [[1,0],[.98,.055],[.96,.20],[.89,.38],[.92,.57],[.74,.81],[.47,1]]
    : granite ? [[1,0],[1,.045],[.96,.32],[.84,.34],[.87,.60],[.78,.84],[.58,1]] : [[1,0],[1,.045],[.99,.30],[.96,.35],[.98,.52],[.83,.80],[.65,1]];
  const ink=hex=>B.Color3.FromHexString(hex).toLinearSpace();
  const clean=ink(chalk?'#fff2d7':granite?'#d9b9ab':'#e8b97d');
  const stained=ink(chalk?'#c4c7bc':granite?'#a1959a':'#ad745c');
  const jointInk=ink(chalk?'#7f8d96':granite?'#575d77':'#694f62');
  const baseInk=ink(chalk?'#778d9c':granite?'#676c8c':'#765167');
  const section=(j,scale,t)=>{
    const [x,y,z]=edge[j%count],a=j%count*2*Math.PI/count;
    const fault=Math.abs(Math.sin(3*a+phase))+.46*Math.abs(Math.sin(7*a-phase));
    const slot=Math.pow(Math.max(0,1-fault*.86),2);
    const spur=Math.cos(a-phase);
    const fin=.53*Math.max(0,spur)+.36*Math.max(0,Math.cos(2*a+phase*.4));
    const brokenFoot=.11*Math.abs(Math.sin(3*a+phase))*(1-Math.max(0,spur));
    const split=Math.min(1,t*3.8);
    const undercut=chalk?.145*Math.sin(a*7-phase)*Math.sin(Math.PI*t)+.038*Math.cos(a*9+phase)*t:0;
    const width=scale+split*(.09*fin-(chalk?.15:.31)*slot)+undercut-t*.10*Math.max(0,Math.cos(a+phase));
    const bedDip=chalk?.105*x-.06*z+3.4*Math.sin(a*5+phase):.19*x-.12*z;
    const height=y*(1-split)+split*bedDip-depth*t*(.81+.45*fin+.06*fault-.23*slot-brokenFoot);
    return [x*width-.16*radius*t,height,z*width+.09*radius*t];
  };
  for(let h=0;h<rings.length-1;h++){
    for(let row=0;row<2;row++){
      for(let j=0;j<=count;j++){
        const p=section(j,...rings[h+row]),a=(j%count)*2*Math.PI/count;
        points.push(...p);
        const joint=Math.pow(Math.max(0,1-Math.abs(Math.sin(a*3+phase)) * 2), 2);
        const broadLight=.81+.23*Math.cos(a*2-phase);
        const amount=.40*joint+.12*rings[h+row][1];
        const patina=.32+.24*Math.sin(a*4+phase+p[1]*.061)+.18*Math.cos(a*9+p[1]*.091);
        const c=B.Color3.Lerp(B.Color3.Lerp(clean,stained,patina),jointInk,amount);
        colors.push(c.r*broadLight,c.g*broadLight,c.b*broadLight,1);
        uvs.push(j/count*(radius/2.7),p[1]/16);
        if(row&&j){const k=points.length/3-1,b=k-count-1;indices.push(k,b-1,b,k,k-1,b-1);}
      }
    }
  }
  const bottom=points.length/3,last=bottom-count-1;
  points.push(-radius*.18,-depth*.87,0);colors.push(baseInk.r,baseInk.g,baseInk.b,1);uvs.push(.5,2);
  for(let j=0;j<count;j++)indices.push(bottom,last+j,last+j+1);
  orientCliff(points,indices,normals);
  if(chalk){
    for(let layer=1;layer<rings.length-1;layer++){
      for(let j=0;j<=count;j++){
        const a=((layer*2-1)*(count+1)+j)*3,b=a+(count+1)*3;
        const x=normals[a]+normals[b],y=normals[a+1]+normals[b+1],z=normals[a+2]+normals[b+2];
        const length=Math.hypot(x,y,z)||1;
        normals[a]=normals[b]=x/length;normals[a+1]=normals[b+1]=y/length;normals[a+2]=normals[b+2]=z/length;
      }
    }
  }
  return {positions:points,indices,normals,colors,uvs};
}

// One continuous wall from the broken turf lip to the feet. Faults run down
// the face. Narrow pairs of rings pick out the projecting lips of softer beds.
export function coastalCliffGeometry(seed,radius,depth,edge,rock){
  const B=BABYLON,count=edge.length,stride=count+1,phase=(seed%1021)*.14;
  const positions=[],colors=[],uvs=[],indices=[],normals=[];
  const shape={
    chalk:{taper:.35, ridge:.14, fault:.16, fall:.78, spread:.106, irregularity:.072, leanX:.055, leanZ:.081},
    granite:{taper:.57, ridge:.24, fault:.29, fall:.85, spread:.32, irregularity:.15, leanX:.18, leanZ:.15},
    shingle:{taper:.38, ridge:.10, fault:.16, fall:.72, spread:.14, irregularity:.10, leanX:.08, leanZ:.068},
  }[rock];
  const pigments={
    chalk:['#f8e7ca','#aca99e','#6e8597'],
    granite:['#d4a181','#937982','#546780'],
    shingle:['#d1b798','#9b8976','#716f77'],
  }[rock].map(hex=>B.Color3.FromHexString(hex).toLinearSpace());
  const profile=[0,.032,.055,.15,.166,.28,.36,.38,.50,.61,.628,.76,.80,.91,1];
  const beds=[0,.26,-.5,.65,-.42,0,.4,-.54,0,.61,-.58,.36,-.16,0,0];
  for(const [row,t] of profile.entries()){
    const split=Math.sin(t*Math.PI*.72);
    for(let j=0;j<=count;j++){
      const [x,y,z]=edge[j%count],a=j%count*2*Math.PI/count;
      const ridge=Math.sin(a*4+phase)+.47*Math.sin(a*9-phase*.35);
      const seam=Math.pow(Math.max(0,Math.cos(a*6+phase+t*.66)),6);
      const breakLedge=Math.sin(a*3+t*2.8+phase)*.95+.23*Math.sin(a*11+phase);
      const flutes=Math.sin(23*a+phase+t*1.7)+.63*Math.cos(39*a-phase+t*3.1);
      const cleft=Math.pow(Math.max(0,Math.sin(17*a+phase+.55*Math.sin(7*a)+t)),4);
      const lip=beds[row]*(.55+.45*Math.sin(5*a+phase+8*t));
      const cut=Math.min(1,t*18)*(.021*flutes-.047*cleft+.036*lip);
      const width=Math.max(.28,1-t**1.36*shape.taper+split*(shape.ridge*ridge-shape.fault*seam+.064*breakLedge)+cut);
      const length=shape.fall+shape.spread*Math.sin(a*4-phase)+.095*Math.cos(a*9+phase);
      const fall=depth*t*(length+shape.irregularity*Math.sin(a*5-t*2.1));
      const lift=(Math.sin(a*7+phase-t*3.0)*.048+.012*Math.sin(16*a+phase+t*4))*depth*split;
      const px=x*width-shape.leanX*radius*t,pz=z*width+shape.leanZ*radius*t;
      positions.push(px,y-fall+lift,pz);
      uvs.push(j/count*radius/4.9,(y-fall+lift)/21);
      const patina=.32+.22*Math.sin(a*4+phase+t*3.1)+.16*Math.cos(a*13-t*7);
      const c=B.Color3.Lerp(pigments[0],pigments[1],patina);
      const tone=B.Color3.Lerp(c,pigments[2],.32*seam*(.41+.59*t));
      const shade=.96-.23*t-.34*cleft+.077*flutes+.32*lip;
      colors.push(tone.r*shade,tone.g*(shade+.04*t),tone.b*(shade+.15*t),1);
      if(row&&j){
        const k=row*stride+j,b=k-stride;
        indices.push(k,b-1,b,k,k-1,b-1);
      }
    }
  }
  const center=positions.length/3,last=center-stride;
  positions.push(-radius*shape.leanX,-depth*(shape.fall+.055),radius*shape.leanZ);
  colors.push(pigments[2].r,pigments[2].g,pigments[2].b,1);uvs.push(.5,.5);
  for(let j=0;j<count;j++)indices.push(center,last+j,last+j+1);
  orientCliff(positions,indices,normals);
  for(let row=0;row<profile.length;row++){
    const a=row*stride*3,b=(row*stride+count)*3;
    const x=normals[a]+normals[b],y=normals[a+1]+normals[b+1],z=normals[a+2]+normals[b+2];
    const length=Math.hypot(x,y,z)||1;
    normals[a]=normals[b]=x/length; normals[a+1]=normals[b+1]=y/length; normals[a+2]=normals[b+2]=z/length;
  }
  return {positions,indices,normals,colors,uvs};
}

export function headland(scene,seed,radius,depth,stoneParts,turfParts,center,granite=false){
  const B=BABYLON,count=60,edge=[];
  for(let j=0;j<count;j++){
    const a=j*2*Math.PI/count,c=Math.cos(a),s=Math.sin(a);
    // The shoreline meets two near-planar breaks. Preserve a central pad for the town.
    const reach=Math.min(1.14+.08*Math.cos(3*a+seed),.88/Math.max(.1,Math.cos(a-seed)),
      .86/Math.max(.1,Math.cos(a-seed-2.1)))+.037*Math.sin(9*a+seed);
    edge.push([radius*1.34*c*reach,radius*(.023*Math.sin(3*a+seed)+.015*Math.cos(7*a)),radius*.89*s*reach]);
  }
  const shell=new B.Mesh('terracedHeadland',scene);
  const data=new B.VertexData();Object.assign(data,fractureGeometry(seed,radius,depth*1.24,edge,granite));data.applyToMesh(shell);
  shell.position.copyFrom(center);stoneParts.push(shell);
  const grass=new B.Mesh('headlandMeadow',scene),top=new B.VertexData();
  top.positions=[0,0,0];top.indices=[];top.uvs=[.5,.5];top.normals=[];
  const turn=seed*1.37,ct=Math.cos(turn),st=Math.sin(turn);
  for(const [row,f] of [.55,.79,1].entries())for(let j=0;j<count;j++){
    const [x,y,z]=edge[j],k=1+row*count+j,next=1+row*count+(j+1)%count;
    top.positions.push(x*f,row===0?0:y*(row===1 ? .25 : 1),z*f);
    top.uvs.push(.5+(x*ct-z*st)*f/(radius*2.7),.5+(z*ct+x*st)*f/(radius*2.7));
    if(row)top.indices.push(k-count,k,next,k-count,next,next-count);
    else top.indices.push(0,k,next);
  }
  B.VertexData.ComputeNormals(top.positions,top.indices,top.normals);
  top.applyToMesh(grass);grass.position.copyFrom(center);turfParts.push(grass);
  for(const piece of [shell,grass]){
    const proxy=piece.clone(piece.name+'Collision'+seed);
    proxy.isVisible=false;proxy.isPickable=false;
    proxy.metadata={collisionProxy:true};
    makeSolid(proxy);proxy.freezeWorldMatrix();
  }
  return edge;
}

export function bridgeLift(scene,kind,scale,heading,base,materials,rotors) {
  const B=BABYLON,root=new B.TransformNode('bridgeLift_'+kind,scene);
  root.position.copyFrom(base);root.rotation.y=heading;root.scaling.setAll(scale);
  const batches=new Map();
  function part(ink,mesh,x,y,z){
    mesh.position.set(x,y,z);
    if(!batches.has(ink))batches.set(ink,[]);
    batches.get(ink).push(mesh);return mesh;
  }
  function stay(a,b,r,ink){
    part(ink,B.MeshBuilder.CreateTube('liftStay',{path:[B.Vector3.FromArray(a),B.Vector3.FromArray(b)],radius:r,tessellation:6},scene),0,0,0);
  }
  const beam=(ink,name,x,y,z,w,h,d)=>part(ink,B.MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene),x,y,z);
  beam('deck','trackBed',37.5,11.5,0,75,.6,5.7);
  for(const z of [-1,1])beam('metal','rail',37.5,11.91,z,75,.22,.16);
  for(const z of [-2.75,2.75]){
    beam('metal','upperChord',37.5,13.8,z,75,.38,.37);
    beam('metal','lowerChord',37.5,10.65,z,75,.46,.42);
    for(let bay=0;bay<15;bay++){
      const x=bay*5;
      stay([x,10.65,z],[x+2.5,13.8,z],.18,'red');
      stay([x+2.5,13.8,z],[x+5,10.65,z],.18,'red');
    }
  }
  for(const x of [.13,74.87])beam('stone','cliffAbutment',x,9.74,0,3.72,2.9,7.4);
  for(const x of [22.5,52.5]){
    if(kind==='balloon'){
      const z=x<30?-7:7,h=x<30?38:33;
      const skin=B.MeshBuilder.CreateLathe('bridgeGasCell',{shape:[[.02,-16],[1.65,-15.5],[2.55,-14.5],[3.65,-12.7],[4.5,-10],[5,-6],[5.14,-2],[5.05,3],[4.62,7],[3.76,10],[2.68,12.5],[1.4,14.6],[.52,15.6],[.04,16]].map(([r,y])=>new B.Vector3(r,y,0)),tessellation:32},scene);
      const vertices=skin.getVerticesData(B.VertexBuffer.PositionKind);
      const cloth=[];
      for(let i=0;i<vertices.length;i+=3){
        const sunlight=Math.max(0,Math.min(1,.5+vertices[i]/10));
        if(Math.abs(vertices[i+1])>=14) cloth.push(.29,.39,.48,1);
        else cloth.push(.72+.28*sunlight,.69+.31*sunlight,.63+.37*sunlight,1);
      }
      skin.setVerticesData(B.VertexBuffer.ColorKind,cloth);
      part('canvas',skin,x,h,z).rotation.z=Math.PI/2;
      for(const [dx,r] of [[-9,4.05],[3,5.11],[11,4.19]]){
        const belt=B.MeshBuilder.CreateTorus('belt',{diameter:2*r,thickness:.19,tessellation:32},scene);
        part('metal',belt,x+dx,h,z).rotation.z=Math.PI/2;
      }
      for(const side of [-1,1]){
        const keelZ=z+side*.75;
        beam('red','suspensionChord',x,h-5.7,keelZ,12.2,.27,.24);
        for(const [ax,ay,bx,by] of [[-9,-4,-6,-5.7],[-6,-5.7,0,-4.8],[0,-4.8,6,-5.7],[6,-5.7,11,-4.15]]){
          stay([x+ax,h+ay,keelZ],[x+bx,h+by,keelZ],.13,'metal');
        }
      }
      for(const dx of [-6,6])for(const side of [-1,1]){
        stay([x+dx,h-5.7,z+side*.75],[x+dx*1.8,13.8,side*2.75 ],.24,'metal');
      }
    }
  }
  for(const [ink,parts] of batches){
    const mesh=B.Mesh.MergeMeshes(parts,true,true);mesh.name=`bridge_${kind}_${ink}`;mesh.parent=root;mesh.material=materials[ink];mesh.isPickable=false;mesh.freezeWorldMatrix();
    if(['deck','stone','metal','canvas'].includes(ink))makeSolid(mesh);
  }
  const buoyant=kind==='balloon';
  const stations=[22.5,52.5].map(x=>({
    x,y:buoyant?7.7:3.5,offset:buoyant?3.7:7,radius:buoyant?1.85:5.2,anchorY:10.65,anchorZ:2.75,
  }));
  const drive=installLiftPropellers(root,stations,{mount:materials.metal,blade:materials.deck});
  if(buoyant)drive.power=drive.speed=.45;
  rotors.push(...drive.rotors.map(rotor=>rotor.mesh));
  return root;
}
