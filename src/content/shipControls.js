import {fittings} from '../props/shipInteriors.js';
import {cargoRig} from './fleetScenes.js';

const iron='#102f40',steel='#3e6974',cream='#ffebba',red='#cb3925',gold='#eaaa47',green='#38ae83';
const clamp=x=>Math.min(1,Math.max(0,x));
const approach=(x,to,d)=>x+Math.max(-d,Math.min(d,to-x));
const tau=2*Math.PI;

// All moving parts have their own pivot. The UI projects these same pivots.
export function shipControls(root,key,inside,light){
  const scene=root.getScene(),B=BABYLON,bro=key==='cruiser';
  const actions=new Map(),ticks=[];
  const power=inside.state||{power:true},cycles=bro?[inside.engineering.cycle]:inside.plants.map(p=>p.cycle);
  const helm=root.shafts.helm;
  helm.manualAngle=0;
  let active;
  function part(parent,name,x,y,z,draw){
    const node=new B.TransformNode(name,scene);
    node.parent=parent;node.position.set(x,y,z);
    if(draw){
      const k=fittings(scene,node,name+' enamel');
      draw(k);k.finish();
    }
    return node;
  }
  function bind(node,id,label,use,drag){
    actions.get(active).items.push({node,id,label,use,drag});
  }
  function post(parent,x,z,width,name){
    const {spawn}=active.floor;
    const u=Math.min(1,active.eye/1.53);
    const base=part(parent,name,x,active.height(x)-.02,z,k=>{
      k.box(0,.055,0,width+.06,.11,.44,iron);
      k.pipe([0,.09,0],[0,.94,0],.103,steel);
      for(const h of [.14,.78])k.hoop(0,h,0,.24,.05,gold,'y');
      k.box(0,1.14,0,width,.67,.29,iron);
      k.box(0,1.14,.15,width-.05,.615,.038,steel);
      for(const s of [-1,1])k.box(0,1.14+s*.295,.176,width-.055,.015,.015,gold);
    });
    base.scaling.setAll(u);
    base.rotation.y=Math.atan2(spawn.x-x,spawn.z-z);
    const check=active.floor.canStand,r=width*u*.52+active.radius;
    active.floor.canStand=(a,b)=>Math.hypot(a-x,b-z)>r&&check(a,b);
    return base;
  }
  // Position beside the aisle, leaving the forward path and the stairs clear.
  function consoleAt(zone,scale=1){
    const {spawn}=zone.floor;
    const dx=zone.tx-spawn.x,dz=zone.tz-spawn.z;
    const d=Math.atan2(dx,dz);
    for(const angle of [.32,-.32,0,.61,-.61]){
      for(const distance of [2.26,1.93,1.58,1.28]){
        const x=spawn.x+Math.sin(d+angle)*distance*scale;
        const z=spawn.z+Math.cos(d+angle)*distance*scale;
        if(zone.floor.canStand(x,z))return [x,z];
      }
    }
    return [zone.tx,zone.offset+.36];
  }
  function button(parent,x,y,id,label,use){
    const ring=fittings(scene,parent,id+' bezel');
    ring.pipe([x,y,.17],[x,y,.23],.113,iron);
    ring.hoop(x,y,.23,.204,.023,gold,'z');ring.finish();
    const cap=part(parent,id+' button',x,y,.25,k=>{
      k.pipe([0,0,-.045],[0,0,.042],.081,green);
      k.hoop(0,0,.044,.116,.012,cream,'z');
    });
    let pressed=0;
    bind(cap,id,label,()=>{pressed=.28;use()});
    ticks.push(dt=>{
      pressed=Math.max(0,pressed-dt);
      cap.position.z=.25-.054*clamp(pressed*7);
    });
  }
  function valve(panel,x,y,id,label){
    let target=1,value=1;
    const spindle=part(panel,id+' wheel',x,y,.36,k=>{
      k.pipe([0,0,-.22],[0,0,.06],.043,gold);
      k.hoop(0,0,0,.405,.041,red,'z');
      for(let j=0;j<6;j++){
        const a=tau*j/6;
        k.pipe([0,0,0],[.2*Math.sin(a),.2*Math.cos(a),0],.015,red);
      }
      k.pipe([0,.2,0],[0,.2,.11],.026,cream);
    });
    bind(spindle,id,()=>label(value),()=>{target=target>.5?0:1},dx=>{target=clamp(target+dx/126)});
    ticks.push(dt=>{
      value=approach(value,target,dt*1.12);
      spindle.rotation.z=(value-1)*tau*1.5;
      spindle.position.z=.32+.057*value;
    });
    return ()=>value;
  }
  function engineRoom(parent,zone){
    const base=post(parent,...consoleAt(zone,zone.small ? .68:1),.98,'Engine stand');
    const flow=valve(base,-.203,1.137,'inlet',v=>'Вентиль · подача '+Math.round(v*100)+'%');
    const k=fittings(scene,base,'Tachometer');
    k.pipe([.209,1.229,.16],[.209,1.229,.207],.157,gold);
    k.pipe([.209,1.229,.207],[.209,1.229,.212],.137,cream);
    for(let i=-5;i<=5;i++){
      const a=i*.39;
      k.bar([.209+.098*Math.sin(a),1.229+.098*Math.cos(a),.216],
        [.209+.132*Math.sin(a),1.229+.132*Math.cos(a),.216],.006,i>3?red:iron);
    }
    k.finish();
    const pointer=part(base,'Shaft speed',.209,1.229,.225,k=>{
      k.bar([0,-.026,0],[0,.116,0],.009,red);
      k.pipe([0,0,0],[0,0,.012],.021,iron);
    });
    const lit=part(base,'Engine pilot',.392,.953,.179,k=>k.oval(0,0,0,.073,.073,.049,cream));
    button(base,.209,.95,'engine',()=>power.power?'Стоп машины':'Пуск машины',()=>{
      power.power=!power.power;
    });
    ticks.push(()=>{
      power.inlet=flow();
      for(const cycle of cycles){cycle.demand=power.power;cycle.inlet=flow()}
      pointer.rotation.z=1.95-3.9*root.shafts.speed;
      lit.setEnabled(power.power);
    });
  }
  function helmStand(){
    const wheel=bro?inside.bridge.wheel:scene.getTransformNodeByName('Helm '+key);
    let goal=0;
    bind(wheel,'helm',()=>{
      const degrees=Math.round(Math.abs(helm.angle)*180/Math.PI);
      return 'Штурвал · '+(degrees?(helm.angle>0?'вправо ':'влево ')+degrees+'°':'прямо');
    },()=>{goal=goal>.1?-.51:goal<-.1?0:.51},dx=>{goal=clamp((goal+.51)/1.02+dx/190)*1.02-.51});
    ticks.push(dt=>{helm.manualAngle=approach(helm.manualAngle,goal,dt*.63)});
  }
  function lever(parent,at,id,label,drive){
    let target=0,rate=0,t=0;
    const base=post(parent,...at,.46,id+' stand');
    const k=fittings(scene,base,id+' slot');
    k.box(0,1.145,.187,.105,.46,.028,iron);
    for(let i=-3;i<=3;i++)k.box(.123,1.15+i*.064,.185,i%3 ? .055:.091,.014,.026,cream);
    k.finish();
    const pivot=part(base,id+' handle',0,1.137,.19,k=>{
      k.pipe([0,0,0],[0,0,.32],.024,gold);
      k.pipe([-.123,0,.32],[.123,0,.32],.049,red);
    });
    const grip=part(pivot,id+' grip',0,0,.32);
    bind(grip,id,()=>label+' · '+(target?'остановить':'включить'),()=>{target=1-target},
      (dx,dy)=>{target=clamp(target-dy/96)});
    ticks.push(dt=>{
      rate=approach(rate,target,dt*3.4);
      pivot.rotation.x=.38-.76*rate;
      t+=dt*rate;drive(t);
    });
  }
  function crane(parent){
    const moving=part(parent,'Hangar gantry',11,8.52,-3.45,k=>{
      k.box(0,0,0,.94,.33,6.83,steel);
      k.box(0,-.24,2.1,1.14,.41,1.16,gold);
      for(const s of [-1,1])k.box(0,-.12,s*3.04,1.24,.34,.45,iron);
    });
    const block=part(moving,'Hangar hook',0,-2,2.1,k=>{
      k.box(0,0,0,.42,.33,.32,gold);
      k.hoop(0,-.31,0,.32,.067,red,'z');
    });
    const lines=part(moving,'Hoist cables',0,-.38,2.1,k=>{
      for(const s of [-1,1])k.pipe([s*.16,0,0],[s*.16,-1,0],.022,iron);
    });
    lever(parent,[10.4,5.51],'gantry','Кран-балка',t=>{
      moving.position.x=10.82+1.93*Math.sin(t*.72);
      block.position.y=-1.52-1.12*(1+Math.cos(t*1.52));
      lines.scaling.y=-block.position.y-.38;
    });
  }
  function galley(parent){
    const base=post(parent,-33.95,-.47,1,'Wash stand');
    const k=fittings(scene,base,'Galley sink');
    k.box(.03,.448,.23,.935,.704,.638,steel);
    for(const s of [-1,1]){
      k.box(.03+s*.225,.443,.557,.433,.615,.043,cream);
      k.box(.03+s*.058,.608,.59,.021,.124,.044,gold);
    }
    k.box(.03,.07,.224,.89,.124,.602,iron);
    k.pipe([-.36,1.465,.12],[-.36,1.578,.12],.069,green);
    k.pipe([-.36,1.578,.12],[-.36,1.626,.12],.038,cream);
    k.box(.03,.824,.33,.97,.072,.63,cream);
    k.box(.03,.88,.61,.97,.151,.06,steel);
    for(const s of [-1,1])k.box(.03+s*.455,.88,.36,.065,.15,.46,steel);
    k.pipe([.21,1.33,.16],[.21,1.33,.465],.035,gold);
    k.pipe([.21,1.33,.465],[.21,1.237,.465],.039,gold);
    k.pipe([.21,.86,.465],[.21,.868,.465],.057,iron);
    k.finish();
    const tap=valve(base,-.216,1.19,'tap',f=>'Кран · вода '+Math.round((1-f)*100)+'%');
    const stream=part(base,'Running water',.21,1.236,.465,k=>{
      k.pipe([0,0,0],[0,-.37,0],.029,'#83deec');
    });
    const splash=part(base,'Splash',.21,.874,.465,k=>{
      k.hoop(0,0,0,.134,.015,cream,'y');
      for(const s of [-1,1])k.oval(.048*s,.024,.016,.027,.049,.024,'#b3ecf7');
    });
    let t=0;
    ticks.push(dt=>{
      const flow=1-tap();t+=dt;
      stream.setEnabled(flow>.01);splash.setEnabled(flow>.01);
      stream.scaling.x=stream.scaling.z=flow*(.94+.06*Math.sin(t*46));
      splash.scaling.setAll(flow*(1+.26*Math.sin(t*23)));
    });
  }
  function cabinLight(parent,zone){
    const x=zone.tx<zone.x?zone.left+.14:zone.right-.14;
    const switchBox=part(parent,'Light switch',x,zone.bottom+zone.eye*.83,zone.hi-.39,k=>{
      k.box(0,0,0,.3,.36,.08,iron);k.box(0,0,.04,.26,.32,.02,gold);
    });
    switchBox.rotation.y=x<zone.x?Math.PI/2:-Math.PI/2;
    const rocker=part(switchBox,'Lamp rocker',0,0,.07,k=>{
      k.box(0,0,0,.128,.213,.086,cream);
      k.box(0,.067,.048,.045,.02,.016,red);
    });
    bind(rocker,'lamp',()=>zone.dim?'Включить свет':'Погасить свет',()=>{
      zone.dim=!zone.dim;light(true,zone.dim,zone);
    });
    ticks.push(dt=>{rocker.rotation.x=approach(rocker.rotation.x,zone.dim?-.38:.38,dt*5)});
  }
  const deckRig=key==='coaster'?cargoRig(root):null;
  deckRig?.(0);
  function setup(zone,parent){
    if(zone.title==='Машины')engineRoom(parent,zone);
    else if(zone.outside&&deckRig)lever(parent,[-16.08,3.77],'derrick','Грузовые стрелы',t=>deckRig(t%13));
    else if(zone.title==='Трюм')lever(parent,consoleAt(zone),'hoist','Тельфер',t=>{power.hoistTime=-t});
    else if(zone.full)crane(parent);
    else if(zone.title==='Камбуз')galley(parent);
    else if(zone.title==='Мостик')helmStand();
    else if(!zone.outside)cabinLight(parent,zone);
  }
  return {
    enter(zone){
      active=zone;
      if(!actions.has(zone)){
        const parent=part(root,'Controls · '+zone.title,0,0,0);
        actions.set(zone,{parent,items:[]});
        setup(zone,parent);
      }
      for(const [z,{parent}] of actions)parent.setEnabled(z===zone);
      light(!zone.outside,zone.dim,zone);
    },
    get items(){return actions.get(active).items},
    update(dt){for(const tick of ticks)tick(dt)}
  };
}
