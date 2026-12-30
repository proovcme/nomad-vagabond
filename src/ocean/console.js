import {kit,node,ink,iron,gold,sand,sea,red,rust} from '../park/eastKit.js';
import {flightPanel,flyingReadings,telegraph} from './flightPanel.js';
import {airborne,rail} from './register.js';
import {panels,labels} from './instruments.js';
import {clip} from '../sim/cloudOcean.js';

const paints={oak:['#422012','#965737','#f9d692'],petrol:['#102b30','#315952','#f2d594'],
  steel:['#19252b','#526473','#d4cbb2'],aviation:['#0d1418','#343c42','#f2e7c2'],ivory:['#6d5641','#d4be91','#fff3cc']};
const width=1280,height=416;
const actionNames={diver:'РАМКА',rescue:'ЛЕБЁДКА',liner:'ТРАП',dock:'РЕМОНТ',runner:'ТРЮМ',hospital:'ПРИЁМ',miner:'СБРОС',sweep:'ТРАЛ',ramp:'СХОДНЯ',whale:'МЕТКА',fitter:'ЛОПАСТЬ',besson:'СНИМОК',tanker:'РУКАВ',tug:'ЗАМОК',sail:'ЗАМОК',covert:'ЛИФТ',mayo:'ЗАМОК',geddes:'ГРУЗ',ball:'ТОРМОЗ',phare:'ТОРМОЗ',shed:'ВОРОТА'};
const angle=u=>.76*Math.PI+u*1.48*Math.PI;
function orderLabel(s){
  const a=s.a;
  if(a.landing?.phase==='park')return a.id==='sail'?'ЛЕБЁДКА':'РАЗБЕГ';
  if(a.id==='besson'&&a.linked)return s.ready?'ВЗЛЁТ':'ВЫПУСК';
  if(a.id==='diver'||a.id==='rescue')return !s.fix?'РАМКА':a.load?'ПЕРЕДАТЬ':'ПОДЪЁМ';
  if(a.id==='mayo'&&!s.fleet.mail.linked)return 'ВЫЗОВ';
  return actionNames[a.id];
}
function face(id,p,work){
  const sheet=document.createElement('canvas');sheet.width=width;sheet.height=height;
  const c=sheet.getContext('2d'),[dark,mid,letter]=paints[p.style],g=c.createLinearGradient(0,0,0,height);
  g.addColorStop(0,mid);g.addColorStop(1,dark);c.fillStyle=g;c.fillRect(0,0,width,height);
  const gold='#bb8a4c',white='#ffefc6',black='#0c191d';
  function disk(x,y,r,col){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill()}
  function label(msg,x,y,size,color){
    c.fillStyle=color;c.font='bold '+size+'px Georgia';c.fillText(msg,x,y);
  }
  c.textAlign='center';c.textBaseline='middle';
  for(let i=0;i<2;i++){c.strokeStyle=i?letter:dark;c.lineWidth=i?2:6;c.strokeRect(7+i*6,7+i*6,width-14-i*12,height-14-i*12)}
  for(const x of [25,width-25])for(const y of [26,height-26]){
    disk(x,y,8,gold);c.fillStyle=dark;c.fillRect(x-6,y-1,12,2);
  }
  if(airborne(id)){
    label('PORT-AVAL',180,32,18,letter);label(p.plate,1100,32,18,letter);
  }else{
    c.fillStyle=black;c.fillRect(420,15,440,29);
    label('PORT-AVAL   •   '+p.plate,640,31,20,letter);
  }
  const centres=[];
  const wing=airborne(id);
  const pair={hook:[1,4],besson:[4,0],mail:[2,4],mayo:[1,4],tanker:[1,3],geddes:[1,3],sail:[2,1],tug:[1,2]}[id];
  const orders=!wing&&!rail(id)&&id!=='diver';
  p.gauges.forEach(({label:name,unit,low,high,mark},i)=>{
    if(wing&&!pair.includes(i)||orders&&i===0)return;
    const x=wing?(pair[0]===i?180:1100):(i+.5)*(width-72)/p.gauges.length+36;
    const r=wing||p.gauges.length===4?127:i===2?128:111;
    centres.push([x,177,r,i]);c.save();c.translate(x,177);
    const pale=p.style==='ivory'||p.style==='oak'&&i%2===0;
    const fg=pale?black:white;
    disk(2,6,r+4,'#10100c');disk(0,0,r+2,gold);disk(0,0,r-2,black);
    disk(0,0,r-7,letter);disk(0,0,r-10,pale?'#eee0ba':'#142329');
    const div=high-low===360?6:high-low===6?6:high-low===4?4:5;
    for(let j=0;j<=div*5;j++){
      const u=j/(div*5),v=low+u*(high-low),a=angle(u),x=Math.cos(a),y=Math.sin(a);
      c.save();c.rotate(a);c.fillStyle=v>mark?'#dd5b37':fg;c.fillRect(r-14,-1.6,j%5?-7:-15,3.2);c.restore();
      if(!(j%5))label(Math.round(v*10)/10,x*(r-43),y*(r-43),r>115?20:17,fg);
    }
    label(name,0,-20,name.length>7?15:18,fg);label(unit,0,27,15,fg);
    c.restore();
  });
  const commands=p.keys.map((k,i)=>{
    const x=58+i*293;
    c.fillStyle=black;c.fillRect(x,321,277,66);
    c.strokeStyle=gold;c.strokeRect(x+4,325,269,58);
    label(k==='work'?work:labels[k],x+158,354,24,letter);
    disk(x+32,354,15,gold);disk(x+32,354,12,'#442d22');
    return [k,x];
  });
  return {sheet,centres,commands,orders:orders?36+(width-72)/p.gauges.length*.5:0};
}
// Only one cabinet is resident. The scale plate is cached on the CPU and the
// moving readings are quantised to a fraction of a graduation before upload.
export function bridge(root){
  const B=BABYLON,scene=root.getScene(),f=kit(root,'Вахтенная доска');
  const map=new B.DynamicTexture('Шкалы',{width,height},scene,false,B.Texture.BILINEAR_SAMPLINGMODE);
  const enamel=new B.StandardMaterial('Матовое стекло',scene);
  enamel.emissiveTexture=map;enamel.disableLighting=true;enamel.specularColor.setAll(0);
  const board=B.MeshBuilder.CreatePlane('Приборы',{width:2.08,height:.676},scene);
  board.parent=root;board.position.set(0,1.094,-1.071);board.rotation.y=Math.PI;board.rotation.z=Math.PI;board.material=enamel;
  f.box(0,.66,-1.27,2.24,1.39,.31,ink);
  f.box(0,1.092,-1.113,2.15,.726,.061,gold);
  f.box(0,.718,-1.03,2.28,.071,.42,rust);
  for(const s of [-1,1]){
    f.bar([1.13*s,.76,-1.2],[1.13*s,2.36,-1.36],.067,iron);
    f.pipe([s*.94,.74,-.99],[s*.94,.74,-.61],.04,gold);
    f.box(1.05*s,.66,-.67,.27,.11,.73,sea);
  }
  f.finish();
  const helm=node(root,'Руль',0,.52,-.65),wheel=kit(helm,'Штурвал');
  wheel.hoop(0,0,0,.49,.038,rust,'z');wheel.hoop(0,0,0,.43,.018,gold,'z');
  wheel.pipe([0,0,-.51],[0,0,.051],.053,gold);
  for(let i=0;i<6;i++){
    const t=i*Math.PI/3;
    wheel.pipe([0,0,0],[.23*Math.cos(t),.23*Math.sin(t),0],.014,sand);
  }
  wheel.finish();
  const handles=[-1,1].map(s=>{
    const v=node(root,'Рычаг',s*.84,.64,-.52),g=kit(v,'Рукоять');
    g.pipe([0,0,0],[0,.25,0],.019,gold);g.oval(0,.265,0,.094,.1,.094,s<0?red:ink);
    g.finish();return v;
  });
  let id='',action,plate,prev='',next=0;
  const c=map.getContext();
  function update(s){
    const a=s.a,p=panels[a.id];
    const work=orderLabel(s),change=id!==a.id||action!==work;
    if(change){
      id=a.id;action=work;plate=face(id,p,work);prev='';helm.setEnabled(!airborne(id)&&id!=='ball');
    }
    helm.rotation.z=a.rudder*2.35;handles[0].rotation.x=a.throttle*.89;
    handles[1].rotation.x=airborne(id)?a.trim*.87:a.open?-.74:a.rudder*.7;
    const now=performance.now();
    if(!change&&now<next)return;
    next=now+80;
    const values=p.gauges.map(q=>Math.round(clip((q.get(a,s)-q.low)/(q.high-q.low),0,1)*490));
    const lights=p.keys.map(k=>({lamp:a.lamp,brake:a.landing?.brake,hook:a.landing?.armed,route:a.goal,land:a.goal==='land',work:a.open,home:a.goal==='land'||a.goal==='home',auto:!a.manual,more:a.throttle>0,less:a.throttle<0})[k]?1:0);
    const flight=airborne(a.id)?flyingReadings(a,s):null;
    const extra=flight?flight.map((v,j)=>Math.round(v*[1,101,80,.02,1,80,10,50,10][j])).join(','):
      plate.orders?a.answer+'/'+a.sector:'';
    const state=extra+'/'+values.join('/')+':'+lights.join('');
    if(prev===state)return;prev=state;
    c.drawImage(plate.sheet,0,0);
    if(flight)flightPanel(c,flight);
    if(plate.orders)telegraph(c,plate.orders,177,a.sector,a.answer);
    plate.centres.forEach(([x,y,r,i])=>{
      c.save();c.translate(x,y);
      c.rotate(angle(values[i]/490));
      c.fillStyle='#ff733c';c.beginPath();c.moveTo(-19,-5);c.lineTo(r-14,0);c.lineTo(-19,5);c.fill();
      c.fillStyle='#b98143';c.beginPath();c.arc(0,0,10,0,7);c.fill();c.restore();
    });
    plate.commands.forEach(([,x],i)=>{
      if(lights[i]){c.fillStyle='#f8b741';c.beginPath();c.arc(x+32,354,11,0,7);c.fill()}
    });
    map.update(false);
  }
  return {update,tap(e){
    if(!plate)return;
    const engine=scene.getEngine(),r=engine.getRenderingCanvas().getBoundingClientRect();
    const pick=scene.pick(e.clientX-r.left,e.clientY-r.top,m=>m===board);
    const uv=pick?.hit&&pick.getTextureCoordinates();
    if(!uv)return;
    if(airborne(id)&&uv.y*height>242&&uv.y*height<319&&Math.abs(uv.x*width-429)<88)
      return uv.x*width>429?'baro+':'baro-';
    if(uv.y<.74)return;
    return plate.commands.find(([,x])=>uv.x*width>=x&&uv.x*width<=x+277)?.[0];
  },dispose(){board.dispose();enamel.dispose();map.dispose()}};
}
