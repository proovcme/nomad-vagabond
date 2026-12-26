export const endings={
  hotel:['В «Атласе» дважды пробило полночь','Анри Моро встретил почтовый вагон на крыше. В конверте была вторая половина билета на Кале. Половинки сошлись, даже дырочка от компостера. На обороте рукой Лизы написано «Папа, я в двенадцатом». Из номера позвонили вниз и попросили ещё один стул.'],
  radio:['Почта уходит под облака','Моро отдал проводнику свои часы. Через восемь минут на частоте 411 кГц услышали, как кто-то заводит пружину. «Папа, я слышу тебя. Не клади трубку». Всю ночь в аппаратной читали газету по очереди, чтобы линия не замолчала.']
};
export const ease=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
export const time=m=>'23:'+String(m).padStart(2,'0');
export class Midnight {
  speed=20; regulator=20; distance=0; age=0;
  minute=25; dial=25; checked=false; signal=false; open=0;
  clutch=false; capture=0; route=null; flight=0;
  get ready(){return this.signal&&Math.abs(this.speed-14)<.4}
  get docked(){return this.capture===1}
  get arrived(){return this.flight===1}
  command(k){
    if(k==='faster'||k==='slower'){
      this.regulator=Math.max(8,Math.min(26,this.regulator+(k==='faster'?2:-2)));
    }else if(!this.signal){
      if(k==='back'||k==='forward'){
        this.minute=Math.max(5,Math.min(45,this.minute+(k==='forward'?1:-1)));
        this.checked=false;
      }
      if(k==='ring'){this.signal=this.minute===17;this.checked=true}
    }else if(!this.docked){
      if(k==='clutch'&&this.ready)this.clutch=true;
    }else if(!this.route&&Object.hasOwn(endings,k))this.route=k;
  }
  step(dt){
    // Integrate in port time even when nobody watches the rendezvous.
    while(dt>0){
      const h=Math.min(.05,dt);dt-=h;
      const approach=(x,y,r)=>x+Math.max(-r*h,Math.min(r*h,y-x));
      this.age+=h;
      if(this.signal)this.open=approach(this.open,1,.28);
      this.dial=approach(this.dial,this.minute,6);
      this.speed=approach(this.speed,this.regulator,1.1);
      this.distance+=h*this.speed;
      if(!this.docked){
        if(!this.ready)this.clutch=false;
        this.capture=approach(this.capture,this.clutch?1:0,this.clutch?.125:.23);
      }else if(this.route)this.flight=Math.min(1,this.flight+h/18);
    }
  }
}
