// Portraits in the live scene. Follow the workers' joints and the moving island.
export function peopleCamera(scene,camera,player,base) {
  const B = BABYLON;
  let time = 0;
  function track(node,x,y,z,height,fov) {
    const matrix = node.computeWorldMatrix(true);
    const local = (x,y,z)=>B.Vector3.TransformCoordinates(new B.Vector3(x,y,z),matrix);
    camera.position.copyFrom(local(x,y,z));
    camera.setTarget(local(0,height,0));
    camera.fov = fov;
  }
  return dt => {
    if (!player.skeletalRoot?.isEnabled() || !base.serviceCrew) return;
    time = (time+dt)%20;
    const u = time%4/4;
    const {deckMarshal,hangarMechanic} = base.serviceCrew;
    const street = scene.getTransformNodeByName('bellevue promenade');
    if (time<4) {
      track(player.group,-.92+.56*u,1.55,-1.72+.73*u,1.34+.19*u,.68);
    } else if (time<8) {
      track(deckMarshal.root,.92-1.47*u,1.52,2.13-.62*u,1.30,.82);
    } else if (time<12 && hangarMechanic.root.isEnabled()) {
      track(hangarMechanic.root,1.45,1.46,.79-.34*u,1.33,.68);
    } else if (time>=12 && street) {
      const walker = scene.getTransformNodeByName('bellevue walker 0');
      const point = walker.position.x;
      const direction = Math.sin(walker.rotation.y);
      const last = time>=16;
      const matrix = street.computeWorldMatrix(true);
      const local = (x,y,z)=>B.Vector3.TransformCoordinates(new B.Vector3(x,y,z),matrix);
      camera.position.copyFrom(local(point+direction*(last ? 1.76 : 2.91),last ? 1.48 : 2.12,last ? .85 : 1.65));
      camera.setTarget(local(point,last ? 1.35 : 1,walker.position.z));
      camera.fov = last ? .64 : .74;
    } else {
      track(player.group,.61,1.45,-1.4,1.4,.74);
    }
  };
}
