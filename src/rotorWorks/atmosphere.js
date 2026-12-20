// Port-time billboards keep their state on pause, including when the observer
// orbits. Both chimneys and the two hot pots share one transparent batch.
export function atmosphere(root,world,draw){
  const B=BABYLON,V=B.Vector3,scene=world.scene;
  if(scene.getEngine() instanceof B.NullEngine)return;
  const n=scene.metadata?.graphicsQuality==='low'?10:22;
  const mesh=new B.Mesh('Дым и окалина',scene),data=new B.VertexData();
  const pos=data.positions=new Float32Array(4*n*12);
  const rgba=data.colors=new Float32Array(4*n*16);
  data.indices=[];data.uvs=[];
  for(let i=0;i<4*n;i++){
    const a=4*i;
    data.indices.push(a,a+1,a+2,a,a+2,a+3);
    data.uvs.push(0,0,1,0,1,1,0,1);
  }
  data.applyToMesh(mesh,true);mesh.parent=root;
  mesh.setBoundingInfo(new B.BoundingInfo(new V(-95,-1,-83),new V(65,84,66)));
  mesh.isPickable=false;mesh.hasVertexAlpha=true;
  const m=mesh.material=new B.StandardMaterial('Дым литейной',scene);
  m.disableLighting=true;m.emissiveColor.setAll(1);m.backFaceCulling=false;m.disableDepthWrite=true;
  m.transparencyMode=B.Material.MATERIAL_ALPHABLEND;
  const map=new B.DynamicTexture('Дым · мягкий край',128,scene,true),c=map.getContext();
  const radial=c.createRadialGradient(64,64,0,64,64,63);
  radial.addColorStop(0,'#ffffffff');radial.addColorStop(.24,'#ffffffcd');
  radial.addColorStop(.6,'#ffffff50');radial.addColorStop(1,'#ffffff00');
  c.fillStyle=radial;c.fillRect(0,0,128,128);map.update();map.hasAlpha=true;
  m.diffuseTexture=map;m.useAlphaFromDiffuseTexture=true;
  const wind={},outlet=root.getAbsolutePosition().add(new V(-29,36,-20));
  const across=new V(),up=new V();
  draw.push(s=>{
    world.air.sample(outlet,world.simTime,wind);
    const cam=scene.activeCamera;
    cam.getDirectionToRef(B.Axis.X,across);cam.getDirectionToRef(B.Axis.Y,up);
    for(let i=0;i<n*4;i++){
      const smoke=i<n*2,side=Math.floor(i/n)%2;
      const t=(s.time/(smoke?4.6:1.04)+i/n+.45*side)%1,j=i*47.37;
      const age=t*4.6,scatter=t*(1.9+Math.sin(j*.19));
      const x=smoke?-32+7*side+wind.x*age*.54+scatter*Math.cos(j+t*3):-30+5*side+(.27+t)*Math.cos(j);
      const y=smoke?36+Math.sqrt(1+age*7)*3-3+age*1.6:2+(5.48+.85*Math.sin(j))*t-4.9*t*t;
      const z=smoke?-20+wind.z*age*.54+scatter*Math.sin(j+t*2):-7+(.27+t)*Math.sin(j);
      const w=smoke?1.67+7.82*t:.043,h=smoke?w:.124;
      const tone=.14+.34*t,alpha=(1-t)*(smoke?.48:1)*Math.min(1,t*16)*(s.running?1:.14);
      for(let k=0;k<4;k++){
        const a=k===0||k===3?-w:w,b=k<2?-h:h,q=(i*4+k)*3,r=(i*4+k)*4;
        pos[q]=x+a*across.x+b*up.x;pos[q+1]=y+a*across.y+b*up.y;pos[q+2]=z+a*across.z+b*up.z;
        rgba[r]=smoke?tone:2.8;rgba[r+1]=smoke?tone*.97:.83;rgba[r+2]=smoke?tone*.93:.08;rgba[r+3]=alpha;
      }
    }
    mesh.updateVerticesData('position',pos,false);mesh.updateVerticesData('color',rgba,false);
  });
  mesh.onDisposeObservable.addOnce(()=>m.dispose(false,true));
}
