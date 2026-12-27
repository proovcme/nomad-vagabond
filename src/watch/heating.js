// One dispatch tick = 2 port minutes. Heat stores are in kW-ticks.
// A district represents two aggregate loads. Each has its own inertia.
export const drum=6500;
export const modes=['Поровну','Сначала жильё','Сначала цех'];
const clip=x=>Math.max(0,Math.min(1,x));
export class Heating{
  constructor(){
    this.boiler=this.pump=this.auto=true;
    this.electric=false;this.mode=0;this.fuel=drum;this.eta=0;this.travel=10;
    this.water=67;this.supply=67;this.back=52;this.home=20;this.shop=17;
    this.outside=10;this.fire=this.salvage=this.delivered=this.loss=0;
    this.cold=this.shelter=false;this.running=true;
  }
  get energy(){return 3*this.water+21*this.home+15*this.shop}
  get draw(){return this.pump?(this.electric?13:1):0}
  order(grid,n,manual){
    const depot=grid.life.sites.rig;
    if(this.eta||this.fuel>drum)return;
    if(!depot||depot.fuel<=(manual?1:3)){
      if(manual)grid.announce('Стальной остров · последняя бочка остаётся у насосов.');
      return;
    }
    depot.fuel--;this.eta=this.travel;
    grid.announce(n.name+' · мазут отгружен на Стальном острове.');
  }
  step(grid,n){
    const h=this;
    if(h.eta&&!--h.eta){
      h.fuel+=drum;grid.announce(n.name+' · топливо в котельной.');
    }
    if(h.auto&&h.fuel<drum*.23&&!h.eta)h.order(grid,n,false);
    h.running=(!n.water||n.water.boiler>=80)&&h.pump&&n.online&&n.breakers?.city!==false&&grid.local?.connected('boiler/'+n.id)!==false;
    const out=h.outside=n.ambient-(grid.frost?28:0);
    const leak=1+Math.min(30,n.wind)*.015;
    const rooms=.28*leak*(h.home-out),works=.34*leak*(h.shop-out);
    const target=Math.min(89,61+Math.max(0,12-out)*1.12);
    const need=h.running?Math.max(0,(target-h.water)*1.24+rooms+works):0;
    h.salvage=n.id==='boulogne'&&grid.generate?Math.min(need,13):0;
    h.coil=h.running&&h.electric?Math.min(12,need-h.salvage):0;
    h.fire=h.boiler?Math.min(h.fuel,19,need-h.salvage-h.coil):0;
    h.fuel-=h.fire;
    const jacket=.035*(h.water-out);
    h.water+=(h.fire+h.salvage+h.coil-jacket)/3;
    const available=h.running?Math.min(23,.41*Math.max(0,h.water-Math.max(h.home,h.shop))):0;
    const a=clip((21-h.home)/2),b=clip((18-h.shop)/2);
    // At full demand the preferred branch gets up to 84 percent.
    const share=[.5,.84,.16][h.mode];
    const qa=available*Math.min(a,1-b*(1-share));
    const qb=available*Math.min(b,1-a*share,1-qa/(available||1));
    h.supply=h.water;h.delivered=qa+qb;
    h.back=h.water-h.delivered/.61;
    h.water-=h.delivered/3;
    h.home+=(qa-rooms)/21;h.shop+=(qb-works)/15;
    h.loss=rooms+works+jacket;
    const cold=h.shop<(h.cold?14:10),shelter=h.home<(h.shelter?17:14);
    if(cold!==h.cold)grid.announce(n.name+(cold?' · цех остыл. Смена ждёт 14 °C.':' · цех прогрет, станки пущены.'));
    if(shelter!==h.shelter)grid.announce(n.name+(shelter?' · семьи в пункте обогрева.':' · жильцы вернулись домой.'));
    h.cold=cold;h.shelter=shelter;
  }
}
