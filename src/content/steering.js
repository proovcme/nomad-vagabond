import {lookout} from './navigation.js';
import {fittings} from '../props/shipInteriors.js';

const iron='#173745',blue='#397189',red='#aa4026',gold='#ecaa43',white='#ffe5ad';
// Stock centre, steering flat, blade centre, visual scale in each local hull.
const positions={
  scout:[94,-1.47,-6.45,.88],
  cruiser:[73.12,-2.17,-7.12,1.14],colossus:[98,1.12,-5.86,1.24],carrier:[94,6.08,1.32,1.15],
  escort:[53.14,.55,-5.27,.74],swift:[33.1,.69,-3.28,.49],
  coaster:[31.03,1.27,-3.16,.71],tug:[14.44,.71,-.94,.37],tender:[7.26,.39,-.64,.193]
};
export function steering(root,id){
  const [x,y,low,u]=positions[id],scene=root.getScene(),B=BABYLON;
  function group(name,parent){
    const node=new B.TransformNode(name,scene);node.parent=parent;return node;
  }
  const station=group('Steering flat',root);
  station.position.set(x,y,0);station.scaling.setAll(u);
  const stock=group('Rudder stock',station),blade=fittings(scene,stock,'Rudder and tiller');
  const h=(low-y)/u;
  blade.pipe([0,h-1.42,0],[0,.57,0],.18,iron);
  for(const s of [-1,1]){
    blade.bar([0,.27,0],[0,.27,1.47*s],.24,gold);
    blade.pipe([0,.06,1.47*s],[0,.53,1.47*s],.153,white);
  }
  for(let i=0;i<11;i++){
    const chord=2.93-.034*(i-4)**2;
    const dy=h+1.6-i*.32;
    blade.box(chord*.5-.51,dy,0,chord,.321,.24,red);
    if(i===1||i===5||i===9)blade.box(chord*.5-.52,dy,0,chord-.08,.058,.275,iron);
  }
  blade.pipe([0,h-1.69,0],[0,h+1.72,0],.219,red);
  blade.finish();
  const bed=fittings(scene,station,'Steering engine bed');
  bed.box(-1.83,-.44,0,4.52,.19,3.54,iron);
  bed.pipe([0,-.58,0],[0,.1,0],.43,blue);
  for(const a of [-.32,-.02])bed.hoop(0,a,0,.87,.091,gold,'y');
  for(let i=-5;i<=5;i++){
    const a=i*.112;
    bed.box(Math.sin(a)*1.99,.02,-Math.cos(a)*1.99,.053,.07,i%5?.21:.35,i?white:red,-a);
  }
  const arms=[];
  for(const s of [-1,1]){
    const z=s*1.47;
    const jack=group('Articulated steering ram',station);
    jack.position.set(-3.76,.27,z);
    bed.box(-3.76,-.04,z,.53,.66,.54,blue);
    bed.pipe([-3.76,.15,z],[-3.76,.66,z],.142,gold);
    const cylinder=fittings(scene,jack,'Steering cylinder');
    cylinder.pipe([0,0,0],[2.46,0,0],.291,blue);
    for(const i of [.24,.46,2.2,2.46])cylinder.hoop(i,0,0,.61,.087,gold);
    cylinder.pipe([.24,.34,0],[2.2,.34,0],.043,red);
    cylinder.finish();
    const rod=group('Moving piston rod',jack);
    const link=fittings(scene,rod,'Polished ram');
    link.pipe([1.51,0,0],[3.76,0,0],.12,white);
    link.hoop(3.76,0,0,.37,.11,iron,'y');link.finish();
    arms.push({jack,rod,z});
  }
  bed.finish();
  const optics=lookout(root,id);
  let time=0;
  const entry={name:'Рулевая машина',type:'steering',x:x-u,y:(y+low)/2,z:0,w:11*u,h:y-low+4*u,
    note:'Две тяги поворачивают румпель. С ним на одной оси вращается баллер с пером руля. На мостике синхронно движется штурвал.'};
  return {entry,optics,angle:0,station,update(dt){
    time+=dt;optics?.update(time);
    const a=this.angle=stock.rotation.y=this.manualAngle??.51*Math.sin(time*.74);
    for(const {jack,rod,z} of arms){
      const dx=3.76+z*Math.sin(a),dz=z*(Math.cos(a)-1);
      jack.rotation.y=-Math.atan2(dz,dx);
      rod.position.x=Math.hypot(dx,dz)-3.76;
    }
  }};
}
