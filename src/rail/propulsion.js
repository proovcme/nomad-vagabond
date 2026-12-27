import {clamp} from './dispatch.js';

// NORD settings, not measured historical engine data. One full-speed screw
// delivers 900 kN. Thrust scales with n², shaft power with n³.
export class LiftPlant {
  constructor(){
    this.screws=Array.from({length:4},(_,i)=>({
      arm:i%2?1:-1,bank:i<2?-1:1,limit:1,rpm:0,kn:0,flow:0,used:0
    }));
    this.selected=0;this.fuel=600;this.flow=0;this.total=0;this.fills=0;
    this.list=0;this.pitch=0;this.sink=0;this.rate=1;
  }
  capacity(motors){
    return this.screws.reduce((n,r,i)=>n+(motors[i]?r.limit**2:0),0);
  }
  full(){for(const r of this.screws)r.limit=1}
  bunker(f){
    if(!f.locked||!f.port||this.fuel>400||!(f.depot?.fuel>=1))return false;
    f.depot.fuel--;this.fuel+=200;this.fills++;
    return true;
  }
  step(f,h){
    const air=f.flying;
    if(f.locked&&this.fuel<=220&&(f.depot?.fuel>1||this.fuel<55))this.bunker(f);
    if(air&&this.fuel<44){
      // Override a prolonged manual hold while there is still fuel to return.
      this.full();f.motors.fill(true);f.manual=f.paused=false;
    }
    const target=f.demand,live=this.fuel>0&&!f.dark;
    // Do not run down the return reserve while a human leaves the
    // moored vessel in the secure/cast phase at Dieppe.
    const run=air||((f.phase==='cast'||f.phase==='secure')&&this.fuel>f.reserve+1);
    const speed=run?Math.sqrt(target/Math.max(1,f.online)):.19;
    let fore=0,side=0,total=0;
    this.flow=0;
    for(const [i,r] of this.screws.entries()){
      const set=live&&f.motors[i]&&(run||this.fuel>45)?Math.min(speed,1)*r.limit:0;
      r.rpm+=(150*set-r.rpm)*(1-Math.exp(-h/.72));
      const n=r.rpm/150;
      r.kn=900*n*n;
      r.flow=set?Math.min(this.fuel/h,.093*n**3+.001):0;
      r.used+=h*r.flow;this.flow+=r.flow;this.fuel-=h*r.flow;
      fore+=r.kn*r.arm;side+=r.kn*r.bank;total+=r.kn;
    }
    this.total=total;
    const response=1-Math.exp(-h/.94);
    this.rate=clamp(total/(900*target),.18,1);
    const free=f.phase==='fly';
    this.pitch+=((free?fore*.000036:0)-this.pitch)*response;
    this.list+=((free?-side*.000053:0)-this.list)*response;
    this.sink+=((free?(1-this.rate)*13:0)-this.sink)*response;
  }
}
