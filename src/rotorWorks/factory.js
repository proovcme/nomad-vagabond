import {inspectionBridge,fittingsByMachine} from './gallery.js';
import {booth} from './instruments.js';
import {atmosphere} from './atmosphere.js';
import {dress} from './finish.js';
import {node} from '../park/eastKit.js';
import {apron,halls,inside,clockTower} from './architecture.js';
import {machines,stand} from './machines.js';
import {wharf,street,shift} from './port.js';
import {RotorLine} from './line.js';
import {stops,locationAt,stepHeight,stair,houses} from './layout.js';

const labels={cut:'Разрез',walk:'От первого лица',auto:'Автомат',less:'− груз',more:'+ груз',start:'Пуск',brake:'Стоп',hold:'Задержать баржу',power:'Отключить привод'};
const button=(k,label)=>'<button data-works="'+k+'">'+label+'</button>';
const controls=Object.entries(labels).map(([k,v])=>button(k,v)).join('');
const tabs=Object.entries(stops).map(([k,[name]])=>button(k,name)).join('');
const keys=['KeyA','KeyD','KeyS','KeyW','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft'];
export function rotorWorks(world,audio){
  const B=BABYLON,V=B.Vector3,{yard,traffic:{life}}=world.channel;
  const root=new B.TransformNode('Королевские винтовые заводы',world.scene);
  const dock=yard.root.computeWorldMatrix(true).getTranslation();
  root.position.set(dock.x+43,dock.y+42,dock.z-570);
  const shell=node(root,'Съёмные конструкции'),detail=node(root,'Оборудование'),liner=node(detail,'Верх цехов');
  const ship=node(root,'Шпиндель'),hold=node(ship,'Крышка машинного отделения');
  const line=life.rotor=new RotorLine(m=>life.event(m));
  const actions=[],close=[];
  const island=apron(root),g=island.geometry;
  const shore={name:'Винтовые заводы',outline:g.top.positions,segments:g.segments,p:root.position,rx:g.radiusX,rz:g.radiusZ,depth:g.depth,top:0,c:1,s:0};
  world.air.islands.push(shore);
  world.channel.traffic.stops.factory=root.position;
  line.supply=life.logistics;
  const facade=node(root,'Несущие стены корпусов'),cover=node(shell,'Остекление и кровля корпусов');
  halls(facade,cover);clockTower(shell,world,actions);stand(root,shell,actions);street(root,shell);wharf(root,hold,ship,actions);
  function shadows(group){
    if(!world.shadowGenerator)return;
    for(const mesh of group.getChildMeshes()){
      if(mesh.receiveShadows&&mesh.getTotalVertices()>500&&mesh.getBoundingInfo().boundingSphere.radius>2)
        world.shadowGenerator.addShadowCaster(mesh,false);
    }
  }
  shadows(root);
  const pressed=new Set(),eye=new V(),aim=new V();
  let floor=0,active=false,walking=false,cut=false,id='works',x,z,yaw,pitch,angle=0,steps=0,host,ui,buttons,reset,last='',previous,first=true;
  const pause=()=>host.matches('.reading,.park,.flying,.rolling');
  function mount(el,signal,resetCamera){
    host=el;reset=resetCamera;
    ui=document.createElement('div');ui.id='worksPanel';
    ui.innerHTML='<div class="worksPad">'+[['KeyA','◀'],['KeyW','▲'],['KeyS','▼'],['KeyD','▶']].map(([key,v])=>'<button data-move="'+key+'">'+v+'</button>').join('')+'</div>'+
      '<div class="worksMeter"><b></b><span></span><i></i></div><div class="worksTools">'+controls+'</div>'+
      '<div class="worksTabs">'+tabs+'<button data-view="industry">Здания ↗</button></div>';
    host.append(ui);
    buttons=Object.fromEntries([...ui.querySelectorAll('[data-works]')].map(b=>[b.dataset.works,b]));
    for(const b of ui.querySelectorAll('[data-move]')){
      b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);pressed.add(b.dataset.move)};
      b.onlostpointercapture=()=>pressed.delete(b.dataset.move);
    }
    window.addEventListener('keyup',e=>pressed.delete(e.code),{signal});
    window.addEventListener('blur',()=>pressed.clear(),{signal});
  }
  function showSection(on){
    for(const group of [liner,shell,hold])if(group.isEnabled(false)===on)group.setEnabled(!on);
  }
  function place(){
    [x,z,yaw]=stops[id][6];
    floor=id==='gallery'?stair.height:0;
    pitch=({stand:.028,gallery:.065,barge:.095,fit:-.21,forge:-.16,wood:-.14}[id]||.045);steps=angle=0;pressed.clear();reset();
    showSection(active&&cut);last='';
    ui.classList.toggle('walking',walking);
  }
  function select(on){
    if(!on&&!active)return;
    active=on;host.classList.toggle('factory',on);
    const query=new URLSearchParams(location.search);
    if(on&&first&&Object.hasOwn(stops,query.get('shop')))id=query.get('shop');
    walking=on&&first&&query.get('seat')==='1';
    cut=on&&first&&!walking&&query.get('section')==='1';
    first=false;place();
  }
  function action(k){
    if(Object.hasOwn(stops,k))id=k;
    else if(k==='walk'){walking=!walking;cut=false}
    else if(k==='cut'){cut=!cut;walking=false}
    else {line.command(k);last='';return}
    place();
  }
  function key(e){
    if(!active||pause())return false;
    if(walking&&keys.includes(e.code)){pressed.add(e.code);return true}
    if(e.repeat)return false;
    if(e.code==='Escape'&&(walking||cut)){action(walking?'walk':'cut');return true}
    if(e.code==='KeyE'){
      if(!walking)action('walk');
      else if(id==='dock'||id==='barge')action('hold');
      else if(['fit','stand','gallery'].includes(id))action(line.phase===3?'start':line.phase===4||line.phase===5?'brake':'auto');
      else action('power');
      return true;
    }
    return false;
  }
  function move(dt){
    const held=(k,a)=>Number(pressed.has(k)||pressed.has(a));
    const u=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft'),v=held('KeyW','ArrowUp')-held('KeyS','ArrowDown');
    if(!u&&!v)return;
    const a=angle+yaw,d=Math.min(.14,dt)*(pressed.has('ShiftLeft')?6.6:3.72)/Math.hypot(u,v);
    const n=Math.ceil(d/.18),dx=(u*Math.cos(a)+v*Math.sin(a))*d/n,dz=(u*Math.sin(a)-v*Math.cos(a))*d/n;
    const step=(a,b)=>{
      if(id==='barge'){
        if(a<-12.7||a>-9.3||b< -2.27||b>1.17)return;
      }else{
        const height=stepHeight(a,b,floor);
        if(height===null)return;
        floor=height;
      }
      steps+=Math.hypot(a-x,b-z);x=a;z=b;
    };
    for(let i=0;i<n;i++){
      step(x+dx,z);step(x,z+dz);
    }
    if(id!=='barge')id=floor>0?'gallery':locationAt(x,z);
  }
  function refresh(){
    const balance=line.phase===3,spin=line.phase===4||line.phase===5;
    const message=life.grid?.power('yard','works','factory')===false&&line.phase!==8?'Приводы без тока · Сеть → Потребители → Порт-Авал → Промышленность':'№ '+line.serial+'   Ø '+line.size+' м   ·   '+line.prompt+'   ·   '+Math.round(line.rpm)+' об/мин   ·   принято '+line.sent;
    const hint=walking?'WASD · тяните вид · Esc — выйти':balance?'Совместите стрелку с нулём':'';
    const stamp=[id,walking&&id==='town'?Math.round(x)+','+Math.round(z):'',walking,cut,message,line.hold,line.auto,line.running,line.phase].join();
    if(last===stamp)return;
    last=stamp;
    const house=walking&&z<-35&&z>-45&&houses.find(([a,w])=>Math.abs(x-a)<w/2);
    ui.querySelector('b').textContent=house?house[3]:stops[id][1];
    ui.querySelector('span').textContent=message;
    ui.querySelector('i').textContent=hint;
    for(const [k,b] of Object.entries(buttons)){
      b.setAttribute('aria-pressed',String(k===id||k==='walk'&&walking||k==='cut'&&cut||k==='auto'&&line.auto||k==='hold'&&line.hold));
    }
    for(const k of ['less','more','start'])buttons[k].hidden=!balance;
    buttons.start.disabled=!!line.error||!line.running;
    buttons.brake.hidden=!spin;buttons.hold.hidden=id!=='dock'&&id!=='barge'&&line.phase!==7;
    buttons.hold.textContent=line.hold?'Отпустить баржу':labels.hold;
    buttons.power.textContent=line.running?labels.power:'Включить привод';
    buttons.walk.textContent=walking?'Вид снаружи':labels.walk;
    buttons.cut.textContent=cut?'Собрать':labels.cut;
    buttons.auto.textContent=line.auto?'Автомат':'Вручную';
    buttons.auto.title=line.auto?'Взять балансировку на себя':'Доверить балансировку смене';
  }
  function track(camera,focus,az,el,zoom){
    const ratio=world.scene.getEngine().getAspectRatio(camera);
    if(walking){
      angle=az;
      const a=yaw+az,b=el+pitch;
      eye.set(x,1.67+floor+.034*Math.sin(steps*3.4),z);
      aim.set(Math.sin(a)*Math.cos(b),-Math.sin(b),-Math.cos(a)*Math.cos(b)).scaleInPlace(7).addInPlace(eye);
      camera.fov=Math.max(.72,Math.min(1.47,1.16*zoom));
    }else{
      const data=stops[id];
      aim.set(...data[cut?4:2]);eye.set(...data[cut?5:3]);eye.subtractInPlace(aim);
      const a=Math.atan2(eye.z,eye.x)+az,b=Math.max(.025,Math.min(1.54,Math.asin(eye.y/eye.length())+el));
      const d=eye.length()*zoom*Math.max(1,1.16/ratio);
      eye.set(d*Math.cos(a)*Math.cos(b),d*Math.sin(b),d*Math.sin(a)*Math.cos(b)).addInPlace(aim);
      camera.fov=.86;
    }
    if(id==='barge'){
      eye.addInPlace(ship.position);aim.addInPlace(ship.position);
    }
    camera.position.copyFrom(eye).addInPlace(root.position);aim.addInPlace(root.position);
    camera.setTarget(aim);focus.copyFrom(aim);world.updateShadowFocus?.(aim);
  }
  function siren(){
    const c=audio?.ctx;
    if(!c||!audio.masterGain)return;
    const osc=c.createOscillator(),gain=c.createGain(),t=c.currentTime;
    osc.frequency.setValueAtTime(175,t);osc.frequency.linearRampToValueAtTime(490,t+.73);
    osc.frequency.linearRampToValueAtTime(245,t+1.6);
    gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.043,t+.24);gain.gain.linearRampToValueAtTime(0,t+1.65);
    osc.connect(gain).connect(audio.masterGain);osc.start();osc.stop(t+1.7);
  }
  return {halls:[facade,cover,detail],mount,select,action,key,track,sectors:[[root,178,1800],[detail,124,460],[ship,28,950]],
    get indoors(){return active&&walking&&(id==='barge'||(z<10&&z>-24&&x<36&&x>-72)||(x>36&&x<46&&Math.abs(z)<5)||(x>-23&&x<-3&&z<-34&&z>-46)||(z<-35&&z>-45&&houses.some(([a,w])=>Math.abs(x-a)<w/2)))},
    frame(elapsed,dt,camera,flying){
      if(line.phase===8||life.grid?.power('yard','works','factory')!==false)line.advance(elapsed);
      const near=active&&!flying&&id!=='barge'||V.DistanceSquared(camera,root.position)<320**2;
      if(near&&!close.length){
        const lights=inside(detail,liner);
        close.push(()=>{
          const grid=life.grid,n=grid?.byId.yard;
          const on=!grid||grid.power('yard','works','factory')&&(!grid.night||n.lit.shop>0);
          lights.setEnabled(on);
        });
        machines(detail,liner,close);dress(detail,liner,close);
        inspectionBridge(detail);fittingsByMachine(detail,close);booth(detail,close);
        atmosphere(detail,world,close);shadows(detail);shift(detail,close);
      }
      if(near&&previous!==4&&line.phase===4)siren();
      previous=line.phase;
      for(const draw of actions)draw(line);
      if(detail.isEnabled(false)!==near)detail.setEnabled(near);
      if(near)for(const draw of close)draw(line);
      showSection(active&&cut&&!flying);
      if(!active||pause()){pressed.clear();return}
      if(walking)move(dt);
      refresh();
    },
    dispose(){
      const i=world.air.islands.indexOf(shore);
      if(i>=0)world.air.islands.splice(i,1);
      delete world.channel.traffic.stops.factory;
      island.dispose();root.dispose();delete life.rotor;
    }
  };
}
