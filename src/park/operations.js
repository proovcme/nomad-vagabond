import {Hoist,clamp} from '../shore/hoist.js';

const ease=(v,t,k,h)=>v+(t-v)*(1-Math.exp(-h*k));
const dec=n=>n.toFixed(1).replace('.',',');
class Exercise{
  started=false; done=false; failure=''; time=0;
  advance(dt){
    if(!this.started||this.done||this.failure||dt<=0)return;
    const steps=Math.ceil(dt*120),h=dt/steps;
    for(let i=0;i<steps&&!this.done&&!this.failure;i++){this.time+=h;this.step(h)}
  }
}

// Metres along the repair lane, positive towards the dock. Distances are
// measured between the stern roller and the casualty's bow fitting.
export class Tow extends Exercise{
  x=0; target=-39; v=0; follow=0; gear=0; line=0; haul=0; tension=0;
  brake=0; paid=0; caught=false; peak=0;
  get gap(){return this.x-this.target-14.48}
  get attached(){return this.line>0}
  get slack(){return Math.max(0,this.line-this.gap)}
  get canPass(){return !this.attached&&this.gap<=14&&Math.abs(this.v)<.55}
  get inBay(){return this.caught&&Math.abs(this.target-15)<6&&Math.max(Math.abs(this.follow),Math.abs(this.v))<.8}
  command(k){
    if(k==='stop')this.gear=0;
    if(k==='back')this.gear=-1;
    if(k==='ahead'&&this.attached)this.gear=1;
    if(k==='full'&&this.attached)this.gear=2;
    if(k==='pass'&&this.canPass){this.line=this.gap+1.6;this.gear=0}
    if(!this.attached)return;
    if(k==='hold')this.haul=0;
    if(k==='heave')this.haul=-1;
    if(k==='pay')this.haul=1;
    if(k==='secure'&&this.inBay){this.done=true;this.haul=this.gear=this.follow=this.v=0}
  }
  step(h){
    this.v=ease(this.v,[-2.8,0,3.8,9][this.gear+1],this.gear?1.12:2.55,h);
    this.brake=Math.max(0,this.brake-h);
    if(this.attached){
      const before=this.line;
      this.line=clamp(this.line+h*this.haul*.94,4.2,25);
      const extension=this.gap-this.line;
      // Elastic towline with a dashpot. A band brake renders before the
      // maximum pull is exceeded. A slack line cannot push the casualty.
      const demand=extension>0?Math.max(0,extension*21+4.4*(this.v-this.follow)):0;
      if(demand>22){
        this.brake=.95;this.haul=0;
        this.line=Math.min(25,this.line+h*(demand-22)*.39);
      }
      this.paid+=this.line-before;
      this.tension=Math.min(demand,22);
      this.peak=Math.max(this.peak,this.tension);
      if(this.tension>1.3)this.caught=true;
      this.follow+=h*(this.tension/3.2-.74*this.follow);
      this.v-=h*this.tension/8.5;
      if(this.gap>27)this.failure='Трос выбран до конца. Повторите подход малым ходом.';
    }
    this.x+=h*this.v;this.target+=h*this.follow;
    if(this.gap<2.8){this.x=this.target+17.28;this.v=Math.max(0,this.v);this.gear=0}
    if(this.x>59||this.target>22)this.failure='Прошли ремонтную люльку. Начните торможение раньше.';
  }
  get hint(){
    if(this.done)return '«Светляк» закреплён у ремонтного причала Порт-Авала.';
    if(this.failure)return this.failure;
    if(!this.attached)return this.canPass?'Подайте конец на нос «Светляка».':this.gap>14?'Задним ходом сблизьтесь до 14 м.':'Стоп. Для передачи конца сбросьте скорость до 0,5 м/с.';
    if(this.brake)return 'Тормоз травит трос. Сбавьте ход.';
    if(!this.caught)return 'Выберите слабину до натяжения троса.';
    if(this.inBay)return 'Закрепите катер в люльке.';
    if(this.haul)return 'Удержите барабан тормозом.';
    return this.target>9?'Стоп. Дождитесь, пока катер погасит ход.':'Малый вперёд. Остановите катер в жёлтой зоне.';
  }
  get status(){return this.attached?'До люльки '+dec(15-this.target)+' м · трос '+dec(this.line)+' м · '+dec(this.tension)+' кН':'До носа '+dec(this.gap)+' м · ход '+dec(this.v)+' м/с'}
}

// Heading and yaw rate in radians. A failed off-axis motor exerts no
// thrust. The helm commands deflection of the vane in the propeller slipstream.
export class Asymmetric extends Exercise{
  x=0; z=0; yaw=0; rate=0; trim=0; thrust=0; power=0; isolated=false;
  command(k){
    if(k==='cut')this.isolated=true;
    if(k==='ahead'&&this.isolated)this.power=1;
    if(k==='slow'&&this.isolated)this.power=.38;
    if(k==='stop')this.power=0;
    if(k==='port'||k==='starboard')this.trim=clamp(this.trim+(k==='port'?-1:1),-5,5);
    if(k==='centre')this.trim=0;
  }
  step(h){
    this.thrust=ease(this.thrust,this.power,this.power?1.25:1.55,h);
    this.rate=ease(this.rate,(.098+.049*this.trim)*this.thrust,1.8,h);
    this.yaw+=this.rate*h;
    this.x+=h*7.2*this.thrust*Math.cos(this.yaw);
    this.z+=h*7.2*this.thrust*Math.sin(this.yaw);
    if(Math.abs(this.z)>8||Math.abs(this.yaw)>.87||this.x>108)this.failure='За границей створа. Повторите заход с поправкой на увод.';
    if(this.x>=98&&Math.abs(this.z)<2.6&&Math.abs(this.yaw)<.16&&this.thrust<.07&&!this.power)this.done=true;
  }
  get hint(){
    if(this.done)return 'Паром у причала. Дежурный механик принял правый мотор.';
    if(this.failure)return this.failure;
    if(!this.isolated)return 'Правый мотор перегрелся. Отключите его до дачи хода.';
    if(this.x>94)return 'Стоп. Удержите смещение до 2,6 м и курс в пределах 9°.';
    if(!this.power)return 'Дайте ход. Для полного хода начните с двух делений влево.';
    return 'Компенсируйте увод вправо. За 8 м до причала уберите тягу и верните руль к нулю.';
  }
  get status(){return 'До цели '+dec(103-this.x)+' м · снос '+dec(this.z)+' м · курс '+dec(this.yaw*180/Math.PI)+'° · руль '+this.trim}
}

export class Plate extends Exercise{
  hoist=new Hoist(); hooked=false; travel=0; lift=0; brake=false;
  command(k){
    if(k==='sling')this.hooked=true;
    if(!this.hooked)return;
    if(k==='up'||k==='down')this.lift=k==='up'?1:-1;
    if(k==='left'||k==='right'){this.travel=k==='left'?-1:1;this.brake=false}
    if(k==='stop'){this.travel=this.lift=0;this.brake=true}
    if(k==='unhook'&&this.hoist.landed)this.done=true;
  }
  step(h){
    if(this.hooked)this.hoist.update(h,this.travel,this.lift,this.brake);
  }
  get hint(){
    const a=this.hoist;
    if(this.done)return 'Лист принят. Тележка свободна для следующей подачи.';
    if(!this.hooked)return 'Стропальщик на месте. Зацепите лист за четыре проушины.';
    if(a.landed)return 'Груз опирается на ложемент. Отдайте стропы.';
    if(a.bottom<.87&&!a.target)return 'Поднимите лист выше ограждения.';
    if(a.target)return 'Затормозите, погасите качание и опустите лист.';
    return a.loadX>2?'Чуть левее, к ложементу.':'Вправо до жёлтого ложемента. Тормозите с упреждением.';
  }
  get status(){const a=this.hoist;return 'Высота '+dec(a.bottom)+' м · до оси '+dec(2-a.loadX)+' м · качание '+dec(a.angle*180/Math.PI)+'°'}
}

// A circuit flown in the moving flight deck frame. The pilot controls the
// takeoff and final approach. An automatic racetrack joins the two legs.
export class PostFlight extends Exercise{
  x=72; y=0; z=-2.7; yaw=0; v=0; sink=1.6; phase='ready'; hook=false; bag=0; leg=0;
  command(k){
    if(k==='send'&&this.phase==='ready')this.phase='roll';
    if(k==='rotate'&&this.phase==='roll'&&this.v>=17)this.phase='climb';
    if(k==='hook')this.hook=true;
    if((k==='up'||k==='down')&&['turn','climb','final'].includes(this.phase))this.sink=clamp(this.sink+(k==='up'?-.4:.4),.4,5);
    if(k==='mail'&&this.phase==='park')this.phase='deliver';
  }
  step(h){
    const flight=this.phase;
    if(flight==='roll'){
      this.v+=2.65*h;this.x-=this.v*h;
      if(this.x< -56)this.failure='Закончилась палуба. Отрывайтесь при 17 м/с.';
    }else if(flight==='climb'){
      this.v=ease(this.v,22,1,h);this.x-=this.v*h;this.y=Math.min(18,this.y+4*h);
      if(this.x<=-163){this.phase='turn';this.leg=0}
    }else if(flight==='turn'){
      // Two half circles with a straight downwind between them.
      const r=57,d=this.leg+=h*22,l=Math.PI*r;
      if(d<l){
        this.yaw=d/r;this.x=-163-r*Math.sin(this.yaw);this.z=-2.7+r*(1-Math.cos(this.yaw));
      }else if(d<l+425){this.x=-163+d-l;this.z=111.3;this.yaw=Math.PI}
      else{
        const a=Math.min(Math.PI,(d-l-425)/r);
        this.yaw=Math.PI+a;this.x=262+r*Math.sin(a);this.z=54.3+r*Math.cos(a);
        if(a>=Math.PI){this.phase='final';this.yaw=0;this.v=20}
      }
    }else if(flight==='final'){
      this.x-=h*this.v;this.y-=this.sink*h;
      if(this.y<=0){
        this.y=0;
        if(this.x>90||this.x<48||this.sink>2.65||!this.hook){
          this.failure=!this.hook?'Гак убран.':this.sink>2.65?'Жёсткая посадка.':this.x>90?'Снизились до кормового среза.':'Перелёт тросов.';
          this.failure+=' Повторите заход.';this.phase='miss';
        }else{this.phase='runout';this.wire=[87,75,63,51].find(x=>x<=this.x+3)}
      }
    }else if(flight==='runout'){
      this.x-=this.v*h;if(this.x+3<=this.wire)this.v=Math.max(0,this.v-h*5.7);
      if(!this.v)this.phase='park';
    }else if(flight==='deliver'){
      this.bag=Math.min(1,this.bag+h*.38);this.done=this.bag===1;
    }
  }
  get hint(){
    if(this.failure)return this.failure;
    if(this.done)return 'Почту принял вахтенный. Сумка на палубе.';
    return {ready:'Почта погружена. Запросите старт.',roll:this.v<17?'Разбег. Ждите 17 м/с.':'Отрыв! Возьмите ручку на себя.',climb:'Набор высоты. Выход на круг.',turn:'Круг ведёт второй пилот. Выпустите гак и задайте снижение около 2 м/с.',final:'Касание между 48 и 90 м. Корректируйте снижение. Проверьте гак.',runout:'Гак зацепился. Идёт торможение.',park:'Передайте сумку дежурному.',deliver:'Принимают почту.'}[this.phase];
  }
  get status(){return 'Ход '+dec(this.v)+' м/с · высота '+dec(this.y)+' м · снижение '+dec(this.sink)+' м/с · гак '+(this.hook?'↓':'↑')}
}
