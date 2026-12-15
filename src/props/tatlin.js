import {buildAirWell} from './airWell.js';
import {fittings} from './shipInteriors.js';
import {buildGeneratedIsland} from '../islandGenerator.js?v=mission1';
import {makeSolid} from '../collisions.js?v=mission1';

const red='#ca3522',rust='#80281e',navy='#163246',sea='#30768a',light='#91c7c1',
  sand='#efdcb2',brass='#ed9b34',lamp='#ffd16a',tau=Math.PI*2;
const axis=y=>-y*Math.tan(23.5*Math.PI/180);
const polar=(x,y,r,a)=>[x+r*Math.cos(a),y,r*Math.sin(a)];
const floor=12;
const volumes=[
  ['Собрание',76,365*720,'Куб · один оборот в год',[-99,38,-206]],
  ['Совет',186,30*720,'Пирамида · один оборот в месяц',[70,22,-182]],
  ['Редакция',273,720,'Цилиндр · «Вестник пролива» · оборот за сутки',[-15,14,-126]],
  ['Радио',337,30,'Полусфера · один оборот в час',[-87,23,-25]]
];

function halls(f){
  f.box(0,0,0,92,92,92,sea);
  for(let i=0;i<12;i++){
    const y=i*7.5-44;
    f.box(0,y,0,94,1.5,94,navy);
    for(const s of [-1,1])for(let j=-5;j<=5;j++){
      const c=(i*17+j*3)%11===1?lamp:i%4===0?light:'#5794a2';
      f.box(j*8,y+3.3,s*46.1,7.3,4.7,.45,c);
      f.box(s*46.1,y+3.3,j*8,.45,4.7,7.3,c);
    }
  }
  for(const s of [-1,1])for(let i=-3;i<=3;i++){
    f.box(i*15,0,s*47,1.3,93,1.6,sand);
    f.box(s*47,0,i*15,1.6,93,1.3,sand);
  }
  f.box(0,46,0,96,2,96,red);
  f.box(0,-46,0,96,2,96,navy);
}
function council(f){
  for(let i=0;i<22;i++){
    const w=82-3.6*i,y=4*i-42;
    f.box(0,y,0,w,4.05,w,i%5===0?lamp:light);
    f.box(0,y-1.6,0,w+.7,.85,w+.7,sea);
  }
  for(const s of [-1,1])for(let i=-4;i<=4;i++){
    f.bar([i*10.6,-44,s*42.4],[i*.33,44,s*1.32],.85,navy);
    if(Math.abs(i)<4)f.bar([s*42.4,-44,i*10.6],[s*1.32,44,i*.33],.85,navy);
  }
  f.box(0,-44,0,86,2,86,red);
}
function newsroom(f){
  f.pipe([0,-29,0],[0,29,0],26,sea);
  for(let i=0;i<10;i++){
    const y=-27+i*6;
    f.pipe([0,y-2,0],[0,y+2,0],26.4,i%3?light:lamp);
    f.hoop(0,y-2.8,0,53,1.3,navy,'y');
  }
  for(let i=0;i<24;i++){
    const a=tau*i/24;
    f.bar(polar(0,-30,26.6,a),polar(0,30,26.6,a),.42,navy);
  }
  for(const s of [-1,1]){
    f.pipe([0,s*29,0],[0,s*31,0],28,sand);
    f.hoop(0,s*30,0,56,1.8,red,'y');
  }
  // Telegraph cabin and balcony make the daily movement legible.
  f.box(0,0,-28,17,9,6,red);
  for(let j=-2;j<=2;j++)f.box(j*3,0,-31.1,2.4,5,.3,lamp);
  f.box(0,-5,-29,20,1,11,navy);
  f.box(0,5,-29,20,1,8,sand);
  f.box(0,7.4,-29.6,26.4,4.2,.56,navy);
  for(let j=-4;j<=4;j++)f.box(2.4*j,-4,-34,.14,2,.14,sand);
  f.box(0,-3,-34,19.5,.15,.15,sand);
}
function radio(f){
  for(let i=0;i<12;i++){
    const r=Math.sqrt(400-((i+.5)*1.66)**2);
    f.pipe([0,i*1.66-7,0],[0,i*1.66-5.31,0],r,i%4===0?brass:sand);
  }
  for(let i=0;i<12;i++){
    const p=j=>polar(0,20.5*Math.sin(j*tau/32)-7,20.5*Math.cos(j*tau/32),i*tau/12);
    for(let j=0;j<8;j++)f.bar(p(j),p(j+1),.42,navy);
  }
  f.pipe([0,-11,0],[0,-7,0],22,red);
  f.box(0,-6,-21,8,5,4,navy);
  f.box(0,-6,-23.1,6,3,.32,lamp);
  f.pipe([0,-4,-21],[0,13,-21],.36,red);
  f.oval(0,13,-21,2.4,2.4,2.4,brass);
}

function spiral(f,phase,main){
  const n=96;
  const path=(i,lane)=>{
    const u=i/n,y=u*368;
    const r=138-100*u-(lane===2?10:0);
    return polar(axis(y),y+(lane===1?16:lane===2?7:0),r,phase+u*tau*2);
  };
  for(let i=0;i<n;i++){
    const a=path(i,0),b=path(i,1),c=path(i,2),
      d=path(i+1,0),e=path(i+1,1),g=path(i+1,2);
    f.bar(a,d,2.12,main?red:navy);
    f.bar(b,e,1.6,main?red:navy);
    f.bar(c,g,1.16,main?rust:sea);
    f.bar(a,b,.72,navy);
    f.bar(a,c,.8,rust);
    f.bar(c,b,.8,red);
    f.bar(i%2?a:b,i%2?e:d,1.12,main?rust:sea);
    if(i%4===0)f.oval(...b,4.4,4.4,4.4,brass);
    if(i%6===0){
      const h=path(i+6,0);
      f.bar(b,h,.66,navy);
    }
  }
}
function spine(f){
  // Open triangular girder along the outer tangent, with paired raking legs.
  const leg=(i,s)=>[146-13.6*i,19*i,s*(48-2*i)];
  const back=i=>[126-13.25*i,19*i,0];
  for(let i=0;i<20;i++){
    f.bar(back(i),back(i+1),2.1,navy);
    for(const s of [-1,1]){
      const a=leg(i,s),b=leg(i+1,s);
      f.bar(a,b,2.65,red);
      f.bar(a,back(i),1.18,navy);
      f.bar(i%2?a:b,back(i%2?i+1:i),1.25,red);
      f.bar(a,leg(i+1,-s),.82,rust);
    }
  }
  // Close both spirals into the crown and mast.
  for(const s of [-1,1]){
    const crown=[axis(368)+38*s,384,0];
    f.bar(crown,[crown[0],368,0],1.7,navy);
    f.bar(crown,leg(20,s),1.6,red);
    f.bar([crown[0],368,0],leg(20,-s),1.2,navy);
    f.bar(crown,[-126,398,0],.46,navy);
  }
  f.bar(leg(20,1),leg(20,-1),2,navy);
  f.pipe([-126,380,0],[-126,400,0],.83,navy);
  f.cloth([-126,400,0],[-142,398,2],10,red);
  f.cloth([-142,398,2],[-156,399,-2],10,red);
  for(const [y,r] of [[27,71],[139,64],[239,37],[323,24]]){
    const x=axis(y===27?76:y===139?186:y===239?273:337);
    // Stationary turntable and the bearing below the rotating floor.
    const bottom=y===27?29:y===139?141:y===239?242:326;
    f.pipe([x,y-1,0],[x,y+.6,0],r-1,navy);
    f.pipe([x,y+.5,0],[x,bottom+.2,0],r*.72,brass);
    f.hoop(x,y,0,r*2,3,navy,'y');
    f.hoop(x,y-4,0,r*2,2,red,'y');
    for(let i=0;i<16;i++){
      const a=i*tau/16;
      f.bar(polar(x,y,r,a),polar(x,y-4,r,a+tau/16),.75,navy);
    }
    for(const s of [-1,1]){
      f.bar([x,y,s*r],leg(y/19,s),1.65,navy);
      f.bar([x,y,s*r],leg((y-(y===139?11:26))/19,s),1.4,red);
      f.bar([x,y,s*r],[x-r,y,0],1.2,navy);
      f.bar([x,y,s*r],[x+r,y,0],1.2,navy);
    }
  }
}

function issueBoard(scene,room){
  const B=BABYLON;
  if(scene.getEngine() instanceof B.NullEngine)return ()=>{};
  const board=B.MeshBuilder.CreatePlane('Evening edition',{width:26,height:4},scene);
  board.parent=room;
  board.position.set(0,7.4,-30);
  board.isPickable=false;
  const paint=board.material=new B.StandardMaterial('Newsprint',scene);
  const texture=paint.diffuseTexture=new B.DynamicTexture('Вестник',{width:1024,height:160},scene,true);
  paint.specularColor.setAll(.05);
  paint.emissiveColor.setAll(.47);
  const ctx=texture.getContext();
  if(scene.useRightHandedSystem){ctx.translate(1024,0);ctx.scale(-1,1)}
  let last;
  return number=>{
    if(last===number)return;
    last=number;
    ctx.fillStyle=rust;ctx.fillRect(0,0,1024,160);
    ctx.fillStyle='#ffedb9';ctx.font='bold 104px Georgia';ctx.textAlign='center';
    ctx.fillText(number?'ВЕСТНИК   № '+number:'ВЕСТНИК ПРОЛИВА',512,116,973);
    texture.update();
  };
}

export function buildTatlin(world){
  const {scene,channel}=world,B=BABYLON;
  const group=new B.TransformNode('Tatlin',scene);
  const [x,z]=channel.toWorld([.4,51.18]);
  group.position.set(x,35,z);
  const generated=buildGeneratedIsland(scene,{seed:'Tatlin',style:'industrial',radiusX:228,radiusZ:208,
    topY:1.6,depth:142,fractured:true,parent:group});
  makeSolid(generated.terrain);
  makeSolid(generated.rock);
  const root=new B.TransformNode('Monument 1920',scene);
  root.parent=group;
  root.position.y=floor;
  const f=fittings(scene,root,'Tatlin · stylobate');
  for(const [y,r,c] of [[-12,178,navy],[-8,175,sand],[-4,169,red],[-3,167,sand]]){
    f.pipe([0,y-3.1,0],[0,y+1,0],r,c);
  }
  f.pipe([0,-3,0],[0,0,0],161,navy);
  for(let i=0;i<32;i++){
    const a=i*tau/32;
    f.bar(polar(0,-11,173,a),polar(0,-2,164,a),2.3,sand);
    f.bar(polar(0,0,148,a),polar(0,0,70,a),.5,brass);
  }
  for(const s of [-1,1]){
    for(const z of [-14,14])f.bar([s*136,0,z],[s*136,16,0],3,red);
    for(const z of [-47,47])f.bar([s*120,0,z],[-33,26,z],2.2,navy);
    f.bar([s*77,0,0],[-33,26,0],2.5,red);
  }
  // Print works, dispatch windows and the circular concourse.
  for(const s of [-1,1]){
    for(let i=-3;i<=3;i++){
      const a=i*.211,x=119*Math.sin(a),z=s*119*Math.cos(a);
      const h=i===0?13:7;
      f.box(x,h/2,z,24,h,13,sand,s*a);
      f.box(x,h*.58,z,24.3,2.4,13.4,sea,s*a);
      f.box(x,h,z,24.4,.85,14,red,s*a);
      for(let j=-3;j<=3;j++){
        f.box(x+3*j*Math.cos(a)+6.8*Math.sin(a),h*.58,z+s*(6.8*Math.cos(a)-3*j*Math.sin(a)),.52,3,.6,sand,s*a);
      }
    }
    f.pipe([0,13,119*s],[0,28,119*s],.32,navy);
    f.cloth([0,27,119*s],[-8,26,119*s+1],4,red);
  }
  f.hoop(0,.1,0,264,.65,sand,'y');
  f.hoop(0,.1,0,278,.65,sand,'y');
  makeSolid(f.finish());
  const steel=fittings(scene,root,'Tatlin · double spiral');
  spiral(steel,Math.PI,true);
  spiral(steel,0,false);
  spine(steel);
  makeSolid(steel.finish());
  const rooms=volumes.map(([label,y],i)=>{
    const node=new B.TransformNode('Tatlin · '+label,scene);
    node.parent=root;
    node.position.set(axis(y),y,0);
    const kit=fittings(scene,node,label);
    [halls,council,newsroom,radio][i](kit);
    makeSolid(kit.finish());
    return node;
  });
  const display=issueBoard(scene,rooms[2]);
  const views=volumes.map(([label,y,period,caption,eye])=>({label,caption,
    at:[axis(y),y,0],eye:[axis(y)+eye[0],y+eye[1],eye[2]]}));
  views.unshift({label:'Общий вид',caption:'400 м · проект 1919–1920 годов · сталь и стекло',
    at:[-49,174,0],eye:[-232,258,731]});
  const well=buildAirWell(scene,root);
  views.push(well);
  function update(time){
    display(channel.traffic?.life.press.number||0);
    rooms.forEach((room,i)=>{
      const period=volumes[i][2];
      room.rotation.y=(time%period)*tau/period;
    });
  }
  return {name:'Башня Татлина',biomeLabel:'Дом печати',group,root,generated,radius:228,topY:floor,rooms,views,well,update};
}
