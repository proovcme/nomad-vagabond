import {fittings} from './props/shipInteriors.js';

// The far bridge keeps its deck, lower chord and diagonal braces. Its
// collision meshes, signal and moving train are never replaced. Each cut
// falls on a span joint so the close and distant versions meet precisely.
function railSections(world){
  const B=BABYLON,parts=new Map(),sections=[];
  for(const {line,grade} of world.channel.railways){
    const spans=new Map();
    for(const mesh of line.getChildMeshes(true)){
      const match=mesh.name.match(/Span(\d+)_channelRail/);
      if(!match)continue;
      const key=Math.floor((Number(match[1])-1)/4);
      if(!spans.has(key))spans.set(key,{near:[],beds:[]});
      const group=spans.get(key);
      group.near.push(mesh);
      if(mesh.name.endsWith('Ballast'))group.beds.push(mesh);
    }
    for(const g of spans.values()){
      if(!g.beds.length)continue;
      const k=fittings(world.scene,line,'Long distance viaduct');
      for(const bed of g.beds){
        const {minimum,maximum}=bed.getBoundingInfo().boundingBox;
        const x=minimum.x,end=maximum.x;
        const at=(d,h)=>[d,d*grade+h,0];
        k.bar(at(x,.28),at(end,.28),.62,'#837766');
        if(maximum.z<2.8)continue;
        k.bar(at(x,-2.62),at(end,-2.62),.33,'#354e54');
        for(let i=0;i<6;i++)k.bar(at(x+(end-x)*i/6,i%2?0:-2.62),at(x+(end-x)*(i+1)/6,i%2?-2.62:0),.24,'#854733');
      }
      g.far=k.finish();g.far.computeWorldMatrix(true);
      g.bounds=g.far.getBoundingInfo().boundingSphere;
      for(const m of [...g.near,g.far])parts.set(m,g);
      sections.push(g);
    }
  }
  return {parts,sections};
}
// The observer can see thousands of meshes. Reject hidden ones before Babylon
// prepares their materials. Keep the engine's own LOD/instance checks intact.
export function channelSight(world,camera,yard,craft=[]){
  const B=BABYLON,V=B.Vector3;
  // Coarse pass for the distant islands and ship fittings. Only group
  // objects whose full range of motion stays inside their parent's sector.
  // Aircraft and other travelling children have their own bounds.
  const scene=world.scene;
  const sectors=new Map();
  function sector(root,radius,range=Infinity){
    if(root)sectors.set(root,{root,radius,limit:range*range,items:[]});
  }
  for(const [root,radius,range] of craft)sector(root,radius,range);
  for(const island of world.channel.headlands)sector(island.group,420);
  sector(world.industrialIsland.group,405);
  sector(world.forestIsland.group,405);
  sector(world.vagabondBase.exterior.root,166);
  const formation=world.airLine.carrierGroup;
  for(const ship of formation.ships)sector(ship,146);
  for(const {root} of formation.wing.bays)sector(root,16);
  sector(world.channel.traffic.fleet.colossus,166);
  for(const {root} of world.airLine.fields.services)sector(root,245);
  for(const q of world.airLine.quays)sector(q.root,122);
  const distant=world.channel.traffic.atlantic;
  sector(distant.root,315);
  for(const boat of distant.vessels)sector(boat,57);
  for(const ship of distant.escorts)sector(ship,76);
  sector(distant.tug,24);
  for(const route of world.channel.railways)sector(route.vehicle,92);
  const global=[],groups=[...sectors.values()];
  let dirty=true;
  const invalidate=()=>{dirty=true};
  const added=scene.onNewMeshAddedObservable.add(invalidate);
  const removed=scene.onMeshRemovedObservable.add(invalidate);
  function rebuild(list){
    for(const entry of world.fleet?.records||[])if(entry.root&&!sectors.has(entry.root)){
      // From outside the opaque hangar these imported aircraft (and
      // their many material sections) cannot be resolved through a hatch.
      sector(entry.root,18,134);groups.push(sectors.get(entry.root));
    }
    for(const g of groups)g.items.length=0;
    global.length=0;
    for(let i=0;i<list.length;i++){
      const m=list.data[i];
      if(parts.has(m))continue;
      if(m.alwaysSelectAsActiveMesh||m.hasInstances||m.actionManager){
        global.push(m);continue;
      }
      let p=m.parent;
      while(p&&!sectors.has(p)&&!p.metadata?.independentVisibility)p=p.parent;
      (sectors.get(p)?.items||global).push(m);
    }
    dirty=false;
  }
  const {parts,sections}=railSections(world);
  const previous=scene.getActiveMeshCandidates;
  // All fittings and people on this block are created before observer entry.
  // Source geometry can change after the wardrobe loads, mesh identities stay.
  const block=yard.group.getChildMeshes();
  const candidates={data:[],length:0},visible=[];
  const inv=new B.Matrix(),point=new V(),eye=new V();
  // Only cull the background if the ENTIRE frame ends on the continuous
  // masonry or pavement. The street is parallel to X in the island frame.
  function street(){
    eye.copyFrom(camera.position).subtractInPlace(yard.root.getAbsolutePosition());
    if(world.channel.traffic.life.civil?.avenueDamage)return false;
    if(eye.z<14||eye.z>=36.5||eye.y<=.8||eye.y>10||Math.abs(eye.x)>70)return false;
    scene.getTransformMatrix().invertToRef(inv);
    for(let i=0;i<4;i++){
      V.TransformCoordinatesFromFloatsToRef(i&1?1:-1,i&2?1:-1,.5,inv,point);
      point.subtractInPlace(camera.position);
      if(point.z<=0)return false;
      const scale=(36.65-eye.z)/point.z;
      if(Math.abs(eye.x+point.x*scale)>70||eye.y+point.y*scale>10.25)return false;
    }
    return true;
  }
  const sphere=new B.BoundingSphere(new V(),new V());
  const low=scene.metadata?.graphicsQuality==='low';
  const detail=low?57:scene.metadata?.graphicsQuality==='medium'?78:115;
  // Distant fittings are expensive to transform even if never drawn. Cache
  // distance rejections only. A camera jump or time acceleration expires them.
  const anchor=new V();
  // Retire distant objects in batches. A mesh does not have to be visited at
  // all between rechecks. Keep the original groups for full invalidation.
  let queues=new WeakMap();
  let previousTime=world.simTime,budget=0;
  function collect(items,planes,data,used){
    if(!items.length)return used;
    let q=queues.get(items);
    if(!q){
      q={now:items.slice(),later:Array.from({length:10},()=>[]),tick:Math.floor(budget*10)};
      queues.set(items,q);
    }
    const now=q.now,tick=Math.floor(budget*10);
    for(let k=Math.max(q.tick,tick-10)+1;k<=tick;k++){
      const bucket=q.later[k%10];
      for(let j=0;j<bucket.length;j++)now.push(bucket[j]);
      bucket.length=0;
    }
    q.tick=tick;
    let keep=0;
    for(let i=0;i<now.length;i++){
      const m=now[i];
      now[keep++]=m;
      if(m.alwaysSelectAsActiveMesh||m.hasInstances||m.actionManager||m.hasLODLevels){
        data[used++]=m;continue;
      }
      if(!m.isVisible||m.visibility<=0||!m.layerMask||!m.isEnabled()||!m.getTotalVertices())continue;
      m.computeWorldMatrix();
      const bounds=m.getBoundingInfo().boundingSphere;
      const r=bounds.radiusWorld;
      if(m.metadata?.groveRadius){
        const range=r+Math.max(145,m.metadata.groveRadius*detail*1.34);
        if(V.DistanceSquared(bounds.centerWorld,camera.position)>range*range)continue;
      }else if(r<17&&r>0){
        const d=V.DistanceSquared(bounds.centerWorld,camera.position),limit=Math.max(145,r*detail);
        if(d>limit*limit){
          if(d>(limit+105)**2){
            q.later[(tick+6+m.uniqueId%5)%10].push(m);keep--;
          }
          continue;
        }
      }
      if(!bounds.isInFrustum(planes))continue;
      data[used++]=m;
    }
    now.length=keep;
    return used;
  }
  // A fixed observation post can reuse its broad phase briefly. Babylon
  // still checks enabled flags, transforms and individual frusta every frame.
  const snapshot=new B.Matrix();
  let reuse=0;
  function select(){
    const list=previous.call(scene);
    if(scene.activeCamera!==camera||!scene.frustumPlanes)return list;
    if(street()){reuse=0;candidates.data=block;candidates.length=block.length;return candidates}
    const view=scene.getTransformMatrix();
    if(!dirty&&reuse>0&&Math.abs(world.simTime-previousTime)<.048&&view.equals(snapshot)){
      reuse--;
      return candidates;
    }
    snapshot.copyFrom(view);reuse=2;
    // Stagger rechecks instead of rebuilding all distant
    // transforms on a single frame. A jump invalidates even the newest entry.
    budget+=dirty?1:Math.max(Math.abs(world.simTime-previousTime)/.32,V.Distance(camera.position,anchor)/48);
    previousTime=world.simTime;
    anchor.copyFrom(camera.position);
    if(dirty){queues=new WeakMap();rebuild(list)}
    const planes=scene.frustumPlanes,data=candidates.data=visible;
    let used=collect(global,planes,data,0);
    for(const {bounds,near,far} of sections){
      far.computeWorldMatrix();
      if(!bounds.isInFrustum(planes))continue;
      if(V.DistanceSquared(bounds.centerWorld,camera.position)>(bounds.radiusWorld+465)**2)data[used++]=far;
      else used=collect(near,planes,data,used);
    }
    for(const g of groups){
      const center=g.root.getAbsolutePosition();
      if(V.DistanceSquared(center,camera.position)>g.limit)continue;
      sphere.centerWorld.copyFrom(center);sphere.radiusWorld=g.radius;
      if(sphere.isInFrustum(planes))used=collect(g.items,planes,data,used);
    }
    data.length=candidates.length=used;
    return candidates;
  }
  scene.getActiveMeshCandidates=select;
  return ()=>{
    scene.onNewMeshAddedObservable.remove(added);
    scene.onMeshRemovedObservable.remove(removed);
    for(const {far} of sections)far.dispose(false,true);
    if(scene.getActiveMeshCandidates===select)scene.getActiveMeshCandidates=previous;
  };
}
