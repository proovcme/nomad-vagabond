// Fixed-orientation banks authored in workshop/blender/Clouds.blend.
// RG stores signed distance in half metres and the lighting wash respectively.
async function loadField(name) {
  const response = await fetch(`./assets/models/cloud-${name}.bin`);
  if (!response.ok) throw new Error(`Cloud ${name}: ${response.status}`);
  const buffer = await response.arrayBuffer();
  const header = new DataView(buffer);
  if (header.getUint32(0) !== 0x434c4431) throw new Error('Expected CLD1 cloud field');
  const [nx,ny,nz,width,height,depth] = Array.from({length:6}, (_, i) => header.getUint16(4+i*2,true));
  const stream = new Blob([buffer.slice(16)]).stream().pipeThrough(new DecompressionStream('gzip'));
  const pixels = new Uint8Array(await new Response(stream).arrayBuffer());
  if (pixels.length !== nx*ny*nz*2) throw new Error('Invalid cloud field size');
  return {pixels,nx,ny,nz,width,height,depth};
}

const vertexSource = `
  precision highp float;
  attribute vec3 position;
  uniform mat4 world,worldViewProjection;
  uniform vec3 uEye;
  varying vec3 vExit,vEye;
  void main(){
    // The box is rigid. Transposing its rotation brings the eye into bank space.
    vEye=(vec4(uEye-world[3].xyz,0.)*world).xyz;
    vExit=position;
    gl_Position=worldViewProjection*vec4(position,1.);
  }`;

const fragmentSource = `
  precision highp float;
  precision highp sampler3D;
  uniform sampler3D uField;
  uniform mat4 worldViewProjection;
  uniform vec3 uSize;
  uniform float uOpacity,uNight,uLinear;
  varying vec3 vExit,vEye;

  vec3 pigment(float value){
    vec3 ink=mix(vec3(.50,.55,.60),vec3(.66,.65,.60),smoothstep(.19,.27,value));
    ink=mix(ink,vec3(.85,.75,.62),smoothstep(.39,.46,value));
    ink=mix(ink,vec3(.95,.83,.64),smoothstep(.56,.64,value));
    ink=mix(ink,vec3(1.,.94,.80),smoothstep(.77,.85,value));
    return mix(ink,vec3(.16,.23,.36)*(.68+.76*value),uNight);
  }
  void main(){
    vec3 ray=vExit-vEye;
    float end=length(ray);
    vec3 dir=ray/end;
    vec3 inv=1./mix(dir,vec3(1e-6),lessThan(abs(dir),vec3(1e-6)));
    vec3 entry=(-sign(inv)*uSize*.5-vEye)*inv;
    float t=max(0.,max(entry.x,max(entry.y,entry.z)));
    float first=end, remaining=1.;
    vec3 scatter=vec3(0.);
    for(int i=0;i<48;i++){
      if(t>=end || remaining<.012) break;
      vec2 field=texture(uField,(vEye+dir*t)/uSize+.5).rg;
      float distanceM=field.r*127.5-36.;
      if(distanceM>3.){
        t+=max(1.5,distanceM*.75);
        continue;
      }
      float farView=smoothstep(0.,135.,t);
      float stepM=min(end-t,clamp(2.-distanceM*.42,2.,8.));
      float density=1.-smoothstep(-2.,1.,distanceM);
      float opacity=1.-exp(-density*stepM*mix(.009,.20,farView*farView));
      float wash=field.g-.10*smoothstep(.32,.68,field.g);
      if(opacity>.008) first=min(first,t);
      scatter+=remaining*opacity*pigment(wash);
      remaining*=1.-opacity;
      t+=stepM;
    }
    float alpha=(1.-remaining)*uOpacity;
    if(alpha<.008)discard;
    // Depth test at the cloud surface, even with the camera inside the box.
    vec4 clip=worldViewProjection*vec4(vEye+dir*max(first,30.),1.);
    gl_FragDepth=.5+.5*clip.z/clip.w;
    vec3 color=scatter/(1.-remaining);
    gl_FragColor=vec4(mix(color,pow(color,vec3(2.2)),uLinear),alpha);
  }`;

export async function installCloudField(scene,cloud,name) {
  const B = BABYLON;
  if (scene.getEngine().webGLVersion < 2 || !globalThis.DecompressionStream) return;
  const {pixels,nx,ny,nz,width,height,depth} = await loadField(name);
  if (scene.isDisposed || cloud.node.isDisposed()) return;
  const texture = new B.RawTexture3D(pixels,nx,ny,nz,B.Constants.TEXTUREFORMAT_RG,scene,
    false,false,B.Texture.BILINEAR_SAMPLINGMODE,B.Constants.TEXTURETYPE_UNSIGNED_BYTE);
  texture.wrapU = texture.wrapV = texture.wrapR = B.Texture.CLAMP_ADDRESSMODE;
  // Only the exit face is needed, including on flights through the bank.
  const node = B.MeshBuilder.CreateBox(`sculptedCloud_${name}`, {
    width,height,depth,sideOrientation:B.Mesh.BACKSIDE,
  },scene);
  node.setEnabled(false);
  node.isPickable = false;
  // Face the poster viewpoint once. The banks keep this orientation in flight.
  const high = name === 'high';
  node.rotation.set(high ? .41 : -.12,high ? -2.156 : -2.475,high ? .045 : 0);
  const material = new B.ShaderMaterial(node.name+'Ink',scene,{vertexSource,fragmentSource},{
    attributes:['position'],samplers:['uField'],needAlphaBlending:true,
    uniforms:['world','worldViewProjection','uSize','uEye','uOpacity','uNight','uLinear'],
  });
  node.material = material;
  material.disableDepthWrite = true;
  material.setTexture('uField',texture);
  material.setVector3('uSize',new B.Vector3(width,height,depth));
  try {
    await material.forceCompilationAsync(node);
  } catch (error) {
    node.dispose(false,true);
    throw error;
  }
  if (scene.isDisposed || cloud.node.isDisposed()) return;
  cloud.node.setEnabled(false);
  cloud.volume.node.dispose(false,true);
  cloud.volume = null;
  cloud.sculpted = {node,material,elevation:high ? 22 : -37};
  updateCloudField(cloud,scene.activeCamera.position,1);
  node.setEnabled(true);
}

export function updateCloudField(cloud,camera,timeOfDay) {
  const {node,material} = cloud.sculpted;
  node.position.copyFrom(cloud.node.position);
  node.position.y += cloud.sculpted.elevation;
  material.setVector3('uEye',camera);
  material.setFloat('uOpacity',cloud.node.material.alpha);
  material.setFloat('uNight',1-Math.max(0,Math.min(1,(timeOfDay-.04)/.18)));
  material.setFloat('uLinear',Number(node.getScene().imageProcessingConfiguration.applyByPostProcess));
}
