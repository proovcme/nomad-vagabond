// One dynamic quad batch per texture. Camera right/up are transformed once
// per fire. Vertex alpha lets the plume fade without sorting 22 loose planes.
function batch(base,material,count){
  const B=BABYLON,mesh=new B.Mesh(material.name,base.getScene());
  mesh.parent=base;mesh.material=material;mesh.isPickable=false;
  material.backFaceCulling=false;mesh.hasVertexAlpha=true;
  const data=new B.VertexData(),positions=new Float32Array(count*12),colors=new Float32Array(count*16).fill(1);
  data.positions=positions;data.colors=colors;data.uvs=[];data.indices=[];
  for(let i=0;i<count;i++){
    const j=i*4;
    data.uvs.push(0,0,1,0,1,1,0,1);
    data.indices.push(j,j+1,j+2,j,j+2,j+3);
  }
  data.applyToMesh(mesh,true);
  mesh.setBoundingInfo(new B.BoundingInfo(new B.Vector3(-85,-18,-85),new B.Vector3(85,92,85)));
  return {
    quad(i,m,x,y,z,w,h,alpha){
      for(let j=0;j<4;j++){
        const a=i*4+j,u=(j===0||j===3?-.5:.5)*w,v=(j<2?-.5:.5)*h;
        positions[a*3]=x+u*m[0]+v*m[4];
        positions[a*3+1]=y+u*m[1]+v*m[5];
        positions[a*3+2]=z+u*m[2]+v*m[6];
        colors[a*4+3]=alpha;
      }
    },
    commit(){
      mesh.updateVerticesData('position',positions,false);
      mesh.updateVerticesData('color',colors,false);
    }
  };
}
export function smoke(base,owned){
  const B=BABYLON,scene=base.getScene(),inv=new B.Matrix(),axes=new B.Matrix();
  function layer(fire){
    const m=new B.StandardMaterial(fire?'Пламя':'Дым',scene);owned.push(m);
    m.diffuseTexture=scene.textures.find(t=>t.name===(fire?'paintedExplosionFire':'paintedExplosionSoot'))||null;
    m.disableLighting=m.useAlphaFromDiffuseTexture=m.disableDepthWrite=true;
    m.emissiveColor.set(...(fire?[2.1,.64,.14]:[.11,.095,.086]));
    return batch(base,m,fire?9:13);
  }
  const fire=layer(true),plume=layer(false);
  return (a,j,t,y)=>{
    base.computeWorldMatrix(true).invertToRef(inv);
    scene.activeCamera.getWorldMatrix().multiplyToRef(inv,axes);
    const heat=j.heat/100,r=Math.min(8,a.box.halfX*.73),time=t*.235;
    const w=a.row.n.weather||{},co=Math.cos(a.yaw),si=Math.sin(a.yaw);
    const dx=(w.x||0)*co-(w.z||0)*si,dz=(w.x||0)*si+(w.z||0)*co;
    for(let i=0;i<13;i++){
      const u=(i/13+time)%1,size=5+11*u+7*heat;
      plume.quad(i,axes.m,Math.sin(7*i)*r*.58+u*dx,y+u*29,Math.sin(i)+u*dz,size,size,(1-u*u)*Math.min(1,heat*4));
    }
    for(let i=0;i<9;i++){
      const u=(i*.39+t*(1+i*.014))%1;
      fire.quad(i,axes.m,r*Math.cos(i*17),y+u*(2+5*heat),Math.sin(i*31)*1.3,2.4+heat*3,3+heat*9,(1-u*u)*Math.min(1,heat*6));
    }
    fire.commit();plume.commit();
  };
}
