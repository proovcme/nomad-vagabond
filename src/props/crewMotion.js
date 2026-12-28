// Limbs point down their joint's Y axis. Contacts and footwear are measured in metres.
const elbowReach=.247;
const handReach=.245;
const thighLength=.422;
const shinLength=.342;
const arc=Array.from({length:12},(_,i)=>[Math.cos(i*Math.PI/6),Math.sin(i*Math.PI/6)]);
const sleeves=[[-.125,.014],[-.103,.045],[-.046,.072],[.032,.078],[.10,.079],[.24,.071],[.39,.062],[.44,.066],[.46,.061],[.49,.065],[.52,.059],[.57,.064],[.71,.059],[.85,.052],[.89,.054],[.91,.048],[.93,.048],[.986,.046],[1,.041]];
const trousers=[[-.106,.004],[-.068,.078],[0,.093],[.15,.095],[.36,.083],[.48,.074],[.55,.079],[.68,.070],[.84,.064],[.94,.060],[1,.057]];
export const easeCrew=t=>{const u=Math.max(0,Math.min(1,t));return u*u*(3-2*u);};

function segmentRotation(node,direction){
  const B=BABYLON;
  node.rotationQuaternion ||= B.Quaternion.Identity();
  B.Quaternion.FromUnitVectorsToRef(new B.Vector3(0,-1,0),direction.normalize(),node.rotationQuaternion);
}

function bend(upper,lower,target,pole,lengthA,lengthB){
  const B=BABYLON;
  const axis=target.subtract(upper.position);
  const distance=Math.max(.10,Math.min(lengthA+lengthB-.001,axis.length()));
  axis.normalize();
  const elbow=pole.subtract(axis.scale(B.Vector3.Dot(pole,axis))).normalize();
  const toward=(lengthA**2-lengthB**2+distance**2)/(2*distance);
  const first=axis.scale(toward).addInPlace(elbow.scale(Math.sqrt(Math.max(0,lengthA**2-toward**2))));
  const second=axis.scale(distance).subtractInPlace(first);
  segmentRotation(upper,first);
  const inverse=B.Matrix.Identity();
  B.Matrix.FromQuaternionToRef(upper.rotationQuaternion.conjugate(),inverse);
  segmentRotation(lower,B.Vector3.TransformNormal(second,inverse));
}

export function reachCrewGrip(person,side,worldTarget){
  const B=BABYLON;
  const {arm,elbow,hand}=person.arms[side<0?0:1];
  const inverse=B.Matrix.Invert(person.torso.computeWorldMatrix(true));
  const target=B.Vector3.TransformCoordinates(worldTarget,inverse);
  bend(arm,elbow,target,new B.Vector3(side*.64,-1,-.15),elbowReach,handReach);
  hand.rotation.x=-.14;
}

export const strideLength=1.09;
export function plantCrewFeet(person,walking,travel){
  const B=BABYLON;
  const stride=strideLength;
  const ankle=.107;
  for(const {hip,knee,foot,side} of person.legs){
    const phase=((travel/stride+(side>0?.5:0))%1+1)%1;
    const planted=.60;
    const progress=phase<planted?phase/planted:(phase-planted)/(1-planted);
    const lift=phase<planted?0:Math.sin(Math.PI*progress)*.093;
    const halfStep=stride*planted*.5;
    const fore=(phase<planted?1-2*progress:2*easeCrew(progress)-1)*halfStep;
    const target=new B.Vector3(hip.position.x,ankle+lift*walking,fore*walking+(1-walking)*(person.character?.43:1)*(side>0?-.078:.064));
    bend(hip,knee,target,new B.Vector3(0,0,1),thighLength,shinLength);
    foot.rotationQuaternion=hip.rotationQuaternion.multiply(knee.rotationQuaternion).conjugate();
    if(phase>=planted&&walking){
      const pitch=.31*Math.sin(progress*Math.PI*2)*walking;
      foot.rotationQuaternion.multiplyInPlace(B.Quaternion.RotationAxis(B.Axis.X,pitch));
    }
  }
}

// One dynamic mesh per person. Each cross-section rolls with the tangent through
// the elbow/knee, keeping cloth continuous and the boots and hands articulated.
export function buildCrewCloth(person,material,ink){
  const B=BABYLON,scene=person.root.getScene();
  const limbs=[...person.arms.map(a=>({joints:[a.arm,a.elbow,a.hand],kind:sleeves,color:ink.sleeves})),
    ...person.legs.map(l=>({joints:[l.hip,l.knee,l.foot],kind:trousers,color:ink.trousers}))];
  const count=limbs.reduce((sum,limb)=>sum+limb.kind.length*arc.length,0);
  const positions=new Float32Array(count*3),normals=new Float32Array(count*3),colors=new Float32Array(count*4),indices=[];
  let first=0;
  for(const {kind,color} of limbs){
    const rgb=B.Color3.FromHexString(color).toLinearSpace();
    for(let ring=0;ring<kind.length;ring++)for(let j=0;j<arc.length;j++){
      const at=first+ring*arc.length+j;
      const cuff=kind===sleeves && ring>=15;
      const crease=kind===sleeves && (ring===8 || ring===10);
      const shade=(.85+.11*arc[j][0]+.065*Math.cos(ring*1.45+j*.24))*
        (cuff?.62:crease?.76:1);
      if(cuff && ring===16 && person.duty==='marshal')colors.set([.77,.44,.12,1],at*4);
      else colors.set([rgb.r*shade,rgb.g*shade,rgb.b*shade,1],at*4);
      if(ring===kind.length-1)continue;
      const next=first+ring*arc.length+(j+1)%arc.length;
      indices.push(at,at+arc.length,next,next,at+arc.length,next+arc.length);
    }
    first+=kind.length*arc.length;
  }
  const mesh=new B.Mesh(person.root.name+'ContinuousCloth',scene),data=new B.VertexData();
  Object.assign(data,{positions,normals,indices,colors});data.applyToMesh(mesh,true);
  mesh.parent=person.root;mesh.material=material;mesh.isPickable=false;mesh.receiveShadows=true;
  mesh.metadata={visualOnly:true};mesh.alwaysSelectAsActiveMesh=false;
  const bounds=new B.BoundingInfo(new B.Vector3(-.9,-.03,-.85),new B.Vector3(.9,1.96,.85));
  mesh.setBoundingInfo(bounds);
  let reverseWinding;
  return ()=>{
    // Keep posing the joints for interactions. Only skin the cloth near the eye.
    const eye=scene.activeCamera?.globalPosition;
    if(reverseWinding!==undefined&&scene.metadata?.observerMode&&eye&&
      (!person.root.isEnabled()||B.Vector3.DistanceSquared(person.root.getAbsolutePosition(),eye)>95**2))return;
    const inverse=B.Matrix.Invert(person.root.computeWorldMatrix(true));
    let offset=0;
    for(const {joints,kind} of limbs){
      const [start,joint,end]=joints.map(node=>B.Vector3.TransformCoordinates(node.computeWorldMatrix(true).getTranslation(),inverse));
      // Extend the cloth over the shoulder/hip and blend across a short bend region.
      const a=joint.subtract(start).normalize();
      const b=end.subtract(joint).normalize();
      const lateral=B.Vector3.Cross(a,b);
      if(lateral.lengthSquared()<.0001)B.Vector3.CrossToRef(a,Math.abs(a.x)<.8?B.Axis.X:B.Axis.Z,lateral);
      lateral.normalize();
      for(const [t,r] of kind){
        // The top of the trouser is inside the coat, including during a weight shift.
        const tuck=person.character&&kind===trousers ? .51+.49*easeCrew((t-.05)/.22) : 1;
        const radius=r*tuck*(ink.slim?(kind===sleeves?.82:.87):1);
        const mid=t<.5?B.Vector3.Lerp(start,joint,t*2):B.Vector3.Lerp(joint,end,t*2-1);

        const axis=B.Vector3.Lerp(a,b,easeCrew((t-.30)/.40)).normalize();
        const side=B.Vector3.Cross(axis,lateral).normalize();
        for(const [cos,sin] of arc){
          positions[offset++]=mid.x+radius*(side.x*cos+lateral.x*sin);
          positions[offset++]=mid.y+radius*(side.y*cos+lateral.y*sin);
          positions[offset++]=mid.z+radius*(side.z*cos+lateral.z*sin);
        }
      }
    }
    B.VertexData.ComputeNormals(positions,indices,normals);
    if(reverseWinding===undefined){
      const rad=B.Vector3.FromArray(positions,36).subtract(B.Vector3.FromArray(positions,54));
      reverseWinding=B.Vector3.Dot(rad,B.Vector3.FromArray(normals,36))<0;
      if(reverseWinding){
        for(let i=0;i<indices.length;i+=3)[indices[i+1],indices[i+2]]=[indices[i+2],indices[i+1]];
        mesh.setIndices(indices);
        mesh.setBoundingInfo(bounds);
        B.VertexData.ComputeNormals(positions,indices,normals);
      }
    }
    mesh.updateVerticesData(B.VertexBuffer.PositionKind,positions,false);
    mesh.updateVerticesData(B.VertexBuffer.NormalKind,normals,false);
  };
}

// A speaker's hands move in torso space. Keep the elbow on the outside
// of the coat even when a wrist crosses the chest.
export function gesture(person,side,point,weight){
  const B=BABYLON,{arm,elbow,hand}=person.arms[side<0?0:1];
  const listen=easeCrew(weight);
  const pole=new B.Vector3(side*(.63-.38*listen),-1,-.38+listen*.86);
  bend(arm,elbow,point,pole,-elbow.position.y,-hand.position.y);
  hand.rotation.set(.21,side*.87,0);
  // Align the palm with the diagonal of the headphones, in torso space.
  if(listen){
    const inverse=arm.rotationQuaternion.multiply(elbow.rotationQuaternion).conjugate();
    const palm=person.neck.rotation.toQuaternion().multiply(
      B.Quaternion.RotationYawPitchRoll(Math.PI*.5,Math.PI,.1));
    hand.rotationQuaternion=B.Quaternion.Slerp(hand.rotation.toQuaternion(),inverse.multiply(palm),listen);
  }
}
