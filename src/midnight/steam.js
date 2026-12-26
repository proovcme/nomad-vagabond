import {node} from '../park/eastKit.js';

// Reuse the port's painted soot. Particles remain behind in world space,
// so the plume curves along the path and stretches at higher speed.
export function steam(cars){
  const B=BABYLON,scene=cars[0].getScene(),tex=scene.getTextureByName('paintedExplosionSoot');
  if(!tex)return ()=>{};
  const plumes=[];
  function outlet(car,x,y,z,white){
    const stack=node(car,'Дымовая труба',x,y,z);
    const p=new B.ParticleSystem('След «Полночи»',86,scene);
    p.emitter=stack;p.particleTexture=tex;
    p.minEmitBox.set(-1.6,0,-1.6);p.maxEmitBox.set(1.6,1,1.6);
    p.direction1.set(-3,white?1:6,-2);p.direction2.set(1,white?2:11,2);
    p.minLifeTime=4;p.maxLifeTime=6;p.emitRate=14;
    p.minAngularSpeed=-.4;p.maxAngularSpeed=.55;
    p.addSizeGradient(0,white?4:9);p.addSizeGradient(.28,white?9:24);p.addSizeGradient(1,white?22:47);
    p.addColorGradient(0,white?new B.Color4(.98,.95,.84,.83):new B.Color4(.24,.23,.21,.9));
    p.addColorGradient(.45,white?new B.Color4(.95,.94,.88,.36):new B.Color4(.39,.38,.35,.55));
    p.addColorGradient(1,new B.Color4(.67,.66,.63,0));
    p.blendMode=B.ParticleSystem.BLENDMODE_STANDARD;
    car.onDisposeObservable.addOnce(()=>p.dispose(false));p.start();
    plumes.push(p);
  }
  for(const s of [-1,1]){
    outlet(cars[0],19.5+9.5*s,31,0,false);
    outlet(cars[0],-33,1,s*21,true);
    outlet(cars[4],16*s,47,0,false);
  }
  return dt=>{
    const rate=dt/Math.max(.1,scene.getAnimationRatio());
    for(const p of plumes)p.updateSpeed=rate;
  };
}
