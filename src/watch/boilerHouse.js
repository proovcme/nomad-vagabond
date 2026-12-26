import {kit,node,consoleDesk,ink,sand,sea,iron,rust,red,gold} from '../park/eastKit.js';

export function boilerHouse(base,n,oilPier,owned){
  const B=BABYLON,V=B.Vector3;
  const room=node(base,'Районная котельная',-22,0,-31),f=kit(room,'Котёл и обвязка');
  const roof=node(room,'Съёмная стена'),skin=kit(roof,'Скатная кровля','quay');
  const hot=node(room,'Жаровые трубы'),burn=kit(hot,'Топка');
  const pump=node(room,'Циркуляционный насос',4,1.21,1.16),wheel=kit(pump,'Муфта');
  const at=base.position.add(room.position);
  n.heat.travel=Math.max(5,Math.round(V.Distance(oilPier,at)/72));
  f.box(0,-.52,0,16,1.01,15,iron);f.box(-1,-1.34,0,14,.82,13,rust);
  for(const z of [-5,5]){
    f.bar([-4,-1,z],[11,-1,z],.41,ink);
    f.bar([-5,-1,z],[13,-4,28],.26,iron);
  }
  f.box(0,3.54,-5.43,14,7.08,.32,sand);
  for(const s of [-1,1]){
    f.box(6.87*s,3.5,0,.26,7,10.61,rust);
    skin.box(s*4.08,1.23,5.28,5.48,2.52,.23,rust);
    skin.box(s*4.08,4.1,5.28,5.42,3.21,.21,ink);
    for(let i=0;i<6;i++)skin.box(s*(1.34+i*1.03),4.09,5.46,.11,3.21,.16,sand);
    skin.box(s*4.12,4.1,5.47,5.43,.11,.11,sand);
    f.box(s*2.33,.67,-1.48,1.22,1.32,3.17,ink);
    f.hoop(s*2.43,2.61,-1.48,3.33,.22,gold);
    f.bar([s*6,5,-4.73],[s*6,5,4.88],.18,sea);
  }
  skin.box(0,6.42,5.28,14,1.43,.3,sea);skin.box(0,7.21,0,14.57,.34,11.62,iron);
  skin.pipe([-3.12,2.61,-1.48],[3.12,2.61,-1.48],1.61,sea);
  f.pipe([-3.27,2.61,-1.48],[-3,2.61,-1.48],1.61,ink);
  f.pipe([3,2.61,-1.48],[3.27,2.61,-1.48],1.61,ink);
  for(let i=-1;i<=1;i++)for(let j=-2;j<=2;j++){
    const y=2.61+.49*j,z=-1.48+.65*i;
    burn.pipe([-3,y,z],[3,y,z],.184,j%2?gold:red);
  }
  f.pipe([-4,2.6,-1.48],[-3.34,2.6,-1.48],.97,rust);
  f.pipe([-4.15,0,-1.48],[-4.15,17,-1.48],.83,rust);
  for(let j=0;j<7;j++)f.pipe([-4.15,8.35+j*1.32,-1.48],[-4.15,8.64+j*1.32,-1.48],.87,sand);
  f.pipe([3.93,.36,-1.72],[3.93,1.92,-1.72],.56,sea);
  f.pipe([4,1.21,-1.61],[4,1.21,1.16],.33,iron);
  wheel.hoop(0,0,0,1.1,.135,red,'z');
  for(let j=0;j<6;j++)wheel.bar([0,0,0],[.52*Math.cos(1.047*j),.52*Math.sin(1.047*j),0],.047,gold);
  // Twin district mains leave the boiler, pass the generator hall and
  // descend on the fixed service riser to the island's distribution point.
  for(const s of [-1,1]){
    const c=s===1?red:sea,y=4.8+.37*s,z=6.21+.37*s;
    const run=[[s,3,-1.48],[s,y,-1.48],[6,y,-1.48],[6,y,z],[6,.48,z],
      [19,.48,z],[19,.48,18],[19,-3,18],[22+s*.38,-3,29],[22+s*.38,-52,31]];
    for(let i=1;i<run.length;i++)f.pipe(run[i-1],run[i],.18,c);
    for(let k=0;k<8;k++)f.pipe([6.7+1.6*k,.48,z],[6.84+1.6*k,.48,z],.232,sand);
    for(let k=0;k<11;k++)f.pipe([22+s*.38,-5-k*4.4,29+(.09+k*.18)],[22+s*.38,-5.2-k*4.4,29+(.09+k*.18)],.235,iron);
    f.hoop(6,2.4+.84*s,z+.21,.76,.11,c,'z');
    f.bar([5.6,2.4+.84*s,z+.21],[6.4,2.4+.84*s,z+.21],.05,ink);
  }
  // Common walk between the boiler room and the wind station.
  f.box(9.49,-.28,6,3,.52,3.2,iron);
  for(let x=0;x<4;x++)f.box(8.41+x*.72,.039,6.19,.65,.085,2.42,ink);
  f.finish();skin.finish();wheel.finish();
  const heat=burn.finish(),mat=new B.StandardMaterial('Жар',base.getScene());heat.material=mat;owned.push(mat);
  const post=node(room,'Щит кочегара',-1,0,3.26),desk=kit(post,'Манометры');
  const read=consoleDesk(desk,0,0,0,['ПОДАЧА','ОБРАТКА','ТОПКА']);desk.finish();
  const vapor=node(room,'Пар над трубой',-4.15,17,-1.48),cloud=kit(vapor,'Пар','canvas');
  for(let i=0;i<5;i++)cloud.oval(i*.74,i+.42,.12*Math.sin(i),1+i*.36,1.54+i*.32,1+i*.31,sand);
  const plume=cloud.finish(),mist=new B.StandardMaterial('Пар',base.getScene());plume.material=mist;
  mist.emissiveColor.set(.51,.57,.53);mist.alpha=.31;owned.push(mist);
  return {room,post,update(dt,t,id){
    const h=n.heat,cut=id==='heatCut'||id==='stoker';
    roof.setEnabled(!cut);hot.setEnabled(cut);post.setEnabled(cut);
    if(cut){
      read(h.supply/100,h.back/100,h.fire/19);
      mat.emissiveColor.set(h.fire*.16,.019*h.fire,.007*h.fire);
    }
    vapor.setEnabled(h.fire>.3);
    if(h.fire>.3){
      vapor.scaling.setAll(.38+h.fire*.056+.12*Math.sin(t*2.6));
      vapor.rotation.y=n.heading;
    }
    if(h.running)pump.rotation.z+=dt*6.8;
  }};
}
