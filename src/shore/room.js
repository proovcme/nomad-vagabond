import {projectReel} from '../props/avalCinema.js';
import {fittings,plaque} from '../props/shipInteriors.js';
import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';
import {part,gantry,engineHouse} from './machines.js';
import {clamp} from './hoist.js';

const navy='#163647',iron='#2c5a62',jade='#277372',gold='#ecb05c',red='#a53829',ink='#172634',wood='#925336',oak='#bf8450',cream='#f2d9a8';
const covers=[red,iron,oak,jade,'#813c37','#e8bf82'];
function picture(scene,root,id,x,y,z,w,h,yaw=0){
  const B=BABYLON,m=new B.StandardMaterial(id,scene);
  m.diffuseTexture=new B.Texture('assets/encyclopedia/plates/'+id+'.webp',scene);
  m.emissiveColor.setAll(.28);m.specularColor.setAll(0);
  const plane=B.MeshBuilder.CreatePlane(id,{width:w,height:h},scene);
  plane.parent=root;plane.position.set(x,y,z);plane.rotation.y=yaw;plane.material=m;
  return plane;
}
export function room(engine,building,life){
  const [id,,sign,kind,,name]=building;
  const B=BABYLON,V=B.Vector3,scene=new B.Scene(engine);
  const camera=new B.FreeCamera('Visitor',new V(0,1.58,-3.42),scene);
  camera.minZ=.046;camera.maxZ=40;camera.fov=.99;camera.rotation.x=.022;
  const root=new B.TransformNode('Interior',scene);

  const ambient=new B.HemisphericLight('Skylight',new V(-.3,1,-.5),scene);
  ambient.groundColor.set(.64,.47,.39);ambient.diffuse.set(.91,.97,1);
  const sun=new B.DirectionalLight('Window',new V(-.85,-1,.56),scene);
  sun.position.set(6,7,-4);sun.diffuse.set(1,.84,.59);
  sun.shadowMinZ=1;sun.shadowMaxZ=24;sun.shadowFrustumSize=14;
  const lamp=new B.PointLight('Lamp',new V(-2.2,2.7,-2.62),scene);
  lamp.diffuse.set(1,.71,.37);lamp.range=7;
  const shadow=new B.ShadowGenerator(1024,sun);
  shadow.usePercentageCloserFiltering=true;shadow.bias=.0006;shadow.normalBias=.018;
  const f=fittings(scene,root,'Dado, glazing and parquet'),g=fittings(scene,root,'Fixtures');
  const walls={home:'#adcbae',cafe:'#ffdb99',station:'#b7d1ca',cinema:'#bb734c',works:'#a5bcbc',freight:'#f2d1a2',office:'#b9c9b9',shop:'#efcd94',hotel:'#feb98d'};
  const flat=id.includes('/');
  const number=flat?Number(id.split('/')[2]):0;
  const paint=flat?[walls[kind],'#bbccc6','#edd2ac','#dfb398','#d6d6be','#c9bab0'][number%6]:walls[kind],trim=['cinema','hotel'].includes(kind)?'#782831':kind==='home'?wood:jade;
  const obstacles=[];
  const block=(x,z,w,d)=>obstacles.push([x,z,w*.5+.22,d*.5+.22]);
  // The roof and window panes receive light without shadowing the whole room.
  f.box(0,-.12,0,10.4,.18,9.3,ink);
  for(let i=0;i<32;i++){
    const x=(i-15.5)*.3125;
    for(let j=0;j<4;j++){
      const centre=(i%3)*.65-5+j*3.06;
      const lo=Math.max(-4.49,centre-1.525),hi=Math.min(4.49,centre+1.525);
      if(hi>lo)f.box(x,-.03,(lo+hi)/2,.307,.06,hi-lo,
        ['#b77845','#a05d39','#b27149','#bd8054','#a86441'][(i*7+j)%5]);
    }
  }
  f.box(0,4.82,0,10.4,.16,9.3,paint);
  for(const s of [-1,1]){
    for(const [y,h,c] of [[2.3,4.9,paint],[.71,1.4,trim],[.13,.26,navy],[1.41,.1,gold],[1.53,.1,navy],[4.5,.4,trim],[4.25,.09,navy]]){
      f.box(s*5.09,y,0,.2+(c===paint?0:.1),h,9.04,c);
      f.box(0,y,s*4.59,10.2,h,.2+(c===paint?0:.1),c);
    }
    for(let i=-5;i<=5;i++){
      f.box(i*.88,.8,s*4.403,.062,1.08,.085,iron);
      f.box(s*4.9,.8,i*.8,.086,1.08,.063,iron);
    }
    for(const z of [-2.46,.36,3.08]){
      const x=s*4.84;
      f.box(x,2.86,z,.14,2.6,2.46,navy);
      f.box(x,2.86,z,.17,2.37,2.26,'#ffecbc');
      for(const d of [-.38,.38])g.box(x-s*.14,2.86,z+d,.13,2.53,.052,iron);
      for(const y of [2.4,3.29])g.box(x-s*.14,y,z,.13,.06,2.4,iron);
      g.box(x-s*.12,1.6,z,.43,.105,2.59,oak);
    }
    for(const x of [-3.6,-1.2,1.2,3.6])f.box(x,4.63,0,.17,.27,9,navy);
    g.pipe([s*4.45,4.08,-4.46],[s*4.45,4.08,4.46],.082,wood);
    for(const z of [-3,0,3])g.hoop(s*4.45,4.08,z,.19,.05,gold,'z');
    for(const x of [-2.6,2.6]){
      const z=2.78*s;
      g.pipe([x,4.7,z],[x,3.82,z],.024,ink);
      g.oval(x,3.72,z,.46,.43,.46,'#ffef9f');
      g.oval(x,3.87,z,.87,.27,.87,trim);
      g.hoop(x,3.8,z,.8,.038,gold,'y');
    }
    f.box(s*.66,1.42,-4.38,1.29,2.84,.22,wood);
    f.box(s*.66,1.96,-4.24,1.06,1.38,.11,navy);
    g.pipe([s*.19,1,-4.18],[s*.19,1.4,-4.18],.032,gold);
  }
  plaque(scene,root,'Exit','SORTIE',[0,3.26,-4.34],Math.PI,1.64,.42);
  plaque(scene,root,'Address',sign,[0,3.46,4.32],0,3.84,.76,trim);
  const rack=(x,z,w,h=5)=>{
    const y=h*.43+.34;
    block(x,z,w,.6);g.box(x,y*.5,z,w,y,.42,ink);
    for(const side of [-1,1])g.box(x+side*w*.5,y*.5,z,.1,y,.66,wood);
    for(let i=0;i<=h;i++){
      g.box(x,.25+i*.43,z,w,.067,.71,oak);
      if(i<h)for(let j=0;j<8;j++){
        const X=x+(j-3.5)*w/8,H=.21+.13*Math.abs(Math.sin(j*25+i*7));
        g.box(X,.29+i*.43+H*.5,z-.27,w*.112,H,.13,covers[(i*7+j+name.length)%6]);
        g.box(X,.36+i*.43,z-.343,w*.071,.055,.022,cream);
      }
    }
  };
  function desk(x,z,w,d,h=.84){
    block(x,z,w,d);g.box(x,h,z,w,.1,d,wood);
    g.box(x,h-.087,z,w-.025,.082,d-.025,gold);
    for(const s of [-1,1])for(const t of [-1,1])
      g.box(x+s*(w*.5-.1),h*.5,z+t*(d*.5-.1),.115,h,.108,navy);
  }
  function cup(x,y,z){
    g.pipe([x,y,z],[x,y+.14,z],.071,cream);
    g.hoop(x,y+.135,z,.144,.012,iron,'y');
    g.hoop(x+.076,y+.082,z,.076,.018,cream,'z');
    g.pipe([x,y+.135,z],[x,y+.139,z],.064,wood);
  }
  function clock(x,y,z,offset){
    const hands=part(root,'Minute hand',x,y,z-.084),a=fittings(scene,hands,'Brass hand');
    g.pipe([x,y,z-.05],[x,y,z+.05],.47,navy);
    g.pipe([x,y,z-.072],[x,y,z-.05],.419,cream);
    for(let i=0;i<12;i++){
      const t=i*Math.PI/6;g.oval(x+.36*Math.sin(t),y+.36*Math.cos(t),z-.079,.036,.043,.012,ink);
    }
    a.box(0,.134,0,.029,.37,.017,ink);a.oval(0,0,-.03,.069,.069,.038,red);a.finish();
    return t=>hands.rotation.z=-t/60*Math.PI*2+offset;
  }
  const time=clock(3.43,3.32,4.28,0);
  // A brass speaking tube and the handset bracket are just inside the entrance.
  for(const s of [-1,1]){
    const x=1.88*s;
    g.pipe([x,.36,-4.18],[x,3.7,-4.18],.052,gold);
    g.pipe([x,3.7,-4.18],[x,3.7,-3.93],.063,gold);
    g.hoop(x,3.7,-3.92,.17,.029,ink,'z');
    for(const y of [.5,1.27,2.77])g.box(x,y,-4.25,.25,.07,.29,iron);
  }
  rack(-3.29,3.97,2.74);rack(3.31,3.97,2.57);
  const employee=part(root,'Service');
  employee.position.set(-3.62,0,-1.92);employee.rotation.y=1.96;
  const role=['station2','dover'].includes(id)?'editor':({freight:'key',hotel:'key',works:'plan',home:'keeper',cafe:'leonie',office:'deputy',station:'witness',shop:'witness',cinema:'editor'})[kind];
  const variant=[...(name+id)].reduce((n,c)=>n+c.charCodeAt(0),0);
  const features={
    skin:['#cf9b75','#ebb88d','#b88467','#d4a985'][variant%4],
    coat:[iron,navy,'#633644','#324755','#7e4f36','#514e39'][variant%6],
    hair:['#43302a','#753623','#2c2230','#9e8874','#bf8e5e'][variant%5],
    width:.95+variant%7*.018,smile:variant%5,brow:variant%7-3,nose:variant%9,
    glasses:variant%4===0,age:variant%5===3
  };
  if(id==='post')Object.assign(features,{hat:'peaked',stache:false,glasses:true,coat:iron});
  const clerk=buildGroundCrew(employee,name,name.length%4,'dispatch',{character:role,features,flags:false});
  block(-3.69,-1.92,1.04,1.02);
  desk(-2.94,-2.04,.81,1.78,.93);
  g.box(-2.94,.5,-2.04,.72,.92,1.64,trim);
  for(let i=0;i<5;i++)g.box(-2.94,.99+i*.013,-2.22,.31,.013,.38,i%2?cream:oak,i*.08);
  cup(-2.91,.982,-1.52);
  g.pipe([-3,1,-2.67],[-3,1.51,-2.67],.018,gold);
  g.oval(-3,1,-2.67,.31,.1,.31,navy);g.oval(-3,1.51,-2.67,.29,.2,.4,jade);
  let hoist,motor,screen,film,playhead=0,frame=-1;
  if(kind==='works'){
    for(let i=0;i<6;i++){
      const x=-1.43+i*.54;
      g.pipe([x,.12,4.13],[x,2.45,4.13],.085,i%2?wood:iron);
      g.pipe([x,2.45,4.13],[x,2.45,4.48],.091,gold);
      g.hoop(x,1.94,3.96,.28,.044,red,'z');
      g.pipe([x,1.94,3.96],[x,1.94,4.13],.052,iron);
    }
  }
  if(kind==='freight'||kind==='works'){
    const base=part(root,sign,0,0,1.43);
    if(kind==='freight')hoist=gantry(base);else motor=engineHouse(base);
    block(0,1.43,kind==='works'?5.66:7.8,1.74);
    for(const s of [-1,1])for(let i=0;i<13;i++)f.box((i-6)*.58,.008,1.43+s*1.03,.37,.013,.14,i%2?navy:gold,.34);
  }else if(kind==='cinema'){
    screen=B.MeshBuilder.CreatePlane('Cinéma',{width:4.93,height:2.46},scene);
    screen.position.set(0,2.17,3.46);
    film=new B.DynamicTexture('Leclerc',{width:640,height:320},scene,false);
    const m=screen.material=new B.StandardMaterial('Projection',scene);
    m.disableLighting=true;m.emissiveTexture=film;
    g.box(0,2.17,3.57,5.27,3,.18,ink);block(0,3.57,5.3,.22);
    for(const s of [-1,1])for(let j=0;j<2;j++)for(let i=0;i<3;i++){
      const x=s*(1.12+i*.81),z=j*1.4-.2;
      desk(x,z,.72,.65,.43);g.box(x,.86,z-.32,.72,.91,.16,red);
    }
  }else if(kind==='home'||kind==='hotel'){
    for(const s of [-1,1]){
      const x=3.35*s;
      if(flat&&s===(number%2?1:-1)){
        desk(x,1.42,1.93,1.03);
        for(let i=0;i<4;i++)g.box(x+.32,.94+i*.09,1.42,.51,.08,.33,covers[(i+number)%6],.19*i);
        cup(x-.42,.9,1.29);
        desk(x,.45,.56,.58,.47);g.box(x,.77,.21,.56,.58,.11,wood);
        continue;
      }
      desk(x,1.54,1.82,2.92,.36);
      g.box(x,.59,1.54,1.8,.39,2.85,cream);g.box(x,.71,1.07,1.82,.29,1.98,s>0?red:jade);
      g.oval(x,.85,2.57,1.27,.26,.56,'#fff6dc');
      for(let j=0;j<4;j++)g.box(x,.86,.54+j*.09,1.83,.014,.019,cream);
    }
    f.box(0,.01,1.12,3,.015,4.27,red);
    for(const s of [-1,1])f.box(s*1.31,.02,1.12,.08,.008,4.23,gold);
    const art=['boulogne-cliff','airship','dover-pier','cruiser-flight','freight-viaduct','boulogne-market'];
    picture(scene,root,art[number%art.length],0,2.07,4.31,2.31,1.38);
  }else if(kind==='cafe'){
    for(const s of [-1,1])for(const z of [.06,2.31]){
      const x=s*2.35;
      desk(x,z,1.79,1.02);
      g.box(x,.902,z,1.8,.025,1.03,cream);
      for(const k of [-1,1]){
        desk(x+k*1.28,z,.62,.65,.48);
        g.box(x+k*1.54,.74,z,.11,.73,.61,jade);
        cup(x+k*.62,.926,z);
      }
      g.pipe([x,.92,z],[x,1.24,z],.083,jade);
      for(const t of [-1,0,1])g.oval(x+t*.075,1.29+.033*t,z,.11,.13,.11,red);
    }
  }else{
    desk(0,2.52,3.75,1.02,.92);
    for(let i=-5;i<=5;i++)g.box(.29*i,1.04,2.5,.25,.13,.51,i%2?cream:oak,i*.08);
    if(kind==='station'){
      clock(-3.41,3.3,4.28,.84);
      for(const s of [-1,1]){desk(s*2.69,.25,2.28,.59,.48);g.box(s*2.69,.87,.49,2.28,.62,.12,oak)}
    }else if(kind==='shop'){rack(-2.52,.47,2.7,3);rack(2.52,.47,2.7,3)}
    else picture(scene,root,'freight-viaduct',0,2.08,4.28,2.81,1.48);
  }
  let signal;
  if(id==='beacon'){
    // Repeater, two receiver racks and an optical shutter. The hand
    // repeats the speed of the beacon on top of the tower.
    for(const s of [-1,1]){
      const x=3.56*s;
      block(x,.55,1.07,1.6);
      g.box(x,1.11,.55,1.06,2.22,1.56,navy);
      for(let j=0;j<4;j++){
        g.box(x,.45+j*.45,-.26,.91,.39,.066,iron);
        for(let i=-1;i<=1;i++)g.pipe([x+.29*i,.45+j*.45,-.29],[x+.29*i,.45+j*.45,-.39],.085,i?s>0?gold:red:cream);
      }
      g.pipe([x,2.21,.55],[x,3.31,.55],.068,gold);
      g.hoop(x,3.31,.55,.81,.062,gold,'z');
    }
    g.pipe([0,.98,1.98],[0,2.05,1.98],.11,iron);
    g.pipe([0,2.05,1.98],[0,2.05,1.75],.66,navy);
    g.hoop(0,2.05,1.74,1.22,.076,gold,'z');
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12;
      g.oval(.51*Math.cos(a),2.05+.51*Math.sin(a),1.726,.049,.048,.036,i%6?cream:red);
    }
    signal=part(root,'Повторитель',0,2.05,1.69);
    const hand=fittings(scene,signal,'Перо');
    hand.box(0,.15,0,.063,.76,.048,red);hand.oval(0,0,-.052,.16,.16,.11,cream);hand.finish();
  }
  const shell=f.finish();g.finish();
  for(const mesh of scene.meshes)if(mesh!==shell&&mesh.receiveShadows)shadow.addShadowCaster(mesh,false);
  let gaze=0,light=0;
  return {scene,camera,hoist,motor,screen,obstacles,update(t,dt,talk,day,power,connected=true){
    time(t);
    if(signal)signal.rotation.z=-(life?.beaconPhase??t*.66);
    const dx=camera.position.x+3.62,dz=camera.position.z+1.92;
    const goal=clamp(Math.atan2(dx,dz)-employee.rotation.y,-.78,.78);
    const interest=Math.hypot(dx,dz)<3||talk>=0;
    const eyes=clamp((goal-gaze)*3.2,-.81,.81);
    gaze+=((interest?goal:-.23)-gaze)*(1-Math.exp(-5*dt));
    poseGroundCrew(clerk,t,0,false,{attention:interest?1:0,eyes,look:gaze,lookDown:interest?-.035:.25,beat:talk,duration:5.8});
    const rpm=motor?.update(dt,power);
    light+=((power?1:0)-light)*(1-Math.exp(-6*dt));
    lamp.intensity=connected?1.6+light*4.2:0;ambient.intensity=(connected?.63:.19)+day*.53+light*.18;
    sun.intensity=.28+day*2.26;
    if(screen){
      if(power)playhead+=dt;
      const next=Math.floor(playhead*12);
      if(next!==frame){
        frame=next;
        const full=life?.aval.premiere!=null&&life.now>=life.aval.premiere;
        projectReel(film.getContext(),playhead%74,full);film.update();
      }
      film.level=.022+light*(.95+.035*Math.sin(102*t));
    }
    scene.render();
    return rpm;
  }};
}
