// Port seconds and metres. The carriage runs from u=1 at the liner to u=0
// at the landing stage. All the timing, including the shot, uses ship time.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const ease=v=>clamp(v)**2*(3-2*clamp(v));
export const duration=1.6;
export class Crossing{
  constructor(turn=0){
    this.turn=turn;
    this.code=['·——·','—··—','··—·','—·——','·—··'][turn%5];
    this.age=0;this.phase='call';this.reply='';this.tape='';this.note='';
    this.aim=0;this.gust=0;this.shot=null;this.tries=0;
    this.remaining=1;this.speed=0;this.drive=0;this.strain=0;this.damage=0;
    this.breaks=0;this.choice='';this.out=0;
  }
  get flash(){
    let t=this.age%6;
    for(const c of this.code){
      const on=c==='·'?.28:.89;
      if(t<on)return true;
      t-=on+.39;if(t<0)return false;
    }
    return false;
  }
  get ready(){return this.age>=8}
  get lift(){return ease(this.age/8)}
  get x(){return -126*(1-this.lift)+14*Math.sin(this.age*.33)+this.out**2*.46}
  get y(){return 12-55*(1-this.lift)+Math.sin(this.age*.56)*2.1+this.out*1.6}
  get z(){return -164-90*(1-this.lift)-this.out*3}
  // The rangefinder compensates elevation and range. The operator sets
  // crosswind correction. The target keeps moving during the flight.
  get drift(){return this.gust*duration*.71}
  get error(){return this.aim+this.drift-14*Math.sin((this.age+duration)*.33)}
  get window(){return this.phase==='aim'&&this.ready&&Math.abs(this.error)<4.2}
  get load(){return clamp(36+this.speed*34+21*Math.sin(this.age*1.15)+Math.abs(this.gust)*1.4,4,135)}
  command(key){
    if(this.phase==='call'){
      if(key==='clear'){this.reply='';this.note='';return}
      if(!['dot','dash'].includes(key))return;
      this.note='';this.reply+=key==='dot'?'·':'—';
      if(this.reply.length===4){
        if(this.reply===this.code){this.phase='aim';this.note='Ответ принят'}
        else{this.note='Не разобрали «'+this.reply+'». Ещё раз.';this.reply=''}
      }
    }else if(this.phase==='aim'){
      if(key==='left'||key==='right')this.aim=clamp(this.aim+(key==='left'?2:-2),-36,36);
      if(key==='fire'&&this.ready){
        this.phase='shot';this.tries++;this.note='';
        this.shot={t:0,x:this.aim,drift:this.drift,y:9.6+Math.sin((this.age+duration)*.56)*2.1};
      }
    }else if(this.phase==='haul'){
      if(key==='slow')this.drive=.68;
      if(key==='fast')this.drive=1.86;
      if(key==='brake')this.drive=0;
      if(key==='slack')this.drive=-.51;
    }else if(this.phase==='letter'&&(key==='father'||key==='press')){
      this.choice=key;this.phase='gone';
    }
  }
  step(dt,wind){
    for(let left=dt;left>1e-8;left-=1/60){
      const h=Math.min(left,1/60);
      this.age+=h;
      this.gust+=(clamp(wind,-12,12)+2*Math.sin(this.age*.73)-this.gust)*(1-Math.exp(-h*1.8));
      if(this.phase==='gone')this.out+=h;
      if(this.phase==='call'){
        if(this.age>=6)this.tape=this.code;
        else{
          let t=this.age;this.tape='';
          for(const c of this.code){
            t-=c==='·'?.28:.89;if(t<0)break;
            this.tape+=c;t-=.39;
          }
        }
      }
      if(this.phase==='shot'){
        const s=this.shot;s.t+=h;
        if(s.t>=duration){
          const miss=s.x+s.drift-this.x;
          if(Math.abs(miss)<4.2){
            this.phase='haul';this.note='Зацеп!';this.drive=this.speed=this.damage=0;
          }else{
            this.phase='aim';this.note='Промах на '+Math.round(Math.abs(miss))+' м '+(miss>0?'влево':'вправо');
          }
          this.shot=null;
        }
      }else if(this.phase==='haul'){
        this.speed+=(this.drive-this.speed)*(1-Math.exp(-h*2.7));
        this.strain+=(this.load-this.strain)*(1-Math.exp(-h*5));
        this.damage=clamp(this.damage+h*(this.strain>100?(this.strain-94)/22:-.62));
        this.remaining=clamp(this.remaining-this.speed*h/12);
        if(this.damage>=1){
          // The mail car's spring brake catches the safety runner. A new
          // pilot line can be shot without losing the letter.
          this.phase='aim';this.note='Линь лопнул. Почта на страховке.';this.breaks++;
          this.drive=this.speed=0;this.strain=0;
        }else if(!this.remaining){
          this.phase='letter';this.note='';this.drive=this.speed=0;
        }
      }
    }
  }
}
