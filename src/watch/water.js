// One port tick = two simulated minutes. All stores and transfers in litres.
// Roof area includes workshops and station sheds within each district.
// Service roofs outside the individual street plans, including the 40 m²
// butterfly canopy above the receiver. addRoof accounts for actual houses.
const areas={yard:1070,rail:2100,dover:1050,boulogne:1050,mine:1100,rig:1250};
const citizens={yard:98,rail:76,dover:186,boulogne:142,mine:32,rig:48};
export const waterModes=['Автомат','Постоянно','Стоп'];
export class Waterworks {
  constructor(id){
    this.id=id;this.area=areas[id];this.population=citizens[id];
    this.capacity=24000;this.max=8000;this.raw=12600;this.tower=4300;
    this.sump=0;this.lift=0;this.sumpMax=12000;
    this.mode=0;this.main=true;this.burst=false;this.feed=true;
    this.auto=true;this.dry=30;this.flush=0;this.starved=false;
    this.rain=this.fog=this.rate=this.flow=this.spill=this.leak=0;
    this.input=this.out=this.waste=this.short=this.totalPumped=0;
    this.boiler=400;this.running=false;
  }
  addRoof(w,d){this.area+=w*d}
  get level(){return this.tower/this.max}
  get bar(){return this.main&&this.tower?(9.6+this.level*2.35)*.098*(this.burst ? .36 : 1):0}
  get intake(){return this.mode!==2&&this.sump>0&&this.raw<this.capacity?2:0}
  get transfer(){
    const auto=this.level<.46||this.auto&&this.level<.91;
    return this.raw>0&&this.tower<this.max&&(this.mode===1||!this.mode&&auto)?2:0;
  }
  get demand(){return this.intake+this.transfer}
  // Depot and brewery reserve whole cubic metres. The last quarter of the
  // tower stays available to residents even when a locomotive is waiting.
  reserve(){
    if(!this.bar||this.burst||this.tower<3000)return false;
    this.tower-=1000;this.out+=1000;return true;
  }
  collect(weather){
    this.rate=18*(weather.rain||0);
    if(this.rate>.05){
      if(this.dry>=30)this.flush=.25*this.area;
      this.dry=0;
    }else this.dry++;
    const roof=this.rate*this.area/30;
    const discard=Math.min(roof,this.flush);
    this.flush-=discard;
    this.rain=(roof-discard)*.82;
    this.fog=14*Math.max(0,((weather.cloud||0)-.35)/.65);
    this.input+=roof+this.fog;
    const direct=this.rain*40/this.area;
    this.sump+=this.rain-direct;
    this.raw+=direct+this.fog;
    this.spill=Math.max(0,this.raw-this.capacity)+Math.max(0,this.sump-this.sumpMax);
    this.raw=Math.min(this.raw,this.capacity);this.sump=Math.min(this.sump,this.sumpMax);
    this.waste+=roof-this.rain+this.spill;
  }
  step(grid,n,t){
    const powered=grid.power(n.id,'city','pump/'+n.id);
    // The grid has already dispatched this tick. Water collected below
    // becomes available for the next order, never for a free start.
    this.auto=this.level<.46||this.auto&&this.level<.91;
    this.lift=powered&&this.intake?Math.min(220,this.sump,this.capacity-this.raw):0;
    this.flow=powered&&this.transfer?Math.min(155,this.raw*.96,this.max-this.tower):0;
    this.running=this.flow>0||this.lift>0;
    this.raw+=this.lift;this.sump-=this.lift;
    this.raw-=this.flow/.96;this.waste+=this.flow/.96-this.flow;
    this.tower+=this.flow;this.totalPumped+=this.flow;
    this.collect(n.weather);
    const peak=[7,8,12,17,18].includes(Math.floor((t+240)%720/30));
    const need=this.population*(peak?1.95:.75)*.074;
    const used=this.bar?Math.min(this.tower,need*(this.burst?.45:1)):0;
    this.tower-=used;this.out+=used;this.short+=need-used;
    this.leak=this.burst&&this.main?Math.min(this.tower,280):0;
    this.tower-=this.leak;this.waste+=this.leak;
    const makeup=this.bar&&this.feed?Math.min(this.tower,400-this.boiler,8):0;
    this.boiler+=makeup;this.tower-=makeup;
    const loss=n.heat.running?Math.min(this.boiler,.6+n.steam*.05):0;
    this.boiler-=loss;this.out+=loss;
    if(this.starved!==(used<need)){
      this.starved=used<need;
      grid.announce(n.name+(this.starved?' · перебои с водой':' · водоснабжение восстановлено'));
    }
  }
  command(op,grid,n){
    if(op==='mode')this.mode=(this.mode+1)%3;
    if(op==='feed')this.feed=!this.feed;
    if(op==='valve')this.main=!this.main;
    if(op==='burst'){
      if(this.burst&&this.main)return grid.announce('Сначала перекройте воду');
      this.burst=!this.burst;
      grid.announce(n.name+(this.burst?' · разрыв водовода':' · труба заменена'));
    }
  }
}
