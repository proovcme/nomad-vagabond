import {kit,node,consoleDesk,hull,rail,iron,sand,sea,red,gold,rust} from '../park/eastKit.js';
import {installLiftPropellers} from '../props/liftPropellers.js';
import {shine} from '../under/town.js';
import {autorail} from '../rail/stock.js';
import {steam} from './steam.js';
import {ease} from './run.js';
const ink='#102838',petrol='#065256',brass='#cd9146',light='#fff8e4',slate='#344358',cream='#efd3a1';
const sides=[-1,1],pi=Math.PI;
const glow=(f,owned)=>shine(f.finish(),'Жёлтый свет',1.8,1.21,.68,owned);

function chassis(g,l,i){
  g.box(0,-1.1,0,100,2.2,38,slate);
  g.rounded(0,-8,0,98,4,29,ink);
  g.rounded(0,-10,0,88,1.5,26,rust);
  g.rounded(0,-11,0,74,1.5,18,iron);
  if(i<4)g.box(-53,-4,0,11,3,7,ink);
  for(const s of sides){
    for(const y of [-.6,-7.2])g.box(0,y,s*18.97,100,.46,.54,brass);
    for(let n=0;n<16;n++){
      const x=-49+6.125*n;
      g.bar([x,-1,18*s],[x+6.125,-7,18*s],.42,sea);
      g.bar([x,-7,18*s],[x+6.125,-1,18*s],.28,iron);
      l.box(x,-1.51,s*19.06,2.6,.37,.19,light);
    }
    for(const x of [-35,0,35]){
      g.hoop(x,-5.7,s*31,24,1.3,petrol,'y');
      g.hoop(x,-5.1,s*31,24,.29,brass,'y');
      for(const d of sides)g.bar([x+d*8,-2,18*s],[x+d*11,-5.7,26*s],.44,brass);
    }
    if(i!==2||s<0)rail(g,0,0,s*18.8,99);
  }
}

function engine(root,g,l,views){
  hull(g,[[-47,9,.1,.1],[-45,11,11,11],[-33,12,12,12],[26,12,12,12],[39,12,11,11],[46,12,8,8],[50,12,4,4],[51,12,.1,.1]],petrol);
  g.rounded(0,2,0,102,5,32,ink);
  for(let x=-28;x<=32;x+=6)g.hoop(x,12,0,24.1,.48,brass);
  for(const s of sides){
    for(let j=0;j<3;j++){
      const y=5.1+1.23*j;
      g.box(-2,y,14*s,83-6*j,.6,1,j===1?red:cream);
      g.bar([39.5-3*j,y,14*s],[51,10+1.2*j,2*s],.33,cream);
    }
    g.box(-1,4,14*s,88,.56,2,red);
    for(let x=-39;x<40;x+=4)g.box(x,6,s*13.53,.39,4,1,iron);
    g.pipe([-37,14,s*12],[34,14,s*12],.55,brass);
    for(const x of [-32,-8,16,34])g.pipe([x,14,12*s],[x,1,s*14],.55,brass);
    l.pipe([42,7,s*9],[46,7,s*9],1.3,light);
    g.hoop(46,7,9*s,2.64,.35,brass);
  }
  g.pipe([47,12,0],[52,12,0],4.7,ink);
  for(const r of [4,7,9])g.hoop(52,12,0,r,.5,brass);
  l.pipe([52,12,0],[52.6,12,0],1.9,light);
  for(let j=0;j<13;j++){
    const z=(j-6)*1.58;
    g.bar([47,2,z],[52,-4,z*1.35],.38,brass);
  }
  g.box(52,-4,0,1.1,1.2,28,red);
  for(const x of [10,29]){
    g.pipe([x,22,0],[x,31,0],3.7,ink);
    g.pipe([x,29,0],[x,31,0],4.6,brass);
    g.pipe([x,31,0],[x,31.2,0],3.9,ink);
  }
  for(const x of [-16,-4])g.oval(x,23,0,8,9,8,brass);
  g.box(-36,13,0,23,25,29,petrol);
  g.rounded(-36,26,0,28,2,27,ink);
  for(const s of sides){
    for(let j=0;j<5;j++)l.box(-44+j*4,20,14.55*s,2.9,5,.3,cream);
    g.box(-36,16,14.6*s,23,.44,.55,brass);
  }
  // Forward lookout ahead of both chimneys.
  const cab=node(root,'Выносная рубка',39,22,0);
  cab.rotation.y=-pi/2;
  const f=kit(cab,'Машинный телеграф'),read=consoleDesk(f,0,0,-1,['ХОД','ТЯГА','СЦЕП']);
  f.box(0,-.55,0,8,1.1,8,ink);f.box(0,3.8,0,8.7,.64,8.7,petrol);
  for(const s of sides){
    f.box(0,.37,3.86*s,8,.74,.28,sea);f.box(3.86*s,.37,0,.28,.74,8,sea);
    for(const x of [-3.88,-1.56,1.56,3.88])f.pipe([x,.72,s*3.86],[x,3.5,s*3.86],.073,brass);
    f.pipe([-3.95,.8,3.86*s],[3.95,.8,3.86*s],.082,gold);
  }
  f.finish();
  views.cityCab=[cab,[0,-.04,-4],[0,1.78,1.12]];
  views.cityEngine=[root,[0,3,0],[97,36,95]];
  const wheels=[];
  for(const x of [-30,-15,0,15,30]){
    const hub=node(root,'Маховик',x,-.4,0),wheel=kit(hub,'Спицы');
    for(const s of sides){
      const z=19.6*s;
      wheel.hoop(0,0,z,13,1.2,red,'z');wheel.hoop(0,0,z,14,.47,cream,'z');
      for(let j=0;j<10;j++){
        const a=j*pi/10,u=6.4*Math.cos(a),v=6.4*Math.sin(a);
        wheel.bar([-u,-v,z],[u,v,z],.26,brass);
      }
      wheel.pipe([0,0,19*s],[0,0,20.2*s],1.7,red);
      wheel.pipe([4,0,19*s],[4,0,21*s],.9,ink);
    }
    wheel.finish();wheels.push(hub);
  }
  const rods=node(root,'Спарники'),rod=kit(rods,'Шатуны');
  for(const s of sides)rod.box(0,0,s*21,63,1.1,.74,sand);
  rod.finish();
  return s=>{
    const a=-s.distance/7;
    wheels.forEach(w=>w.rotation.z=a);rods.position.set(4*Math.cos(a),4*Math.sin(a)-.4,0);
    read(s.speed/26,s.regulator/26,s.capture);
  };
}

function houses(g,l,seed){
  const stucco=[cream,'#bf6245','#c7925c','#d6b99b','#83a299','#dec693'];
  for(const s of sides)for(let j=0;j<8;j++){
    const x=-42+12*j,z=s*9.5,t=(j*7+seed+(s+1)*2)%6,h=12+3*(t%4);
    g.box(x,h/2,z,11.9,h,11,stucco[t]);
    g.box(x,h+.37,z,12,.79,11.86,sand);
    g.box(x,h+2,z,11.91,3,10.5,slate);
    g.box(x,h+3.68,z,11.86,.8,7.9,ink);
    g.box(x+3,h+4.83,z+1,1.17,3.2,1.33,rust);
    for(const y of [3.4,h-3])g.box(x,y,z,12,.39,11.74,cream);
    for(let a=-4;a<=4;a+=2.66){
      for(let y=1.6;y<h;y+=3){
        const lit=(Math.round(a*2)+y*10+t)%5<2;
        (lit?l:g).box(x+a,y,15*s,1.36,2.04,.17,lit?light:ink);
      }
      g.box(x+a,h+1.6,14.77*s,1.52,2.02,.92,sand);
      g.box(x+a,h+1.6,15.3*s,1.1,1.4,.15,ink);
    }
    if(t%2){
      g.box(x,3.61,15.92*s,11.8,.29,2.3,slate);
      rail(g,x,3.7,17*s,11.7);
    }
    if(t===3||t===0){
      g.pipe([x,h,z],[x,h+7,z],5.86,cream);
      g.oval(x,h+7,z,12.7,13,12.7,sea);
      g.pipe([x,h+9,z],[x,h+18,z],.29,brass);
      g.oval(x,h+16,z,1.5,1.5,1.5,gold);
    }
  }
}
function factory(g,l){
  for(const x of [-32,-16,0,16,32]){
    g.box(x,6,0,15.86,12,31,'#964536');
    for(const s of sides){
      g.bar([x-8,12,15*s],[x,17,15*s],.48,slate);
      g.bar([x,17,15*s],[x+8,12,15*s],.48,slate);
      for(let j=-5;j<=5;j+=2.5)l.box(x+j,7,15.57*s,1.77,6,.22,cream);
    }
    g.box(x,13,0,14,2,30,slate);
    if(x===0)continue;
    const h=Math.abs(x)===16?47:32;
    g.pipe([x,12,0],[x,h,0],2.96,rust);
    for(let y=18;y<h-2;y+=8)g.pipe([x,y,0],[x,y+2,0],3.05,sand);
    g.pipe([x,h-1,0],[x,h,0],3.47,ink);
  }
}

// A brass orrery unfolds above the station when the two clocks agree.
function orrery(root,g,owned){
  const mount=node(root,'Небесный глобус',0,54,0);
  for(const d of sides){
    g.bar([18*d,50,0],[0,55,0],.57,brass);
    g.pipe([18*d,47,0],[0,54,0],.38,cream);
  }
  const rings=[];
  for(let i=0;i<3;i++){
    const n=node(mount,'Орбита'),k=kit(n,'Зодиак'),r=17-3*i;
    k.hoop(0,0,0,r*2,.68,brass,'y');
    k.hoop(0,.71,0,r*2,.22,cream,'y');
    for(let j=0;j<24;j++){
      const a=pi*j/12;
      k.bar([(r-.73)*Math.sin(a),0,(r-.73)*Math.cos(a)],[(r+.73)*Math.sin(a),0,(r+.73)*Math.cos(a)],.16,sand);
    }
    k.oval(r,0,0,3.8,3.8,3.8,[red,sea,sand][i]);k.finish();rings.push(n);
  }
  const lamp=kit(mount,'Солнечная лампа');
  lamp.oval(0,0,0,8,8,8,light);glow(lamp,owned);
  return s=>{
    const f=ease(s.open);
    mount.position.y=54+11*f;
    rings.forEach((n,i)=>{
      n.rotation.y=s.age*(i%2?-.25:.16)+i*2;
      n.rotation.z=.09*i+f*(1.46-i*.49);
    });
  };
}

function station(root,g,l,views,owned){
  const globe=orrery(root,g,owned);
  // A counterweighted clock lifts clear of the transverse travelling table.
  for(const s of sides){
    const x=34*s;
    for(let j=0;j<4;j++){
      const w=30-j*5,h=30+5*j;
      g.box(x,h/2,0,w,h,w,petrol);
      for(let k=-2;k<=2;k++){
        g.box(x+k*w/5.3,h/2,w/2+.24,.85,h+1,.63,brass);
        l.box(x+k*w/5.3+1,h/2,w/2+.07,.66,h-4,.27,light);
      }
      g.box(x,h,0,w+.8,.92,w+.8,cream);
    }
    g.pipe([x,43,0],[x,62,0],.48,brass);
    l.oval(x,62,0,1.8,1.8,1.8,light);
    for(let i=0;i<6;i++)g.box(18*s,27,i*5-11,.85,54,1.16,gold);
    for(let i=0;i<4;i++){
      const X=s*(49.1-i*2.5);
      for(let j=0;j<7;j++){
        g.box(X,4*j+2+i*5,0,.4,2.4,28-i*5,ink);
        for(let z=-12+i*2.5;z<=12-i*2.5;z+=3)l.box(X+s*.26,4*j+2+i*5,z,.16,2,1.8,sand);
      }
    }
    g.pipe([s*16,0,16],[s*16,55,16],.65,brass);
    for(let y=1;y<54;y+=3)g.box(s*16,y,16,2,.56,1.42,ink);
    g.box(10*s,.11,4,1,.22,31,iron);
  }
  g.box(0,21,-12,39,42,3,ink);
  for(let i=-16;i<=16;i+=2){
    l.box(i,15,-10.4,.74,27,.3,sand);
    g.box(i,16,0,.26,.45,24,brass);
  }
  for(const y of [10,29,39,44,49])g.box(0,y,-.4,39,1.4,29,slate);
  const clock=node(root,'Часы Моро',0,17,17);
  const face=kit(clock,'Планетарий'),dial=kit(clock,'Эмалевая шкала');
  face.pipe([0,0,-1.7],[0,0,0],15.7,ink);
  for(const r of [5,9,10,14,15.7])face.hoop(0,0,.33,2*r,r>14?.89:.32,brass,'z');
  dial.hoop(0,0,.3,27.2,.36,light,'z');
  for(let i=0;i<60;i++){
    const a=pi*i/30,point=(r,z=.54)=>[r*Math.sin(a),r*Math.cos(a),z];
    dial.bar(point(i%5?12.4:10.47),point(13.45),i%5?.101:.36,light);
    if(!(i%5)){
      face.oval(...point(14.86),.92,.92,.78,gold);
      face.bar(point(4.95),point(9),.094,brass);
    }
  }
  for(let i=0;i<12;i++){
    const a=pi*i/6;
    for(const d of sides)face.bar([0,0,.2],[3.6*Math.sin(a+d*.1),3.6*Math.cos(a+d*.1),.2],.22,gold);
    face.oval(7*Math.sin(a),7*Math.cos(a),.25,i%3?.64:1.55,i%3?.64:1.55,.47,sand);
  }
  face.finish();glow(dial,owned);
  const hands=[8,12].map((r,i)=>{
    const hand=node(clock,'Стрелка',0,0,1.1+i*.7),p=kit(hand,'Противовес');
    p.box(0,(r-3)/2,0,i?.4:.9,r+3,.31,light);
    p.hoop(0,-3,0,2,.34,cream,'z');p.oval(0,0,.21,1.54,1.54,.59,light);
    glow(p,owned);return hand;
  });
  const lamp=node(root,'Разрешение входа',0,9,14),row=kit(lamp,'Путь свободен');
  for(let j=-5;j<=5;j++)row.oval(j*2.7,0,0,.9,.9,.9,'#73ffe6');
  shine(row.finish(),'Семафор',.64,2,1.6,owned);
  views.cityGlobe=[root,[0,60,0],[31,78,43]];
  views.cityClock=[root,[0,11,11],[6,19,89]];
  views.cityDock=[root,[0,8,21],[33,19,81]];
  return s=>{
    globe(s);
    clock.position.y=17+15*ease(s.capture*2);
    hands[0].rotation.z=-pi/6*(11+s.dial/60);
    hands[1].rotation.z=-pi/30*s.dial;
    lamp.setEnabled(s.ready||s.docked);
  };
}

function mail(root,views,owned){
  const shuttle=node(root,'Почтовый № 6'),car=autorail(shuttle);
  const g=kit(shuttle,'Летучая тележка'),l=kit(shuttle,'Габариты');
  g.rounded(0,-.55,0,24,1,5,petrol);
  for(const d of sides){
    g.box(0,-.04,d,23,.12,.19,iron);
    g.box(0,-.32,2.51*d,18,.26,.12,brass);
    for(const x of [-7,7]){
      g.hoop(x,-.56,d*5.7,6.35,.24,brass,'y');
      l.oval(x,-.55,d*8.94,.39,.39,.39,light);
    }
  }
  const m=g.finish().material;glow(l,owned);
  installLiftPropellers(shuttle,[-7,7].map(x=>({x,y:-.54,offset:5.7,radius:3,anchorY:-.48,anchorZ:2})),{blade:m,mount:m});
  views.sixCut=[shuttle,[0,1.75,0],[4,6,16]];
  views.sixSeat=[shuttle,[3.5,2.6,-7],[.06,2.72,.05]];
  views.sixFlight=[shuttle,[0,0,0],[22,10,27]];
  return {shuttle,update(s,id){
    const at=s.docked&&!s.route;
    car.update({speed:s.speed,limit:26,x:s.distance,mode:'power',riders:8,at,doors:at?1:0,boarded:true,remaining:0,stopping:0},s.age,id==='sixCut'?'expresscut':'',id.startsWith('six'));
  }};
}
export function city(root,views,owned){
  const tick=[];
  const cars=Array.from({length:5},(_,i)=>{
    const c=node(root,['Паровоз','Верхний город','Вокзал','Рабочая слобода','ТЭЦ'][i]);
    const g=kit(c,'Фермы и кварталы'),l=kit(c,'Огни города');
    chassis(g,l,i);
    if(!i)tick.push(engine(c,g,l,views));
    else if(i===2)tick.push(station(c,g,l,views,owned));
    else if(i===4)factory(g,l);
    else houses(g,l,i);
    const m=g.finish().material;glow(l,owned);
    installLiftPropellers(c,[-35,0,35].map(x=>({x,y:-5.7,offset:31,radius:11.5,anchorY:-4,anchorZ:17})),{blade:m,mount:m},{cowled:true});
    return c;
  });
  views.midnight=[cars[2],[62,0,0],[323,100,294]];
  views.cityRoof=[cars[1],[-6,14,6],[66,51,62]];
  const coach=mail(root,views,owned),smoke=steam(cars);
  return {cars,shuttle:coach.shuttle,update(s,id,dt){smoke(dt);tick.forEach(f=>f(s));coach.update(s,id)}};
}
