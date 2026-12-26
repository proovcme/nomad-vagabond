import {condition} from './state.js';
import {gangway,repairFloor} from './walkway.js';

const keys={KeyW:'forward',ArrowUp:'forward',KeyS:'back',ArrowDown:'back',
  KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'};
const touches=[['left','←','Влево'],['forward','↑','Вперёд'],['back','↓','Назад'],['right','→','Вправо']];
const stations=[
  {id:'house',part:'pump',x:-8.32,z:-3.24,title:'Щит насосной',note:'Узел перекачки. При отказе смена переходит на ручной насос.'},
  {id:'house',part:'frame',x:-16.72,z:.96,title:'Башмак стойки',note:'Через эту опору ветер нагружает анкеры. От неё зависит весь пролёт.'},
  {id:'ship',part:'skin',x:-4,z:26.8,title:'Стык обшивки',note:'На стыке видны клёпаные накладки и следы предыдущих ремонтов.'},
  {id:'ship',part:'drive',x:7.02,z:29.3,title:'Указатель привода',note:'Давление масла падает с износом. После отказа требуется буксир.'},
];
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
export function yardInspection(world,base,state,life,onExit){
  const B=BABYLON,V=B.Vector3,eye=new V(),aim=new V();
  const held=new Set();
  let active=false,zone='',x=0,z=0,y=0,yaw=0,vx=0,vz=0,distance=0,frameYaw=0,mark,host,panel,report,text,interact,order,notice='',last='';
  const paused=()=>host.matches('.reading,.park,.rolling,.flying');
  const present=part=>part.hp>0;
  const floor=()=>({
    gangwayOpen:state.shipAtYard&&present(state.ship.parts[1])&&present(state.ship.parts[3]),
    walls:present(state.house.parts[0])&&present(state.house.parts[1]),
    pump:present(state.house.parts[0])&&present(state.house.parts[3]),
  });
  function mount(el,signal){
    host=el;
    panel=document.createElement('section');panel.id='repairWalk';panel.hidden=true;
    panel.innerHTML='<div class="yard-readout"><b></b><small></small><div><button data-yard-inspect>Осмотреть · E</button><button data-yard-order>Заказать ремонт</button></div></div>'+
      '<div class="yard-step">'+touches.map(([id,text,label])=>'<button data-yard-step="'+id+'" aria-label="'+label+'">'+text+'</button>').join('')+'</div>';
    host.append(panel);
    report=panel.querySelector('b');text=panel.querySelector('small');
    interact=panel.querySelector('[data-yard-inspect]');order=panel.querySelector('[data-yard-order]');
    interact.onclick=inspect;order.onclick=()=>{
      if(mark&&state.request(mark.id,mark.part,life)){notice='Заявка на ремонт принята';last=''}
    };
    for(const b of panel.querySelectorAll('[data-yard-step]')){
      b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held.add(b.dataset.yardStep)};
      b.onlostpointercapture=()=>held.delete(b.dataset.yardStep);
    }
    window.addEventListener('keyup',e=>held.delete(e.code),{signal});
    window.addEventListener('blur',stop,{signal});
  }
  function stop(){held.clear();vx=vz=0}
  function leave(){
    active=false;state.boarding=false;mark=null;notice='';last='';stop();
    if(panel)panel.hidden=true;
    host?.classList.remove('yard-walking');
  }
  function enter(view){
    const fromShip=view==='supply';
    [x,z,yaw]=fromShip?[gangway.x,16.9,Math.PI]:[-9.65,5.75,0];
    y=distance=0;zone='';mark=null;notice='';last='';stop();
    active=true;panel.hidden=false;host.classList.add('yard-walking');
  }
  function key(e){
    if(!active||paused())return false;
    if(keys[e.code]||e.code==='ShiftLeft'||e.code==='ShiftRight'){held.add(e.code);return true}
    if(e.repeat)return false;
    if(e.code==='Escape'){leave();onExit();return true}
    if(e.code==='KeyE'){inspect();return true}
    return false;
  }
  function nearby(){
    let best=null,nearest=2.3**2;
    for(const s of stations){
      if(s.id==='ship'&&!state.shipAtYard||s.part==='pump'&&state.house.parts[3].hp===null)continue;
      const dx=s.x-x,dz=s.z-z,d=dx*dx+dz*dz;
      if(d<nearest&&(d<.72**2||dx*Math.sin(frameYaw)-dz*Math.cos(frameYaw)>Math.sqrt(d)*.18)){best=s;nearest=d}
    }
    return best;
  }
  function inspect(){
    const next=nearby();
    if(!next)return;
    mark=next;notice='';last='';
  }
  function move(dt,az){
    if(!active)return false;
    if(paused()){stop();return false}
    const area=floor(),beforeX=x,beforeZ=z;
    frameYaw=yaw+az;
    if(!area.gangwayOpen&&z>gangway.start){
      x=gangway.x;z=16.95;y=0;mark=null;notice='Трап закрыт. Вахтенный отвёл вас к ограждению.';
    }
    const on=(k)=>held.has(k)||Object.keys(keys).some(code=>keys[code]===k&&held.has(code));
    const a=Number(on('right'))-Number(on('left')),b=Number(on('forward'))-Number(on('back'));
    const t=Math.min(dt,.12),speed=held.has('ShiftLeft')||held.has('ShiftRight')?5.7:3.4;
    const flow=speed/Math.max(1,Math.hypot(a,b)),ease=1-Math.exp(-t*15);
    const sin=Math.sin(frameYaw),cos=Math.cos(frameYaw);
    vx+=(flow*(a*cos+b*sin)-vx)*ease;
    vz+=(flow*(a*sin-b*cos)-vz)*ease;
    const n=Math.max(1,Math.ceil(t*Math.hypot(vx,vz)/.105));
    function step(nx,nz){
      const h=repairFloor(nx,nz,area);
      if(h===null||Math.abs(h-y)>.55)return;
      distance+=Math.hypot(nx-x,nz-z);x=nx;z=nz;
    }
    for(let i=0;i<n;i++){step(x+vx*t/n,z);step(x,z+vz*t/n)}
    const height=repairFloor(x,z,area);
    y+=(Number(height)-y)*(1-Math.exp(-t*24));
    state.boarding=area.gangwayOpen&&z>17.15&&Math.abs(x-gangway.x)<1.9||area.gangwayOpen&&z>gangway.start;
    const station=nearby();
    if(mark&&(x-mark.x)**2+(z-mark.z)**2>2.65**2){mark=null;notice=''}
    const part=mark&&state[mark.id].parts.find(p=>p.id===mark.part);
    const hp=part?Math.ceil(part.hp):null;
    const queued=mark&&(state[mark.id].request===mark.part||state[mark.id].job?.part.id===mark.part);
    const here=z>27.5?'Палуба «Репера»':z>gangway.start?'Переходный трап':
      z<1.6&&z>-15.8&&x>-22.5&&x<.5?'Насосная № 2':'Ремонтный мол';
    const name=mark?mark.title:here;
    const conditionText=part?part.hp===null?'Монтаж впереди':part.hp>0?hp+' % · '+condition(part):'Разрушен · нужен новый узел':'';
    const message=mark?conditionText+'. '+mark.note+(notice?' '+notice+'.':''):notice||
      (state.boarding?'Отход заблокирован, пока открыт проход через трап.':'WASD или стрелки · мышь для обзора · Esc — выйти');
    const stamp=[name,message,station?.title,mark?.title,hp,queued].join('|');
    if(stamp!==last){
      last=stamp;zone=here;
      report.textContent=name;text.textContent=message;
      interact.hidden=!station||station===mark;
      order.hidden=!part||part.hp===null||part.hp>=85||queued;
    }
    return Math.hypot(x-beforeX,z-beforeZ)>.002;
  }
  function track(camera,focus,el){
    const matrix=base.computeWorldMatrix();
    const pitch=clamp(el,-1.18,1.18);
    const bob=Math.min(1,Math.hypot(vx,vz)/2.8)*.026*Math.sin(distance*5.7);
    eye.set(x,y+1.66+bob,z);
    aim.set(eye.x+Math.sin(frameYaw)*Math.cos(pitch)*4,eye.y-Math.sin(pitch)*4,eye.z-Math.cos(frameYaw)*Math.cos(pitch)*4);
    V.TransformCoordinatesToRef(eye,matrix,camera.position);
    V.TransformCoordinatesToRef(aim,matrix,focus);
    camera.fov=1.09;camera.setTarget(focus);world.updateShadowFocus?.(focus);
  }
  return {mount,enter,leave,key,move,track,get active(){return active},
    get indoors(){return active&&zone==='Насосная № 2'&&state.house.parts[2].hp>=34}};
}
