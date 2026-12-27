import {printTime} from '../rail/block.js';
import {node,kit,iron,sand,sea,ink,red,gold,rust} from '../park/eastKit.js';
import {shine} from '../under/town.js';

export function dispatchRoom(base,owned,views){
  const B=BABYLON,scene=base.getScene();
  const house=node(base,'Диспетчерская электросетей',0,0,16);
  const a=kit(house,'Бакелит, латунь и дуб');
  a.box(0,-.27,0,12,.54,9,iron);
  a.box(0,-.18,-5.75,3,.36,3.8,sea);
  a.box(0,2.1,4.27,12,.16,.34,iron);
  a.box(0,4.6,0,12,.31,9,sea);
  for(const s of [-1,1]){
    a.bar([s*4,-.54,3],[s*4,-3.22,-9],.24,ink);
    a.box(s*1.41,.84,-5.7,.11,.11,3.3,gold);
    a.box(s*1.41,.41,-4.55,.09,.87,.09,red);
    for(let i=0;i<5;i++)a.box(s*5.82,2.25,i*2-4,.18,4.5,.18,iron);
    a.box(s*5.82,.51,0,.26,1.08,8.35,rust);
    a.box(s*3.48,2.25,-4.21,4.98,4.5,.19,rust);
    a.box(s*3.63,2.25,4.22,4.62,4.5,.33,rust);
    a.box(s*1.29,.43,.33,.23,.87,1.05,ink);
    a.box(s*1.25,1.02,.52,.52,.18,.46,sea);
    a.pipe([s*1.25,1.09,.51],[s*1.25,1.16,.51],.17,gold);
    for(let i=0;i<9;i++){
      const p=i*Math.PI*2/9;
      a.oval(s*1.25+.124*Math.sin(p),1.16,.51+.124*Math.cos(p),.044,.012,.044,ink);
    }
    a.bar([s*1.25-.27,1.31,.25],[s*1.25+.27,1.31,.25],.087,ink);
    for(const j of [-1,1])a.oval(s*1.25+j*.24,1.24,.25,.19,.175,.19,ink);
  }
  a.box(0,.902,.32,4,.13,1.2,'#763c2a');
  a.box(0,1.02,.28,1.86,.13,.69,ink);
  for(let i=0;i<6;i++){
    const x=(i-2.5)*.291;
    a.box(x,1.115,.21,.21,.05,.38,iron);
    a.pipe([x,1.16,.12],[x,1.27,.35],.031,gold);
    a.oval(x,1.27,.35,.128,.12,.125,i%3?ink:red);
  }
  a.box(0,2.15,-1.15,5.55,2.79,.31,ink);
  a.box(0,2.15,-.973,5.36,2.6,.059,gold);
  const furniture=a.finish();
  const lamp=new B.PointLight('Лампа дежурного',new B.Vector3(0,3.8,1.8),scene);
  lamp.parent=house;lamp.range=7;lamp.intensity=32;lamp.diffuse.set(1,.78,.47);
  lamp.includedOnlyMeshes=[furniture];lamp.setEnabled(false);owned.push(lamp);
  const plate=B.MeshBuilder.CreatePlane('Щит дежурного',{width:5.25,height:2.5},scene);
  plate.parent=house;plate.position.set(0,2.15,-.931);plate.rotation.y=Math.PI;
  const tex=new B.DynamicTexture('Оперативная схема',{width:1344,height:640},scene,false);
  const m=shine(plate,'Световое табло',0,0,0,owned);
  tex.uScale=-1;tex.uOffset=1;
  m.emissiveTexture=tex;owned.push(tex);
  views.powerDesk=[house,[0,1.87,-1],[0,1.65,2.77]];
  let last='';
  function draw(grid,b,h){
    const office=grid.office;
    const records=grid.nodes.map(q=>office?.plates.get(q.id));
    if(records.some(r=>!r))return;
    const notices=office.notices,report=office.plates.get(b.n.id);
    const block=report.value.blocks.find(e=>e.serial===b.serial);
    const houseReading=block?.homes.find(e=>e.id===h.id);
    if(!houseReading)return;
    const cables=office.cables;
    const sig=[b.serial,h.id,...records.map(q=>q.time),...cables.map(l=>l.broken||l.open),notices[0]?.time,...office.lines].join();
    if(sig===last)return;
    last=sig;
    const c=tex.getContext(),ivory='#ffedbd',teal='#73eaca',warn='#ff7046';
    const label=(x,y,t,size,color=ivory,max=630)=>{
      c.fillStyle=color;c.font='bold '+size+'px Georgia';c.fillText(t,x,y,max);
    };
    const stroke=(x,y,X,Y,color,w=4)=>{
      c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
    };
    c.fillStyle='#102c31';c.fillRect(0,0,1344,640);
    label(44,63,'ЛА-МАНШ     •     ЭЛЕКТРИЧЕСКИЕ СЕТИ',31);
    const late=office.route(2,b.n.id).fault;
    label(834,60,(late?'НЕТ СВЯЗИ  /  ':'ПРИНЯТО  /  ')+printTime(report.time),32,late?warn:ivory);
    stroke(41,88,1300,88,ivory,2);
    for(const l of cables)stroke(l.a.x,l.a.y+85,l.b.x,l.b.y+85,l.open||l.broken?warn:'#859b82');
    for(const {value:n} of records){
      const alert=n.blocks.some(q=>q.blown||q.homes.some(h=>h.blown));
      const x=n.x,y=n.y+85;
      c.fillStyle=n.id===b.n.id?'#76522a':'#102c31';c.fillRect(x-106,y-23,212,90);
      c.fillStyle=office.route(2,n.id).fault?'#6a6655':n.online&&!alert?teal:warn;c.beginPath();c.arc(x,y,13,0,Math.PI*2);c.fill();
      c.textAlign='center';label(x,y+47,n.name,24,ivory,209);c.textAlign='left';
    }
    label(816,137,'ТП '+b.serial+'   /   '+b.title,29,ivory,493);
    // Duplicate the last spoken readings on ivory scales. The central
    // desk has no independent telemetry of each consumer.
    function meter(x,y,value,limit,unit){
      c.save();c.translate(x,y);
      c.fillStyle='#061c20';c.fillRect(-111,-85,222,128);
      c.fillStyle='#eddfb8';c.fillRect(-104,-78,208,114);
      const point=(v,r)=>[r*Math.sin((v-.5)*1.95),53-r*Math.cos((v-.5)*1.95)];
      for(let j=0;j<=20;j++){
        stroke(...point(j/20,112),...point(j/20,j%5?105:98),'#382b20',j%5?1.4:3);
      }
      stroke(0,30,...point(Math.min(1,value/limit),113),'#903322',4);
      c.textAlign='center';label(0,20,value.toFixed(1)+' '+unit,23,'#302619',150);
      label(-80,-48,'0',16,'#302619');label(73,-48,String(limit),16,'#302619');c.restore();
    }
    meter(929,236,block.volts,500,'В');meter(1183,236,block.amps,100,'А');
    const step=Math.min(58,455/block.homes.length);
    block.homes.forEach((q,i)=>{
      const x=838+i*step;
      stroke(x,296,x,329,q.volts?teal:warn,7);
      label(x-7,356,String(i+1),22,h.id===q.id?ivory:'#72b4a1');
    });
    label(816,401,h.title,28,ivory,491);
    const reading=houseReading;
    label(816,445,reading.volts?reading.volts.toFixed(1)+' В    '+reading.amps.toFixed(1)+' А    '+reading.kw.toFixed(2)+' кВт':'ВВОД ОТКЛЮЧЁН',27,reading.volts?teal:warn);
    stroke(41,480,1300,480,ivory,2);
    for(let i=0;i<3;i++){
      const e=notices[i];
      if(e)label(45,526+i*42,printTime(e.time)+'      '+e.msg,27,i?'#bfb89d':ivory,1240);
    }
    if(!notices.length)label(45,549,'Журнал вахты    /    Вызовов нет',27);
    tex.update();
  }
  function tap(event,grid,b){
    const rect=scene.getEngine().getRenderingCanvas().getBoundingClientRect();
    const hit=scene.pick(event.clientX-rect.left,event.clientY-rect.top,m=>m===plate);
    if(!hit?.hit)return;
    const uv=hit.getTextureCoordinates(),x=1344*(1-uv.x),y=640*(1-uv.y);
    const d=grid.nodes.find(n=>Math.abs(x-n.x)<113&&Math.abs(y-n.y-99)<58);
    if(d){
      const fault=d.blocks.find(q=>q.blown||q.homes.some(h=>h.blown));
      const next=fault||d.blocks[(d.blocks.indexOf(b)+1)%d.blocks.length];
      return [next,next.homes.find(h=>h.blown)];
    }
    if(y>=279&&y<365){
      const i=Math.round((x-838)/Math.min(58,455/b.homes.length));
      if(b.homes[i])return [b,b.homes[i]];
    }
    if(y>=492){
      const item=grid.office.notices[Math.floor((y-492)/42)];
      if(item)return [item.b,item.home];
    }
  }
  return {draw,lamp,tap};
}

// A reusable close-up assembly travels to the actual cabinet being opened.
export function inspection(root,owned){
  const B=BABYLON;
  const lamp=new B.PointLight('Переноска',new B.Vector3(),root.getScene());
  lamp.diffuse.set(1,.85,.66);lamp.setEnabled(false);owned.push(lamp);
  const cut=node(root,'Квартальная ТП · разрез'),f=kit(cut,'Обмотки и масляный бак');
  f.box(0,3.62,.35,2.32,.19,1.32,ink);
  f.box(0,4.88,.21,1.65,.13,.84,iron);
  f.box(0,4.22,.12,1.72,1.1,.12,sea);
  for(const x of [-.54,0,.54]){
    f.pipe([x,3.71,.41],[x,4.86,.41],.134,iron);
    for(let j=0;j<14;j++)f.hoop(x,3.85+.064*j,.41,.38,.051,j%5?rust:gold,'y');
    f.pipe([x,4.9,.41],[x,5.24,.41],.097,sand);
  }
  f.finish();
  const door=node(root,'Фарфоровые вставки'),p=kit(door,'Рубильник и шины');
  p.box(0,0,0,.63,.85,.042,ink);
  const triple=kit(door,'Боковые фазы');
  for(const x of [-.2,0,.2]){
    const bus=x?triple:p;
    bus.box(x,.04,.034,.039,.65,.023,gold);
    for(const y of [-.08,.24])bus.box(x,y,.066,.136,.083,.045,rust);
  }
  p.box(-.489,0,.24,.036,.89,.54,sea);
  p.box(-.466,0,.265,.022,.78,.39,iron);
  for(const y of [-.32,.32])p.pipe([-.32,y-.06,.04],[-.32,y+.06,.04],.032,gold);
  p.bar([-.32,0,.04],[-.49,0,.02],.047,iron);
  const sides=triple.finish();
  const dial=node(door,'Амперметр',-.18,.115,.046),d=kit(dial,'Шкала на 25 А');
  d.box(0,0,0,.206,.28,.05,sea);
  d.pipe([0,.034,.026],[0,.034,.04],.092,gold);
  d.pipe([0,.034,.04],[0,.034,.044],.081,sand);
  for(let i=-5;i<=5;i++){
    const a=i*.23;
    d.bar([.068*Math.sin(a),.068*Math.cos(a)+.018,.046],[.078*Math.sin(a),.078*Math.cos(a)+.018,.046],.003,ink);
  }
  for(const x of [-.065,.065])d.pipe([x,-.095,.02],[x,-.095,.035],.014,gold);
  d.box(0,-.076,.027,.077,.014,.009,ink);d.finish();
  const needle=node(dial,'Стрелка',0,.018,.048),hand=kit(needle,'Стрелка амперметра');
  hand.box(0,.034,0,.006,.076,.003,red);hand.finish();
  p.finish();
  const pilot=kit(door,'Контрольная лампа');
  pilot.oval(.26,.36,.065,.054,.054,.078,sand);
  const on=pilot.finish();shine(on,'Напряжение',1.8,3,.6,owned);
  cut.metadata=door.metadata={independentVisibility:true};
  const fuse=node(door,'Вставки'),main=kit(fuse,'Пробка'),extra=kit(fuse,'Силовые вставки');
  for(const x of [-.2,0,.2]){
    const core=x?extra:main;
    core.pipe([x,-.06,.095],[x,.22,.095],.054,sand);
    core.pipe([x,.07,.095],[x,.091,.095],.059,gold);
  }
  main.finish();const pair=extra.finish();
  const handle=node(door,'Ножи',0,-.31,.089),lever=kit(handle,'Рукоять');
  lever.box(0,.09,0,.038,.203,.028,gold);
  lever.box(0,.19,0,.18,.046,.069,red);lever.finish();
  const bar=kit(handle,'Траверса');
  for(const x of [-.2,.2])bar.box(x,.091,0,.028,.213,.028,gold);
  bar.box(0,.19,0,.52,.047,.071,red);const bridge=bar.finish();
  cut.setEnabled(false);door.setEnabled(false);
  const close=door.getChildMeshes(),wide=cut.getChildMeshes();
  return {cut,door,focus(id,b){
    const box=id==='serviceBox',station=id==='lowStation';
    lamp.setEnabled(box||station);
    lamp.parent=box?door:cut;
    lamp.position.set(...(box?[-.33,.26,.67]:[.86,5,2.4]));
    lamp.range=box?1.8:6;lamp.intensity=box?2.45:32;
    lamp.includedOnlyMeshes=box?close:wide.concat(b.pole.getChildMeshes());
  },update(q){
    dial.setEnabled(!q.industrial);needle.rotation.z=1.15-2.3*Math.min(1,q.amps/q.limit);
    for(const m of [sides,pair,bridge])m.setEnabled(q.industrial);
    on.setEnabled(q.volts>0);fuse.setEnabled(!q.blown);handle.rotation.x=q.closed?0:1.23;
  }};
}
