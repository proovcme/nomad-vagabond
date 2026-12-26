// Port time, world metres. Each pair of lift screws sheds counter-rotating
// vortices. A parcel keeps the wind it encountered when it left the ship.
const sat=x=>Math.min(1,Math.max(0,x));
const smooth=x=>{const t=sat(x);return t*t*(3-2*t)};
const dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;

export function drift(p,age,out){
  const turn=age*(1.9+.38*Math.sin(p.seed))+p.seed;
  const radius=p.r*(.28+age*.21);
  const spread=p.side*(age*p.r*.87+radius*Math.sin(turn));
  const drop=p.r*(1-Math.exp(-age*1.1))*1.56;
  out.x=p.x+p.wx*age+spread*p.ax;
  out.y=p.y+p.wy*age-drop+radius*Math.cos(turn);
  out.z=p.z+p.wz*age+spread*p.az;
  return out;
}

// Fixed-time resampling keeps the trail continuous at 16x and on slower
// machines. Never draw a line between two crossings of the map boundary.
export class WakeHistory {
  constructor(capacity){
    this.pool=Array.from({length:capacity},()=>({born:-Infinity,life:0}));
    this.cursor=0;
  }
  emit(track,t,wind,power){
    const {now,prev,step,r,side}=track,dt=t-track.time;
    if(dt===0)return;
    const dx=now.x-prev.x,dy=now.y-prev.y,dz=now.z-prev.z;
    if(dt>0&&dt<=2&&dx*dx+dy*dy+dz*dz<(110*dt+3)**2&&power>.08){
      const vx=dx/dt-wind.x,vz=dz/dt-wind.z;
      const speed=Math.hypot(vx,vz);
      const wet=sat(wind.cloud+.4*wind.rain);
      const strength=power*(.19+.52*sat(speed/45)+.44*wet)*smooth((now.y-8)/28);
      if(strength>.01){
        const freq=1/step;
        for(let i=Math.floor(track.time*freq)+1;i<=Math.floor(t*freq);i++){
          const born=i*step,f=(born-track.time)/dt;
          const p=this.pool[this.cursor];
          this.cursor=(this.cursor+1)%this.pool.length;
          p.source=track;p.alternate=i%2;p.born=born;p.seed=(i*2.39996+track.seed)%611;p.r=r;p.side=side;
          p.life=2.6+Math.min(5,r*.41)+2*wet;
          p.alpha=strength*(.82+.17*Math.sin(p.seed*5.7));
          p.x=prev.x+dx*f;p.y=prev.y+dy*f;p.z=prev.z+dz*f;
          p.wx=wind.x;p.wy=wind.y*.48;p.wz=wind.z;
          p.ax=track.ax;p.az=track.az;
          p.vx=vx*step;p.vz=vz*step;
        }
      }
    }
    prev.copyFrom(now);track.time=t;
  }
}

// Seamless value noise. Both the sunlit edges and the deep side of each
// curl come from the same density texture. Generated once per scene.
function turbulence(B,scene){
  const size=128,data=new Uint8Array(size*size*4);
  let seed=3187;
  const grid=Float32Array.from({length:size*size},()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296));
  const at=(x,y,n)=>grid[(x%n)+(y%n)*size];
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    let val=0;
    for(let n=4,k=.51;n<=128;n*=2,k*=.52){
      const u=x*n/size,v=y*n/size,a=Math.floor(u),b=Math.floor(v),f=smooth(u-a),g=smooth(v-b);
      val+=k*((at(a,b,n)*(1-f)+at(a+1,b,n)*f)*(1-g)+(at(a,b+1,n)*(1-f)+at(a+1,b+1,n)*f)*g);
    }
    const j=(y*size+x)*4;
    data[j]=Math.round(255*sat(val));data[j+3]=255;
  }
  const tex=B.RawTexture.CreateRGBATexture(data,size,size,scene,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);
  tex.wrapU=tex.wrapV=B.Texture.WRAP_ADDRESSMODE;
  return tex;
}

function ink(B,scene){
  B.Effect.ShadersStore.liftWakeVertexShader=`
    precision highp float;
    attribute vec3 position,normal;
    attribute vec2 uv;
    attribute vec4 color;
    uniform mat4 view,projection;
    varying vec2 vUV;
    varying vec3 vInk;
    void main(){
      vec4 c=view*vec4(position,1.);
      vec2 axis=(view*vec4(normal.x,0.,normal.z,0.)).xy;
      float len=length(axis);
      vec2 dir=len>.001?axis/len:vec2(1.,0.);
      c.xy+=uv*normal.y+dir*dot(dir,uv)*len;
      gl_Position=projection*c;
      vUV=uv;vInk=color.xyz;
    }`;
  B.Effect.ShadersStore.liftWakeFragmentShader=`
    precision highp float;
    varying vec2 vUV;
    varying vec3 vInk;
    uniform sampler2D curls;
    uniform float uDay,uLinear;
    void main(){
      float r=dot(vUV,vUV);
      if(r>1.) discard;
      float turn=vInk.z*(1.-r*.64);
      float c=cos(turn),s=sin(turn);
      vec2 q=mat2(c,s,-s,c)*vUV;
      vec2 offset=vec2(vInk.y,vInk.y*.781);
      float n=texture2D(curls,q*.46+offset).r;
      float fine=texture2D(curls,vUV*1.12+offset+n*.18).r;
      float cloud=.74-r+(n-.5)*1.49+(fine-.5)*.51;
      float alpha=vInk.x*smoothstep(-.25,.67,cloud)*(1.-smoothstep(.42,1.,r));
      if(alpha<.005) discard;
      float tone=n*.68+fine*.32+vUV.y*.49-.09*vUV.x-.105;
      vec3 ink=mix(vec3(.26,.42,.56),vec3(.75,.79,.78),smoothstep(.21,.49,tone));
      ink=mix(ink,vec3(1.,.975,.887),smoothstep(.46,.61,tone));
      ink=mix(vec3(.15,.26,.4)*(.56+tone),ink,uDay);
      gl_FragColor=vec4(mix(ink,pow(ink,vec3(2.2)),uLinear),alpha);
    }`;
  const m=new B.ShaderMaterial('Lift mist',scene,'liftWake',{
    attributes:['position','normal','uv','color'],uniforms:['view','projection','uDay','uLinear'],
    samplers:['curls'],needAlphaBlending:true,
  });
  m.backFaceCulling=false;m.disableDepthWrite=true;
  m.setTexture('curls',turbulence(B,scene));
  return m;
}

// A single transparent batch. 'normal' packs horizontal stretch and radius.
// GPU buffers are allocated once, only the visible prefix is used.
function batch(B,scene,capacity){
  const mesh=new B.Mesh('Cloud wake',scene),v=new B.VertexData();
  const pos=v.positions=new Float32Array(12*capacity),stretch=v.normals=new Float32Array(pos.length);
  const colors=v.colors=new Float32Array(16*capacity);
  v.uvs=new Float32Array(8*capacity);v.indices=new Uint16Array(6*capacity);
  for(let i=0;i<capacity;i++){
    v.uvs.set([-1,-1,1,-1,1,1,-1,1],i*8);
    const j=i*4;
    v.indices.set([j,j+1,j+2,j,j+2,j+3],i*6);
  }
  v.applyToMesh(mesh,true);
  mesh.subMeshes[0].setBoundingInfo(mesh.getBoundingInfo());
  mesh.material=ink(B,scene);
  mesh.isPickable=false;mesh.alwaysSelectAsActiveMesh=true;
  mesh.metadata={count:0};
  const eye=new B.Vector3(),forward=new B.Vector3(),pt={};
  const look=scene.useRightHandedSystem?new B.Vector3(0,0,-1):B.Axis.Z;
  const sorted=[];
  const depth=(a,b)=>b.depth-a.depth;
  return function draw(history,camera,t,day,low){
    eye.copyFrom(camera.position);
    // The shader consumes world coordinates directly. Keep the sort centre
    // by the camera so the distant cloud sea draws before the mist.
    mesh.position.copyFrom(eye);
    camera.getDirectionToRef(look,forward);
    sorted.length=0;
    const eyeZ=dot(eye,forward);
    for(const p of history.pool){
      const age=t-p.born;
      if(age<0||age>=p.life)continue;
      if(Math.abs(p.x-eye.x)>1120||Math.abs(p.z-eye.z)>1120)continue;
      // At low quality thin out the older, overlapping curls, preserving
      // the continuous trail next to the propellers.
      if(low&&age>1.3&&p.alternate)continue;
      drift(p,age,pt);
      const dx=pt.x-eye.x,dy=pt.y-eye.y,dz=pt.z-eye.z;
      const distance=Math.hypot(dx,dy,dz);
      const far=Math.min(low?490:810,180+p.r*95);
      if(distance>far)continue;
      const z=dot(pt,forward)-eyeZ;
      const f=age/p.life;
      const r=p.r*(1.02+f*2.83+.2*Math.cos(p.seed));
      if(z<r||z<distance*.31)continue;
      p.opacity=p.alpha*smooth(age/.39)*smooth((1-f)*1.3)*smooth((far-distance)/(far*.32))*smooth((z-r)/(2*r));
      if(p.opacity<.009)continue;
      p.px=pt.x;p.py=pt.y;p.pz=pt.z;p.depth=z;p.size=r;
      p.spin=p.side*age*.91;
      sorted.push(p);
    }
    sorted.sort(depth);
    const count=Math.min(capacity,sorted.length);
    mesh.isVisible=count>0;
    mesh.metadata.count=count;
    if(!count)return;
    for(let i=0;i<count;i++){
      const p=sorted[sorted.length-count+i];
      for(let j=4*i;j<4*i+4;j++){
        pos[3*j]=p.px;pos[3*j+1]=p.py;pos[3*j+2]=p.pz;
        stretch[3*j]=p.vx;stretch[3*j+1]=p.size;stretch[3*j+2]=p.vz;
        colors[4*j]=p.opacity;colors[4*j+1]=p.seed;colors[4*j+2]=p.spin;colors[4*j+3]=1;
      }
    }
    mesh.subMeshes[0].indexCount=6*count;
    for(const [key,data,width] of [['position',pos,12],['normal',stretch,12],['color',colors,16]])
      mesh.getVertexBuffer(key).updateDirectly(data.subarray(0,count*width),0);
    mesh.material.setFloat('uDay',sat((day-.06)/.32));
    mesh.material.setFloat('uLinear',Number(scene.imageProcessingConfiguration.applyByPostProcess));
  };
}

export function cloudWakes(world){
  const B=BABYLON,V=B.Vector3,scene=world.scene;
  const effects=[],wind={},history=new WakeHistory(1920);
  const draw=batch(B,scene,1152);
  function register(root,wake){
    if(!root)return;
    // The ships that clone a yard model have cloned screws but no drive.
    const rotors=wake?.rotors??root.getChildMeshes(true,m=>/liftPropeller$/i.test(m.name)).map(mesh=>({
      r:mesh.getBoundingInfo().boundingBox.extendSize.x*root.scaling.x,
      local:mesh.position,side:Math.sign(mesh.position.z),
    }));
    if(!rotors.length)return;
    const tracks=rotors.map(({r,local,side},i)=>{
      return {local,side,r,now:new V(),prev:new V(),time:NaN,
        step:r>6 ? .42 : r>2 ? .136 : .095,seed:effects.length*17+i*4.31};
    });
    const radius=Math.max(...tracks.map(a=>a.r*2.05+Math.abs(a.local.z)*root.scaling.x));
    const length=Math.max(...tracks.map(a=>Math.abs(a.local.x)))*1.58;
    effects.push({root,wake,tracks,centre:new V(),bow:new V(),stern:new V(),radius,length});
  }
  let ready=false,supply;
  return function update(camera,t){
    const renewal=world.channel?.traffic?.renewalBoat;
    if(renewal!==supply){
      const previous=effects.findIndex(effect=>effect.root===supply?.boat);
      if(previous>=0)effects.splice(previous,1);
      if(renewal)register(renewal.boat,renewal.wake);
      supply=renewal;
    }
    if(!ready){
      const line=world.airLine,traffic=world.channel?.traffic;
      register(world.vagabondBase?.group);
      line?.carrierGroup.ships.forEach(root=>register(root));
      line?.harbourShips.forEach(root=>register(root));
      register(traffic?.fleet.colossus);
      traffic?.atlantic.vessels.forEach(root=>register(root));
      traffic?.atlantic.escorts.forEach(root=>register(root));
      traffic?.life.vessels.forEach(v=>register(v.boat));
      register(traffic?.news?.boat,traffic?.news?.wake);
      world.rescueCraft?.forEach(root=>register(root));
      ready=true;
    }
    const low=scene.metadata.graphicsQuality==='low';
    for(const hull of effects){
      const {root,tracks,centre,bow,stern,length}=hull;
      hull.active=false;
      if(!root.isEnabled()||root.isDisposed()){for(const a of tracks)a.time=NaN;continue}
      const matrix=root.computeWorldMatrix();
      matrix.getTranslationToRef(centre);
      hull.active=true;
      V.TransformCoordinatesFromFloatsToRef(-length,0,0,matrix,bow);
      V.TransformCoordinatesFromFloatsToRef(length,0,0,matrix,stern);
      world.air.sample(centre,t,wind);
      const power=sat(hull.wake?.power??root.liftDrive?.speed??1);
      const m=matrix.m,len=Math.hypot(m[8],m[10])||1;
      for(const a of tracks){
        V.TransformCoordinatesToRef(a.local,matrix,a.now);
        a.ax=m[8]/len;a.az=m[10]/len;
        history.emit(a,t,wind,power);
      }
    }
    for(const {volume} of world.cloudClusters){
      if(volume?.node.isEnabled())partBank(volume,effects,history,t);
    }
    draw(history,camera,t,world.timeOfDay,low);
  };
}

// Constrain the extra work inside the ray marcher to one hull and its
// downwind channel per active bank. A freshly shed parcel follows the
// actual bend in the course instead of projecting the current heading.
function partBank({node,radii,material},effects,history,t){
  const c=node.position;
  let best=null,score=1;
  for(const hull of effects){
    if(!hull.active)continue;
    const {centre:p,radius:r,length:l}=hull;
    const d=((p.x-c.x)/(radii.x+l))**2+((p.y-c.y)/(radii.y+r))**2+((p.z-c.z)/(radii.z+l))**2;
    if(d<score){score=d;best=hull}
  }
  material.setFloat('uChannel',best?smooth((1-score)*3):0);
  if(!best)return;
  const {bow,stern,radius,tracks}=best;
  let trail=null,age=0;
  const source=tracks[tracks.length-1];
  for(const p of history.pool){
    if(p.source!==source)continue;
    const a=t-p.born;
    if(a>age&&a<Math.min(p.life,2.7)){trail=p;age=a}
  }
  const end=trail?drift(trail,age,{}):stern;
  material.setVector3('uBow',bow);material.setVector3('uStern',stern);
  material.setVector4('uTail',(best.tail??=new BABYLON.Vector4()).set(end.x,end.y,end.z,radius));
}
