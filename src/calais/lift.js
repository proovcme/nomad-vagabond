// The skiff can carry the gallery's light cage. A governor stops the
// drum above the sill if the operator comes in too fast.
export const travel=42;
export class MailLift{
  automatic=false;speed=0;mode='hold';remaining=travel;warning=false;
  set(mode){
    this.automatic=mode==='auto';
    this.mode=mode;this.warning=false;
  }
  step(dt){
    if(this.automatic)this.mode=this.remaining>6?'lower':'slow';
    const target=this.mode==='lower'?4:this.mode==='slow'?.75:0;
    this.speed+=Math.max(-2*dt,Math.min(1.4*dt,target-this.speed));
    this.remaining=Math.max(0,this.remaining-this.speed*dt);
    if(this.remaining<1.6&&this.speed>1){
      // A late handover can trip the governor while the mechanic is
      // already braking. Keep the operator engaged for the slow restart.
      this.speed=0;
      if(!this.automatic){this.set('hold');this.warning=true}
    }
    return this.remaining===0;
  }
}
