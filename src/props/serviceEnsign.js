// A split fly and a stepped ivory wing identify the ports served by the cruiser.
export function mountServiceEnsign(scene, parent, position, width, height) {
  const B = BABYLON;
  const paths = Array.from({ length: 5 }, (_, row) =>
    Array.from({ length: 17 }, (_, column) => {
      const u = column / 16, v = row / 4;
      const notch = 0.22 * (1 - Math.abs(2 * v - 1)) * u ** 4;
      return new B.Vector3(width * (u - notch), -height * (v + 0.09 * u),
        height * u * (0.22 * Math.sin(10 * u + v) + 0.12));
    }));
  const cloth = B.MeshBuilder.CreateRibbon('serviceEnsign', {
    pathArray: paths, updatable:true, sideOrientation: B.Mesh.DOUBLESIDE,
    uvs: paths.flatMap((row, j) => row.map((_, i) => new B.Vector2(i / 16, 1 - j / 4))),
  }, scene);
  let mat = scene.getMaterialByName('serviceEnsignCanvas');
  if (!mat) {
    mat = new B.StandardMaterial('serviceEnsignCanvas', scene);
    mat.diffuseTexture = new B.Texture('./assets/textures/nomad/service-ensign.webp', scene);
    mat.specularColor.set(0.06, 0.06, 0.05);
  }
  cloth.material = mat;
  cloth.parent = parent;
  cloth.position.copyFrom(position);
  cloth.isPickable = false;
  const prev=new B.Vector3(),flow={},inv=new B.Matrix(),vel=new B.Vector3(),local=new B.Vector3();
  const positions=cloth.getVerticesData(B.VertexBuffer.PositionKind);
  let last=NaN;
  const sway = scene.onBeforeRenderObservable.add(() => {
    const field=scene.metadata?.ensignWind;
    if(!field){cloth.rotation.y=.13*Math.sin(performance.now()*.0016+width);return}
    const t=scene.metadata.ensignClock();
    if(last===t||!cloth.isEnabled())return;
    const at=cloth.getAbsolutePosition(),dt=t-last;
    field(at,flow);
    vel.set(flow.x,flow.y,flow.z);
    if(dt>0&&dt<1.6&&B.Vector3.DistanceSquared(at,prev)<(dt*120)**2){
      vel.x-=(at.x-prev.x)/dt;vel.y-=(at.y-prev.y)/dt;vel.z-=(at.z-prev.z)/dt;
    }
    prev.copyFrom(at);last=t;
    parent.getWorldMatrix().invertToRef(inv);
    B.Vector3.TransformNormalToRef(vel,inv,local);
    const speed=Math.hypot(local.x,local.z);
    const heading=Math.atan2(-local.z,local.x),delta=heading-cloth.rotation.y;
    cloth.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(dt>0?1-Math.exp(-dt*5):1);
    const tension=Math.min(1,speed/11),phase=t*(5.6+width*.37);
    for(let i=0;i<positions.length/3;i++){
      const u=(i%17)/16,v=Math.floor(i%85/17)/4;
      const wave=phase-10*u+v*.93+.27*Math.sin(phase*1.26-u*19);
      positions[i*3+1]=height*(-v+u*(.21*tension-.29)+u*.071*Math.sin(wave+.9));
      positions[i*3+2]=height*u*(.13+.14*tension+.13*flow.turbulence)*Math.sin(wave);
    }
    cloth.updateVerticesData(B.VertexBuffer.PositionKind,positions,false,false);
  });
  cloth.onDisposeObservable.addOnce(() => scene.onBeforeRenderObservable.remove(sway));
}
