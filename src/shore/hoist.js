// Trolley and variable-length pendulum, metres and seconds. Positive rope
// speed pays out. The drum brake holds the cable, not the suspended load.
export const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export class Hoist{
  constructor(){
    this.x=-2;this.length=2.94;this.v=this.speed=this.angle=this.spin=this.time=0;
    this.landed=false;
  }
  get loadX(){return this.x+this.length*Math.sin(this.angle)}
  get bottom(){return 3.04-this.length*Math.cos(this.angle)}
  get target(){return Math.abs(this.loadX-2)<.38}
  update(dt,drive,lift,brake){
    this.time+=dt;
    const h=1/120;
    while(this.time>=h){
      this.time-=h;
      if(this.landed)continue;
      this.speed+=clamp(-lift*.84-this.speed,-2*h,2*h);
      this.length=clamp(this.length+h*this.speed,.64,2.94);
      const old=this.v;
      const limit=brake?3.5:1.75;
      const blocked=this.bottom<.86&&!this.target;
      this.v+=clamp((blocked||brake?0:drive*1.38)-this.v,-limit*h,limit*h);
      this.x=clamp(this.x+h*this.v,-2.14,2.14);
      if(Math.abs(this.x)>=2.14)this.v=0;
      const a=(this.v-old)/h;
      this.spin-=h*((9.81*Math.sin(this.angle)+a*Math.cos(this.angle)+2*this.speed*this.spin)/this.length+1.24*this.spin);
      this.angle+=h*this.spin;
      if(this.bottom<=.86&&this.loadX>1&&!this.target){
        this.length=Math.min(this.length,2.18);
        this.speed=0;
      }
      if(this.target&&this.bottom<=.74){
        this.length=2.30/Math.cos(this.angle);
        this.speed=0;
        if(Math.abs(this.v)<.07&&Math.abs(this.spin)<.09&&Math.abs(this.angle)<.05)this.landed=true;
      }
    }
  }
  prompt(){
    if(this.landed)return 'Груз принят';
    if(this.bottom<.87&&!this.target)return 'Поднимите ящик над ограждением';
    if(this.target)return 'Остановите тележку и опустите ящик на жёлтую площадку';
    return this.loadX>2?'Чуть левее, к жёлтой площадке':'Вправо, к жёлтой площадке';
  }
}
