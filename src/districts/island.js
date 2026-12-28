import {node,kit,girder,rail,consoleDesk,iron,sand,sea,red,ink,gold,rust} from '../park/eastKit.js';
import {shine} from '../under/town.js';
import {mountHyperboloid} from '../props/navalFittings.js';
import {installLiftPropellers} from '../props/liftPropellers.js';
import {SecondSun} from './gold.js';
import {illumination} from './lighting.js';

const tau=Math.PI*2;
function mirror(root,owned){
  const ring=node(root,'Рефлектор Оберта'),rim=kit(ring,'Орбитальная ферма'),petals=[];
  for(const z of [-2,2])for(const r of [12,35,62])rim.hoop(0,0,z,r*2,.68,iron,'z');
  for(let j=0;j<24;j++){
    const a=tau*j/24,d=Math.sin(a),e=Math.cos(a);
    rim.bar([0,0,-2],[62*d,62*e,2],.54,gold);
    rim.bar([0,0,2],[62*d,62*e,-2],.34,ink);
    rim.oval(62*d,62*e,0,2.4,2.4,4.6,j%3?sea:red);
    if(!(j%4))rim.bar([62*d,62*e,0],[0,0,32],.55,iron);
    const arm=node(ring,'Радиус'),blade=node(arm,'Лепесток'),k=kit(blade,'Амальгама');
    arm.rotation.z=-a;
    for(let i=0;i<15;i++){
      const y=8+3.51*i;
      k.box(0,y,-.00089*y*y,y*.247,3.44,.36,(i+j)%3?'#b4d7df':'#6698b1');
      k.box(0,y,-.00089*y*y-.31,y*.23,3.34,.19,ink);
      for(const s of [-1,1])k.box(s*.122*y,y,-.00089*y*y,.121,3.46,.63,gold);
    }
    k.finish();petals.push(blade);
  }
  rim.pipe([0,0,-8],[0,0,6],6.34,rust);rim.pipe([0,0,28],[0,0,35],3.72,sea);rim.finish();
  const rays=node(ring,'Коронный разряд'),m=kit(rays,'Коронка');
  for(const r of [7,62.52])m.hoop(0,0,2,r*2,.45,sand,'z');
  for(let i=0;i<24;i++)m.oval(Math.sin(i*tau/24)*62,Math.cos(i*tau/24)*62,2.59,1.31,1.31,1.31,sand);
  shine(m.finish(),'Солнечная кайма',3.3,2.2,.86,owned);
  return {ring,update(s){
    ring.rotation.y=.55*s.angle;ring.rotation.x=-.37;
    for(const blade of petals)blade.rotation.y=(1-s.cover)*1.49;
    rays.setEnabled(s.locked);
  }};
}

export function island(world,root,life,views,homes,owned){
  const B=BABYLON,V=B.Vector3,scene=world.scene;
  const s=life.sun=new SecondSun(life),night=illumination(root,life,views,homes,owned);
  const base=node(root,'Золотой остров'),shell=node(base,'Ближняя порода'),cover=kit(shell,'Вскрыша'),rock=kit(base,'Оливиновый пояс');
  base.position.copyFrom(life.grid.byId.yard.location).addInPlaceFromFloats(-283,213,-319);
  const sat=mirror(root,owned);
  sat.ring.position.copyFrom(base.position).addInPlaceFromFloats(-52,460,80);
  const head=kit(base,'Копёр'),colors=['#896647','#926346','#574336','#3b5547','#213f38'];
  for(let i=0;i<32;i++){
    const a=tau*i/32;
    const k=Math.cos(a)>0?cover:rock;
    for(let j=0;j<5;j++){
      const rad=24-j*3.48+1.24*Math.sin(i*3.3+j*2);
      const x=Math.sin(a)*rad,z=Math.cos(a)*rad;
      k.box(x,-5.24-10*j,z,rad*.226,10.64,7.6,colors[j],a);
      k.box(x,-8.1-10*j,z,rad*.236,.31,7.97,j===4?gold:ink,a);
      if(j===4)k.oval(x,-46+Math.sin(i*2),z,4,1.17,6.37,gold);
    }
    for(let b=0;b<4;b++){
      const radius=7.6+b*5;
      k.box(radius*Math.sin(a),-.48,radius*Math.cos(a),radius*.204,.91,4.99,iron,a);
    }
  }
  cover.finish();rock.finish();
  for(const d of [-1,1]){
    girder(head,d*6,0,0,18,1.19);
    head.bar([6*d,16,0],[16*d,0,-7],.46,iron);
    head.bar([6*d,16,0],[16*d,0,7],.46,iron);
    head.box(d*5.31,-23,-.27,.64,48,.85,iron);
    head.box(14*d,3.2,-4,9,6.4,12,sea);
    head.box(14*d,6.72,-4,10,.63,13,sand);
    for(let i=0;i<6;i++)head.box(14*d+i*1.41-3.54,4.34,2.07,1.1,2.12,.26,ink);
    head.pipe([d*15,5,-6],[d*15,15,-6],.79,rust);
    for(let i=0;i<4;i++)head.pipe([d*15,8+i*1.8,-6],[d*15,8.6+i*1.8,-6],.82,sand);
  }
  head.box(0,18,0,15,1.33,4,red);head.box(0,10,0,10,.45,4.2,ink);
  for(let i=0;i<15;i++)head.hoop(0,-i*3,0,9,.25,i%3?iron:gold,'y');
  const desk=node(base,'Пульт',0,1.84,10),table=kit(desk,'Станция луча'),gauges=consoleDesk(table,0,0,0,['ЛУЧ','НАГРЕВ','ГЛУБИНА']);
  head.box(0,.63,10,6,2.42,4,sea);rail(head,0,1.84,11.86,5.82);table.finish();
  const mat=head.finish().material;
  installLiftPropellers(base,[-11,11].map(x=>({x,y:-3,offset:28,radius:7.31,anchorY:0,anchorZ:15})),{blade:mat,mount:mat},{cowled:true});
  const rig=mountHyperboloid(base,[0,10.21,0]);owned.push(rig.light);
  rig.pitch.rotation.z=Math.PI/2;
  const ray=node(base,'Луч Гарина',0,11,0),glint=kit(ray,'Нить');
  glint.pipe([0,0,0],[0,-1,0],.17,sand);shine(glint.finish(),'Луч',6,1.41,.2,owned);
  const glow=node(base,'Расплав'),spark=kit(glow,'Разогрев');
  for(let i=0;i<28;i++)spark.oval(Math.sin(i*2.7)*3,Math.sin(i)*.56,Math.cos(i*2.7)*3,.72,.81,.67,gold);
  spark.oval(0,0,0,4,.9,4,sand);shine(spark.finish(),'Оливин',3,1.51,.18,owned);
  const beam=B.MeshBuilder.CreateCylinder('Солнечный столб',{height:1,diameterTop:17,diameterBottom:57,tessellation:28},scene);
  beam.parent=root;beam.isPickable=false;
  const beamMat=shine(beam,'Лунное золото',1,.84,.55,owned);
  beamMat.alpha=.165;beamMat.alphaMode=B.Engine.ALPHA_ADD;beamMat.disableDepthWrite=true;
  const light=new B.SpotLight('Второе солнце',new V(),new V(0,-1,0),.97,1.22,scene);
  light.diffuse.set(1,.82,.53);light.intensity=3;light.range=175;light.setEnabled(false);owned.push(light);
  const tip=new V(),mid=new V(),axis=new V(),up=new V(0,1,0);beam.rotationQuaternion=B.Quaternion.Identity();
  views.mirror=[sat.ring,[0,0,0],[46,48,212]];
  views.goldIsland=[base,[0,-10,0],[48,33,96]];
  views.goldCut=[base,[0,-24,0],[8,-13,102]];
  views.goldCab=[desk,[0,.62,-2],[.16,1.64,1.53]];
  return (dt,id,i)=>{
    const start=s.drilling;
    s.step(dt);
    if(start!==s.drilling)life.grid.solve(life.now,false);
    night(i,id);sat.update(s);
    shell.setEnabled(id!=='goldCut');
    ray.scaling.y=11+s.depth*.47;ray.setEnabled(s.drilling);
    glow.position.y=-s.depth*.47;glow.setEnabled(s.drilling||s.depth===100);
    gauges(s.cover,s.heat,s.depth/100);
    const visible=s.locked&&(s.mine||!!s.lighting);
    beam.setEnabled(visible);
    // Light.setEnabled walks every mesh in the scene even if the state did not change.
    if(light.isEnabled()!==!!visible)light.setEnabled(!!visible);
    if(!visible)return;
    const home=homes[s.target]?.root;
    if(s.mine)tip.copyFrom(base.position);
    else if(home)tip.copyFrom(home.getAbsolutePosition());
    else tip.copyFrom(life.districts.rows.find(r=>r.n.id===s.target).p);
    light.position.copyFrom(tip);light.position.y+=57;
    const top=sat.ring.position;
    V.LerpToRef(tip,top,.5,mid);beam.position.copyFrom(mid);
    top.subtractToRef(tip,axis);beam.scaling.y=axis.length();axis.normalize();
    B.Quaternion.FromUnitVectorsToRef(up,axis,beam.rotationQuaternion);
  };
}
