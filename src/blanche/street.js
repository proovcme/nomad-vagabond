// Port seconds. Mechanical coordinates use metres, tonnes, kN, radians.
// Two redundant stays hold a pivoting street level. A broken eastern stay
// leaves the trunnion spring, the rescue hawser and the rack tram in play.
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const ease=x=>(x=clamp(x,0,1),x*x*(3-2*x));
export const degrees=x=>180*x/Math.PI;
const lever=62,tramMass=10,gravity=9.81;
export class Street{
  time=0; angle=0; omega=0; tram=0; velocity=0; target=56; auto=true; stop=0;
  motor=0; coasting=false; travel=0; visits=0; damage=false; repairs=0;
  tug=0; bolt=false; returnTrip=false; pull=0; tension=0; clutch=false; repair=0;
  wind=0; rotor=0; cable=0; sway=0; swing=0; hold=false; show=0; running=true;
  constructor(life){
    this.life=life;
    this.people=Array.from({length:8},(_,i)=>({x:-46+13*i,side:i%2?1:-1,walk:0,metres:0,wait:i*.4,safe:false}));
  }
  get live(){return this.life.grid.power('dover','city','rouge')}
  get showOn(){return this.live&&!this.damage&&this.running}
  get load(){return (this.hold||this.cable%26<3?0:3)+(this.running&&!this.damage?2:0)+(Math.abs(this.motor)>.1?4:0)+(this.clutch?2:0)}
  get safe(){return this.people.filter(p=>p.safe).length}
  get locked(){return this.tug===1&&this.damage&&this.bolt}
  get level(){return Math.abs(degrees(this.angle))<1.6&&Math.abs(degrees(this.omega))<1.4}
  get ready(){return this.live&&this.level&&this.locked&&this.tension>14&&this.safe===this.people.length}
  get balance(){return clamp((lever*this.tension-4150+this.windMoment)/(tramMass*gravity),-56,56)}
  get windMoment(){return clamp(this.wind,-24,24)*13}
  command(k){
    if(k==='hold')this.hold=!this.hold;
    if(k==='fault'&&!this.damage&&this.tug===0){
      this.damage=true;this.auto=false;this.target=this.tram;this.coasting=false;this.stop=0;
      this.life.event('Бульвар Бланш · подвеска лопнула. Трамвай на аварийном тормозе.');
    }else if(k==='call'&&this.damage&&!this.bolt){
      const stock=this.life.ledger;
      if(stock.spares<1)return;
      stock.spares--;this.bolt=true;
      this.life.event('Дувр · буксир «Шмель» принял муфту для Бланш.');
    }else if(k==='hook'&&this.locked&&!this.clutch){
      this.pull=this.pull?0:35;
    }else if(k==='pin'&&this.ready&&!this.clutch){
      this.clutch=true;this.coasting=false;this.target=this.tram;
    }else if(['west','east','brake','coast','auto'].includes(k)&&!this.clutch){
      if(k==='auto'&&this.damage)return;
      this.auto=k==='auto';this.stop=0;this.coasting=k==='coast';
      if(this.auto)this.target=this.tram<=0?56:-56;
      else if(k==='brake'||this.coasting)this.target=this.tram;
      else this.target=clamp(4*Math.round(this.target/4)+(k==='west'?-4:4),-56,56);
    }else if(k==='house')this.running=!this.running;
  }
  step(dt,wind){
    this.wind=wind;
    while(dt>1e-9){
      const h=Math.min(dt,1/60);dt-=h;
      this.time+=h;
      if(this.live&&!this.hold)this.cable=(this.cable+h)%52;
      this.swing+=h*(.012*clamp(wind,-24,24)-9.81/5*this.sway-.73*this.swing);
      this.sway+=h*this.swing;
      if(this.showOn)this.show=(this.show+h)%26.7;
      this.rotor+=h*clamp(wind*.09,-1.7,1.7);
      if(this.bolt)this.tug=Math.min(1,this.tug+h/12);
      if(this.returnTrip){
        this.tug=Math.max(0,this.tug-h/12);
        if(!this.tug)this.returnTrip=false;
      }
      this.moveTram(h);this.balanceDeck(h);
      for(const [i,p] of this.people.entries()){
        const dest=this.damage?(i-3.5)*.8:53*p.side;
        if(!this.damage)p.safe=false;
        p.wait=this.damage?0:Math.max(0,p.wait-h);
        const dx=p.wait?0:clamp(dest-p.x,-h*(this.damage?3:1.55),h*(this.damage?3:1.55));
        p.walk=dx/h;p.metres+=Math.abs(dx);p.x+=dx;
        if(Math.abs(dest-p.x)<.001){
          if(this.damage)p.safe=true;
          else{p.side=-p.side;p.wait=3+i*.5}
        }
      }
    }
  }
  moveTram(h){
    const delta=this.target-this.tram;
    const grade=gravity*Math.sin(this.angle);
    const v=this.live&&!this.coasting?clamp(delta*1.35,-8,8):0;
    // The rack drive can hold the slope even when mains power fails.
    // In neutral the free car rolls downhill with drag and end buffers.
    this.motor=this.live&&!this.coasting?clamp((v-this.velocity)*2.1+grade,-5,5):0;
    const force=this.motor-grade-.052*this.velocity;
    this.velocity+=h*force;
    if(!this.live||this.clutch)this.velocity-=clamp(this.velocity,-h*6,h*6);
    this.tram+=h*this.velocity;
    if(Math.abs(this.tram)>=56){
      this.tram=clamp(this.tram,-56,56);
      if(this.tram*this.velocity>0)this.velocity=0;
    }
    this.travel+=h*Math.abs(this.velocity);
    if(this.auto&&Math.abs(delta)<.06&&Math.abs(this.velocity)<.15&&this.live){
      this.stop+=h;
      if(this.stop>=4){this.stop=0;this.target*=-1;this.visits++}
    }
  }
  balanceDeck(h){
    if(!this.damage)return;
    if(this.clutch){
      // Pawl takes the load before the crew exchanges the coupling.
      this.omega=0;this.angle*=Math.exp(-2*h);
      if(this.live)this.repair+=h;
      if(this.repair>=6){
        this.clutch=this.damage=this.bolt=false;this.angle=this.repair=this.pull=this.tension=0;
        this.repairs++;this.returnTrip=true;this.command('auto');
        this.life.event('Бланш · подвеску сменили. Трамвай пошёл, оркестр играет с места остановки.');
      }
      return;
    }
    const c=Math.cos(this.angle);
    // A pressure regulator reels the cable in as the end rises. A slack
    // cable cannot push. The damper resists relative vertical velocity.
    const request=this.pull?clamp(this.pull-1.6*lever*this.omega*c,0,64):0;
    this.tension+=(request-this.tension)*(1-Math.exp(-h*2.7));
    const inertia=38500+tramMass*this.tram**2;
    const torque=(lever*this.tension-4150-tramMass*gravity*this.tram)*c
      +this.windMoment-13800*Math.sin(this.angle)-27900*this.omega
      -2*tramMass*this.tram*this.velocity*this.omega;
    this.omega+=h*torque/inertia;
    this.angle+=h*this.omega;
    if(Math.abs(this.angle)>.31){
      this.angle=Math.sign(this.angle)*.31;
      if(this.angle*this.omega>0)this.omega*=-.19;
    }
  }
}
