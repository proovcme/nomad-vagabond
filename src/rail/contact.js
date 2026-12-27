import {node,kit,sign,iron,ink,sand,sea,gold,red,rust} from '../park/eastKit.js';
import {autorail} from './stock.js';
import {rolling} from './yard.js';
import {wagon} from './goodsStock.js';

export function trackway(line,len,stops){
  const count=Math.ceil(len/62)*2,span=len/count;
  for(let j=0;j<count;j+=2){
    const k=kit(line,'Электрифицированный пролёт'),start=j*span,u=start+span;
    k.box(u,-.58,-4,span*2,.24,12.41,iron);
    for(const z of [-8,0]){
      for(const s of [-1,1])k.box(u,-.077,z+s,2*span,.154,.151,'#aaa694');
      for(let i=0;i<60;i++)k.box(start+(i+.5)*span/30,-.31,z,.24,.31,3.55,'#664235');
    }
    for(const s of [-1,1]){
      const z=-4+6*s;
      for(const y of [-.65,-3.36])k.box(u,y,z,2*span,.24,.31,ink);
      for(let i=0;i<16;i++)k.bar([start+i*span/8,i%2?-.7:-3.33,z],[start+(i+1)*span/8,i%2?-3.33:-.7,z],.146,rust);
    }
    k.oval(u,-4.58,-4,11.3,4.14,10.22,sea);
    k.hoop(u,-4.81,-4,10.53,.187,gold,'y');
    for(let i=j;i<j+2;i++){
      const x=i*span;
      const wire=(t,rise=0)=>[x+t*span,5.86+rise,(i%2?-1:1)*.23*(1-2*t)];
      k.box(x,3.41,-3.1,.18,7.99,.23,ink);
      k.box(x,1.52,-3.39,.113,4.18,.18,iron);
      k.bar([x,7.23,-3.14],[x,7.23,.54],.084,iron);
      k.bar([x,4.5,-3.14],[x,7.18,-.34],.071,sea);
      k.bar([x,6.18,-1.69],wire(0),.043,iron);
      for(let n=0;n<5;n++)k.pipe([x,7.1-n*.125,0],[x,7.19-n*.125,0],.156,sand);
      k.bar(wire(0),wire(1),.027,'#bb6a38');
      for(let n=0;n<6;n++){
        const a=n/6,b=(n+1)/6;
        const upper=t=>wire(t,1.28-3.68*t*(1-t));
        k.bar(upper(a),upper(b),.028,iron);
        k.bar(wire(a),upper(a),.019,ink);
      }
      if(i===count/2){
        k.box(x,4.73,-3.1,.66,.79,.34,gold);
        k.bar(wire(0),wire(.04),.064,sand);
      }
    }
    k.finish();
  }
  for(const [i,s] of stops.entries()){
    const x=i?len-27:27,f=kit(line,'Платформа '+s.label);
    f.box(x,.02,3.67,49,1.21,4.04,'#937155');
    f.box(x,.67,1.9,49,.09,.38,gold);
    f.box(x,4.88,3.97,49,.27,4.88,sea);
    for(let j=-4;j<=4;j++)f.box(x+j*5.61,2.77,5.33,.16,4.29,.19,iron);
    const board=node(line,'Платформа',x,3.79,4.88);board.rotation.y=Math.PI;
    sign(board,s.label,0,0,0,6.38,1.08);
    f.box(x,-.34,8,7,.54,7,iron);
    // Link the return conductor to both rails, and the positive feeder
    // to the nearest catenary mast of this section.
    const pole=i?len-span:span;
    f.bar([x,5.9,10],[pole,7.32,-3.1],.067,rust);
    for(const z of [-1,1])f.bar([x,-.18,z],[x,-.28,7],.061,ink);
    f.box(x,-.31,-13.66,35,.61,7.48,ink);
    for(const d of [-1,1]){
      const q=x+3.8*d;
      f.pipe([q,.1,-14],[q,4.84,-14],2.96,d===1?rust:sea);
      for(const y of [.42,2.54,4.74])f.hoop(q,y,-14,5.93,.123,sand,'y');
      f.box(q,4.98,-14,.97,.31,.94,ink);
      f.pipe([q,1.04,-14],[q,1.04,-10.07],.11,gold);
      f.pipe([q,1.04,-10.07],[q,4.42,-10.07],.115,rust);
    }
    for(let m=0;m<2;m++){
      const z=m?-8:0,X=i?len-2:2;
      f.box(X,.71,z,.3,.38,3,red);
      for(const d of [-1,1])f.bar([X,.7,z+d],[X+(i?-1:1),0,z+d],.12,ink);
    }
    // A lower footbridge and a lift to the existing platform.
    const xEnd=i?len:0,yEnd=s.py-line.position.y+.54;
    f.box(x+13,yEnd*.5,4,3.1,1-yEnd,2.81,sea);
    for(let j=0;j<-yEnd;j+=1.3)f.box(x+13,-j,5.44,2.39,.15,.13,sand);
    for(const d of [-1,1]){
      f.bar([x+13+d,yEnd+.92,4],[xEnd+d,yEnd+.92,59],.071,gold);
      f.pipe([x+d,0,-12],[x+d,yEnd-2,-12],.13,rust);
      f.bar([x+d,yEnd-2,-12],[xEnd+d,yEnd-2,59],.137,rust);
    }
    for(let j=0;j<55;j++){
      const X=x+13+(xEnd-x-13)*(j+.5)/55;
      f.box(X,yEnd-.1,4.5+j,2.91,.198,1,iron);
      if(j%3===0)for(const d of [-1,1])f.box(X+d,yEnd+.43,j+4.5,.088,.98,.088,sea);
    }
    f.finish();
  }
}

function collector(root){
  const foot=node(root,'Ромбический токоприёмник',9,4.11,0),base=kit(foot,'Изоляторы');
  for(const z of [-.51,.51]){
    for(const x of [-.68,.68])for(let i=0;i<3;i++)base.pipe([x,-.28+i*.1,z],[x,-.196+i*.1,z],.131,rust);
    base.box(0,0,z,2,.093,.116,ink);
  }
  base.finish();
  const head=node(foot,'Контактная вставка'),shoe=kit(head,'Полоз');
  for(const x of [-.18,.18]){
    shoe.bar([x,0,-.96],[x,0,.96],.052,ink);
    for(const z of [-1,1])shoe.bar([x,0,.96*z],[x,-.21,1.24*z],.045,gold);
  }
  shoe.finish();
  const arms=[];
  for(const s of [-1,1]){
    const lower=node(foot,'Нижняя рама'),upper=node(head,'Верхняя рама');
    for(const part of [lower,upper]){
      const k=kit(part,'Шарнир');
      for(const z of [-.46,.46])k.bar([0,0,z],[s*1.29,0,z],.046,red);
      k.pipe([s*1.29,0,-.57],[s*1.29,0,.57],.075,iron);
      k.bar([0,0,-.46],[s*1.29,0,.46],.028,iron);k.finish();
    }
    arms.push({lower,upper,s});
  }
  return p=>{
    head.position.y=.24+1.458*p;
    for(const {lower,upper,s} of arms){
      lower.rotation.z=s*Math.asin(head.position.y/2.58);upper.rotation.z=-lower.rotation.z;
    }
  };
}

export function twoCar(parent,d){
  const root=node(parent,'Электросекция NORD Z'),cars=[autorail(root,'Z 41',true),autorail(root,'Z 42',true)];
  cars[0].root.position.x=11.36;cars[1].root.position.x=-11.36;
  const tie=kit(root,'Межвагонные соединения');
  tie.box(0,.92,0,2.21,.26,.38,ink);
  for(const z of [-1,1])tie.pipe([-1.71,1.12,z],[1.71,1.12,z],.084,red);
  tie.finish();
  const lift=collector(root),cab=node(root,'Головная кабина');
  d.limit=20;d.lane=1;d.carriage=0;
  return {root,cab,update(id,time,near){
    root.position.x=27+d.x;cab.rotation.y=d.dir<0?Math.PI:0;
    lift(d.panto);d.boarded=d.taken;d.transfer=d.dwell;
    for(const c of cars)c.update(d,time,id==='emucut'?'expresscut':'',near);
  }};
}

export function delivery(parent,d){
  const root=node(parent,'Наливной состав № 82',0,0,-8);
  const loco=rolling(root,true,'yard');
  const barrels=[811,812].map((id,i)=>{
    const tank=wagon(root,{type:'цистерна',id,home:0});
    tank.root.position.x=(i-.5)*7.6;
    const gauge=node(tank.root,'Поплавок',.57,2.12,1.35),f=kit(gauge,'Указатель');
    f.box(0,0,0,.19,.91,.12,i?red:sea);f.finish();
    sign(tank.root,i?'ESSENCE':'GAZOLE',0,1.76,1.42,1.89,.38);
    return {tank,gauge};
  });
  const drops=[];
  for(const s of [-1,1]){
    const arm=node(root,'Наливной стояк',3.8*s,4.42,-2.07),k=kit(arm,'Поворотный рукав');
    k.pipe([0,0,0],[0,0,2.07],.12,iron);
    k.pipe([0,0,2.07],[0,-.52,2.07],.103,rust);
    k.hoop(0,-.29,2.07,.26,.047,gold,'y');k.finish();drops.push(arm);
  }
  return {root,loco:loco.root,update(id){
    root.position.x=27+d.x;loco.place(d.x,0);loco.root.position.x=11.4;
    loco.link.setEnabled(true);loco.cover.setEnabled(id!=='oilcut');
    loco.read(d.speed/14,d.total/400,d.fuel/96,d.braked?'brake':d.speed?'power':'coast');
    for(const [j,{tank,gauge}] of barrels.entries()){
      tank.update(d.x,true,false,j?0:-1);
      const n=d.cargo[d.keys[j]]/200;
      gauge.scaling.y=Math.max(.006,n);gauge.position.y=2.12+.455*n;
      drops[j].setEnabled(d.phase!=='run'&&d.wait>0);
      drops[j].rotation.y=1.5*Math.max(0,1-d.wait/2);
    }
  }};
}
