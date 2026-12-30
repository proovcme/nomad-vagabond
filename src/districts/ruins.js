import {node,kit,sand,iron,ink,gold,rust,red} from '../park/eastKit.js';
import {smooth} from '../rail/dispatch.js';

// Built only at a visible impact site. The building pivots remain intact
// for cutaway and first-person cameras throughout demolition and rebuilding.
export function ruins(base,part,owned){
  const origin=node(base,'Разбор завала · '+part.name,part.x,0,part.z);
  const debris=node(origin,'Обвал'),r=kit(debris,'Кирпич, остов и кровля');
  const steel=node(origin,'Леса'),k=kit(steel,'Стойки и настил');
  const w=part.halfX-.43,z=part.halfZ-.42;
  r.box(0,.14,0,w*2,.27,z*2,ink);
  for(const d of [-1,1]){
    for(let i=0;i<8;i++){
      const x=w*(2*i/7-1),h=.41+.55*(1+Math.cos(i*3+d))+(i===0?1.7:0);
      r.box(x,h*.5,d*z,1.34,h,.36,i%2?rust:iron);
      r.bar([x,h,d*z],[x+.43,h+.44,d*z-.32],.066,ink);
    }
    for(let i=0;i<5;i++){
      const x=(i-2)*w/2;
      k.bar([x,0,d*z],[x,part.height+.36,d*z],.13,iron);
      if(i<4)k.bar([x,0,d*z],[x+w/2,part.height,d*z],.086,sand);
      k.bar([x,part.height,d*z],[x,part.height+1,0],.14,rust);
    }
    for(const h of [2,4,5.6])k.box(0,h,d*z,w*2,.15,.54,sand);
    r.bar([d*w,0,z],[d*(w-1),4.4,z-.81],.26,iron);
    r.bar([d*(w-1),4.4,z-.81],[d*1.1,.66,-1],.28,rust);
    for(let i=0;i<10;i++)r.bar([w*d,.7,i*.53-2.6],[d*1.4,1.66,i*.53-2.4],.42,i%2?iron:ink);
  }
  for(let i=0;i<54;i++){
    const x=w*Math.sin(i*15.51),a=z*Math.cos(i*1.73);
    r.bar([x,.32,a],[x+.54,.47+(i%6)*.18,a+.47],.45,[rust,red,iron,sand,ink][i%5]);
  }
  r.finish();k.finish();
  const scene=base.getScene(),B=BABYLON;
  const soot=new B.StandardMaterial('Пыль завала',scene);
  soot.diffuseTexture=scene.textures.find(t=>t.name==='paintedExplosionSoot')||null;
  soot.useAlphaFromDiffuseTexture=true;soot.disableLighting=true;
  soot.emissiveColor.set(.19,.16,.13);soot.disableDepthWrite=true;soot.backFaceCulling=false;
  owned.push(soot);
  const dust=Array.from({length:7},()=>{
    const m=B.MeshBuilder.CreatePlane('Пыль с перекрытий',{size:8},scene);
    m.parent=origin;m.billboardMode=B.Mesh.BILLBOARDMODE_ALL;m.material=soot;m.isPickable=false;
    return m;
  });
  return job=>{
    origin.setEnabled(!!job);
    if(!job)return;
    const t=job.age,f=job.left?1-job.left/job.duration:0;
    steel.setEnabled(f>.09);steel.scaling.y=.02+.98*smooth(f*1.5);
    debris.scaling.y=.1+.9*(1-smooth(f*1.8))*(1+.6*(1-smooth(t*.72)));
    dust.forEach((m,i)=>{
      const a=t-i*.26;
      m.setEnabled(a>=0&&a<12);
      if(!m.isEnabled())return;
      m.position.set(Math.sin(4*i)*3+a*.64,2+a*(1.46+i*.19),Math.cos(3*i)*2);
      m.scaling.setAll(1+smooth(a*.32));m.visibility=.86*(1-smooth((a-4)/8));
      m.rotation.y=i+a*.27;
    });
  };
}
