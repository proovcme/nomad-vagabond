import {airframeKit,sides} from '../props/airframeKit.js';
import {carrier} from '../props/zveno.js';
import {sportPlane} from '../props/sportAircraft.js';

function type(id,name,length,span,height,eye,place,link,text,room){
  return {id,name,length,span,height,eye,place,link,text,rooms:[
    ['Экипаж',eye[0],eye[1]-.42,Math.max(3.2,height*1.13),text],room]};
}
export const flights=[
  type('pby','PBY-5 Catalina',19.46,31.7,5.38,[3.19,3.01,-.41],'Дальний поиск · борт 04',
    'https://www.history.navy.mil/content/history/museums/nnam/explore/collections/aircraft/p/pby-5-catalina.html',
    'Два мотора на высоком крыле, под ним лодочный корпус. Боковые блистеры дают обзор вниз и назад. Поплавки показаны убранными.',
    ['Спасательный пост',10.7,1.67,8,'Ложемент шлюпки, баллоны и место наблюдателя. Оснащение нижнего поиска придумано для Ла-Манша.']),
  type('storch','Fi 156 Storch',9.9,14.25,3.05,[2.55,2.38,0],'Санитарная служба · борт 12',
    'https://www.nationalmuseum.af.mil/Visit/Museum-Exhibits/Fact-Sheets/Display/Article/196289/fieseler-fi-156c-2-storch/',
    'Связной высокоплан с длинноходным шасси и предкрылками. В нашей санитарной машине место за пилотом отведено носилкам.',
    ['Носилки',4.17,1.72,4.21,'Полотнище натянуто между двумя продольными трубами. За изголовьем закреплена аптечка.']),
  type('do26','Dornier Do 26',24.6,30,6.85,[3.8,3.15,-.36],'Экспедиционная почта · борт 26',
    'https://www.warbirdsresourcegroup.org/LRG/do26.html',
    'Летающая лодка с изломом крыла. На каждой стороне по два двигателя в тандемной установке. Передний винт тянет, задний толкает.',
    ['Почтовый отсек',9.3,1.86,10.4,'Почта и запасы экспедиции закреплены под центропланом. Размещение тары условное.']),
  type('bv141','Blohm & Voss BV 141 B',13.95,17.46,3.6,[1.95,2.53,-2.36],'Аэрофотосъёмка · борт 31',
    'https://www.warbirdsresourcegroup.org/LRG/bv141_specifications.html',
    'Остеклённая кабина вынесена вправо от моторной балки. С носового места можно осматривать землю, не заглядывая через двигатель.',
    ['Камера',4.1,1.85,5.8,'Съёмный фотоаппарат смотрит через пол. Его установка и фотокассеты — реконструкция.']),
  type('k7','Калинин К-7',28,53,12.4,[2.84,7.44,-.42],'Тяжёлый транспорт · борт 07',
    'https://all-aero.com/2025/01/26/kalinin-k-7/',
    'Две хвостовые балки, шесть тянущих винтов и один толкающий. В архипелаге опытный гигант получил вторую жизнь в транспортном отряде.',
    ['Проход в крыле',9.2,6.21,15,'За стойками силового набора тянется поперечный проход. Грузовые места и расцветка вымышлены.']),
  type('tb3','ТБ-3 · транспортный',24,39.5,8.5,[3.61,6.79,-.44],'Внешняя подвеска · борт 08',
    'https://imagery.vnfawing.com/PDF-Archive/Tupolev-the-Man-and-His-Aircraft.pdf#page=43',
    'Четырёхмоторный носитель без истребителей «Звена». Крепление ремонтного тягача на тросах — игровая переделка.',
    ['Тягач',9.3,2.1,9.3,'Площадка висит под центропланом. В полёте её раскачивают порывы и изменение тяги.']),
  type('c30','Cierva C.30A',6,11.28,3.51,[3.07,2.29,0],'Корабельный связной · борт 15',
    'https://www.britishaircraft.co.uk/aircraft/cierva/c30/711/',
    'Вращение несущего ротора поддерживает набегающий поток. Два места тандемом. Геометрия развита из местного «Сверчка».',
    ['Втулка',2.62,3.05,4,'Три лопасти и пирамида подкосов. Связной летает между кораблями эскадры.']),
  type('walrus','Supermarine Walrus',11.46,13.97,4.65,[2.11,2.24,0],'Катапультная разведка · борт 09',
    'https://www.britishaircraft.co.uk/aircraft/supermarine/walrus/46/',
    'Лодка-биплан с толкающим четырёхлопастным винтом между крыльями. Показана в полётном положении.',
    ['Наблюдатель',5.38,1.35,6.5,'У смотрового поста закреплены спасательные баллоны. Палубное оборудование приспособлено к воздушному флоту.'])
];

function transport(scene){
  const k=airframeKit(scene,'ТБ-3 · тягач');carrier(k);
  const sling=k.joint('Траверса',9.2,3.97,0);
  for(const s of sides)for(const d of sides){
    k.rod(sling,'ink',[1.18*s,0,.68*d],[2*s,-2.72,d],.037);
    k.rod(sling,'ink',[1.24*s,-2.27,.68*d],[1.24*s,-2.27,d],.42,16);
    k.rod(sling,'gold',[1.24*s,-2.27,d],[1.24*s,-2.27,1.05*d],.18,12);
  }
  k.box(sling,'wood',0,-2.8,0,4.37,.17,2.17);
  k.box(sling,'sea',0,-2,0,3.58,.65,1.34);
  k.box(sling,'red',.24,-1.47,0,1.64,.55,1.47);
  k.box(sling,'glass',.24,-1.05,0,1.58,.43,1.41);
  k.box(sling,'red',.24,-.8,0,1.74,.11,1.52);
  for(let i=0;i<8;i++)k.box(sling,'silver',-1.81,-2,-.49+.14*i,.05,.51,.061);
  k.moving.push(t=>sling.rotation.z=.12*Math.sin(1.7*t));
  return {...k.finish(),sling};
}

function engine(k,p,x,y,z,r,push=false,blades=3){
  const d=push?-1:1;
  k.oval(p,'navy',y,z,[[0,.44],[.12,.51],[.72,.5],[1.43,.41],[2.12,.23]].map(([u,h])=>[x+d*r*u,h*r]));
  k.rod(p,'gold',[x,y,z],[x+d*.09*r,y,z],r*.493,20);
  for(let i=0;i<9;i++){
    const a=2*Math.PI*i/9;
    const pt=(u,b)=>[x+d*u*r,y+Math.sin(a)*b*r,z+Math.cos(a)*b*r];
    k.rod(p,'ink',pt(-.03,.12),pt(-.03,.39),.087*r);
    k.rod(p,'silver',pt(.47,.49),pt(1,.48),.035*r);
  }
  k.screw(x-d*.19*r,y,z,r,blades,d,p);
}

// Longitudinal stations run aft from the bow. Each half of the shell
// and its windows are removed together, leaving the frames and floor.
function cabin(k,L,y,h,w,z,eye,paint,boat){
  const {fixed,skin,inside}=k;
  const rows=[[0,.18,.18],[.055,.7,.69],[.14,.99,.97],[.3,1,1],[.5,.9,.94],[.64,.64,.65],[.87,.29,.26],[1,.12,.08]];
  for(const s of sides){
    const p=s<0?skin:fixed;
    const contour=([t,a,b])=>Array.from({length:15},(_,j)=>{
      const u=j*Math.PI/14,keel=boat&&j>10?1+.24*(j-10)/4:1;
      return [t*L,y+h*(Math.max(0,t-.52)*.69+a*Math.cos(u)*keel),z+s*w*b*Math.sin(u)];
    });
    k.loft(p,(i,j)=>j>10?'navy':j===10?'gold':j<=3?paint:'linen',rows.map(contour),false);
    for(const row of rows.slice(1,-1))k.line(p,'silver',contour(row),.014);
    for(let i=0;i<6;i++){
      const x=L*(.23+.055*i),r=Math.min(.21,h*.19),lip=z+s*w*(1.015-.011*i);
      k.rod(p,'gold',[x,y+.16*h,lip-s*.1],[x,y+.16*h,lip],r,16);
      k.rod(p,'glass',[x,y+.16*h,lip],[x,y+.16*h,lip+.018*s],r*.79,16);
    }
    const [ex,ey]=eye;
    for(let j=-1;j<2;j++){
      const x=ex+j*.6*w,b=z+s*w*.79;
      k.box(p,'navy',x,ey-.13,b,.61*w,.58,.052);
      k.box(p,'glass',x,ey-.1,b+s*.03,.5*w,.44,.036);
      k.rod(p,'sky',[x-.18*w,ey+.07,b+s*.053],[x+.11*w,ey-.22,b+s*.053],.015);
    }
    k.quad(p,'glass',[ex-.9*w,ey+.15,z],[ex-1.38*w,ey-.41,z],[ex-1.29*w,ey-.41,z+s*.74*w],[ex-.9*w,ey+.15,z+s*.79*w]);
    k.rod(p,'navy',[ex-.9*w,ey+.15,z+s*.79*w],[ex-1.29*w,ey-.41,z+s*.74*w],.045);
    k.box(p,paint,ex,ey+.18,z+s*.4*w,1.88*w,.08,.8*w);
  }
  const floor=y-h*.56;
  k.box(inside,'wood',L*.35,floor,z,L*.54,.073,w*1.33);
  for(let i=0;i<10;i++){
    const x=(.25+.04*i)*L;
    k.rod(inside,'silver',[x,floor,z+w*.33],[x,y+h*.71,z+w*.33],.035);
    k.rod(inside,'sea',[x,floor,z+w*.33],[x+.04*L,y+h*.65,z+w*.33],.024);
  }
  k.chair(eye[0],eye[1]-1.12,eye[2],.91,'rust');
  k.pilot(eye[0],eye[1]-1.12,eye[2],.91);
  k.panel(eye[0]-.48,eye[1]-.48,z+.13,.67);
  return floor;
}
function tail(k,L,y,z,span,top,one=false){
  const f=k.fixed;
  for(const s of sides){
    if(one&&s<0)continue;
    k.wing(f,'linen',s,[[0,.77*L,L,y,.24],[span*.8,.858*L,L,y+.09,.15],[span,.895*L,.98*L,y+.1,.036]],'red');
  }
  k.wing(f,'sea',1,[[y-.32,.78*L,L,z,.22],[top-.52,L*.88,L,z,.13],[top,L*.922,L*.986,z,.045]],'red',true);
}

function giant(k,a){
  const f=k.fixed;
  cabin(k,14.5,6.23,1.38,1.62,0,a.eye,'rust',false);
  for(const s of sides){
    const p=s<0?k.skin:f;
    k.wing(p,'sage',s,[[0,4,15,6.1,3.18],[9,4,15,6.1,3],[21,5.8,13.4,6.1,1.47],[25.4,7,12.1,6.14,.72],[26.5,8.6,10.9,6.16,.19]]);
    for(const z of [3.15,8.13,13.31])engine(k,p,z>10?4:3.26,6.34,z*s,1.94);
    k.oval(p,'pine',6.21,8.13*s,[[10,.81],[17,.64],[27.87,.35]]);
    tailFin(k,p,8.13*s);
    k.oval(p,'navy',2,8.13*s,[[3,.13],[5,1.64,1.32],[10,1.76,1.4],[14.5,.28]]);
    k.box(p,'sage',8.1,4,8.13*s,4.1,3.4,1.3);
    for(const x of [5.66,9.67])k.rod(p,'ink',[x,1,s*7.33],[x,1,s*8.92],1,20);
    for(let i=0;i<8;i++)k.box(p,'gold',5+i*.86,2.24,s*9.51,.49,.48,.12);
    k.wing(p,'linen',s,[[0,24,28,8.05,.34],[8.2,24,28,8.05,.31],[10.5,25,27.8,8.05,.16]]);
  }
  engine(k,f,16.3,6.4,0,2,true);
  const p=k.inside;
  k.box(p,'wood',9.55,5.18,0,6.4,.15,18);
  for(let i=-8;i<=8;i++){
    k.box(p,'gold',8.95,6.23,i,.11,2.11,.085);
    k.rod(p,'pine',[8.95,7.27,i],[10.55,7.27,i],.06);
    k.box(p,'navy',10.56,6.23,i,.13,2.11,.085);
    if(i%2===0)k.box(p,'light',9.72,7.19,i,.46,.085,.24);
  }
}
function tailFin(k,p,z){
  k.wing(p,'pine',1,[[5.9,23.3,28,z,.37],[9.91,24.3,28,z,.26],[11.3,25.9,27.8,z,.18],[12.4,26.8,27.5,z,.04]],'red',true);
}
export function rescuePlane(scene,a){
  const {id,length:L,span,height,eye}=a;
  if(id==='tb3')return transport(scene);
  if(id==='c30')return sportPlane(scene,'c30');
  const k=airframeKit(scene,a.name),{fixed:f,inside:p}=k;
  if(id==='k7'){giant(k,a);return k.finish()}
  const short=id==='storch',asym=id==='bv141',wal=id==='walrus',gull=id==='do26',cat=id==='pby';
  const half=span/2,wingY=short?2.77:asym?1.46:wal?4.41:gull?3.13:4.29;
  const y=short?1.92:asym?1.81:wal?1.27:1.88,w=short?.584:asym?.86:wal?.76:1.19;
  const floor=cabin(k,asym?6.73:L,y,short?.67:asym?.91:wal?.98:1.41,w,asym?-2.36:0,eye,short?'sage':cat?'gold':'sea',!short&&!asym);
  tail(k,L,wal?3.38:y+.45,0,span*.166,height,asym);
  const flex=[],wheels=[];
  for(const s of sides){
    const skin=s<0?k.skin:f;
    const wing=k.joint('Лонжерон',0,wingY,0,skin);flex.push(wing);
    const x=short?2.24:asym?2.72:wal?3.03:gull?6:5.45,c=short?1.9:asym?3.28:wal?2.1:4.14;
    const bend=gull?2.31:short?.13:.31;
    const sections=[[0,x,x+c,0,c*.145],[half*.38,x,x+c,bend,c*.133],[half*.71,x+.17*c,x+c*.94,bend+.08,c*.094],
      [half*.96,x+.34*c,x+c*.85,bend+.13,c*.065],[half,x+.46*c,x+c*.74,bend+.14,.042]];
    k.wing(wing,short?'sage':cat?'gold':'silver',s,sections,'red');
    for(let i=1;i<=9;i++){
      const u=i*.09,v=Math.min(1,u/.38)*bend+Math.max(0,u-.38)*.25;
      const a=x+c*Math.max(0,u-.38)*.52,b=x+c*(1-Math.max(0,u-.38)*.23);
      k.rod(wing,'navy',[a+.11*c,v+.062*c*(1-u*.58),u*s*half],[b-.11*c,v+.041*c*(1-u*.58),u*s*half],.012);
    }
    if(cat||gull)engine(k,wing,x-1.11,bend+.11,s*half*(gull?.38:.23),gull?1.56:1.7);
    if(gull)engine(k,wing,x+c+1.03,bend+.16,s*half*.38,1.56,true);
    if(short||cat||wal)for(const d of [0,1])
      k.rod(skin,'navy',[x+.24*c+d*.21*c,y-.34,s*w*.74],[x+(.17+d*.61)*c,wingY+bend,s*half*.46],short?.032:.063);
    if(wal){
      k.wing(skin,'silver',s,[[0,3.8,5.92,1.46,.23],[half*.91,4.14,6.18,1.85,.17],[half,4.51,5.82,1.93,.074]]);
      for(const d of [0,1]){
        k.rod(skin,'navy',[4.48+d*1.35,1.83,s*4.86],[3.64+d*1.22,4.77,s*4.9],.054);
        k.rod(skin,'ink',[3.5+d,4.61,s*.54],[4.4+d,1.84,s*4.91],.013);
        k.rod(skin,'sea',[4.56+d,1.79,s*4.91],[4.31+d,.71,s*5.12],.052);
      }
      k.oval(skin,'sea',.58,s*5.12,[[3.41,.03],[4,.3],[5.62,.29],[6.24,.037]]);
      k.rod(skin,'ink',[4.38,1.44,.8*s],[4.38,1.44,1.05*s],.41,18);
    }
    if(cat){
      k.oval(skin,'glass',2.16,s*1.02,[[9.8,.08],[10.23,.59],[10.91,.73],[11.52,.62],[12,.09]]);
      k.rod(skin,'gold',[10.95,1.45,s],[10.95,2.88,s],.038);
      k.oval(wing,'navy',.22,s*15.51,[[6.62,.05],[7.22,.31],[8.52,.23],[9.03,.026]]);
    }
    if(short){
      k.rod(wing,'gold',[x-.1,.01,1.06*s],[x+.23,.127,half*.91*s],.063);
      const leg=k.joint('Амортизатор',2.58,1.74,0,skin);wheels.push(leg);
      k.rod(leg,'navy',[0,0,s*.49],[-.32,-1.38,s*1.44],.052);
      k.rod(leg,'silver',[1.24,-.11,s*.38],[-.32,-1.38,s*1.44],.041);
      k.rod(leg,'ink',[-.32,-1.39,s*1.34],[-.32,-1.39,s*1.57],.35,20);
      k.rod(leg,'gold',[-.32,-1.39,s*1.57],[-.32,-1.39,s*1.6],.18,16);
      k.rod(p,'silver',[3.24,1.63,s*.32],[5.37,1.63,s*.32],.023);
      k.box(skin,'linen',5,1.99,s*.578,.68,.67,.045);
      for(const d of [0,1])k.box(skin,'red',5,1.99,s*(.609+d*.005),d?.51:.16,d?.16:.51,.021);
    }
  }
  let hood,patient;
  if(short){
    k.oval(f,'sage',1.88,0,[[.06,.31,.33],[.38,.49,.43],[1.84,.56,.52]]);
    k.screw(-.09,1.86,0,1.02,2);
    hood=k.joint('Капот',.59,2.28,-.16,k.skin);
    k.box(hood,'pine',.54,-.27,-.32,1.21,.63,.091);
    for(let j=0;j<8;j++)k.box(hood,'silver',.083+j*.13,-.28,-.38,.04,.32,.045);
    k.box(p,'linen',4.26,1.65,0,1.92,.1,.61);
    k.box(p,'rust',5.39,1.86,.13,.31,.44,.32);
    patient=k.joint('Пассажир',4.27,1.82,0,p);
    k.oval(patient,'sea',0,0,[[-.9,.053],[-.68,.125],[.46,.21],[.63,.045]]);
    k.oval(patient,'wood',.036,0,[[.62,.054],[.74,.146],[.9,.037]]);
    patient.setEnabled(false);
  }else if(asym){
    engine(k,f,.32,1.95,0,1.63);
    k.oval(f,'pine',1.93,0,[[2,.72],[3.6,.69],[7,.48],[13.93,.095]]);
    for(let i=0;i<6;i++)k.box(k.skin,'glass',3.04+i*.46,2.13,-3.18,.407,.74,.071);
    k.box(p,'navy',4.13,1.47,-2.36,.71,.62,.65);
    k.rod(f,'ink',[4.13,1.23,-2.36],[4.13,.77,-2.36],.22,16);
    k.rod(f,'sky',[4.13,.77,-2.36],[4.13,.75,-2.36],.17,16);
    k.chair(3.47,floor,-2.42,.84);
  }else{
    if(wal){
      engine(k,f,5.09,3.57,0,1.41,true,4);
      for(const s of sides)k.rod(f,'ink',[4.23,1.8,s*.51],[3.64,4.53,s*.22],.07);
      k.wing(f,'sea',1,[[1.54,8.94,L,0,.24],[3.48,9.92,L,0,.17]],'red',true);
    }
    if(cat)k.oval(f,'linen',3.14,0,[[5.56,.16],[6.71,1.19,.47],[8.1,1.22,.48],[9.03,.18]]);
    for(let i=0;i<4;i++){
      const x=L*(.34+.055*i);
      k.box(p,gull?'wood':'sea',x,floor+.37,.03,L*.048,.69,w);
      k.box(p,'gold',x,floor+.37,.03,.095,.722,w+.04);
    }
    for(let i=0;i<3;i++)k.rod(p,i%2?'rust':'gold',[L*.556+i*.27,floor,0],[L*.556+i*.27,floor+.88,0],.115,12);
    k.chair(L*.5,floor+.71,0,.74);
  }
  const base=k.finish();
  return {...base,patient,hood,flex,wheels};
}
