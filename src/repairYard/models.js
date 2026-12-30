import {gangway} from './walkway.js';
import {kit,node,rail,engine,sign,consoleDesk,ink,iron,red,sand,gold,sea,rust} from '../park/eastKit.js';
import {batch,slope} from '../rotorWorks/architecture.js';
import {handwheel} from '../rotorWorks/instruments.js';
import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';

const sides=[-1,1], ivory='#e0cba3', steel='#77939b', oxide='#834f3b';
const tau=2*Math.PI;
const built=p=>p.hp!==null&&p.hp>0;
const set=(root,enabled)=>{if(root.isEnabled(false)!==enabled)root.setEnabled(enabled)};

function fragments(parent,name,count,fill){
  const pieces=Array.from({length:count},(_,i)=>{
    const part=node(parent,name+' '+(i+1)),f=kit(part,name);
    fill(f,i);f.finish();
    return part;
  });
  return (origin,fall,now,live,retain)=>{
    const age=fall===null?0:Math.max(0,now-fall);
    const t=Math.min(1.7,age*.35);
    pieces.forEach((piece,i)=>{
      const visible=fall!==null&&live&&(retain||age<9);
      set(piece,visible);
      if(!visible)return;
      const direction=(i+1)*2.39996,spread=(i+1)*.33;
      piece.position.set(origin[0]+Math.cos(direction)*spread*t,retain?Math.max(.31,origin[1]-5.1*t*t):origin[1]-11*t*t,origin[2]+Math.sin(direction)*spread*t);
      piece.rotation.set(t*(i%3+1)*.8,t*Math.cos(direction)*2,t*Math.sin(direction)*1.25);
    });
  };
}

function scar(f,x,y,z,width,height,seed=1){
  f.box(x,y,z,width,height,.03,oxide);
  for(let i=0;i<8;i++){
    const u=x-width*.45+i*width*.129,h=height*(.26+.26*Math.sin(i*9.31+seed));
    f.box(u,y-height*.45-h/2,z+.02,.034+i%3*.037,.25+h,.021,'#a95934');
  }
  for(const a of [-.42,.42])for(const b of [-.35,.35])f.oval(x+a*width,y+b*height,z+.028,.08,.08,.056,steel);
}

export function pier(parent){
  const f=kit(parent,'Кессоны ремонтного мола','quay'),d=kit(parent,'Пути и ограждения');
  f.box(0,-1.7,0,66,3.4,39,'#9b876d');
  // Outboard slip. Leave the supply line, pump house and main gantry clear.
  d.box(-59,-.34,10,52,.68,6.6,iron);
  for(const z of [7,13]){
    d.bar([-33,-3,z],[-85,-3,z],.41,ink);
    for(let i=0;i<13;i++){
      const x=-33-i*4;
      d.bar([x,-.65,z],[x-2,-3,z],.26,gold);
      d.bar([x-2,-3,z],[x-4,-.65,z],.26,iron);
      if(z===7||x<-70||x>-63)rail(d,x-2,0,z,4);
    }
    d.bar([-33,-5,z],[-62,-.69,z],.57,iron);
  }
  for(const x of [-83,-56]){
    d.pipe([x,0,11],[x,1.3,11],.36,red);
    d.pipe([x,1.26,11],[x,1.46,11],.48,sand);
    d.bar([x,0,7.5],[x,6.7,7.5],.17,ink);
    d.oval(x,6.8,7.5,.51,.51,.51,gold);
  }
  d.box(-69.5,4.87,7.5,27.5,1.62,.21,ink);
  sign(parent,'АВАРИЙНЫЙ СТАПЕЛЬ   /   Б-12',-69.5,4.87,7.62,24,1.37);
  f.box(31,-.92,-3,15,1.84,8,'#796b58');
  f.box(9,-4.75,0,48,3.8,31,'#827664');
  for(const side of sides){
    d.box(0,-1.07,side*19.48,66.1,1.44,.24,ink);
    for(let i=-5;i<=5;i++){
      const x=6*i;
      f.box(x,-2.62,side*18.6,1.4,5.24,2.1,ivory);
      d.bar([x,-1.8,side*18.25],[x+5.61,-6.02,side*8.6],.174,steel);
      d.box(x,-.77,side*19.7,.76,1.54,.26,i%2?red:sea);
    }
  }
  for(let i=-10;i<=10;i++)d.box(i*2.9,.023,7.53,1.45,.046,.09,i%2?gold:ivory);
  for(const z of [12,15.2]){
    d.box(0,.067,z,60,.134,.15,ink);
    d.box(0,.136,z,60,.032,.144,steel);
    for(let x=-28;x<28;x+=1.17)f.box(x,.044,z,.24,.084,1,rust);
  }
  for(const x of [-25,-16,16,25]){
    d.pipe([x,0,17.4],[x,.69,17.4],.216,ink);
    d.pipe([x,.66,17.4],[x,.77,17.4],.27,gold);
    for(let k=0;k<6;k++)d.hoop(x,.18+k*.075,17.4,.57,.073,'#b38b55','y');
  }
  rail(d,-14.85,0,-18.96,34.3);rail(d,19.35,0,-18.96,25.3);rail(d,(-32+gangway.x-1)/2,0,19.29,32+gangway.x-1);
  rail(d,(32+gangway.x+1)/2,0,19.29,32-gangway.x-1);
  for(const x of [gangway.x-1,gangway.x+1]){
    d.box(x,.57,19.28,.22,1.14,.22,red);
    d.box(x,1.095,19.28,.29,.12,.29,ivory);
  }
  d.box(-23,4.27,8.5,10.76,1.2,.11,ink);
  for(const x of [-28,-18])d.box(x,2.13,8.51,.18,4.35,.22,iron);
  sign(parent,'ПОРТ-АВАЛ   /   РЕМОНТНЫЙ МОЛ',-23,4.31,8.575,10.59,1.05);
  for(const x of [-17,0,19]){
    d.pipe([x,.03,9.12],[x,4.73,9.12],.082,iron);
    d.bar([x,4.03,9.12],[x-.73,4.53,8.28],.059,steel);
    d.oval(x-.73,4.52,8.28,.6,.21,.6,ink);
    d.oval(x-.73,4.43,8.28,.49,.11,.48,gold);
  }
  f.finish();d.finish();
}
export function gantry(parent){
  const f=kit(parent,'Кран ремонтного мола');
  for(const z of [10.5,16.9]){
    for(const x of [19.4,24.6]){
      f.box(x,7.2,z,.33,14.4,.39,iron);f.box(x,.33,z,.8,.66,.85,ink);
      for(let y=.8;y<13;y+=2.9)f.box(x,y,z,.51,.28,.54,gold);
    }
    for(let y=1;y<12.5;y+=2.8){
      f.bar([19.4,y,z],[24.6,y+2.8,z],.085,sea);
      f.bar([24.6,y,z],[19.4,y+2.8,z],.085,sea);
    }
    f.box(22,14.35,z,6.12,.64,.65,gold);
  }
  for(const x of [20.82,23.18]){
    f.box(x,14.56,20.2,.37,.45,27,ink);f.box(x,16.21,20.2,.38,.32,27,gold);
    for(let j=0;j<14;j++)f.bar([x,14.59,7.5+j*1.82],[x,16.15,8.41+j*1.82],.094,iron);
  }
  f.box(25.26,12.12,12,2.16,2.25,2.31,sea);
  f.box(25.26,12.54,13.18,1.65,.91,.08,'#a3bcc0');
  f.box(25.26,13.32,12,2.31,.16,2.44,ink);
  f.finish();
  const carriage=node(parent,'Крановая тележка',22,14.8,13),t=kit(carriage,'Лебёдка');
  t.box(0,0,0,2.7,.35,1.36,red);
  t.pipe([-.84,.41,0],[.84,.41,0],.49,sea);
  for(let i=0;i<8;i++)t.hoop(-.43+i*.126,.42,0,.99,.065,ink);
  t.finish();
  const lift=node(carriage,'Захват',0,-11.2,0),b=kit(lift,'Траверса');
  b.box(0,0,0,2.7,.26,.45,gold);
  for(const x of [-1,1]){
    b.hoop(x,-.21,0,.43,.089,red,'z');
    b.bar([x,-.32,0],[x*1.3,-1.6,0],.034,steel);
  }
  b.finish();
  const load=node(lift,'Пакет листов',0,-1.73,0),pack=kit(load,'Траверса с металлом');
  for(let i=0;i<5;i++)pack.box(0,i*.085,0,3.8,.076,1.98,i%2?steel:oxide);
  for(const x of [-1.17,1.17])pack.box(x,.201,0,.112,.44,2.025,ink);
  pack.finish();
  const cable=node(carriage,'Ходовой трос'),line=kit(cable,'Тросы');
  for(const x of [-1,1])line.pipe([x,0,0],[x,-11.2,0],.038,ink);
  line.finish();
  return state=>{
    const job=state.ship.job||state.house.job,v=state.voyage;
    const lifting=state.shipAtYard&&(v.kits||v.drums);
    const liftPhase=((state.time-v.docked)%3)/3;
    const q=lifting?liftPhase:job?job.done/job.duration:0;
    set(load,Boolean(job||lifting));
    carriage.position.z=lifting?27-13*q:state.ship.job?14+14*q:12.9;
    lift.position.y=job||lifting?-10.7+3.1*Math.sin(q*Math.PI):-3;
    cable.scaling.y=-lift.position.y/11.2;
  };
}

export function pumpHouse(parent){
  const home=node(parent,'Насосная',-11,0,-7),foundation=kit(home,'Цоколь','quay');
  foundation.box(0,.24,0,24,.48,18,'#867b6c');
  for(let i=-8;i<=8;i++)foundation.box(i*1.3,.492,0,.024,.021,17.6,'#635d53');
  for(let i=0;i<4;i++)foundation.box(0,.07+i*.043,9.72-i*.24,4.85,.13+i*.08,.31,ivory);
  foundation.finish();

  const frame=node(home,'Каркас цеха'),p=kit(frame,'Заклёпанные стойки и фермы');
  for(const x of [-11.4,-5.7,0,5.7,11.4]){
    for(const s of sides){
      const z=s*8.36;
      p.box(x,4.46,z,.34,8.01,.36,sea);p.box(x,.58,z,.75,.19,.77,ink);
      for(let j=0;j<3;j++){
        p.box(x,1.2+j*2.92,z,.49,.19,.49,steel);
        for(const a of sides)p.oval(x+.209*a,1.2+j*2.92,z+.252,.09,.09,.062,gold);
      }
      p.bar([x,8.29,z],[x,10.36,0],.145,iron);
      for(let j=0;j<4;j++)p.bar([x,8.25,s*j*2.09],[x,10.32-j*.51,s*j*2.09],.063,steel);
    }
    p.box(x,8.25,0,.29,.43,17.04,ink);
  }
  for(const s of sides){
    p.box(0,7.95,s*8.31,23,.39,.45,ink);p.box(0,8.17,s*8.32,23,.09,.52,gold);
    p.bar([-11.4,1,s*8.46],[-5.7,7.83,s*8.46],.064,iron);
    p.bar([11.4,1,s*8.46],[5.7,7.83,s*8.46],.064,iron);
  }
  p.finish();
  const near=node(home,'Съёмная стена'),far=node(home,'Дальние стены');
  for(const [wall,front] of [[near,true],[far,false]]){
    const b=batch(wall,'Кирпичные простенки','brick'),s=kit(wall,'Тяги и перемычки'),g=kit(wall,'Шпроссы и остекление','glass');
    const z=front?8.72:-8.72;
    for(const d of sides){
      b.box(d*7.24,1.78,z,9.25,2.6,.47,'#ba7455');b.box(d*7.23,7.56,z,9.62,1.24,.49,'#b86d4f');
      g.box(d*7.23,5.06,z,9.31,3.76,.13,'#a5c2c7');
      for(let j=0;j<8;j++)s.box(d*7.23-4.45+j*1.26,5.1,z,.133,4.04,.39,ink);
      for(const y of [3.13,4.76,6.93,8.09])s.box(d*7.24,y,z,9.62,.175,.61,ivory);
      for(const x of [d*2.64,d*7.85,d*11.74])b.box(x,4.35,z,.51,7.76,.77,'#c48561');
    }
    b.box(0,6.44,z,5.31,3.31,.53,'#bf7b55');s.box(0,4.93,z,6.21,.36,.78,ink);
    if(!front){
      for(const x of [-11.74,11.74]){
        b.box(x,4.25,0,.43,7.54,17.31,'#ac654d');
        for(const y of [1.01,4.23,7.87])s.box(x,y,0,.57,.18,17.3,sand);
      }
    }else{
      s.box(0,6.61,z+.285,8.13,1.01,.16,ink);
      sign(wall,'НАСОСНАЯ   №  2',0,6.62,z+.38,7.76,.86);
    }
    b.finish();s.finish();g.finish();
  }
  const roof=node(home,'Листы кровли'),torn=node(home,'Пролом в крыше');
  const panels=[];
  for(const [n,broken] of [[roof,false],[torn,true]]){
    const f=kit(n,'Кровельные листы');
    for(let i=0;i<12;i++){
      const x=-11.48+i*2.08;
      for(const s of sides){
        if(broken&&s>0&&i>=4&&i<=8){
          slope(f,[x,8.19,s*8.92],[x,9.1,s*5.15],2.08,.14,oxide);
          continue;
        }
        const inner=i>=2&&i<=9?1.13:0;
        slope(f,[x,8.18,s*9.06],[x,10.43-inner*.248,s*inner],2.08,.15,i%3?'#576d6e':'#647778');
        f.bar([x-1.022,8.25,s*9.06],[x-1.022,10.51-inner*.248,s*inner],.046,ink);
      }
    }
    f.box(0,10.55,0,25.24,.17,.48,ink);
    for(const s of sides)f.box(0,8.07,s*9.04,25.07,.23,.29,sea);
    const lights=kit(n,'Ленточный фонарь цеха','glass');
    for(const s of sides){
      lights.box(0,10.61,s*1.14,15.95,.7,.089,'#86aeb2');
      for(let x=-8;x<=8;x+=1.6)f.box(x,10.64,s*1.15,.077,.79,.199,iron);
      f.box(0,10.24,s*1.153,16.3,.14,.29,ink);
      slope(f,[0,11.02,s*1.22],[0,11.53,0],16.54,.12,sea);
    }
    for(const x of [-8.08,8.08])f.box(x,10.62,0,.09,.8,2.4,sea);
    f.box(0,11.65,0,16.78,.11,.21,ink);
    f.finish();lights.finish();
  }
  for(let i=0;i<4;i++){
    const roofBay=node(home,'Поднимаемая секция кровли '+(i+1),-9.36+i*6.24,0,0),f=kit(roofBay,'Фальцы монтажной секции');
    for(const x of [-2.08,0,2.08])for(const side of sides){
      slope(f,[x,8.18,side*9.06],[x,10.43,0],2.08,.15,i%3?'#576d6e':'#647778');
      f.bar([x-1.024,8.26,side*9.06],[x-1.024,10.52,0],.046,ink);
    }
    f.finish();panels.push(roofBay);
  }
  const wallWear=node(near,'Потёки на простенках'),roofWear=node(home,'Латки на кровле');
  const stains=kit(wallWear,'Ржавчина у рам'),patched=kit(roofWear,'Накладки кровли');
  for(const x of [-10.2,-4.4,3.2,9.6]){
    scar(stains,x,2.7,9.013,1.44,.36,x);
    slope(patched,[x,8.57,7.95],[x,8.85,6.81],1.7,.045,oxide);
  }
  stains.finish();patched.finish();
  const pump=node(home,'Два насоса'),pumpMet=kit(pump,'Коллектор и станина'),spin=[];
  const passage=kit(pump,'Мостики, освещение и шахты');
  for(const x of [-5,5]){
    passage.box(x,.515,2.4,8.7,.063,3.6,'#a49572');
    rail(passage,x,.546,.65,7.83);
    passage.pipe([x,8.18,-2.36],[x,6.6,-2.36],.067,ink);
    passage.oval(x,6.58,-2.36,.96,.29,.88,ink);
    passage.oval(x,6.49,-2.36,.88,.18,.79,'#ffb45c');
    for(let i=0;i<5;i++)passage.box(x-3.54+i*1.77,.547,4.14,.91,.031,.083,i%2?gold:ink);
  }
  passage.box(7.7,.945,7.36,5.1,.94,.98,sea);
  passage.box(7.7,1.462,7.36,5.24,.114,1.12,rust);
  for(const x of [6.8,7.36,7.91]){
    passage.pipe([x,1.46,7.63],[x+.54,1.507,7.34],.059,steel);
    passage.hoop(x+.53,1.482,7.34,.27,.045,iron,'y');
  }
  sign(pump,'КОНТУР № 2',7.72,1.16,7.874,2.72,.26);
  passage.finish();
  const B=BABYLON;
  const lamp=new B.PointLight('Лампы насосной',new B.Vector3(0,6.43,.22),home.getScene());
  lamp.parent=pump;lamp.diffuse=B.Color3.FromHexString('#ffd799');lamp.specular.scaleInPlace(.2);
  lamp.range=16;lamp.includedOnlyMeshes=[...pump.getChildMeshes(),...frame.getChildMeshes(),...far.getChildMeshes()];
  lamp.setEnabled(false);
  const baseY=.48;
  for(const x of [-5,5]){
    engine(pumpMet,x,baseY,-3,5.7);pumpMet.box(x,baseY+.14,-3,6.21,.28,2.34,ink);
    for(const z of [-3.9,-2.1])for(let i=-3;i<=3;i++)
      pumpMet.pipe([x+i*.81,.60,z],[x+i*.81,.73,z],.092,gold);
    for(const z of [-4.3,-6]){
      pumpMet.pipe([x,1.39,z],[x,4.1,z],.226,rust);
      for(const y of [1.6,3.2,3.94])pumpMet.pipe([x,y,z],[x,y+.16,z],.37,iron);
    }
    pumpMet.pipe([x,4,-6],[x,4,-4.3],.226,rust);
    pumpMet.pipe([x,4,-4.3],[0,4,-4.3],.226,rust);
    const w=node(pump,'Маховик',x+2.62,1.41,-2.94),wkit=kit(w,'Маховик насоса');
    wkit.hoop(0,0,0,1.64,.18,iron);
    for(let i=0;i<7;i++){
      const a=i*tau/7;
      wkit.bar([0,0,0],[0,.8*Math.cos(a),.8*Math.sin(a)],.047,gold);
    }
    wkit.finish();spin.push(w);
    handwheel(pumpMet,x,2.97,-4.02,.306,red);
  }
  pumpMet.pipe([0,.71,-4.3],[0,4.11,-4.3],.238,sea);
  pumpMet.pipe([0,.95,-4.3],[0,.95,6.7],.23,red);
  for(let i=-2;i<7;i+=1.8)pumpMet.pipe([0,.95,i],[0,.95,i+.23],.357,steel);
  const control=consoleDesk(pumpMet,2.38,.49,3.4,['СЕТЬ','ТОПЛИВО','НАСОС']);
  lamp.includedOnlyMeshes.push(pumpMet.finish());
  const debris=fragments(home,'Обломок кровли',7,(g,i)=>g.box(0,0,0,1.5+i%2*.48,.18,.81+i*.094,i%2?oxide:iron,i*.37));
  const pipingDebris=fragments(home,'Насос · осколок фланца',5,(g,i)=>g.box(0,0,0,.5+i*.14,.25,.6,i%2?red:sea));
  const dust=fragments(home,'Кирпич',10,(g,i)=>g.box(0,0,0,.38+i*.022,.27,.54,i%2?'#b87959':'#a2644b',i*.36));
  const crew=buildGroundCrew(home,'Механик насосной',1,'mechanic');
  function update(s,cut,close,time=s.time){
    const [pf,pw,pr,pp]=s.house.parts;
    const open=built(pf),walls=open&&built(pw);
    const hasRoof=walls&&built(pr),hole=pr.hp<34;
    set(frame,open);set(far,walls);set(near,walls&&!cut);
    set(roof,hasRoof&&!hole&&!cut);set(torn,hasRoof&&hole&&!cut);
    set(wallWear,close&&pw.hp<77);set(roofWear,hasRoof&&pr.hp<81&&!cut);
    set(pump,open&&built(pp));
    set(lamp,close&&open&&built(pp));
    lamp.intensity=s.pumpReady?.72:.25;
    const job=s.house.job;
    const mounted=job?.part===pr&&!job.repair?4*job.done/job.duration:0;
    if(close||mounted)for(const [i,panel] of panels.entries()){
      const q=mounted-i;
      set(panel,Boolean(!cut&&!hasRoof&&open&&q>0));
      panel.position.y=q>=1?0:3*(1-q);
      panel.rotation.z=q>=1?0:.14*(1-q);
    }
    else for(const panel of panels)set(panel,false);
    debris([.3,9.45,3.45],pr.fall,time,close,true);
    dust([1.2,6.8,7.7],pw.fall,time,close,true);
    pipingDebris([-.7,2.44,-2.2],pp.fall,time,close,true);
    if(close){
      for(const [i,w] of spin.entries())w.rotation.x=s.pumpReady?time*(1+i*.36):0;
      control(.82,s.store.fuel/8,(pp.hp??0)/100);
    }
    set(crew.root,close&&open&&built(pp));
    if(crew.root.isEnabled()){
      const leg=(Math.sin(time*.25)+1)*.5;
      crew.root.position.set(-5+leg*9,.49,2.44);
      crew.root.rotation.y=Math.cos(time*.25)>0?Math.PI/2:-Math.PI/2;
      poseGroundCrew(crew,time,1,false,{travel:leg*9});
    }
  }
  return {root:home,update};
}

const sections=[
  [-24,.025,1.12],[-22,2.52,3.54],[-17,4.43,4.35],[-11,5.08,4.65],[-4,5.27,4.72],
  [4,5.27,4.66],[11,4.99,4.48],[17,4.24,4.06],[20,3.18,3.45],[22,.054,2.31]
];
function sectionCurve([x,w,d],angle){
  return [x,-.06+d*Math.cos(angle),w*Math.sin(angle)];
}
function hullSkin(root,signSide,breach,start=0,end=sections.length-1){
  const f=kit(root,'Набор и поясья обшивки');
  function band(i,start,end,color){
    const row=(s)=>Array.from({length:13},(_,k)=>sectionCurve(s,signSide*(start+(end-start)*k/12)));
    const from=row(sections[i]),to=row(sections[i+1]);
    // Close the vertical join between adjacent plates without overlapping
    // faces or ironing out the openings between the frames.
    const positions=[...from.flat(),...to.flat()],indices=[],normals=[];
    for(let k=0;k<12;k++)indices.push(k,k+1,k+13,k+1,k+14,k+13);
    if(signSide===1)indices.reverse();
    BABYLON.VertexData.ComputeNormals(positions,indices,normals);
    f.shape({positions,normals,indices},0,0,0,color);
  }
  for(let i=start;i<end;i++){
    const gap=breach&&signSide===1&&(i===4||i===5||i===6);
    band(i,Math.PI*.50,gap?Math.PI*.62:Math.PI*.79,i%2?'#376371':iron);
    if(!gap)band(i,Math.PI*.79,Math.PI*.88,ivory);
    band(i,Math.PI*.88,Math.PI,i%2?'#9a4935':red);
    for(const angle of [1.64,1.88,2.48,2.78]){
      if(gap&&angle>1.92&&angle<2.77)continue;
      const a=sectionCurve(sections[i],angle*signSide),b=sectionCurve(sections[i+1],angle*signSide);
      a[2]+=.047*signSide;b[2]+=.047*signSide;
      f.bar(a,b,.033,angle>2.65?oxide:ink);
      for(let j=1;j<=6;j++){
        const [x,y,z]=a.map((v,k)=>v+(b[k]-v)*j/7);
        f.oval(x,y,z,.081,.078,.073,steel);
      }
    }
  }
  f.finish().material.backFaceCulling=false;
}
export function supplyShip(scene){
  const root=new BABYLON.TransformNode('Судно снабжения «Репер»',scene);
  const keel=node(root,'Киль и шпангоуты'),sub=kit(keel,'Набор стального корпуса');
  sub.box(-.5,-4.09,0,40,.34,.53,ink);
  for(const sample of sections){
    const [x,w,d]=sample;
    for(let i=0;i<20;i++){
      const a=Math.PI/2+i*tau/40;
      sub.bar(sectionCurve(sample,a),sectionCurve(sample,a+tau/40),.105,steel);
    }
    sub.box(x,-.38,0,.2,.29,w*1.98,iron);
    if(w>3)sub.box(x,-d*.61,0,.16,.28,w*1.6,sea);
  }
  for(const s of sides)for(let i=0;i<sections.length-1;i++){
    const [a,b]=sections.slice(i,i+2).map(p=>sectionCurve(p,s*2.15));
    sub.bar(a,b,.131,ink);
  }
  sub.finish();
  const far=node(root,'Левый борт'),near=node(root,'Правый борт'),torn=node(root,'Пробитый борт');
  hullSkin(far,-1,false);hullSkin(near,1,false);hullSkin(torn,1,true);
  const stages=[];
  for(const [a,b] of [[3,6],[1,3],[6,8],[0,1],[8,9]]){
    const panels=node(root,'Пояс обшивки · монтаж');
    hullSkin(panels,-1,false,a,b);hullSkin(panels,1,false,a,b);
    stages.push(panels);
  }
  const deck=node(root,'Палуба'),deckKit=kit(deck,'Палуба, люки, кранец');
  const inside=node(keel,'Трюм, люки и переборки'),shelf=kit(inside,'Настил трюма и набор');
  shelf.box(-.11,-2.15,0,18.3,.16,7.34,ink);
  for(let i=-6;i<=6;i++)shelf.box(-.11,-2.06,i*.537,18.25,.046,.5,'#8c6b4c');
  for(const x of [-10.2,9.43]){
    for(const a of [-1,1]){
      shelf.box(x,-1.08,a*2.7,.21,2.06,2.71,sea);
      shelf.box(x,-1.07,a*1.24,.31,2.07,.23,steel);
      for(const z of [1.65,2.16,2.66,3.16,3.64])shelf.box(x+.15,-1.11,a*z,.099,1.94,.07,iron);
    }
    shelf.box(x,-.45,0,.24,.92,2.54,rust);
    shelf.hoop(x+.162,-.47,0,.57,.078,steel);
  }
  for(let k=0;k<8;k++)
    shelf.box(7.42,-1.98+k*.269,3.18-k*.32,.86,.092,.35,steel);
  for(const x of [6.99,7.85])
    shelf.pipe([x,-1.22,3.25],[x,.96,.78],.059,gold);
  for(const z of [-3.32,3.32]){
    shelf.pipe([-8.1,-.8,z],[7.2,-.8,z],.085,rust);
    for(let x=-7.6;x<7;x+=1.84)shelf.pipe([x,-.8,z],[x+.11,-.8,z],.135,steel);
  }
  shelf.finish();
  for(let i=0;i<sections.length-1;i++){
    const [a,b]=sections.slice(i,i+2);
    const points=[a[0],-.04,-a[1],a[0],-.04,a[1],b[0],-.04,-b[1],b[0],-.04,b[1]],normals=[0,1,0,0,1,0,0,1,0,0,1,0];
    deckKit.shape({positions:points,normals,indices:[0,1,2,1,3,2]},0,0,0,'#527475');
    for(const s of sides){
      deckKit.bar([a[0],.07,a[1]*s],[b[0],.07,b[1]*s],.12,ivory);
      if(a[1]<2||b[1]<2)continue;
      const railSegments=s<0&&a[0]<=gangway.x+1&&b[0]>=gangway.x-1?
        [[a[0],Math.min(b[0],gangway.x-1)],[Math.max(a[0],gangway.x+1),b[0]]]:[[a[0],b[0]]];
      const edge=x=>s*.96*(a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]));
      for(const [low,high] of railSegments){
        if(high-low<.09)continue;
        deckKit.bar([low,.98,edge(low)],[high,.98,edge(high)],.051,sand);
        deckKit.bar([low,.56,edge(low)],[high,.56,edge(high)],.044,iron);
        for(const q of [0,.5,1]){
          const x=low+(high-low)*q;
          deckKit.box(x,.51,edge(x),.086,1.01,.087,red);
        }
      }
    }
  }
  for(const x of [-18,-14,16.3,18.3]){
    for(const z of [-2.3,2.3]){
      deckKit.pipe([x,0,z],[x,.53,z],.18,ink);
      deckKit.pipe([x,.48,z],[x,.61,z],.24,gold);
      for(let i=0;i<3;i++)deckKit.hoop(x,.18+i*.102,z,.57,.084,rust,'y');
    }
  }
  for(const x of [-20,14])for(const s of sides)
    deckKit.hoop(x,.59,s*3.4,.91,.162,red,'z');
  deckKit.pipe([-17.8,.12,0],[-17.8,1.71,0],.21,ink);
  for(const h of [.46,.64,.92,1.25,1.45])deckKit.hoop(-17.8,h,0,.86,.103,steel,'y');
  for(const x of [-10.7,9.3]){
    deckKit.box(x,.31,0,1.1,.58,7.88,ink);deckKit.box(x,.57,0,1.2,.105,7.97,steel);
  }
  const derrick=node(deck,'Деррик и грузовая лебёдка',.3,0,-1.93),boom=kit(derrick,'Мачта, стрела и блоки');
  boom.pipe([0,.09,0],[.45,9.18,0],.21,ink);
  for(const y of [.29,1.17,3.6,7.9])boom.pipe([y*.048,y,0],[y*.048,y+.22,0],.28,rust);
  boom.pipe([.13,2.3,0],[5.7,6.27,1.96],.161,sea);
  boom.bar([.44,9.13,0],[5.66,6.3,1.93],.033,steel);
  boom.bar([5.67,6.3,1.94],[5.67,3.87,1.94],.036,ink);
  boom.hoop(5.67,3.78,1.94,.32,.071,gold,'z');
  boom.box(.18,.22,1.61,1.87,.39,.85,sea);
  boom.pipe([-.51,.68,1.64],[.83,.68,1.64],.4,iron);
  for(let x=-.42;x<.76;x+=.11)boom.hoop(x,.68,1.64,.82,.057,rust);
  for(const x of [-11.4,11.4])boom.bar([.43,8.74,0],[x,.15,-1.77],.034,ink);
  boom.finish();
  const post=node(deck,'Контроль смазки',7.02,0,-2.16),oil=kit(post,'Маслопровод и указатель');
  oil.pipe([0,.09,0],[0,.91,0],.081,sea);
  const oilRead=consoleDesk(oil,0,.47,0,['ВАЛ','СМАЗКА','ТЯГА']);
  oil.box(0,.42,0,.79,.19,.47,ink);
  oil.finish();
  sign(post,'СМАЗКА / ПРИВОД',0,.91,.378,1.58,.27);
  deckKit.finish().material.backFaceCulling=false;
  const machinery=node(root,'Машины и палубные винты'),m=kit(machinery,'Привод и трубопроводы');
  for(const s of sides){
    engine(m,13.55,-3.69,s*1.45,7.1);
    m.pipe([10.11,-2.61,s*1.29],[21.5,-2.61,s*1.72],.239,steel);
    for(const x of [16.4,17.92,19.51])m.pipe([x,-2.61,s*1.60],[x+.22,-2.61,s*1.6],.363,gold);
    m.pipe([15,-2.97,s*2.36],[15,4.2,s*2.06],.34,rust);
    m.pipe([15,4.08,s*2.07],[15,4.39,s*2.05],.42,ink);
    for(const x of [-13.4,13.3]){
      const z=8.32*s;
      m.hoop(x,-1.62,z,6.11,.195,iron,'y');
      m.hoop(x,-1.32,z,6.02,.089,gold,'y');
      for(const i of [-1,0,1]){
        m.bar([x+i*1.55,-2.52,4.37*s],[x+i*1.21,-1.59,z],.18,sea);
        m.bar([x+i*1.25,-.48,4.43*s],[x,-1.52,z],.11,iron);
      }
    }
  }
  m.finish();
  const fans=root.emergencyFans=[],wake={rotors:[],power:0};
  for(const s of sides)for(const x of [-13.4,13.3]){
    const fan=node(machinery,'Винт «Репера»',x,-1.59,s*8.32),f=kit(fan,'Деревянные лопасти','timber');
    f.pipe([0,.31,0],[0,-.27,0],.37,rust);
    for(let i=0;i<3;i++){
      const a=i*tau/3;
      f.box(1.51*Math.cos(a),.018,1.51*Math.sin(a),2.72,.126,.42,'#b67c44',-a);
      f.box(2.74*Math.cos(a),.062,2.74*Math.sin(a),.27,.086,.44,gold,-a);
    }
    f.finish();fans.push({mesh:fan,side:s});
    wake.rotors.push({local:fan.position,r:2.91,side:s});
  }
  const helm=node(root,'Ходовая рубка',-14.2,0,0),roof=node(helm,'Крыша и рангоут'),h=kit(helm,'Дуб и эмаль'),top=kit(roof,'Крыша рубки');
  h.box(0,.27,0,7.55,.55,7.12,sea);h.box(0,.78,0,7.51,.49,7.11,ivory);
  for(const s of sides){
    for(const x of [-3.6,-2.4,-1.2,0,1.2,2.4,3.6])h.box(x,1.99,3.48*s,.095,2.03,.16,iron);
    for(const z of [-2.8,-1.4,0,1.4,2.8])h.box(3.71*s,1.99,z,.16,2.03,.095,iron);
    h.box(0,3.01,3.49*s,7.61,.21,.23,ink);
    h.box(3.78*s,3.01,0,.24,.21,7.11,ink);
  }
  h.box(-3.44,1.08,0,.91,.26,6.59,rust);
  const read=consoleDesk(h,-3.03,.52,0,['ГРУЗ','ВАЛ','КРЕН']);
  h.pipe([-2.75,.54,0],[-2.75,1.25,0],.23,sea);
  handwheel(h,-2.72,1.6,.03,.43,red);
  for(const z of [-2.08,2.08]){
    h.box(-2.87,1.1,z,.88,.13,1.8,rust);
    h.box(-2.84,1.173,z,.67,.023,1.32,sand,.08);
    for(let i=0;i<4;i++)h.box(-2.87,1.194,z-.5+i*.302,.55,.013,.024,ink,.12);
  }
  h.finish();
  top.box(0,3.35,0,8.52,.38,7.78,sea);top.box(0,3.57,0,8.01,.12,7.41,ivory);
  top.pipe([-1.9,3.57,0],[-1.9,9.88,0],.12,steel);
  top.pipe([-1.9,8.51,-2.37],[-1.9,8.51,2.37],.075,iron);
  for(const s of sides)top.bar([-1.9,9.4,0],[2.28,3.55,s*3.19],.029,ink);
  top.cloth([-1.9,9.75,0],[.4,9.48,.13],.97,red);top.finish();
  sign(helm,'РЕПЕР',0,.76,3.595,2.86,.42);
  const wear=node(root,'Вмятины и накладки'),w=kit(wear,'Наружные заплаты');
  for(const x of [-12.8,-8.6,-3.6,3.6,9.02,12.9]){
    const i=sections.findIndex(([q])=>q>x),[a,b]=sections.slice(i-1,i+1);
    const z=a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);
    scar(w,x,-.52,z-.03,1.1,.32,x);
  }
  w.finish();
  const cargo=[];
  for(let i=0;i<2;i++){
    const r=node(root,'Лес · Ла-Аг',-4.5,0,(i?1:-1)*3.11),c=kit(r,'Лес для винтов','timber');
    for(let j=0;j<7;j++)c.box(0,.1+j*.2,0,8.34,.182,1.66,j%2?'#b8774b':'#d99d65');
    for(const x of [-3,0,3])c.box(x,.71,0,.112,1.417,1.71,ink);
    c.finish();cargo.push({r,i,kind:'wood'});
  }
  for(const [kind,color] of [['kits','#a77a4f'],['drums',red]])for(let i=0;i<2;i++){
    const x=(kind==='kits'?-7:5)+i*4.82,r=node(root,'Груз · '+kind,x,0,0),c=kit(r,'Фрахт');
    c.box(0,.091,0,3.6,.18,3.88,rust);
    if(kind==='kits'){
      for(const z of [-.9,.9]){
        c.box(0,.73,z,3.48,1.2,1.68,color);
        for(const a of [-1.4,1.4])c.box(a,.765,z,.14,1.25,1.74,ink);
        for(let j=0;j<4;j++)c.box(0,1.37,z-.71+j*.46,3.51,.038,.045,ivory);
      }
    }else{
      for(const z of [-.92,.92])for(const a of [-.91,.91]){
        c.pipe([a,.2,z],[a,1.32,z],.56,color);
        for(const h of [.25,.61,1.12,1.31])c.hoop(a,h,z,1.14,.085,gold,'y');
        c.pipe([a+.21,1.3,z],[a+.21,1.4,z],.10,ink);
      }
    }
    c.finish();cargo.push({r,i,kind});
  }
  const falling=fragments(root,'Фрагмент борта',6,(d,i)=>d.box(0,0,0,.62+i*.35,.27,1.24, i%2?steel:oxide,.25*i));
  const crew=buildGroundCrew(helm,'Вахтенный «Репера»',2,'mechanic');
  crew.root.position.set(-2.22,.55,1.89);crew.root.rotation.y=-Math.PI/2;
  let spin=0,turns=0;
  function update(s,cut,close,dt,time=s.time){
    const [structure,skin,drive,bridge]=s.ship.parts;
    const base=built(structure),shell=base&&built(skin),ripped=shell&&skin.hp<34;
    const deckIntact=shell&&built(bridge);
    set(keel,base);set(deck,deckIntact&&!cut);set(far,shell);set(near,shell&&!ripped&&!cut);set(torn,ripped&&!cut);set(wear,shell&&skin.hp<76&&!ripped&&!cut);
    set(machinery,base&&built(drive));set(helm,base&&built(bridge));set(roof,!cut);
    const job=s.ship.job;
    const plating=job?.part===skin&&!job.repair?stages.length*job.done/job.duration:0;
    for(const [i,panel] of stages.entries()){
      const phase=plating-i;
      const showing=close&&base&&!cut&&!shell&&phase>0;
      set(panel,showing);
      if(showing)panel.position.y=phase>=1?0:3.3*(1-phase);
    }
    for(const {r,kind,i} of cargo){
      set(r,s.voyage[kind]>i&&base);
      r.position.y=cut||!deckIntact?-2.01:0;
    }
    set(crew.root,close&&base&&built(bridge));
    if(crew.root.isEnabled())poseGroundCrew(crew,time*.33,0,!s.shipAtYard);
    falling([1.54,-1.64,5.16],skin.fall,time,close,false);
    const power=s.boarding?0:s.propSpeed;
    turns+=(power-turns)*(1-Math.exp(-dt/(power>turns?1.8:1.04)));
    wake.power=power?turns:0;
    spin+=dt*turns*5.2;
    for(const w of fans){
      if(s.disabled)w.mesh.rotation.y+=dt*5.2*w.side*(w.shaft?.rpm??1);
      else w.mesh.rotation.y=spin*w.side;
    }
    if(close){
      read((s.voyage.kits+s.voyage.drums)*.25,turns,(drive.hp??0)*.01);
      oilRead(turns,(drive.hp??0)*.01,turns);
    }
  }
  return {root,helm,wake,update};
}

export function paintTanker(root){
  const detail=node(root,'Грузовая магистраль · Мазут'),d=kit(detail,'Арматура и маркировка');
  for(const x of [-17,-7,7,17]){
    for(const s of sides){
      const z=s*1.63;
      d.pipe([x,3.63,z],[x,4.11,z],.161,red);
      d.pipe([x,4.05,z],[x,4.19,z],.34,iron);
      for(let i=0;i<8;i++){
        const a=i*tau/8;
        d.pipe([x+.286*Math.cos(a),4.09,z+.286*Math.sin(a)],[x+.286*Math.cos(a),4.22,z+.286*Math.sin(a)],.047,gold);
      }
      handwheel(d,x,4.45,z+.023,.284,s>0?red:ivory);
    }
    for(const h of [3.58,3.68])d.hoop(x,h,0,2.62,.085,steel,'y');
  }

  for(const s of sides){
    d.pipe([-28,3.81,s*3.12],[19,3.81,s*3.12],.123,steel);
    for(let i=-25;i<20;i+=2.8){
      d.pipe([i,3.81,s*3.12],[i+.22,3.81,s*3.12],.218,ink);
      d.box(i+.16,3.60,s*3.11,.19,.41,.19,iron);
    }
  }
  sign(detail,'МАГИСТРАЛЬ № 1',.13,5.61,4.017,5.26,.53);
  d.finish();
  const worn=node(detail,'Потёки мазута'),wash=kit(worn,'Потёки на наливном настиле');
  for(const x of [-25,-19,8,15,20])scar(wash,x,3.54,2.678,.96,.29,x);
  wash.finish();
  worn.setEnabled(false);
  return {root:detail,update:pump=>set(worn,pump<64)};
}
