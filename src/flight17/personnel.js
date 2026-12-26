import {buildGroundCrew,poseGroundCrew} from '../props/groundCrew.js';
import {kit,node,sign,iron,ink,sand,sea,red,gold,rust} from '../park/eastKit.js';

const staff=[
  ['Жаклин Буфонидэ','editor','В графе «иждивенцы» все трое написали «завод». Распределите смену, я поставлю печать.',
    {hat:'beret',hair:'#392839',coat:'#503449',glasses:true,scarf:'#ebbd62',age:true}],
  ['Прораб','deputy','Сколько шихты на ванну? Дайте карандаш. И второй. Первым я буду показывать.',
    {hat:'flat',stache:true,glasses:false,coat:'#465961',width:1.13}],
  ['Алкаш','keeper','Я по пустой таре. По звону скажу, где трещина, а где просто плохо налили.',
    {hat:'wool',nose:11,coat:'#825334',scarf:'#ab5435',beard:true}],
  ['Блондинка','leonie','Если валки крутятся в одну сторону, у нас получается очень дорогой стеклобой.',
    {hat:'beret',hair:'#f7d175',coat:'#225567',scarf:'#f1ab42',freckles:true}]
];
const posts=['Шихта','Контроль','Валки'];
export class Staffing{
  constructor(){
    this.assign=[0,0,0];this.pick=0;this.signed=false;this.line=staff[0][2];this.since=0;
  }
  speak(i,time){
    this.portrait=true;this.pick=i;this.since=time;this.line=staff[i][2];
  }
  place(post,time){
    if(!this.pick||this.signed)return;
    const former=this.assign.indexOf(this.pick);
    if(former!==-1)this.assign[former]=0;
    this.assign[post]=this.pick;this.portrait=false;this.pick=0;this.since=time;
    this.line=this.assign.every(Boolean)?'Жаклин уже сняла колпачок с ручки. Последний шанс передумать.':'Следующий! Медсправку на стол. Резюме у нас пишет мастер после первой смены.';
  }
  stamp(time){
    if(!this.assign.every(Boolean))return;
    this.signed=!this.signed;this.portrait=false;this.pick=0;this.since=time;
    this.line=!this.signed?'Вернулись? А я только проветрила.':this.assign.every((n,i)=>n===i+1)?
      'Первый раз вижу, чтобы у всех троих совпала профессия. Подписываю.':'Подписываю. На всякий случай оставлю бланк акта о браке.';
  }
  onDuty(post){return this.signed&&this.assign[post]===post+1}
}
export function personnel(parent){
  const team=new Staffing(),office=node(parent,'Бюро найма',-8.3,0,4.59);
  const f=kit(office,'Бюро и архив','timber');
  f.box(0,1.42,-2.36,8.5,2.84,.22,'#895432');
  for(let j=0;j<21;j++)f.box(j*.4-4,1.37,-2.23,.035,2.76,.055,'#b67a49');
  f.box(-2,.85,-.03,2.88,.14,1.01,'#683c26');
  for(const x of [-3.08,-1.03]){
    f.box(x,.4,0,.53,.8,.82,sea);
    for(let i=0;i<3;i++)f.box(x,.166+.24*i,.42,.45,.166,.041,iron);
  }
  for(const x of [-3.12,-2.67,-1.42]){
    f.box(x,.951,0,.38,.07,.45,sand);
    for(let j=0;j<5;j++)f.box(x,.99,j*.055-.11,.27,.005,.009,ink);
  }
  f.pipe([-1.07,.91,.21],[-1.07,1.11,.21],.081,ink);
  f.pipe([-1.07,.99,.21],[-1.02,1.36,.18],.008,gold);
  f.box(-2.01,1.021,.39,1.16,.22,.059,ink);
  f.pipe([-3.24,.93,-.33],[-3.24,1.54,-.33],.027,gold);
  f.oval(-3.24,1.53,-.33,.55,.21,.23,sea);
  f.box(-3.24,1.47,-.33,.47,.031,.2,'#ffec92');
  for(let i=0;i<7;i++){
    const x=-.24+i*.62;
    f.box(x,1.11,-1.94,.61,2.22,.58,sea);
    for(let j=0;j<6;j++){
      f.box(x,.23+.34*j,-1.63,.55,.31,.06,iron);
      f.box(x,.23+.34*j,-1.59,.23,.096,.014,j%2?sand:gold);
    }
  }
  f.hoop(-.5,2.29,-2.09,.75,.062,gold,'z');f.pipe([-.5,2.29,-2.21],[-.5,2.29,-2.08],.35,sand);
  for(const [x,y] of [[-.35,2.24],[-.58,2.56]])f.bar([-.5,2.29,-2.065],[x,y,-2.065],.015,ink);
  f.finish();
  const labels=node(office,'Таблички');
  sign(labels,'J. BUFONIDAE',-2.01,1.024,.428,1.13,.176);
  sign(labels,'BUREAU DU PERSONNEL',-2.38,2.34,-2.186,2.85,.414);
  const seal=node(office,'Печать',-1.89,.94,0),stamp=kit(seal,'Штемпель');
  stamp.box(0,0,0,.25,.07,.17,red);stamp.pipe([0,.03,0],[0,.21,0],.042,ink);stamp.oval(0,.21,0,.17,.1,.17,gold);stamp.finish();
  const queue=[[-2,-.77],[-.18,-.21],[1.04,-.36],[2.25,-.54]];
  const ends=[[-5.66,1.38],[7.12,2.48],[3.32,3.04]];
  const crew=staff.map(([name,character,,features],i)=>{
    const actor=buildGroundCrew(office,name,i,'dispatch',{character,features});
    actor.root.position.set(queue[i][0],0,queue[i][1]);actor.root.scaling.setAll([1.01,1.06,.966,1][i]);actor.distance=0;
    return actor;
  });

  function update(dt,time,near){
    for(const [i,p] of crew.entries()){
      const post=team.signed?team.assign.indexOf(i):-1;
      const end=ends[post],x=end?end[0]+8.3:queue[i][0],z=end?end[1]-4.59:queue[i][1];
      const at=p.root.position;
      // Stay in the aisle until opposite the destination. The furnace
      // projects beyond the rollers and blocks the straight diagonal.
      const aisle=-.49,across=i>0&&Math.abs(at.x-x)>.01;
      const dx=across&&Math.abs(at.z-aisle)>.01?0:x-at.x,dz=(across?aisle:z)-at.z,dist=Math.hypot(dx,dz),step=Math.min(1.34*dt,dist);
      if(dist>.001){at.x+=dx*step/dist;at.z+=dz*step/dist;p.distance+=step}
      if(p.root.isEnabled(false)!==near)p.root.setEnabled(near);
      if(!near)continue;
      p.root.rotation.y=dist>.01?Math.atan2(dx,dz):end?Math.PI:i?-.48:0;
      const speaking=i===team.pick;
      poseGroundCrew(p,time,dist>.01?1:0,false,{travel:p.distance,beat:speaking?time-team.since:-1,duration:4.7,attention:speaking?1:.4});
    }
    seal.position.y=.974+(team.signed?.24*Math.max(0,1-(time-team.since)*2):0);
  }
  return {team,office,crew,update,command(key,time){
    const [act,n]=key.split('-');
    if(act==='talk')team.speak(+n,time);
    if(act==='all'){team.portrait=false;team.pick=0;team.line=staff[0][2]}
    if(act==='place')team.place(+n,time);
    if(act==='stamp')team.stamp(time);
  },panel(button,view){
    const actions=staff.map(([name],i)=>button('talk-'+i,i?name:'Жаклин')).join('');
    const jobs=team.pick&&!team.signed?posts.map((name,i)=>button('place-'+i,'→ '+name)).join(''):'';
    const submit=team.assign.every(Boolean)?button('stamp',team.signed?'Пересмотреть':'Подписать'):'';
    return [staff[team.pick][0],team.line,posts.map((name,i)=>name+' · '+(team.assign[i]?staff[team.assign[i]][0]:'—')).join('   /   '),actions+jobs+submit+(team.portrait?button('all','Все'):'' )+view('glasscut','В цех')];
  }};
}
