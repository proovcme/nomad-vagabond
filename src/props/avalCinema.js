import {fittings} from './shipInteriors.js';
import {buildGroundCrew,poseGroundCrew} from './groundCrew.js';

const cream='#f7e6bf',ink='#192e36',mid='#887d67',rust='#a43e21';
// A print in two cans. Line work, parallax and intertitles share one
// small texture. The clock comes from the screening, not the camera.
export function projectReel(g,t,complete){
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const disc=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
  function card(a,b){
    rect(0,0,640,320,ink);
    g.strokeStyle=cream;g.lineWidth=2;g.strokeRect(17,16,606,288);g.strokeRect(24,22,592,276);
    g.fillStyle=cream;g.textAlign='center';g.font='bold 43px Georgia';g.fillText(a,320,154,554);
    g.font='italic 29px Georgia';g.fillText(b,320,212,552);
    for(const x of [180,394])rect(x,72,66,2,cream);
    for(let i=-1;i<=1;i++)disc(320+i*24,73,i?3:7,cream);
  }
  if(t<6){card('МЕСТО № 9','Почтовый фарс в двух частях');return}
  if(t>=39&&!complete){card('Вторая часть в пути','Просим сохранять места.');return}
  if(t>=53){card('В конверте лежал…','обратный билет.');return}
  if(t>=39){
    rect(0,0,640,320,ink);
    const y=125-78*Math.min(1,(t-39)/8);
    rect(184,y,272,155,cream);
    for(let i=0;i<6;i++)rect(184,y+9+i*24,6,9,ink);
    g.fillStyle=ink;g.textAlign='center';g.font='bold 28px Georgia';g.fillText('BOULOGNE',320,y+39);g.fillText('№ 9',320,y+77);
    rect(138,131,364,164,mid);
    g.fillStyle=cream;g.beginPath();g.moveTo(138,131);g.lineTo(320,227);g.lineTo(502,131);g.lineTo(502,295);g.lineTo(138,295);g.fill();
    return;
  }
  rect(0,0,640,320,cream);
  disc(485,72,45,'#d7b979');
  for(let i=0;i<7;i++){
    const x=(i*144+t*10)%970-180,y=45+i%3*22;
    rect(x,y,134,6,mid);disc(x+45,y,16,mid);disc(x+77,y,23,mid);
  }
  const pos=28-Math.pow(Math.max(0,15-t),2)*9+Math.pow(Math.max(0,t-29),2)*13;
  for(let i=-2;i<3;i++){
    const x=pos+i*240;
    rect(x,100,234,115,ink);rect(x+5,118,218,49,cream);
    for(let j=0;j<5;j++)rect(x+33+j*43,118,8,49,ink);
    rect(x+2,181,228,4,mid);
    for(let j=0;j<2;j++){disc(x+46+j*134,220,24,ink);disc(x+46+j*134,220,10,mid)}
  }
  rect(0,234,640,86,mid);rect(0,241,640,7,ink);
  for(const x of [40,572]){rect(x,0,12,270,ink);rect(x-8,231,28,48,ink)}
  for(const lady of [false,true]){
    const x=lady?437:147+Math.min(1,Math.max(0,t-14)/9)*205;
    const stride=!lady&&t>14&&t<23?Math.sin(t*7):0;
    for(const side of [-1,1]){
      g.strokeStyle=ink;g.lineWidth=10;g.beginPath();g.moveTo(x+side*7,232);g.lineTo(x+side*(8+9*stride),281);g.stroke();
    }
    const color=lady?cream:ink;
    rect(x-20,181,40,67,color);disc(x,166,17,mid);rect(x-25,148,50,7,ink);rect(x-16,137,32,14,ink);
    if(lady)rect(x-26,204,52,48,color);
    else{rect(x+14,202,32,13,ink);rect(x+28,192,32,22,cream)}
  }
}

export function garageCinema(root){
  const B=BABYLON,scene=root.getScene();
  if(scene.getEngine() instanceof B.NullEngine)return ()=>{};
  const group=new B.TransformNode('Place du Courrier · Ciné',scene);
  group.parent=root;group.position.set(-30,0,0);
  const stage=fittings(scene,group,'Portable cinema');
  for(const s of [-1,1]){
    stage.pipe([s*4,.76,35.6],[s*4,5.25,35.6],.072,ink);
    stage.bar([s*4,5.19,35.6],[s*3.67,4.99,35.55],.024,cream);
    stage.bar([s*4,.9,35.6],[s*3.67,1.3,35.55],.024,cream);
  }
  stage.box(0,3.15,35.63,7.53,3.85,.1,cream);
  const tex=new B.DynamicTexture('9 · positive',{width:640,height:320},scene,false);
  tex.uScale=-1;tex.uOffset=1;
  const material=new B.StandardMaterial('Lamp black',scene);
  material.emissiveTexture=tex;material.disableLighting=true;
  const screen=B.MeshBuilder.CreatePlane('Leclerc · écran',{width:7.34,height:3.67},scene);
  screen.parent=group;screen.position.set(0,3.15,35.55);screen.material=material;screen.isPickable=false;
  // A single cinema seat borrowed from the market and two shop stools.
  for(const x of [-1,0,1]){
    stage.box(x,1.25,31.97,.56,.11,.5,x?mid:rust);
    if(!x)stage.box(x,1.54,31.7,.58,.67,.092,rust);
    for(const s of [-1,1])for(const q of [-1,1])stage.box(x+.2*s,1.01,31.97+q*.17,.05,.47,.05,ink);
  }
  for(const dir of [-1,0,1])stage.bar([2.92,2.1,29],[2.92+dir*.52,.78,29+(dir?.4:-.48)],.039,ink);
  stage.box(2.92,2.32,29,.46,.59,.9,ink);
  stage.pipe([2.92,2.39,29.3],[2.92,2.39,29.7],.14,mid);
  for(const z of [28.65,29.32]){
    stage.pipe([2.79,2.86,z],[3.07,2.86,z],.314,ink);
    stage.pipe([2.75,2.86,z],[3.09,2.86,z],.087,cream);
  }
  stage.finish();
  const watchers=['mechanic','traveller','driver'].map((role,i)=>{
    const p=buildGroundCrew(group,'Leclerc '+i,i,role,{seated:true});
    p.root.position.set(i-1,.48,31.94);p.root.rotation.y=(1-i)*.21;
    return p;
  });
  group.setEnabled(false);
  let frame=-1,previous=null,wasClose=false;
  return (time,line,eye)=>{
    const start=line?.show(time)??null;
    const visible=start!==null&&eye&&B.Vector3.DistanceSquared(eye,group.getAbsolutePosition())<130**2;
    if(group.isEnabled()!==visible)group.setEnabled(visible);
    if(!visible)return;
    const elapsed=time-start,complete=line.premiere!==null&&start>=line.premiere;
    const current=Math.floor(elapsed*12);
    const close=B.Vector3.DistanceSquared(eye,group.getAbsolutePosition())<54**2;
    if(current===frame&&previous===start&&close===wasClose)return;
    wasClose=close;
    frame=current;previous=start;
    const t=current/12;
    projectReel(tex.getContext(),t,complete);tex.update();
    const turn=Math.max(0,Math.sin((t-5)*.49));
    watchers.forEach((p,i)=>{
      const present=complete||i===Math.floor(start/90)%3;
      p.root.setEnabled(present&&close);
      if(!present||!close)return;
      const m=p.root.computeWorldMatrix(true);
      const hand=s=>B.Vector3.TransformCoordinates(new B.Vector3(s*.138,.913,.274),m);
      poseGroundCrew(p,t,0,false,{lookDown:-.29,lean:.06+.032*Math.sin(t+i),left:hand(-1),right:hand(1)});
      p.neck.rotation.y=(1-i)*turn*.51;
      p.neck.rotation.z=.05*Math.sin(t+i);
    });
  };
}
