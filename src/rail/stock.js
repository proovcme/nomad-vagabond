import {kit,node,sign,consoleDesk,engine,ink,iron,red,sea,sand,gold,rust} from '../park/eastKit.js';
import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';
import {clamp,smooth} from './dispatch.js';

export function axleSet(root,positions,r=.46){
  const wheels=[];
  for(const x of positions){
    const axle=node(root,'Колёсная пара',x,r,0),k=kit(axle,'Бандажи');
    k.pipe([0,0,-1.23],[0,0,1.23],.077,ink);
    for(const z of [-1,1]){
      k.pipe([0,0,z*.92],[0,0,z*1.14],r,ink);
      k.pipe([0,0,z*.86],[0,0,z*.94],r+.044,iron);
      k.hoop(0,0,z*1.14,1.88*r,.05,iron,'z');
      k.pipe([0,0,z*1.14],[0,0,z*1.24],r*.33,rust);
      for(let j=0;j<5;j++){
        const a=Math.PI*j/5;
        k.bar([-r*.8*Math.sin(a),-r*.8*Math.cos(a),1.146*z],[r*.8*Math.sin(a),r*.8*Math.cos(a),1.146*z],.034,red);
      }
    }
    k.finish();wheels.push(axle);
  }
  return x=>{for(const a of wheels)a.rotation.z=-x/r};
}
export function instruments(root,x,y,z,sign=1,labels=['ХОД','ТОРМОЗ','ПУТЬ'],units){
  const stand=node(root,'Пост управления',x,y,z);stand.rotation.y=-sign*Math.PI/2;
  const panel=kit(stand,'Контроллер и приборы'),read=consoleDesk(panel,0,0,0,labels,units);
  panel.finish();const lever=node(stand,'Контроллер',.61,.71,.39),handle=kit(lever,'Рычаг');
  handle.pipe([0,0,0],[0,.32,0],.024,gold);handle.oval(0,.35,0,.117,.11,.11,red);handle.finish();
  return (v,stop,left,mode)=>{
    read(v,stop,left);lever.rotation.x=mode==='power'?-.67:mode==='brake'?.63:0;
  };
}

// A single, bidirectional interwar railcar. The shell opens towards +Z.
// Seats, luggage, grab rails, bogies and the engine stay on the same chassis.
export function autorail(parent,number=38,electric=false){
  const enamel=electric?'#145364':number===38?red:'#17625c';
  const root=node(parent,'Rapide des Îles · '+number),outside=node(root,'Съёмная стенка и крыша');
  const f=kit(root,'Кузов'),skin=kit(outside,'Каркас крыши'),wood=kit(root,'Салон','timber');
  const wheels=axleSet(root,[-8.26,-6.41,6.41,8.26]);
  f.rounded(0,.91,0,21.57,.31,2.84,ink);
  f.rounded(0,1.113,0,21.67,.11,2.89,rust);
  for(let i=0;i<5;i++)f.box(i*2-4,.65,0,1.77,.51,1.78,i%2?iron:ink);
  for(const d of [-1,1]){
    const wall=d>0?skin:f;
    for(const [x,w] of [[0,11.86],[-8.24,2.52],[8.24,2.52]]){
      wall.box(x,1.58,d*1.445,w,.96,.095,enamel);
      wall.box(x,2.11,d*1.445,w,.116,.105,gold);
      wall.box(x,3.396,d*1.445,w,.247,.111,sand);
      wall.box(x,1.31,d*1.501,w,.056,.031,sand);
    }
    for(let i=-5;i<=5;i++){
      wall.box(i*1.173,2.72,d*1.444,.089,1.14,.11,sand);
      if(i<5)wall.box(i*1.173+.585,3.07,d*1.444,1.13,.043,.095,ink);
    }
    for(const end of [-1,1]){
      const x=end*8.24;
      for(const j of [-1,0,1])wall.box(x+1.18*j,2.72,d*1.443,.105,1.21,.13,sand);
      f.box(end*7.36,.74,d*1.25,2.89,.217,.132,iron);
      for(let j=0;j<4;j++)f.box(end*7.34,.66-j*.043,d*1.31,.92-j*.09,.028,.09,ink);
      f.box(end*6.46,.84,d*1.5,1.18,.13,.46,iron);
      f.pipe([end*5.89,1.33,d*1.55],[end*5.89,2.69,d*1.55],.024,gold);
    }
    // Rounded nose bands and three-piece wraparound windscreens.
    for(let i=0;i<12;i++){
      const section=(j,h)=>[d*(9.48+1.33*Math.sin(j*Math.PI/12)),h,1.43*Math.cos(j*Math.PI/12)];
      for(let j=0;j<6;j++)f.bar(section(i,1.23+.151*j),section(i+1,1.23+.151*j),.079,enamel);
      f.bar(section(i,2.109),section(i+1,2.109),.066,sand);
      f.bar(section(i,3.39),section(i+1,3.39),.104,sand);
      if(i%3===0)f.bar(section(i,2.14),section(i,3.42),.052,sand);
    }
    for(const z of [-.79,.79]){
      f.pipe([d*10.24,1.65,z],[d*10.76,1.65,z],.18,ink);
      f.pipe([d*10.76,1.65,z],[d*10.81,1.65,z],.139,'#ffe89a');
      f.pipe([d*10.22,.96,z],[d*10.97,.96,z],.08,iron);
      f.pipe([d*10.91,.96,z],[d*11,.96,z],.17,ink);
    }
    f.box(d*10.74,.94,0,.87,.185,.21,ink);
    for(let j=0;j<6;j++)f.box(d*10.892,1.37+.101*j,0,.047,.05,.79,ink);
    f.pipe([-5.88,3.29,d*1.04],[5.88,3.29,d*1.04],.029,gold);
    wood.box(0,3.19,d*1.16,11.78,.06,.47,rust);
    for(let j=0;j<8;j++){
      const x=-4.89+1.39*j,s=j<4?-1:1;
      wood.rounded(x,1.61,d*.91,.94,.18,.89,j%2?'#307b72':'#275566');
      wood.box(x+s*.44,2.04,d*.91,.14,.95,.94,sea);
      wood.box(x+s*.44,2.47,d*.91,.144,.146,.72,sand);
      f.box(x,1.34,d*.91,.43,.38,.53,iron);
      f.pipe([x-.31,1.86,d*.451],[x+.31,1.86,d*.451],.033,gold);
      if(j%3===0)wood.box(x,3.34,d*1.16,.63,.24,.39,j?rust:ink);
    }
  }
  skin.rounded(0,3.57,0,21.74,.24,3.06,iron);
  skin.rounded(0,3.77,0,21.14,.22,2.69,sea);
  skin.rounded(0,3.891,0,20.74,.12,2.13,iron);
  if(electric){
    for(const z of [-1,1]){
      skin.box(0,1.44,z*1.516,11.86,.125,.043,'#c27a34');
      skin.pipe([-8.5,3.96,z*.57],[8.5,3.96,z*.57],.041,rust);
    }
    for(let i=0;i<14;i++)skin.box(-7.93+i*.21,4.075,0,.088,.29,1.44,iron);
  }else{
    skin.rounded(-6.64,4,0,3.42,.59,1.81,ink);
  for(let i=0;i<11;i++)skin.box(-7.93+i*.25,4.21,0,.079,.186,1.67,iron);
  }
  for(const x of [-4,-2,0,2,4,7.61])skin.oval(x,3.977,0,.43,.154,.42,sand);
  for(let i=0;i<6;i++)skin.oval(i*1.89-4.77,3.39,0,.434,.23,.429,'#ffd989');
  if(electric){
    for(const x of [-7.36,7.36]){
      f.pipe([x,.62,-.69],[x,.62,.69],.42,ink);
      for(let j=0;j<7;j++)f.hoop(x,.62,-.53+.17*j,.77,.072,rust,'z');
      f.box(x,.66,1.21,.84,.42,.14,sea);
    }
    for(let j=0;j<5;j++){
      f.box((j-2)*1.12,.53,0,1.04,.63,2.1,iron);
      for(let i=0;i<5;i++)f.box((j-2)*1.12,.32+i*.098,1.07,.83,.041,.046,ink);
    }
    for(let i=0;i<6;i++)f.pipe([-7.91+i*.176,1.28,-1.02],[-7.91+i*.176,2.09,-1.02],.068,gold);
  }else{
  const motor=node(root,'Тяговый дизель',-7.85,1.16,-.52);motor.scaling.setAll(.59);
  const m=kit(motor,'Блок и валы');engine(m,0,0,0,2.56);m.finish();
  }
  f.finish();wood.finish();skin.finish();
  sign(outside,'N O R D    •    '+number,0,1.712,1.52,3,.44);
  const leaves=[];
  for(const d of [-1,1])for(const z of [-1,1]){
    const leaf=node(z>0?outside:root,'Сдвижная дверь',6.46*d,0,z*1.416),k=kit(leaf,'Тамбур');
    k.box(0,1.71,0,1.01,1.159,.088,sea);k.box(0,2.73,0,.993,.982,.071,'#234958');
    k.box(0,3.31,0,1.014,.32,.107,sea);
    for(const s of [-1,1])k.box(s*.464,2.72,0,.067,1.14,.12,gold);
    k.box(.29,2.02,.079*z,.224,.059,.079,gold);k.finish();
    leaves.push({leaf,d,z});
  }
  const gauges=[1,-1].map(s=>electric?instruments(root,9.78*s,1.17,0,s,['ХОД','СЕТЬ','ТОК'],['×10 км/ч','×200 В','×10 А']):instruments(root,9.78*s,1.17,0,s));
  const people=node(root,'Пассажиры'),riders=[];
  for(let i=0;i<6;i++){
    const actor=buildGroundCrew(people,'Пассажир '+i,i%4,'traveller',{seated:i<4});
    if(i<4){
      actor.root.position.set([-4.89,-2.11,2.06,4.84][i],.94,i%2?.91:-.91);
      actor.root.rotation.y=i<2?Math.PI/2:-Math.PI/2;
    }
    riders.push(actor);
  }
  return {root,update(d,t,id,near){
    outside.setEnabled(id!=='expresscut');
    for(const {leaf,z,d:s} of leaves)leaf.position.x=s*(6.46+(z===(d.lane?1:-1)?1.04*d.doors:0));
    if(people.isEnabled(false)!==near)people.setEnabled(near);
    if(!near)return;
    for(const read of gauges){
      if(electric)read(d.speed*.036,d.volts/2000,d.amps/100,d.braking?'brake':d.mode);
      else read(d.speed/d.limit,d.stopping/230,d.remaining/1450,d.mode);
    }
    wheels(d.x-d.carriage);
    riders.forEach((a,i)=>{
      const isSeat=i<4,enter=i===4,active=isSeat?d.riders>i*4:d.at&&d.doors>.81&&!d.boarded&&(enter||d.riders>0);
      a.root.setEnabled(active);
      if(!active)return;
      if(!isSeat){
        const u=smooth((d.transfer||0)/3),q=enter?u:1-u;
        a.root.position.set(enter?6.46:-6.46,.51+.65*smooth((q-.51)*5),(-4.63+4.43*q)*(d.lane?-1:1));
        a.root.rotation.y=enter!==!!d.lane?0:Math.PI;
      }
      poseGroundCrew(a,t,isSeat?0:1,false);
    });
  }};
}
