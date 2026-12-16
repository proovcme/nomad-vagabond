// The service brake decelerates at 1.65 m/s². Calculate both the stopping
// forecast and the actual motion from that value, including the last partial tick.
const brake=1.65;
export const stops=[93,213,346];
export class LastTrain{
  x=0;speed=0;notch=0;stop=0;automatic=false;wait=0;message='';
  get remaining(){return stops[this.stop]-this.x}
  get distance(){return this.speed*this.speed/(2*brake)}
  step(dt){
    if(this.wait>0){
      this.wait=Math.max(0,this.wait-dt);
      if(!this.wait){
        this.stop++;this.message='';
        if(this.stop===stops.length)return true;
      }
      return false;
    }
    const distance=this.remaining;
    if(this.automatic){
      if(this.distance>=distance-1.6)this.notch=-1;
      else this.notch=this.speed>=10?0:1;
    }
    const a=this.notch===1?1.18:this.notch===-1?-brake:-.085;
    const initial=this.speed;
    this.speed=Math.min(13,Math.max(0,initial+a*dt));
    this.x+=(this.speed+initial)*.5*(this.speed===0?initial/-a:dt);
    if(this.remaining< -4){
      this.speed=this.notch=0;
      this.x=stops[this.stop]-30;
      this.message='Проскочили створ. Сдали назад на 30 м. Начните торможение чуть раньше.';
    }else if(!this.speed&&Math.abs(this.remaining)<=4){
      this.wait=3;this.notch=0;
      this.message=['Путеец поднял белый флаг. Впереди новый пролёт.','Сигнал гаснет. На платформе зажглись все окна.','Кале. Поезд дальше не идёт.'][this.stop];
    }else if(initial!==this.speed)this.message='';
    return false;
  }
}
