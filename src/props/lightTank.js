import {barrel} from './bore.js';
import {addGroundContact} from './groundCrew.js';

// Scenic interwar armor with a separate animated turret.
export function buildDisplayTank(parent,name,light){
  const B=BABYLON,scene=parent.getScene(),root=new B.TransformNode(name,scene);
  root.parent=parent;
  const olive=light?'#77774e':'#4e6661',dark='#3c493e',iron='#424440',edge='#93907d';
  const parts=[];
  const armor=scene.getMaterialByName('groundArmorEnamel')??new B.PBRMaterial('groundArmorEnamel',scene);
  armor.roughness=.87;armor.metallic=.14;
  function put(mesh,color,x=0,y=0,z=0){
    const rgb=B.Color3.FromHexString(color).toLinearSpace(),values=new Float32Array(mesh.getTotalVertices()*4);
    const tint=mesh.getVerticesData('color');
    for(let i=0;i<values.length;i+=4){
      const shade=tint?.[i]??1;
      values[i]=rgb.r*shade;values[i+1]=rgb.g*shade;values[i+2]=rgb.b*shade;values[i+3]=1;
    }
    mesh.setVerticesData('color',values);mesh.position.set(x,y,z);parts.push(mesh);return mesh;
  }
  const box=(color,x,y,z,width,height,depth)=>put(B.MeshBuilder.CreateBox('armorFitting',{width,height,depth},scene),color,x,y,z);
  const disc=(color,x,y,z,diameter,height)=>put(B.MeshBuilder.CreateCylinder('armorDisc',{diameter,height,tessellation:16},scene),color,x,y,z);
  function batch(node,label){
    const mesh=B.Mesh.MergeMeshes(parts.splice(0),true,true);
    mesh.name=name+label;mesh.parent=node;mesh.material=armor;mesh.isPickable=false;mesh.receiveShadows=true;
    return mesh;
  }
  const span=light?1.55:1.79,half=light?.64:.81;
  const panel=[
    [-span-.23,.34,half*.74],[-span,.98,half],[-span+.51,1.45,half],
    [.91,1.45,half],[span+.14,1.08,half*.84],[span+.31,.70,half*.68]
  ];
  const positions=[],uvs=[],indices=[],normals=[];
  for(const sign of [-1,1])for(const [z,y,x] of panel){positions.push(sign*x,y,z);uvs.push(z/4,y/2);}
  for(let i=1;i<5;i++)indices.push(0,i+1,i,6,6+i,7+i);
  for(let i=0;i<6;i++){const j=(i+1)%6;indices.push(i,j,i+6,j,j+6,i+6);}
  B.VertexData.ComputeNormals(positions,indices,normals);
  const hull=new B.Mesh('armorFoldedHull',scene),data=new B.VertexData();
  Object.assign(data,{positions,uvs,indices,normals});data.applyToMesh(hull);
  hull.convertToFlatShadedMesh();put(hull,olive);
  for(const side of [-1,1]){
    const x=side*(half+.165),radius=light?.36:.41,center=radius+.035,length=span*.73;
    const profile=[];
    for(const direction of [1,-1]){
      for(let i=0;i<=12;i++){
        const a=i*Math.PI/12;
        profile.push([center-direction*Math.cos(a)*radius,direction*(length+Math.sin(a)*radius)]);
      }
      for(let i=1;i<12;i++){
        profile.push([center+direction*radius,direction*length*(1-i/6)]);
      }
    }
    profile.push(profile[0]);
    const strip=profile.map(([y,z])=>[-.142,-.095,.095,.142].map((offset,i)=>new B.Vector3(x+offset,y-(i===0||i===3?.035:0),z)));
    const track=B.MeshBuilder.CreateRibbon('continuousTrack',{pathArray:strip,sideOrientation:B.Mesh.DOUBLESIDE},scene);
    put(track,iron);
    for(let i=0;i<profile.length-1;i++){
      const [y,z]=profile[i],[nextY,nextZ]=profile[i+1];
      const travel=Math.hypot(nextY-y,nextZ-z);
      const link=box(i%4===0?'#6d6c58':iron,x,(y+nextY)*.5,(z+nextZ)*.5,.316,.037,travel*.84);
      link.rotation.x=Math.atan2(y-nextY,nextZ-z);
    }
    for(let i=-2;i<=2;i++){
      const w=disc(olive,x,.39,i*span*.32,span*.31,.15);
      w.rotation.z=Math.PI/2;
      disc(edge,x+side*.093,.39,i*span*.32,.159,.06).rotation.z=Math.PI/2;
    }
    for(const s of [-1,1]){
      disc(dark,x,center,s*span*.74,radius*1.71,.19).rotation.z=Math.PI/2;
      disc(edge,x+side*.106,center,s*span*.74,radius*.86,.052).rotation.z=Math.PI/2;
    }
    box(dark,side*half,.98,0,.072,.136,span*1.76);
    for(let i=-4;i<=4;i++)disc(edge,side*(half+.017),1.22,.29*i,.061,.041).rotation.z=Math.PI/2;
  }
  const hatch=box(dark,0,1.41,span*.60,.62,.115,.66);
  hatch.rotation.x=-.29;
  box(iron,0,1.518,span*.74,.44,.068,.043).rotation.x=-.28;
  for(let i=-2;i<=2;i++)box(iron,i*.12,1.491,-.92,.047,.055,.58);
  const stow=box('#877352',half*.53,1.59,-1.06,.31,.29,.64);
  stow.rotation.y=.12;
  batch(root,'Hull');
  const turret=new B.TransformNode(name+'Turret',scene);
  turret.parent=root;turret.position.set(0,1.48,light?.16:.41);
  disc(iron,0,-.010,0,light?1.04:1.26,.21);
  put(B.MeshBuilder.CreateCylinder('facetedArmorTurret',{
    diameterBottom:light?1.18:1.42,diameterTop:light?.94:1.18,height:light?.65:.56,tessellation:light?8:10
  },scene),olive,0,.34,0).rotation.y=Math.PI/8;
  disc(dark,0,.69,-.12,.56,.10);
  box(edge,.14,.747,-.14,.14,.040,.095);
  box('#242d2d',-.32,.51,.48,.19,.061,.053);
  disc(dark,0,.29,.57,.27,.24).rotation.x=Math.PI/2;
  put(barrel(scene,'tankBore',.57,.066),iron,0,.29,.91).rotation.x=Math.PI/2;
  batch(turret,'TurretGeometry');
  addGroundContact(root,name,light?2.05:2.45,light?4.13:4.72);
  return {root,turret};
}
