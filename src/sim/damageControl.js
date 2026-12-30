// @ts-check
// Port seconds, metres and radians. Each installation works at the same
// nominal load. RPM squared gives its share of the ship's initial weight.
/** @typedef {{x:number,z:number}} Mount */
const bound=(/** @type {number} */ x,/** @type {number} */ r)=>Math.max(-r,Math.min(r,x));
export class DamageControl{
  /** @param {Mount[]} mounts @param {number} crew @param {(text:string)=>void} report */
  constructor(mounts,crew,report){
    this.shafts=mounts.map(({x,z})=>({x,z,rpm:1,health:1}));
    this.crew=this.aboard=crew;this.report=report;
    this.auto=true;this.sealed=this.boost=this.light=this.evacuating=false;
    this.active=this.lost=false;this.age=this.damage=this.repair=0;
    this.last=0;this.roll=this.pitch=this.v=this.drop=0;this.lift=1;
    this.assist=this.unloaded=0;this.ceiling=0;this.launch=0;this.rafts=0;this.saved=this.missing=0;
    this.tug=-1;this.hoist=0;this.air=52;this.drift=0;
  }
  get height(){return Math.max(0,this.ceiling-this.drop)}
  get broken(){return this.shafts.filter(s=>!s.health).length}
  get stable(){return !this.lost&&this.drop<.15&&Math.abs(this.v)<.3&&this.sealed}
  get pending(){return this.rafts>0||this.evacuating&&this.aboard>0}
  /** @param {number} x @param {number} z */
  hit(x,z){
    if(this.lost)return;
    const shafts=this.shafts;
    const score=(/** @type {typeof shafts[number]} */ s)=>Math.hypot(s.x-x,s.z-z)+(s.health?0:1000);
    const q=shafts.reduce((a,b)=>score(a)<score(b)?a:b);
    q.health=0;this.last=shafts.indexOf(q);this.active=true;this.damage++;
    this.sealed=false;
    this.report('Винт № '+(this.last+1)+' · привод перебит');
  }
  /** @param {string} key */
  order(key){
    if(key==='watch'){this.auto=!this.auto;return}
    if(!this.active)return;
    if(key==='tug'&&this.tug<0){
      this.tug=12;this.report('«Шмель» вышел за экипажем');
    }
    if(this.lost)return;
    if(key==='seal')this.sealed=true;
    if(key==='boost')this.boost=true;
    if(key==='ballast'&&!this.light){this.light=true;this.report('Водяной балласт сброшен')}
    if(key==='boats'&&!this.evacuating){this.evacuating=true;this.report('Команде оставить корабль')}
  }
  /** @param {number} dt @param {number} fire */
  step(dt,fire){
    if(!this.active)return;
    this.age+=dt;
    if(!this.lost){
      if(this.auto){
        if(this.age>=2)this.order('seal');
        if(this.age>=3)this.order('boost');
        if(this.age>=5&&this.v>1)this.order('ballast');
        if(this.height<95&&this.v>4){this.order('boats');this.order('tug')}
      }
      if(this.sealed&&this.aboard&&this.broken){
        this.repair+=dt*(fire>55?.65:1);
        if(this.repair>=7){
          const q=this.shafts.find(s=>!s.health);
          if(q){q.health=.74;this.report('Запасной привод · винт № '+(this.shafts.indexOf(q)+1))}
          this.repair=0;
        }
      }
      const n=this.shafts.length;
      let total=0,across=0,along=0;
      const bus=this.sealed?1:1-.32*fire/100;
      for(const s of this.shafts){
        const rpm=s.health*bus*(this.boost?1.18:1);
        s.rpm+=(rpm-s.rpm)*(1-Math.exp(-dt*(s.health?.92:1.55)));
        const thrust=s.rpm*s.rpm/n;
        total+=thrust;across+=Math.sign(s.z)*thrust;along+=Math.sign(s.x)*thrust;
      }
      this.roll+=(-bound(across*1.35,.72)-this.roll)*(1-Math.exp(-dt*.86));
      this.pitch+=(bound(along*.69,.32)-this.pitch)*(1-Math.exp(-dt*.6));
      this.lift=(total*Math.cos(this.roll)*Math.cos(this.pitch)+this.assist)/Math.max(.6,(this.light?.86:1)-this.unloaded);
      // A taut tow arrests descent. As the repaired ship reaches its
      // assigned altitude the winch unloads and the governor trims thrust.
      if(this.assist&&this.drop===0)this.lift=Math.min(1,this.lift);
      const accel=9.81*(1-this.lift)-.011*this.v*Math.abs(this.v);
      this.v=bound(this.v+dt*accel,30);
      this.drop=Math.max(0,this.drop+dt*this.v);
      if(!this.drop)this.v=Math.max(0,this.v);
      if(this.evacuating){
        this.launch+=dt*this.crew/13;
        const leaving=Math.min(this.aboard,Math.floor(this.launch));
        this.launch-=leaving;this.aboard-=leaving;this.rafts+=leaving;
      }
      if(this.drop>this.ceiling+32){
        this.lost=true;this.missing+=this.aboard;this.aboard=0;
        this.report('Ушёл под облака · в шлюпках '+this.rafts+' · пропали '+this.missing);
      }
    }
    if(this.tug>0)this.tug=Math.max(0,this.tug-dt);
    if(this.rafts){
      this.drift+=dt;
      if(this.tug===0){
        this.hoist+=dt*this.crew/18;
        const picked=Math.min(this.rafts,Math.floor(this.hoist));
        this.hoist-=picked;this.rafts-=picked;this.saved+=picked;
        if(!this.pending)this.report('«Шмель» поднял '+this.saved+' человек');
      }
      this.air-=dt;
      if(this.air<=0&&this.rafts){
        this.missing+=this.rafts;this.rafts=0;
        this.report('Шлюпки скрылись в тумане');
      }
    }
  }
  restore(){
    for(const s of this.shafts)s.health=s.rpm=1;
    this.active=this.sealed=this.boost=this.light=this.evacuating=false;
    this.v=this.drop=this.roll=this.pitch=this.age=this.damage=this.repair=0;
    this.assist=this.unloaded=0;this.lift=1;this.tug=-1;this.air=52;this.launch=this.hoist=this.drift=0;
    this.aboard+=this.saved;this.saved=0;
  }
}
