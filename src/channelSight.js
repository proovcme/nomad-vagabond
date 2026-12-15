// The observer can see thousands of meshes. Reject hidden ones before Babylon
// prepares their materials. Keep the engine's own LOD/instance checks intact.
export function channelSight(scene,camera,yard){
  const B=BABYLON,V=B.Vector3;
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
  function select(){
    const list=previous.call(scene);
    if(scene.activeCamera!==camera||!scene.frustumPlanes)return list;
    if(street()){candidates.data=block;candidates.length=block.length;return candidates}
    const planes=scene.frustumPlanes;
    const data=candidates.data=visible;
    let used=0;
    for(let i=0;i<list.length;i++){
      const m=list.data[i];
      if(m.alwaysSelectAsActiveMesh||m.hasInstances||m.isAnInstance||m.actionManager||m.hasLODLevels){
        data[used++]=m;continue;
      }
      if(!m.isVisible||m.visibility<=0||!m.isEnabled())continue;
      m.computeWorldMatrix();
      const bounds=m.getBoundingInfo().boundingSphere;
      if(bounds.isInFrustum(planes))data[used++]=m;
    }
    data.length=candidates.length=used;
    return candidates;
  }
  scene.getActiveMeshCandidates=select;
  return ()=>{if(scene.getActiveMeshCandidates===select)scene.getActiveMeshCandidates=previous};
}
