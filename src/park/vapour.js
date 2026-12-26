// Short-lived condensation at the tips. Sample the path in port time,
// then advect each parcel with the air it was born in. One dynamic mesh,
// three vertices across the ribbon, no draw call per aircraft or segment.
export function wingMist(world,air){
  const scene=world.scene,B=BABYLON,V=B.Vector3,low=scene.metadata?.graphicsQuality==='low';
  const tracks=[],n=low?20:38,step=.059;
  const tips={pby:[8,4.6],do26:[9,5.63],walrus:[4.6,4.8],k7:[9,6.1],tb3:[8,5.3],bv141:[4.4,1.9],storch:[3.4,2.9],dox:[15.1,5.9],g38:[11.26,3.8],stipa:[2.78,1.33],zveno:[8.7,4.52],float:[3.58,1.93],sprint:[2.38,1.42],
    bugatti:[3.13,1.55],avion:[2.01,1.65],queen:[2.11,3.27],burnelli:[3.95,2.65],comet:[4.15,1.7],swordfish:[3.4,3.98],skua:[3.6,1.6],reliant:[3.61,2.18],rapide:[3.67,2.98]};
  for(const [id,a] of Object.entries(air)){
    if(!tips[id])continue;
    for(const s of [-1,1])tracks.push({node:a.root,s,last:NaN,prev:new V(),tip:new V(),cursor:0,
      minimum:a.state||id==='rapide'||id==='reliant'?12:0,
      radius:Math.min(.31,.043+a.v.span*.006),local:new V(...tips[id],a.v.span*.484*s),
      drops:Array.from({length:n},()=>({born:-100,p:new V(),wind:{}}))});
  }
  const mesh=new B.Mesh('Wingtip condensation',scene),data=new B.VertexData(),size=tracks.length*n;
  const pos=data.positions=new Float32Array(size*9),colors=data.colors=new Float32Array(size*12);
  data.indices=[];
  const stride=12*(n-1);
  for(let j=0;j<tracks.length;j++)for(let i=0;i<n-1;i++)for(let side=0;side<2;side++){
    const a=3*(j*n+i)+side;
    data.indices.push(a,a+1,a+3,a+3,a+1,a+4);
  }
  data.applyToMesh(mesh,true);
  // A shortened dynamic index range is no longer a global submesh.
  // Babylon sorts transparent submeshes by their own bounding sphere.
  mesh.subMeshes[0].setBoundingInfo(mesh.getBoundingInfo());
  mesh.hasVertexAlpha=true;mesh.isPickable=false;mesh.alwaysSelectAsActiveMesh=true;
  const mat=mesh.material=new B.StandardMaterial('Sunlit condensation',scene);
  mat.disableLighting=true;mat.backFaceCulling=false;mat.disableDepthWrite=true;
  mat.emissiveColor.set(1,1,1);mat.transparencyMode=B.Material.MATERIAL_ALPHABLEND;
  const delta=new V(),eye=new V(),across=new V(),point=new V();
  return {dispose:()=>mesh.dispose(false,true),update(t,hide){
    let count=0;
    for(const track of tracks){
      const {node,local,tip,prev,drops,s,radius}=track;
      const matrix=node.computeWorldMatrix();
      V.TransformCoordinatesToRef(local,matrix,tip);
      const dt=t-track.last;
      if(track.minimum&&dt>0&&V.DistanceSquared(tip,prev)<(track.minimum*dt)**2){
        if(track.speed>=track.minimum)for(const d of drops)d.born=-100;
        track.speed=0;prev.copyFrom(tip);track.last=t;continue;
      }
      if(hide||!(dt>=0&&dt<1.6)||V.DistanceSquared(tip,prev)>(135*dt+1)**2||V.DistanceSquared(tip,scene.activeCamera.position)>(low?155:365)**2){
        if(track.last!==t)for(const d of drops)d.born=-100;
        prev.copyFrom(tip);track.last=t;continue;
      }
      if(dt>0){
        tip.subtractToRef(prev,delta);
        const speed=track.speed=delta.length()/dt;
        for(let i=Math.floor(track.last/step)+1;i<=Math.floor(t/step);i++){
          const d=drops[track.cursor];
          track.cursor=(track.cursor+1)%n;
          d.born=i*step;
          V.LerpToRef(prev,tip,(d.born-track.last)/dt,d.p);
          const wind=world.air.sample(d.p,d.born,d.wind);
          d.density=Math.min(.91,.18+wind.cloud*.47+wind.turbulence*.12+speed*.004);
          d.life=step*(n-1)*Math.min(1,.53+wind.cloud*.44+speed*.003);
          d.phase=i*.27+s*.47;
        }
        track.last=t;prev.copyFrom(tip);
      }
      tip.subtractToRef(scene.activeCamera.position,eye);
      V.TransformNormalToRef(B.Axis.X,matrix,delta);
      V.CrossToRef(eye,delta,across);across.normalize();
      let alpha=0;
      for(let i=0;i<n;i++){
        const d=drops[(track.cursor+n-i)%n],age=t-d.born;
        let width=radius*.33;
        if(!i){point.copyFrom(tip);alpha=.11}
        else if(age>=0&&age<d.life){
          const wind=d.wind,f=age/d.life,roll=age*6+d.phase;
          const curl=radius*age*(1.9+Math.sin(roll));
          point.set(d.p.x+age*wind.x+s*matrix.m[8]*curl,d.p.y+age*(wind.y-.65)+Math.cos(roll)*age*radius,d.p.z+age*wind.z+s*matrix.m[10]*curl);
          alpha=d.density*(1-f*f)*(.81+.17*Math.sin(roll));
          width=radius*(.54+2.35*f);
        }else alpha=0;
        for(let j=-1;j<=1;j++){
          const k=(count*n+i)*3+j+1;
          pos[k*3]=point.x+across.x*j*width;pos[k*3+1]=point.y+across.y*j*width;pos[k*3+2]=point.z+across.z*j*width;
          colors[k*4]=.39+world.timeOfDay*.83;colors[k*4+1]=.54+world.timeOfDay*.61;colors[k*4+2]=.87;colors[k*4+3]=j?0:alpha;
        }
      }
      count++;
    }
    mesh.isVisible=count>0;
    if(count){
      mesh.subMeshes[0].indexCount=count*stride;
      mesh.getVertexBuffer('position').updateDirectly(pos.subarray(0,count*n*9),0);
      mesh.getVertexBuffer('color').updateDirectly(colors.subarray(0,count*n*12),0);
    }
  }};
}
