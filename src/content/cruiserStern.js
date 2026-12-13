import {steering} from './steering.js';
import {fittings} from '../props/shipInteriors.js';

const iron='#203e4d',steel='#618491',bronze='#d69236',cream='#f8da93',oxide='#973a21';
const tau=2*Math.PI;

// Twin electric drives, after passenger liners of the period. The sketch
// S-511-4 doesn't specify the screws. Dimensions here belong to the game.
export function buildStern(scene,root){
  const B=BABYLON,V=B.Vector3;
  const gear=new B.TransformNode('Stern propulsion',scene);
  gear.parent=root;
  const fixed=fittings(scene,gear,'Shaft tunnel and stern bearings');
  const shafts=[];
  for(const side of [-1,1]){
    const z=side*3.86,y=-7.22;
    const axle=new B.TransformNode('Propeller line '+side,scene);
    axle.parent=gear;axle.position.set(0,y,z);
    axle.rotation.x=side*.19;
    shafts.push({axle,side});
    const k=fittings(scene,axle,'Motor rotor and line shaft');
    k.pipe([28.62,0,0],[69.33,0,0],.184,steel);
    k.pipe([28.91,0,0],[33.66,0,0],.79,iron);
    for(let i=0;i<14;i++){
      const t=i*tau/14;
      k.pipe([29.05,.78*Math.cos(t),.78*Math.sin(t)],[33.5,.78*Math.cos(t),.78*Math.sin(t)],.086,i%3?bronze:cream);
    }
    for(const x of [28.85,33.73]){
      fixed.pipe([x-.135,y,z],[x+.135,y,z],1.09,iron);
      fixed.hoop(x,y,z,2.18,.147,bronze);
      fixed.box(x,-8.28,z,.44,.47,2.38,steel);
    }
    for(let j=0;j<12;j++){
      const t=Math.PI*(j+.5)/12;
      const h=y+1.07*Math.cos(t),d=z+side*1.07*Math.sin(t);
      fixed.pipe([28.87,h,d],[33.69,h,d],.153,'#337776');
    }
    for(const x of [34.88,40.86,46.84,52.82,61.72]){
      k.pipe([x-.15,0,0],[x+.15,0,0],.342,bronze);
      for(let j=0;j<6;j++){
        const t=tau*j/6;
        k.pipe([x-.189,.29*Math.cos(t),.29*Math.sin(t)],[x+.189,.29*Math.cos(t),.29*Math.sin(t)],.053,cream);
      }
    }
    for(const x of [37.76,43.74,49.72]){
      fixed.box(x,-8.345,z,1.52,.31,1.58,iron);
      fixed.box(x,-7.898,z,1.11,.61,1.16,steel);
      fixed.pipe([x-.53,y,z],[x+.53,y,z],.421,iron);
      for(const h of [-.42,.42])fixed.hoop(x+h,y,z,.85,.093,bronze);
    }
    // Stern tube through the rising shell, then a short span and an A bracket.
    fixed.pipe([53.81,y,z],[60.12,y,z],.445,oxide);
    for(const x of [54.01,59.88])fixed.hoop(x,y,z,.89,.124,steel);
    fixed.pipe([66.04,y,z],[67.42,y,z],.437,iron);
    for(const s of [-1,1]){
      fixed.bar([66.69,y,z],[65.32,-4.37,z+s*1.63],.138,oxide);
      fixed.hoop(66.73+s*.54,y,z,.87,.084,bronze);
    }
    k.pipe([67.94,0,0],[69.16,0,0],.432,bronze);
    k.pipe([69.16,0,0],[69.38,0,0],.306,cream);
    k.finish();

    screw(axle,side,68.59,1);
  }
  fixed.finish();
  const helm=steering(root,'cruiser');
  return {gear,shafts,helm,speed:0,update(dt,load){
    helm.update(dt);
    this.speed+=Math.max(-dt*.26,Math.min(dt*.39,load-this.speed));
    for(const {axle,side} of shafts)axle.rotation.x+=side*dt*this.speed*4.38;
  }};
}

function screw(axle,side,offset,scale){
  const B=BABYLON,V=B.Vector3,scene=axle.getScene();
    // Four twisted, skewed blades with closed lenticular sections. Mirrored
    // pitch and opposite shaft rotation give the same sense of thrust.
    const rings=[[.32,.18,.81,0],[.55,.37,.74,.02],[1.04,.59,.56,.11],
      [1.55,.67,.41,.26],[1.89,.52,.33,.41],[2.04,.29,.29,.54],[2.09,.009,.27,.61]];
    const paths=rings.map(([r,chord,pitch,sweep])=>Array.from({length:16},(_,j)=>{
      const t=tau*j/16,u=chord*Math.cos(t),v=.145*chord*Math.sin(t);
      return new V(offset+scale*(.1*r+u*Math.sin(pitch)+v*Math.cos(pitch)),r*scale,scale*side*(sweep+u*Math.cos(pitch)-v*Math.sin(pitch)));
    }));
    const blade=B.MeshBuilder.CreateRibbon('Cast bronze screw',{pathArray:paths,closePath:true,sideOrientation:B.Mesh.DOUBLESIDE},scene);
    blade.parent=axle;
    const paint=new B.StandardMaterial('Manganese bronze',scene);
    paint.diffuseColor.set(.77,.411,.113);
    paint.specularColor.set(.54,.42,.26);
    blade.material=paint;
    for(let j=1;j<4;j++)blade.clone('Screw blade',axle).rotation.x=j*tau/4;
}

// Start of the shaft tunnel, height, stern bearing, screw, height, blade scale,
// offset to the second shaft. All stations are local to the individual hull.
const lines={
  scout:[34,-5.82,79,88,-6.02,.92,2.71],
  colossus:[26,-6.59,88,93,-6.44,1.03,3.8],
  carrier:[36,.15,85,90,.32,1.02,3.11],
  escort:[9.5,-3.15,47,53,-5.41,.84,2.1],
  swift:[10.7,-1.84,29,33,-3.47,.54,1.37],
  coaster:[17.4,-3.69,27.61,29.52,-3.49,.72,0],
  tug:[-3.55,1.03,0,-3.55,1.03,1,0],
  tender:[1.37,-.59,5.63,6.75,-.78,.212,0]
};
export function installShafts(root,key,stations){
  const B=BABYLON,scene=root.getScene(),[start,high,bearing,end,low,u,offset]=lines[key];
  const shafts=[],fixed=fittings(scene,root,'Stern brackets');
  const length=Math.hypot(end-start,low-high);
  for(const side of root.paddles?[]:offset?[-1,1]:[-1]){
    const z=offset*side;
    const tube=new B.TransformNode('Shaft tunnel',scene);
    tube.parent=root;tube.position.set(start,high,z);tube.rotation.z=Math.atan2(low-high,end-start);
    const axle=new B.TransformNode('Screw shaft',scene);
    axle.parent=tube;shafts.push({axle,side});
    const frame=fittings(scene,tube,'Bearing pedestals'),rotor=fittings(scene,axle,'Power shaft');
    rotor.pipe([0,0,0],[length+.54*u,0,0],.168*u,steel);
    rotor.pipe([length-.59*u,0,0],[length+.58*u,0,0],.36*u,bronze);
    rotor.pipe([length+.56*u,0,0],[length+.79*u,0,0],.212*u,cream);
    for(let i=0;i<5;i++){
      const x=length*.19*i;
      frame.pipe([x-.31*u,0,0],[x+.31*u,0,0],u*.38,iron);
      frame.hoop(x+.28*u,0,0,.76*u,.092*u,bronze);
      const h=x+.58*u;
      rotor.pipe([h,0,0],[h+.13*u,0,0],.289*u,bronze);
      for(let j=0;j<6;j++){
        const a=tau*j/6;
        rotor.pipe([h-.034*u,.242*u*Math.sin(a),.242*u*Math.cos(a)],[h+.154*u,.242*u*Math.sin(a),.242*u*Math.cos(a)],.04*u,cream);
      }
    }
    const height=high+(low-high)*(bearing-start)/(end-start);
    const idx=stations.findIndex(q=>q.x>=bearing);
    const a=stations[idx-1],b=stations[idx];
    const keel=a.yKeel+(b.yKeel-a.yKeel)*(bearing-a.x)/(b.x-a.x);
    for(const d of [-1,1])fixed.bar([bearing,height,z],[bearing-u,keel+1.38*u,z*.6+d*.72*u],.125*u,oxide);
    fixed.pipe([bearing-.48*u,height,z],[bearing+.48*u,height,z],.361*u,iron);
    rotor.finish();frame.finish();screw(axle,side,length,u);
  }
  if(shafts.length)fixed.finish();
  const helm=steering(root,key);
  const drive={helm,speed:1,start,high,end,low,u,offset,shafts,update(dt,target){
    helm.update(dt);
    this.speed+=Math.max(-dt*.44,Math.min(dt*.57,target-this.speed));
    for(const {wheel,side} of root.paddles||[])wheel.rotation.z+=dt*this.speed*(1.59+side*helm.angle*.58);
    for(const {axle,side} of shafts)axle.rotation.x+=dt*side*4.77*this.speed;
  }};
  root.shafts=drive;
  if(!scene.metadata?.fleetExhibit){
    const tick=scene.onBeforeRenderObservable.add(()=>{
      if(root.isEnabled())drive.update(Math.min(.08,scene.getEngine().getDeltaTime()/1000),1);
    });
    root.onDisposeObservable.addOnce(()=>scene.onBeforeRenderObservable.remove(tick));
  }
}
