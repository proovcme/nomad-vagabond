// @ts-check
/** @typedef {import('./sight.js').Point & {yaw:number,bank:number,pitch?:number}} Pose */
/** @typedef {{motor:number,tank:number,tail:number,wing:number,hits:number}} Damage */
/** @typedef {{speed:number,cruise:number,side:number,remaining:number,at:number}} ExitTurn */

// Decision delay leaves the pilot time to finish a pass. Single superficial
// hits and the loss of the gunner alone do not turn an aircraft around.
/** @param {Damage} d */
export function abortDelay(d){
  if(d.motor)return 1.65;
  if(d.tank||d.wing>=2||d.tail&&d.hits>=2)return 2.4;
  return Infinity;
}

/** @param {number} speed @param {number} side @param {number} at @returns {ExitTurn} */
export function breakAway(speed,side,at){
  return {speed,cruise:speed,side,remaining:Math.PI,at};
}

/** @param {Pose} p @param {ExitTurn} turn @param {Damage} damage @param {number} now */
export function withdraw(p,turn,damage,now){
  const dt=now-turn.at;
  if(dt<=0)return;
  turn.at=now;
  const target=damage.motor?.73:.91;
  turn.speed+=(turn.cruise*target-turn.speed)*(1-Math.exp(-dt*.36));
  const bank=turn.side*Math.min(damage.wing?.31:.51,Math.sqrt(turn.remaining*.64));
  p.bank+=Math.max(-dt*.54,Math.min(dt*.54,bank-p.bank));
  const delta=turn.side*Math.min(turn.remaining,9.81*Math.abs(Math.tan(p.bank))*dt/turn.speed);
  turn.remaining-=Math.abs(delta);
  const mid=p.yaw+delta*.5-Math.PI/2;
  p.yaw+=delta;
  p.x+=dt*turn.speed*Math.sin(mid);
  p.z+=dt*turn.speed*Math.cos(mid);
  const sink=(1-target)*2+Math.abs(p.bank)*1.3;
  p.y=Math.max(42,p.y-dt*sink);
  p.pitch=p.y>42?Math.atan2(sink,turn.speed):0;
}

// A single outward weave after the loss of the other aircraft. Start and
// finish on the planned track with zero lateral speed and acceleration.
/** @param {Pose} p @param {number} speed @param {number} side @param {number} elapsed */
export function evade(p,speed,side,elapsed){
  const duration=14;
  if(elapsed<=0||elapsed>=duration)return;
  const rate=Math.PI/duration,angle=rate*elapsed,s=Math.sin(angle),c=Math.cos(angle);
  const amplitude=side*20,offset=amplitude*s**4;
  const v=4*amplitude*rate*s**3*c;
  const acceleration=4*amplitude*rate**2*s*s*(3*c*c-s*s);
  const heading=p.yaw-Math.PI/2;
  p.x+=offset*Math.cos(heading);p.z-=offset*Math.sin(heading);
  p.yaw+=Math.atan2(v,speed);
  p.bank=Math.atan2(acceleration,9.81);
}
