import {airframeKit,sides} from './airframeKit.js';

// Three fictional Channel machines. Cockpits, stations and engineering
// details are game reconstructions, not claimed dimensions of the originals.
export const racers=[
  {id:'float',name:'«Стрела»',place:'Гидрогоночный · по мотивам Macchi MC.72',length:8.5,span:9.6,height:3.58,
    link:'https://www.aeronautica.difesa.it/2022/12/22/macchi-mc72/',
    text:'Два поплавка, длинный моторный отсек, латунные поверхности охлаждения на крыльях и встречное вращение винтов. Разведывает проход под туманом.',
    rooms:[['Винты',1.8,1.93,4.7,'Две втулки на общей оси вращаются в разные стороны.'],['Кабина',5.04,2.2,3.8,'Пилот сидит позади длинного блока цилиндров. Впереди виден приборный щиток.']]},
  {id:'sprint',name:'«Шмель-Р»',place:'Гоночный · по мотивам Gee Bee R-1',length:5.7,span:7.8,height:2.86,
    link:'https://airandspace.si.edu/collection-media/NASM-214DB6E2F40C2_008',
    text:'Вокруг звездообразного мотора собран короткий фюзеляж. На гонках над Дувром лётчик видит поворот раньше, чем посадочную полосу.',
    rooms:[['Звезда',.96,1.44,2.84,'Девять цилиндров разошлись лучами вокруг картера. Сзади виден противопожарный щит.'],['Кабина',3.94,1.56,3.04,'Чтобы оглядеться на рулении, пилот ведёт машину змейкой.']]},
  {id:'gyro',name:'«Сверчок»',place:'Автожир · по мотивам Cierva C.30A',length:6.4,span:11.2,height:3.65,
    link:'https://collection.sciencemuseumgroup.org.uk/objects/co29648/cierva-c-30a-autogyro-autogyro',
    text:'Носовой винт создаёт тягу, над открытыми кабинами вращается несущий ротор. На автожире осматривают тросы и почтовые мачты.',
    rooms:[['Мачта',2.52,2.56,4.4,'Пирамида подкосов передаёт усилие от втулки к силовым узлам фюзеляжа.'],['Два места',3.01,1.53,4.65,'В переднем кресле летит наблюдатель. Сзади лётчик, перед ним шесть приборов.']]}
];
export function sportPlane(scene,id,flight=false){
  const k=airframeKit(scene,id,flight);
  const {fixed,inside,skin,wing,loft,rod,box,oval,screw}=k;
  const sea=id==='float',gyro=id==='gyro'||id==='c30',race=!sea&&!gyro;
  const {length:L,span}=id==='c30'?{length:6,span:11.28}:racers.find(a=>a.id===id);
  const y=sea?1.98:gyro?1.36:1.45,r=race?.88:sea?.49:.46;
  const pilot=sea?5.08:gyro?3.47:3.96;
  const tone=id==='c30'?'sea':gyro?'gold':'red';
  const rings=[[.38,.8],[.54,1],[1.32,1.03],[pilot-.8,.87],[pilot,.77],[pilot+.46,.67],[L-.53,.24],[L,.033]];
  for(const s of sides){
    const p=s===1?fixed:skin;
    loft(p,(i,j)=>j>10?'navy':j===9?'gold':race&&i>1?'linen':tone,rings.map(([x,h])=>
      Array.from({length:15},(_,j)=>[x,y+Math.cos(j*Math.PI/14)*h*r,s*.87*Math.sin(j*Math.PI/14)*h*r])),false);
    for(const [x,h] of rings.slice(1,-1))rod(inside,'silver',[x,y-h*r*.91,0],[x,y+h*r*.91,0],.024);
    if(!gyro){
      const w=span/2,x=sea?2.54:1.36;
      wing(p,tone,s,[[0,x,x+2,y-.34,.25],[w*.73,x+.19,x+1.75,y-.14,.18],[w-.13,x+.57,x+1.34,y-.08,.09],[w,x+.86,x+1,y-.06,.04]]);
      rod(p,'ink',[x+.37,y+.52,0],[x+.81,y-.04,s*w*.68],.014);
      rod(p,'ink',[x+.81,y-.17,s*w*.68],[x+.32,.42,s*1.01],.015);
      if(sea)for(let i=0;i<10;i++)rod(p,'gold',[x+.44+i*.094,y-.19,s*.63],[x+.62+i*.076,y+.005,s*3.59],.032);
    }
    wing(p,gyro?'navy':'linen',s,[[0,L-1.6,L,y+.04,.13],[1.37,L-.98,L-.07,y+.06,.095],[1.59,L-.63,L-.24,y+.1,.054]],tone);
    if(sea){
      oval(p,'red',.28,s*1.01,[[.15,.036],[.87,.246],[2.28,.282],[3.4,.258],[3.5,.165],[6.79,.084],[7,.009]]);
      box(p,'gold',2.18,.527,s*1.01,2.94,.04,.24);
      for(const x of [1.73,4.73])rod(p,'silver',[x,y-.16,s*.24],[x-.4,.49,s*1.01],.061);
      rod(p,'navy',[1.58,.35,s*1.01],[4.3,.35,-s*1.01],.022);
    }else{
      const foot=[1.69,.325,s*1.06];
      for(const x of [1.22,2.62])rod(p,'navy',[x,y-.27,s*.26],foot,.056);
      rod(p,'ink',foot,[1.69,.325,s*1.23],.32,20);
      rod(p,'gold',foot,[1.69,.325,s*1.26],.15,16);
      if(race)oval(p,'red',.46,s*1.15,[[1.21,.04],[1.54,.32,.17],[1.93,.27,.15],[2.57,.026]]);
    }
  }
  wing(fixed,tone,1,[[y,L-1.54,L,0,.165],[y+1.02,L-.84,L-.04,0,.12],[y+1.31,L-.46,L-.21,0,.073]],'navy',true);
  screw(.246,y,0,sea?1.18:1.12,2);
  if(sea)screw(.062,y,0,1.18,2,-1);
  oval(inside,'navy',y,0,[[.21,.134],[.48,.21],[sea?3.82:1.43,.2]]);
  if(sea){
    for(let i=0;i<12;i++){
      const x=.56+i*.257;
      box(inside,'sea',x,y+.03,0,.237,.52,.53);
      rod(inside,'silver',[x,y+.19,0],[x,y+.18,-.34],.059);
      box(inside,'gold',x,y+.32,0,.22,.077,.45);
    }
  }else for(let i=0;i<9;i++){
    const a=2*Math.PI*i/9,point=(t,x=.79)=>[x,y+Math.sin(a)*t*r,Math.cos(a)*t*r];
    rod(inside,'silver',point(.13),point(.93),r*.184);
    for(let j=0;j<5;j++)rod(inside,'ink',point(.57+j*.08),point(.593+j*.08),r*.208);
    rod(inside,'gold',point(.3,.57),point(.85,.69),.024);
  }
  for(const x of gyro?[2.26,pilot]:[pilot]){
    const floor=y-(race?.54:.4);
    box(inside,'wood',x-.26,floor,0,1.29,.068,.62);
    k.chair(x,floor,0,.83);k.panel(x-.59,floor+.72,.13,.52);
    k.pilot(x,floor,0,.89,fixed);
    oval(skin,'glass',y+.69*r,0,[[x-.64,.017],[x-.33,.36,.25],[x+.22,.3,.28],[x+.52,.014]]);
  }
  if(gyro){
    if(id==='c30'){
      for(const s of sides)wing(s<0?skin:fixed,'red',1,[[1.04,4.88,5.89,s*1.18,.069],[1.91,5.24,5.74,s*1.18,.047]],'linen',true);
      box(inside,'rust',2.81,1.21,0,.41,.32,.53);
    }
    const hub=k.joint('Rotor head',2.79,3.33,0);
    for(const s of sides){
      for(const x of [1.62,3.41])rod(s>0?fixed:skin,'navy',[x,y+.15,s*.31],[2.79,3.33,0],.048);
      rod(fixed,'silver',[2.79,3.11,0],[2.79,3.41,0],.092);
    }
    for(let i=0;i<3;i++){
      const blade=k.joint('Blade',0,0,0,hub);
      blade.rotation.y=i*2*Math.PI/3;
      wing(blade,'silver',1,[[0,-.076,.076,0,.062],[.6,-.18,.18,0,.057],[5.33,-.16,.16,.16,.047],[span/2,-.124,.124,.18,.039]]);
    }
    k.moving.push(t=>hub.rotation.y=t*4.4);
  }
  return k.finish();
}
