// One world-space particle pool for both openings of the common casing.
export function engineEffects(world,root){
 const B=BABYLON,scene=world.scene,V=B.Vector3;
 const stock=scene.particleSystems.find(ps=>ps.name==='vagFunnelSmokePS');
 stock?.stop();
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const ps=new B.ParticleSystem('Бродяга · два дымохода',scene.metadata?.graphicsQuality==='low'?94:176,scene);
 const texture=new B.DynamicTexture('Сажа и пар',128,scene,false);
 const ctx=texture.getContext();
 let seed=402;
 function rnd(){return (seed=seed*16807%2147483647)/2147483647}
 for(let i=0;i<96;i++){
  const a=rnd()*Math.PI*2,r=34*Math.sqrt(rnd()),x=64+r*Math.sin(a),y=64+r*Math.cos(a);
  const grad=ctx.createRadialGradient(x,y,0,x,y,10+19*rnd());
  grad.addColorStop(0,'rgba(255,255,255,.42)');grad.addColorStop(1,'rgba(255,255,255,0)');
  ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
 }
 texture.update();texture.hasAlpha=true;ps.particleTexture=texture;
 ps.emitter=root;ps.isLocal=false;ps.blendMode=B.ParticleSystem.BLENDMODE_STANDARD;
 ps.updateSpeed=.0167;ps.minLifeTime=2.8;ps.maxLifeTime=4.8;ps.minSize=.87;ps.maxSize=1.27;
 ps.minInitialRotation=0;ps.maxInitialRotation=Math.PI*2;ps.minAngularSpeed=-.4;ps.maxAngularSpeed=.4;
 ps.addSizeGradient(0,3.8,5.2);ps.addSizeGradient(.13,8,11);ps.addSizeGradient(.64,18,24);ps.addSizeGradient(1,27,34);
 ps.addColorGradient(0,new B.Color4(.195,.177,.15,.65));
 ps.addColorGradient(.23,new B.Color4(.35,.34,.31,.41));
 ps.addColorGradient(.65,new B.Color4(.48,.47,.46,.17));
 ps.addColorGradient(1,new B.Color4(.55,.53,.52,0));
 ps.gravity.set(.1,.84,0);
 const air=new V();let port=0,load=0,previous=0,beat=0,kick=0;
 ps.startPositionFunction=(m,v)=>{
  port=1-port;
  V.TransformCoordinatesFromFloatsToRef((port?-3.88:.65)+rnd()-.5,23.93,-10.64+rnd()-.5,m,v);
 };
 ps.startDirectionFunction=(m,v)=>{
  v.set(air.x*.66+2*rnd()-1,4.2+load*3+rnd()*2,air.z*.66+2*rnd()-1);
 };
 ps.emitRate=0;ps.start();
 return {air,update(dt,camera,p,running,rpm,onboard,shake=true){
  world.windAt(root.getAbsolutePosition(),air);
  const demand=running?Math.min(1,.16+Math.abs(p.throttle)*.65+Math.abs(p.climb)*.04+rpm*.16):0;
  load+=(demand-load)*Math.min(1,dt*3.2);
  ps.emitRate=running?6+load*23:0;
  kick=Math.max(kick*Math.exp(-dt*5),Math.abs(previous-p.speed)*.36);
  previous=p.speed;beat+=dt*(22+load*14+rpm*12);
  if(!onboard||!shake||reduced)return;
  const j=.013*load+.024*Math.min(kick,1);
  camera.position.y+=j*(Math.sin(beat)+.44*Math.sin(beat*1.63));
  camera.rotation.z+=j*.113*Math.sin(beat*.66);
  camera.rotation.x+=j*.084*Math.cos(beat*.94);
 },dispose(){ps.dispose();stock?.start()}};
}
