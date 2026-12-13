// Longitudinal extent, half beam and vertical envelope in ship-local metres.
// Air patrols and decorative effects never enlarge a hull's collision volume.
const shapes={
  fleetCarrier:[-106,101,21,-7,41],fleetTorpedoBoat:[-36,35,6,-5,13],
  fleetDestroyer1:[-62,56,9,-7,22],fleetDestroyer2:[-62,56,9,-7,22],
  fogDestroyer:[-62,56,9,-7,22],colossusBattleship:[-133,104,22,-14,45],
  eastGrainTender:[-8,8,2.4,-3,5],channelIslandPacket0:[-8,8,2.4,-3,5],
  channelIslandPacket1:[-8,8,2.4,-3,5],coaster:[-33,33,6.4,-7,30],tug:[-15.95,15.95,6.15,-3.7,15]
};
const cruiser=[-112,86.8,15.2,-2,36];
function box(root,[start,end,beam,low,high]){
  const m=root.computeWorldMatrix(true).m;
  const length=Math.hypot(m[0],m[2]),width=Math.hypot(m[8],m[10]);
  if(length<.001||width<.001)return;
  const mid=(start+end)*.5;
  return {root,x:m[12]+mid*m[0],z:m[14]+mid*m[2],lo:m[13]+low*m[5],hi:m[13]+high*m[5],
    dx:m[0]/length,dz:m[2]/length,a:length*(end-start)*.5,b:width*beam};
}
const radius=(v,x,z)=>v.a*Math.abs(v.dx*x+v.dz*z)+v.b*Math.abs(v.dz*x-v.dx*z);
function separate(a,b,velocity){
  if(!a||!b||a.hi<=b.lo||b.hi<=a.lo)return false;
  const dx=a.x-b.x,dz=a.z-b.z;
  if(dx*dx+dz*dz>(a.a+b.a+a.b+b.b)**2)return false;
  let gap=Infinity,nx=0,nz=0;
  for(const v of [a,b])for(const [x,z] of [[v.dx,v.dz],[-v.dz,v.dx]]){
    const dot=dx*x+dz*z;
    const overlap=radius(a,x,z)+radius(b,x,z)-Math.abs(dot);
    if(overlap<=0)return false;
    if(overlap<gap){gap=overlap;nx=dot<0?-x:x;nz=dot<0?-z:z}
  }
  const push=new BABYLON.Vector3(nx*(gap+.02),0,nz*(gap+.02));
  a.x+=push.x;a.z+=push.z;
  if(a.root.parent)BABYLON.Vector3.TransformNormalToRef(push,a.root.parent.getWorldMatrix().clone().invert(),push);
  a.root.position.addInPlace(push);
  if(velocity){
    // Leave tangential and vertical motion under helm control.
    const impact=Math.min(0,nx*velocity.x+nz*velocity.z);
    velocity.x-=nx*impact;velocity.z-=nz*impact;
  }
  return true;
}
const contacts=new WeakMap();
export function resolveShipContacts(scene,base){
  let cache=contacts.get(scene);
  if(!cache){
    const roots=new Set();
    const add=node=>{if(Object.hasOwn(shapes,node.name))roots.add(node)};
    scene.transformNodes.forEach(add);
    scene.onNewTransformNodeAddedObservable.add(add);
    scene.onTransformNodeRemovedObservable.add(node=>roots.delete(node));
    cache={roots};contacts.set(scene,cache);
  }
  const fleet=[];
  for(const node of cache.roots)if(node.isEnabled()){
    const item=box(node,shapes[node.name]);
    if(item)fleet.push(item);
  }
  fleet.sort((a,b)=>b.a-a.a);
  const own=box(base.group,cruiser);
  let hit=false;
  for(let pass=0;pass<4;pass++){
    let moved=false;
    for(let i=0;i<fleet.length;i++){
      const other=fleet[i];
      for(let j=0;j<i;j++)if(separate(other,fleet[j]))moved=true;
      if(separate(own,other,base.velocity))hit=moved=true;
    }
    if(!moved)break;
  }
  if(hit)base.group.computeWorldMatrix(true);
  return hit;
}
