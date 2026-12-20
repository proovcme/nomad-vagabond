import {kit,node,ink,iron,red,sand,gold,sea,rust} from '../park/eastKit.js';
import {batch} from './architecture.js';
import {addGroundContact} from '../props/groundCrew.js';

// Split the apron into worn slabs and the inspection pits into access panels.
// Baking the shadows and the hot metal spill into a single floor texture keeps
// the number of lights independent of the number of work stations.
function floor(root){
  const B=BABYLON,scene=root.getScene(),map=new B.DynamicTexture('Промасленный настил',{width:2048,height:1024},scene,true);
  const c=map.getContext();
  c.scale(2048/172,-1024/94);c.translate(82,-42);
  let seed=444;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const box=(x,z,w,d,color)=>{c.fillStyle=color;c.fillRect(x,z,w,d)};
  box(-82,-52,172,94,'#423930');
  for(let x=-82;x<90;x+=4)for(let z=-52;z<42;z+=4){
    const l=95+rand()*20;
    box(x,z,3.94,3.94,'rgb('+l+','+(l-3)+','+(l-10)+')');
    box(x,z,.079,4,'#e1ccac75');box(x,z,4,.077,'#ece6cf56');
  }
  for(const z of [-32,-28,12,26,38])for(let x=-78;x<84;x+=3)box(x,z,1.8,.17,'#e4ce8d');
  for(const x of [-54,-18,18])for(const s of [-1,1])box(x+1.66*s,-30,.17,45,'#cab071');
  for(const x of [-72,-36,0,36])for(let i=0;i<8;i++){
    box(x-1+i*.12,-24,2-i*.24,22,'#17111324');box(x-1+i*.12,2,2-i*.24,8,'#17111324');
  }
  for(const z of [-24,10])for(const x of [-72,-52,-36,-16,0,20])for(let i=0;i<7;i++)box(x,z-1+i*.12,16,2-i*.24,'#17111324');
  for(let i=0;i<25000;i++)box(rand()*172-82,rand()*94-52,rand()*.32,.085,i%2?'#3a281c49':'#ebd3a631');
  for(const x of [-30,-25]){
    const grad=c.createRadialGradient(x,-7,0,x,-7,9);grad.addColorStop(0,'#ffb33fee');grad.addColorStop(1,'#ff722000');
    box(x-9,-16,18,18,grad);
  }
  map.update();map.anisotropicFilteringLevel=8;
  const ground=B.MeshBuilder.CreateGround('Плиты двора',{width:172,height:94},scene);
  ground.parent=root;ground.position.set(4,.005,-5);
  const m=ground.material=new B.StandardMaterial('Плиты двора',scene);
  m.diffuseTexture=map;m.specularColor.set(.038,.033,.025);m.emissiveColor.set(.04,.035,.025);
  ground.receiveShadows=true;ground.isPickable=false;
}
export function dress(root,cover,draw){
  floor(root);
  const f=kit(root,'Трубная обвязка, лотки и верстаки'),c=kit(cover,'Вытяжки и плафоны'),l=batch(cover,'Плафоны','lamp');
  for(const x of [-54,-18,18]){
    for(let i=0;i<3;i++){
      const y=2.75+i*.48;
      for(const d of [-1,1]){
        const u=x+d*16;
        f.pipe([u,y,-22.67],[x+d*3,y,-22.67],.15,i===1?rust:sea);
        f.pipe([u,.12,-22.67],[u,y,-22.67],.14,iron);
        for(let j=0;j<6;j++)f.pipe([u-j*2*d,y,-22.67],[u-(j*2+.11)*d,y,-22.67],.22,gold);
        f.pipe([x+d*3,y,-22.67],[x+d*3,y,-20],.14,iron);
        f.pipe([x+d*3,y,-20],[x+d*3,.16,-20],.14,iron);
      }
    }
    for(const d of [-1,1]){
      const u=x+d*8;
      c.box(u,5.6,10.87,4,.14,1.26,ink);
      l.box(u,5.49,10.89,3.55,.09,.43,sand);
      for(let j=0;j<8;j++)c.box(u-1.6+j*.46,5.49,10.88,.079,.26,.56,iron);
      f.pipe([u,1,-22.4],[u,3,-22.4],.13,rust);
      f.hoop(u,1.4,-22.17,.82,.082,red,'z');
      for(const a of [-1,1])f.bar([u-.24,1.4+a*.25,-22.17],[u+.24,1.4-a*.25,-22.17],.035,red);
    }
    for(const i of [-1,0,1]){
      const u=x+9+i*.93;
      f.pipe([u,.08,4.35],[u,1.31,4.35],.416,i?sea:red);
      for(const y of [.13,.4,1,1.3])f.hoop(u,y,4.35,.86,.06,iron,'y');
    }
    for(let j=0;j<5;j++){
      const u=x-10+j*.53;
      f.box(u,.031,2.52,.47,.035,.73,sand,-.34);
    }
  }
  for(const x of [-30,-25]){
    addGroundContact(node(root,'Тень ковша',x,.115,-7),'Разливка',6.3,6.3);
    for(const d of [-1,1]){
      f.box(x+d*1.72,1.42,-7,.25,2.7,.35,sea);
      f.pipe([x+d*1.46,1.45,-7],[x+d*2.15,1.45,-7],.19,iron);
      f.hoop(x+d*2.11,1.45,-7,1.6,.12,red);
    }
    for(let j=0;j<8;j++)f.box(x-1.26+j*.36,.16,-5.19,.18,.088,.58,ink);
  }
  for(const x of [-68,-58,-19,-7,9,27]){
    f.box(x,.63,-4.32,.19,1.15,.22,iron);
    f.box(x,.63,-8.32,.19,1.15,.22,iron);
    for(const y of [.65,1.21])f.pipe([x,y,-4.32],[x,y,-8.32],.062,gold);
  }
  for(const d of [-1,1]){
    const z=d*3.93;
    f.box(43.84,2.12,z,3.65,1.6,.11,iron);
    for(let i=0;i<6;i++)f.box(42.32+i*.53,2.19,z-.08*d,.39,1.12,.083,sand);
    for(let j=0;j<10;j++)f.box(44,.69+j*.05,z,.88,.021,1.2,ink);
  }
  // Dial telltales and an illuminated etched sight, above the pointer glass.
  for(const x of [-52,-20,4,22])for(const d of [-1,1]){
    f.pipe([x+d*.93,.13,-3.69],[x+d*.93,1.77,-3.69],.033,iron);
    f.box(x,1.73,-3.51,2.04,.11,.44,sea);
    l.box(x,1.65,-3.42,1.94,.04,.16,sand);
  }
  // Kitchen service hatch, stacked bowls, bread and benches.
  f.box(-13,.55,-44.16,16,1.1,1.18,sea);f.box(-13,1.15,-44.16,16.3,.12,1.34,rust);
  for(let i=0;i<16;i++){
    const x=-20+i*.89;
    if(i<6)for(let j=0;j<5;j++)f.pipe([x,1.21+j*.056,-44],[x,1.25+j*.056,-44],.21,sand);
    else if(i<11)f.oval(x,1.38,-44,.64,.34,.34,gold);
    else{
      f.pipe([x,1.21,-44],[x,1.91,-44],.31,iron);f.oval(x,1.95,-44,.64,.19,.64,sea);
      f.hoop(x,2.06,-44,.16,.038,ink,'z');
    }
  }
  for(const x of [-18,-13,-8]){
    c.pipe([x,4,-40],[x,2.96,-40],.031,ink);
    c.oval(x,2.92,-40,.91,.26,.91,sea);l.oval(x,2.81,-40,.73,.19,.73,sand);
  }
  for(let i=0;i<9;i++){
    const x=-72+13*i;
    f.box(x,.26,24.16,1.15,.52,.62,iron);
    f.pipe([x,.4,24.16],[x,5.95,24.16],.106,sea);
    f.pipe([x,5.89,24.16],[x,5.89,22.94],.071,iron);
    f.bar([x,5.17,24.16],[x,5.89,23.21],.046,iron);
    f.oval(x,5.82,22.94,1.11,.38,1.11,sea);l.oval(x,5.65,22.94,.9,.23,.9,sand);
  }
  f.finish();c.finish();l.finish();
  const scene=root.getScene(),B=BABYLON;
  const spill=new B.PointLight('Литьё',new B.Vector3(-27,3.42,-6.11),scene);
  spill.parent=root;spill.diffuse.set(1,.32,.067);spill.range=16;
  spill.includedOnlyMeshes=root.getChildMeshes().filter(m=>m.receiveShadows);
  draw.push(s=>{spill.intensity=32+4*Math.sin(s.time*9)+6*Math.sin(s.time*13)});
}
