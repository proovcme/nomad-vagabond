import {clamp,smooth} from '../rail/dispatch.js';
import {kit,node,iron,ink,sand,sea,red,gold} from '../park/eastKit.js';
import {airframeKit,sides} from '../props/airframeKit.js';
import {shine} from '../under/town.js';

// A fictional postal capsule, launched on a fixed ride over the coast.
// The film is only available to the observer network after recovery.
export class Sounding{
  constructor(life){
    this.life=life;this.phase='ready';this.t=0;
    this.x=this.z=this.y=this.age=this.samples=this.wind=this.spin=this.angle=0;
    this.a=-14;this.b=this.h=0;this.length=0;this.order=0;
    this.flying=false;this.auto=false;this.kits=2;
    this.note='Пуск с крыши. На вершине дуги раскройте парашют. Можно поручить рейс автоэкипажу.';
  }
  get gap(){return Math.hypot(this.a-this.x,this.b-this.z)}
  get caught(){return this.phase==='reel'||this.phase==='home'}
  get open(){return this.phase==='fall'}
  get ready(){return ['ready','lost','done'].includes(this.phase)}
  command(k){
    if(k==='fire'&&this.ready&&!this.flying){
      if(!this.life.grid.power('dover','guard','guard/dover')){this.note='Дувр без питания.';return}
      if(!this.kits){
        if(!this.life.logistics.coast[1].parts){this.note='Ждём узлы с ремонтного мола.';return}
        this.life.logistics.coast[1].parts--;this.kits=2;
      }
      this.kits--;this.phase='rise';this.t=this.age=this.x=this.z=this.wind=this.order=0;
      this.note='Дождитесь вершины. Вертолёт уже можно отправить.';
    }
    if(k==='silk'&&this.phase==='rise'&&this.age>=7){
      this.phase='fall';this.note='Спуск на парашюте. Подведите Fw 61 и опустите крюк на 11 м.';
    }
    if(k==='send'&&!this.ready&&!this.flying){
      this.flying=true;this.spin=0;
    }
    if(k==='assist')this.auto=!this.auto;
    if(k==='pay')this.order=1;
    if(k==='wind')this.order=-1;
    if(k==='stop')this.order=0;
    if(k==='hook'&&this.open&&this.flying){
      if(this.gap<2.2&&Math.abs(this.h-this.length-this.y)<1.9){
        this.phase='reel';this.note='Замок закрыт. Поднимите самописец.';this.order=0;
      }else this.note='Промах. Дождитесь сближения и выставьте длину троса.';
    }
  }
  step(dt,wind){
    if(this.ready&&!this.flying)return;
    for(let left=dt;left>1e-8;left-=1/30){
      const h=Math.min(left,1/30);
      this.t+=h;this.age+=h;
      if(this.auto&&!this.ready&&!this.flying)this.command('send');
      if(this.phase==='rise'){
        this.y=355*Math.sin(Math.min(1,this.age/20)*Math.PI)**2;
        if(this.age>=7&&this.age<7+h)this.note='Вершина близко · раскрывайте парашют';
        if(this.age>=10&&this.auto)this.command('silk');
        if(this.age>14)this.command('silk');
      }
      if(this.open||this.phase==='rise'){
        this.wind=Math.max(this.wind,wind.speed);
        const sail=this.open?.46:.033;
        this.x+=h*wind.x*sail;this.z+=h*wind.z*sail;
        if(this.open)this.y-=h*4.3;
        if(this.y<0){this.phase='lost';this.y=0;this.note='Зонд ушёл в облака. Новый пуск после посадки.'}
      }
      if(!this.flying)continue;
      this.spin=Math.min(1,this.spin+h*.36);this.angle+=h*this.spin;
      const back=this.phase==='home'||this.phase==='lost';
      // Climb beside the parachute. Cross above it only with clearance.
      const offset=this.caught?0:14*(1-smooth((this.h-this.y-7)/3));
      const dx=(back?-14:this.x-offset)-this.a,dz=(back?0:this.z)-this.b,r=Math.hypot(dx,dz);
      const maxStep=h*23*this.spin;
      const travel=Math.min(1,maxStep/Math.max(.0001,r));
      this.a+=dx*travel;this.b+=dz*travel;
      const altitude=back?(r>1?Math.max(14,this.h-13*h):0):this.caught?this.h:this.y+11;
      this.h+=clamp(altitude-this.h,-13*h,14*h)*this.spin;
      if(this.auto)this.order=this.open?(this.length<11?1:0):-1;
      if(back)this.order=-1;
      this.length=clamp(this.length+this.order*h*2.9,0,11);
      if(this.open&&this.auto&&this.length===11)this.command('hook');
      if(this.caught){
        this.x=this.a;this.z=this.b;this.y=this.h-this.length;
        if(this.length<.05){this.phase='home';this.note='Самописец на борту. Возвращаемся к командному залу.'}
      }
      if(back&&this.h<.01&&r<1){
        this.flying=false;this.spin=0;this.h=0;this.length=0;
        if(this.phase==='home'){
          this.phase='done';this.samples++;
          this.life.soundingUntil=this.life.now+360;
          this.note='Лента в штабе. ВНОС получает поправку на облачность на 12 портовых часов.';
          this.life.meridian.post(this.life.now,'Метеослужба',this.note);this.life.event(this.note);
        }
      }
    }
  }
}

function transverse(scene){
  const k=airframeKit(scene,'Почтовый Fw 61'),{fixed:g,inside,skin}=k,rotors=[];
  k.oval(skin,'silver',1.33,0,[[-2.8,.41],[-2.19,.54],[-1.3,.57],[.12,.52],[2,.31],[4.4,.15],[4.65,.071]]);
  k.oval(skin,'red',1.33,0,[[-2.96,.32],[-2.71,.56],[-2.34,.57]]);
  k.oval(g,'navy',1.87,0,[[-1.61,.02],[-1.4,.17],[-.44,.14],[-.25,.04]]);
  k.pilot(-.83,1.52,0,.7,g);
  k.chair(-.81,1.22,0,.7);
  k.rod(inside,'gold',[-2.87,1.33,0],[.15,1.33,0],.084);
  for(let i=0;i<9;i++){
    const a=2*Math.PI*i/9;
    k.rod(inside,'ink',[-2.53,1.33,0],[-2.53,1.33+.46*Math.cos(a),.46*Math.sin(a)],.098,12);
  }
  for(const s of sides){
    k.line(inside,'sea',[[-2.74,1.03,s*.29],[4.4,1.29,s*.07],[-2.74,1.63,s*.32]],.036);
    k.rod(inside,'gold',[0,1.33,0],[0,3.15,s*5.2],.053);
    for(let i=0;i<6;i++)k.rod(inside,'pine',[.57*i,1.08+i*.033,s*.21],[.57*i+.57,1.57-i*.034,s*.21],.036);
  }
  k.rod(inside,'rust',[.34,1.31,-.34],[.34,1.31,.34],.245,20);
  k.screw(-3.11,1.33,0,.91,2,1);
  k.wing(g,'red',1,[[1.27,3,4.76,0,.15],[2.37,3.54,4.61,0,.11],[2.83,4,4.53,0,.08]],'linen',true);
  for(const s of sides){
    k.wing(g,'silver',s,[[0,3.19,4.54,1.32,.19],[1.3,3.41,4.36,1.43,.1],[1.53,3.62,4.3,1.43,.05]]);
    const hub=[0,3.15,s*5.2];
    for(const x of [-1.4,1.4]){
      k.line(g,'pine',[[x,1.43,s*.29],hub,[0,.86,s*.38]],.057);
      k.line(g,'ink',[[x,.34,s*1.12],[x,.97,0],[x-.33,1.23,s*.46]],.051);
      k.rod(g,'ink',[x,.32,s],[x,.32,s*1.24],.31,18);
      k.rod(g,'red',[x,.32,s*1.1],[x,.32,s*1.27],.16,18);
    }
    k.line(g,'ink',[[0,1.13,s*.44],[0,2.61,s*4.69],hub,[0,3.68,s*5.2]],.087);
    const rotor=k.joint('Поперечный винт',0,3.7,s*5.2);rotors.push(rotor);
    for(let j=0;j<3;j++){
      const blade=k.joint('Лопасть',0,0,0,rotor);blade.rotation.y=j*Math.PI*2/3;
      k.box(blade,'linen',2.4,0,0,4.6,.049,.22);k.box(blade,'red',4.76,0,0,.19,.05,.22);
    }
    k.box(inside,'gold',-.36,1.37,s*.32,.24,.31,.16);
  }
  const model=k.finish();return {model,rotors};
}
export function range(tower,views,owned){
  const base=node(tower,'Метеопочта',-14,61.61,-.94),scene=base.getScene();
  const pad=kit(base,'Пусковая станция');
  pad.pipe([0,.01,0],[0,.25,0],1.53,ink);
  for(const x of [-.54,.54]){
    pad.box(x,1.46,0,.071,2.84,.081,iron);
    pad.bar([x,2.31,0],[x*2,.24,.63],.038,red);
  }
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12;
    pad.box(1.37*Math.cos(a),.27,1.37*Math.sin(a),.23,.04,.131,i%2?red:sand,-a);
  }
  for(const z of [-1,1]){
    pad.box(-14,-.07,2*z,6,.11,.14,sand);
    if(z>0)pad.box(-14,-.07,0,.14,.12,3.9,sand);
    for(let j=0;j<5;j++)pad.box(-3-j*1.52,-.059,z*1.18,1,.12,.074,gold);
  }
  pad.finish();
  const craft=node(base,'Зонд'),rocket=node(craft,'Ракета'),g=kit(rocket,'Метеозонд');
  const casing=node(rocket,'Обшивка'),shell=kit(casing,'Дюраль');
  shell.pipe([0,.21,0],[0,1.91,0],.18,sand);shell.finish();
  g.pipe([0,.23,0],[0,1.91,0],.056,ink);
  for(const x of [-.095,.095])g.pipe([x,.32,0],[x,1.9,0],.018,iron);
  for(let i=0;i<7;i++)g.pipe([0,.62+i*.08,0],[0,.68+i*.08,0],.144,i%2?sea:iron);
  g.pipe([0,1.26,0],[0,1.64,0],.103,gold);
  for(let i=0;i<6;i++)g.box(0,1.31+i*.053,.105,.15,.014,.014,sand);
  for(const y of [.35,.51,1.66,1.79])g.pipe([0,y,0],[0,y+.087,0],.189,red);
  for(let i=0;i<4;i++){const a=i*Math.PI/2;g.bar([0,.71,0],[.44*Math.cos(a),.21,.44*Math.sin(a)],.064,iron)}
  g.oval(0,1.97,0,.36,.83,.36,red);g.finish();
  const jet=node(rocket,'Факел'),burn=kit(jet,'Выход');
  burn.oval(0,-1.54,0,.27,3.52,.27,sand);shine(burn.finish(),'Пламя',7,2.43,.28,owned);
  const canopy=node(craft,'Купол'),c=kit(canopy,'Шёлк');
  for(let j=0;j<16;j++){
    const a=j*Math.PI/8,x=Math.cos(a),z=Math.sin(a);
    c.oval(1.63*x,4.95,1.63*z,1.39,1.18,1.39,j%2?sand:red);
    c.bar([2*x,4.89,2*z],[0,.61,0],.019,sand);
  }
  c.oval(0,5.51,0,3.61,1.1,3.61,sand);c.finish();
  const recorder=node(craft,'Капсула'),d=kit(recorder,'Барограф');
  d.pipe([0,.11,0],[0,.71,0],.32,gold);d.hoop(0,.84,0,.41,.054,ink,'z');
  for(const y of [.13,.21,.56,.67])d.pipe([0,y,0],[0,y+.04,0],.339,red);
  for(const x of [-.14,.14])d.bar([x,.72,0],[x,.9,0],.029,iron);
  d.box(0,.4,.32,.41,.21,.025,sand);
  for(let i=0;i<5;i++)d.box((i-2)*.061,.4,.34,.031,.13,.021,ink);
  d.finish();
  const {model,rotors}=transverse(scene),ship=model.root;owned.push(model.mat);ship.parent=base;
  const rope=node(ship,'Гак'),cable=kit(rope,'Трос');
  cable.pipe([0,0,0],[0,-1,0],.026,ink);cable.finish();
  const hook=node(ship,'Крюк'),ironwork=kit(hook,'Дуга');ironwork.hoop(0,0,0,.34,.061,gold,'z');ironwork.finish();
  const streak=node(base,'Инверсия'),stack=kit(streak,'Дым');
  for(let i=0;i<24;i++)stack.oval(.12*Math.sin(i),i/24,.16*Math.cos(i),1.09-i*.025,.077,1.04-i*.023,sand);
  const fog=shine(stack.finish(),'След',.81,.79,.69,owned);fog.alpha=.36;
  views.rocket=[craft,[0,1.33,0],[3.6,2.3,4.54]];
  views.probeCut=[craft,[0,1.21,0],[1.6,1.55,3.6]];
  views.fwCut=[ship,[0,1.52,0],[3.6,3.65,7.85]];
  views.silk=[craft,[0,4,0],[10,7,15]];
  views.fw61=[ship,[0,1.53,0],[-11,7,14]];
  views.fwCab=[ship,[-7,.1,0],[-1.23,2.35,0]];
  views.hook=[hook,[0,.25,0],[3,1.71,5.3]];
  return (s,t,id)=>{
    model.cut(id==='fwCut');casing.setEnabled(id!=='probeCut');
    ship.position.set(s.a,s.h,s.b);
    ship.rotation.z=s.flying&&!s.caught?.031*Math.sin(t*1.7):0;
    model.tick(s.angle);rotors.forEach((v,i)=>v.rotation.y=(i?1:-1)*s.angle*15);
    if(s.ready)craft.position.setAll(0);else craft.position.set(s.x,s.y,s.z);
    const up=s.phase==='rise';
    rocket.setEnabled(s.ready||up);jet.setEnabled(up&&s.t<6);
    streak.position.set(s.x*.5,0,s.z*.5);
    streak.setEnabled(up&&s.t<8);streak.scaling.y=Math.max(.001,s.y);fog.alpha=.45*(1-smooth(s.t/8));
    canopy.setEnabled(s.open);recorder.setEnabled(s.open||s.caught);
    rope.scaling.y=Math.max(.001,s.length);hook.position.y=1-s.length;rope.position.y=1;

    views.rocket[2][0]=s.open?9:3.6;views.rocket[2][2]=s.open?14:4.54;
  };
}
