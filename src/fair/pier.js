import {smooth} from '../rail/dispatch.js';
import {kit,node,sign,iron,ink,sand,sea,red,gold,rust} from '../park/eastKit.js';
import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';
import {shine} from '../under/town.js';
import {neighbours,locate,hubX,hubZ,seats,radius} from './day.js';

const tau=Math.PI*2,cream='#fff0c1',plank='#b27848',sage='#388a7b';
const sides=[-1,1];
function quay(root,owned){
  const g=kit(root,'Народная пристань','timber'),f=kit(root,'Клёпаные связи');
  g.box(-5,-.4,1,69,.8,38,plank);
  f.box(-5,-1.45,1,69,1.3,38,sea);
  // The west opening of the gallery lies at (-8.8, 3.1) in house coordinates.
  g.box(0,-.19,51.25,3.8,.38,62.5,plank);
  g.box(46.15,-.19,84.1,96.1,.38,3.2,plank);
  for(const s of sides){
    for(const cross of [false,true]){
      const at=(d,h)=>cross?[d,h,84.1+1.49*s]:[1.79*s,h,20+d];
      const length=cross?94.2:62.5;
      f.bar(at(cross&&s<0?1.79:0,1.1),at(length,1.1),.063,sand);
      f.bar(at(0,-.74),at(length,-.74),.29,iron);
      for(let i=0;i<length-2;i+=3){
        if(!cross||s>0||i>0)f.bar(at(i,0),at(i,1.1),.05,rust);
        f.bar(at(i,-.69),at(i+1.49,-3),.097,iron);
        f.bar(at(i+1.49,-3),at(i+3,-.69),.097,iron);
      }
    }
    for(let i=0;i<12;i++){
      const a=i*5.7-39,z=1+s*18.83;
      if(s>0&&a<2&&a+5.7>-2)continue;
      f.bar([a,1,z],[a+5.68,1,z],.061,cream);
      f.bar([a,0,z],[a,1,z],.079,ink);
    }
    for(const x of [-32,-5,22]){
      f.bar([x,-2,18*s],[x,-10,5*s],.41,ink);
      f.bar([x,-10,5*s],[x,-2,0],.31,iron);
    }
    f.rounded(-5,-10,5*s,63,4.76,7.3,ink);
    f.bar([-33,-12,5*s],[24,-12,5*s],.33,red);
    for(let i=0;i<8;i++){
      const x=-33+i*8;
      f.bar([x,-2,17*s],[x,-4,20*s],.23,iron);
      f.pipe([x,-4.18,20*s],[x,-3.88,20*s],1.07,sea);
      f.hoop(x,-4,20*s,6.45,.31,iron,'y');
    }
  }
  g.finish();f.finish();
  const rotors=[];
  for(const z of [-20,20])for(let x=-33;x<=23;x+=8){
    const n=node(root,'Подъёмный винт',x,-4,z),m=kit(n,'Винт');
    m.box(0,0,0,6,.086,.37,gold);m.box(0,0,0,.37,.09,6,sand);m.finish();rotors.push(n);
  }
  const shop=kit(root,'Рыбный ряд'),lamps=kit(root,'Гирлянды');
  for(let i=0;i<3;i++){
    const x=8+i*7.6,z=10-i*1.35;
    for(const a of sides)for(const d of sides)shop.pipe([x+a*3,0,z+d*1.6],[x+a*3,3.4,z+d*1.6],.085,sea);
    for(let j=0;j<13;j++){
      const a=x-3+j*.5,c=j%2?cream:[red,sea,gold][i];
      shop.box(a,3.4,z,.504,.18,4.74,c);shop.box(a,3.14,z+2.32,.48,.48,.11,c);
      lamps.oval(a,2.87,z+2.31,.119,.122,.119,cream);
    }
    shop.box(x,.46,z+1.22,5.86,.92,1.08,sage);
    shop.box(x,1,z+1.22,6.12,.18,1.31,sand);
    for(let j=0;j<16;j++)shop.oval(x-2.67+.35*j,1.17,z+1.27,.28,.21,.53,i?gold:iron);
    sign(root,['DOVER','POST','TICKETS'][i],x,2.64,z+2.39,4.2,.72);
  }
  for(const x of [-31,-2,21]){
    for(const z of [-16,17]){
      shop.pipe([x,0,z],[x,6.4,z],.094,iron);
      shop.oval(x,6.54,z,.44,.44,.44,gold);
    }
    const at=i=>[x,6.26-2*Math.sin(i*Math.PI/28),17-33*i/28];
    for(let i=0;i<28;i++){
      shop.bar(at(i),at(i+1),.027,ink);
      const [a,y,z]=at(i);lamps.oval(a,y-.15,z,.22,.33,.22,i%3?sand:gold);
    }
  }
  shop.finish();const lights=shine(lamps.finish(),'Электрическая гирлянда',4,2.08,.7,owned);
  return (t,power,near)=>{
    lights.emissiveColor.setAll(power?3.7:.17);
    if(near)for(const [i,n] of rotors.entries())n.rotation.y=t*(i%2?9:-9);
  };
}
function kitchen(root,views){
  const counter=node(root,'Кухня Западного мола',-10,0,9),g=kit(counter,'Печь и стойка');
  const cover=node(counter,'Кровля'),skin=kit(cover,'Павильон','quay');
  for(const s of sides){
    g.box(-2,.78,3.8*s,3.9,1.56,.31,rust);
    for(let i=0;i<6;i++)g.box(-2.87,.67,s*(2.34+i*.19),.54,1.17,.145,iron);
    for(const x of [-3.61,1.86])g.pipe([x,0,3.8*s],[x,3.64,3.8*s],.098,sea);
  }
  skin.box(-.8,3.66,0,6.81,.27,8.52,red);
  skin.box(-.8,3.91,0,7,.16,8.78,cream);
  g.box(-3.7,1.81,0,.21,3.64,7.92,cream);
  g.box(.91,.42,0,.92,.84,7.8,sea);
  g.box(.91,.9,0,1.34,.12,7.92,cream);
  for(let i=0;i<9;i++){
    g.pipe([1,.96,-3.27+i*.81],[1,1.08,-3.27+i*.81],.165,iron);
    g.pipe([1,1.085,-3.27+i*.81],[1,1.093,-3.27+i*.81],.13,gold);
  }
  g.box(-1.91,.54,0,2.08,1.08,2.9,ink);
  for(const s of sides){
    g.pipe([-1.89,1.09,s*.74],[-1.89,1.68,s*.74],.56,iron);
    g.hoop(-1.89,1.68,s*.74,1.14,.065,sand,'y');
    g.pipe([-1.89,1.681,s*.74],[-1.89,1.7,s*.74],.51,rust);
  }
  g.pipe([-2.77,.5,1.24],[-2.77,6.84,1.24],.245,iron);
  // A protected passage along the serving hatch, open at both ends.
  skin.box(3.43,3.54,0,3.32,.37,8.52,iron);
  for(const z of [-3.86,3.86])g.box(4.9,1.77,z,.21,3.54,.21,sea);
  const blind=node(cover,'Ставни'),shutters=kit(blind,'Секции');
  for(let i=0;i<17;i++)shutters.box(4.93,3.33-i*.196,0,.17,.185,7.63,iron);
  shutters.finish();
  g.finish();skin.finish();
  sign(counter,'SOUP',1.597,2.86,3.99,2.88,.62);
  views.soup=[counter,[-.6,1.38,.36],[4.64,2.61,2.9]];
  views.soupCut=[counter,[-1,1.26,0],[4.8,5.91,7.36]];
  const cook=buildGroundCrew(counter,'Мэри',2,'dispatch',{character:'leonie',features:{coat:'#f2dec1',hat:'wrap',hair:'#483333'}});
  cook.root.position.set(-.31,0,0);cook.root.rotation.y=1.56;
  return (s,mode,near)=>{
    const t=s.time;
    blind.setEnabled(s.blackout);
    cover.setEnabled(mode!=='soupCut'&&!(s.blackout&&mode==='localGuest'));
    cook.root.setEnabled(near);
    if(near)poseGroundCrew(cook,t,0,false,{beat:t%5,duration:4,lookDown:.4});
  };
}
function wheel(root,views,owned){
  const foot=node(root,'Колесо «Полярная звезда»',hubX,0,hubZ);
  const a=kit(foot,'Порталы'),gondolas=[];
  const hub=node(foot,'Ось',0,23,0),r=kit(hub,'Спицы и венец'),lit=kit(hub,'Бегущие огни');
  for(const s of sides){
    a.pipe([0,23,0],[0,23,5*s],.89,iron);
    for(const d of sides){
      const f=u=>[d*9*(1-u),23*u,s*(5.2-u)];
      a.bar(f(0),f(1),.46,sea);
      a.bar([d*11,0,s*5.2],f(1),.24,red);
      a.box(d*9.88,.44,s*5.2,3.95,.88,2.48,ink);
      for(let j=0;j<11;j++)a.bar(f(j/11),[d*11*(1-(j+1)/11),23*(j+1)/11,s*(5.2-(j+1)/11)],.119,gold);
    }
    r.pipe([0,0,2.9*s],[0,0,3.92*s],1.77,red);
    lit.hoop(0,0,3.96*s,3.6,.182,cream,'z');
    for(let i=0;i<72;i++){
      const pt=(j,q)=>[Math.sin(j*tau/72)*q,-Math.cos(j*tau/72)*q,3*s];
      for(const q of [18.78,radius])r.bar(pt(i,q),pt(i+1,q),.14,sea);
      r.bar(pt(i,i%2?18.78:radius),pt(i+1,i%2?radius:18.78),.071,gold);
      if(!(i%3))r.bar([0,0,3*s],pt(i,18.78),.068,iron);
      if(!(i%6))r.bar(pt(i,radius),pt(i,radius).map((v,j)=>j===2?0:v),.102,ink);
      const [x,y,z]=pt(i,19.92);lit.oval(x,y,z+s*.24,.34,.34,.32,i%3?cream:gold);
    }
  }
  a.finish();r.finish();const lamps=shine(lit.finish(),'Венец',4,2,1,owned);
  for(let i=0;i<seats;i++){
    const u=-tau*i/seats;
    const frame=node(hub,'Вагон '+(i+1),radius*Math.sin(u),-radius*Math.cos(u),0);
    const g=kit(frame,'Подвесная кабина'),colour=[red,sea,rust][i%3];
    g.box(0,-2.91,0,3.3,.19,4.47,iron);
    for(const s of sides){
      g.box(s*1.57,-2.36,0,.18,.89,4.23,colour);
      g.box(s*1.25,-2.42,0,.44,.19,3.8,plank);
      for(const d of sides){
        g.box(s*1.56,-1.69,d*2.08,.12,2.32,.14,cream);
        g.bar([s*1.52,-.53,d*2],[0,0,d*2],.067,iron);
      }
      g.box(s*1.55,-1.85,0,.17,.092,4.23,gold);
    }
    g.box(0,-.51,0,3.57,.14,4.56,colour);g.finish();gondolas.push(frame);
  }
  views.fair=[foot,[9,15,2],[60,36,81]];
  views.bigWheel=[foot,[0,20,0],[30,25,58]];
  views.gondola=[gondolas[0],[0,-2.62,-11],[0,-1.35,.91]];
  return {gondolas,update(s){
    hub.rotation.z=s.angle;
    for(const [i,g] of gondolas.entries())g.rotation.z=-s.angle+s.speed*.018*Math.sin(i+s.time*1.92);
    lamps.emissiveColor.setAll(s.live&&!s.blackout?3.8:.16);
  }};
}
export function promenade(root,views,owned){
  const deck=quay(root,owned),counter=kitchen(root,views),ride=wheel(root,views,owned);
  const actors=neighbours.map(([name,character],i)=>{
    const a=buildGroundCrew(root,name,i%4,'traveller',{character,features:{hat:['wrap','wool','beret','flat','beret','flat'][i]}});
    return a;
  });
  const point=node(root,'Попутчик');
  views.localGuest=[point,[0,1.06,0],[2.64,1.72,3.7]];
  return (s,id,visitor,eye)=>{
    const B=BABYLON,near=B.Vector3.DistanceSquared(eye,root.getAbsolutePosition())<85**2;
    deck(s.time,s.live&&!s.blackout,near);ride.update(s);counter(s,id,near||id==='soup'||id==='soupCut');
    for(const [i,p] of s.people.entries()){
      const a=actors[i],r=a.root,aboard=p.phase==='ride';
      const target=aboard?ride.gondolas[p.ride%seats]:root;
      if(r.parent!==target)r.parent=target;
      const v=locate(p);
      if(aboard){
        const q=smooth(p.time/1.1);
        r.position.set(.5*q,-3+.194*q,2.59*(1-q));
      }else r.position.set(v.x,0,v.z);
      r.rotation.y=aboard?Math.PI:v.yaw;
      if(i===visitor){point.parent=target;point.position.copyFrom(r.position)}
      const focus=id==='localGuest'&&i===visitor;
      const show=(focus||B.Vector3.DistanceSquared(eye,r.computeWorldMatrix(true).getTranslation())<49**2)&&(p.phase!=='home'||focus);
      r.setEnabled(show);
      if(show)poseGroundCrew(a,s.time,aboard&&p.time<1.1?1:Math.min(1,p.walk*.71),false,{travel:p.distance,lookDown:aboard?-.25:0,beat:focus?s.time%7:-1,duration:3.3});
    }
  };
}
