export const BOMB_GRAVITY = 18;
export const BULLET_GRAVITY = 6;
export const BOMB_EJECT_SPEED = 2.4;

export function leadPoint(origin, shooterVelocity, targetPosition, targetVelocity, projectileSpeed) {
  const velocity = (targetVelocity || BABYLON.Vector3.Zero()).subtract(shooterVelocity);
  let time = BABYLON.Vector3.Distance(origin,targetPosition) / projectileSpeed;
  let point = targetPosition;
  for (let i=0;i<3;i++) {
    point = targetPosition.add(velocity.scale(time));
    time = BABYLON.Vector3.Distance(origin,point) / projectileSpeed;
  }
  return point;
}

export function gunLeadPoint(origin, shooterVelocity, targetPosition, targetVelocity, speed) {
  const target = leadPoint(origin, shooterVelocity, targetPosition, targetVelocity, speed);
  const time = BABYLON.Vector3.Distance(origin, target) / speed;
  return target.add(new BABYLON.Vector3(0, .5 * BULLET_GRAVITY * time * time, 0));
}

export function bombImpactPoint(position,velocity,groundY,gravity=BOMB_GRAVITY){
  const h=position.y-groundY;if(!Number.isFinite(h)||h<=0||gravity<=0)return null;
  const t=(velocity.y+Math.sqrt(velocity.y*velocity.y+2*gravity*h))/gravity;
  if(!Number.isFinite(t)||t>9)return null;
  return position.add(velocity.scale(t)).add(new BABYLON.Vector3(0,-.5*gravity*t*t,0));
}
