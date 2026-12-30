// Service drops use the dispatcher's existing demand, never a second
// synthetic town load. Quantise at 1/64 kW to keep grid sums exact.
const split=(amount,i,count)=>(Math.round(64*amount*(i+1)/count)-Math.round(64*amount*i/count))/64;
const protection=()=>({closed:true,blown:false,fault:false,heat:0});
const intact=q=>q.closed&&!q.blown&&!q.isolated;
export class Distribution {
  constructor(grid){
    this.grid=grid;this.blocks=[];this.houses=new Map();this.aliases=new Map();this.log=[];
    for(const n of grid.nodes)n.blocks=[];
  }
  block(node,title,serial){
    const n=this.grid.byId[node];
    const b={...protection(),n,title,serial,homes:[],limit:63,kw:0,energy:0,amps:0,volts:0};
    this.blocks.push(b);n.blocks.push(b);
    return b;
  }
  service(b,id,title,key='home',light='home',industrial=false){
    if(this.houses.has(id))throw Error('Повторный ввод '+id);
    const h={...protection(),id,title,key,light,b,industrial,phase:b.homes.length%3,
      kw:0,energy:0,amps:0,volts:0,load:0,lit:0,limit:industrial?100:25};
    this.houses.set(id,h);b.homes.push(h);return h;
  }
  alias(id,h){this.aliases.set(id,h)}
  address(id){return this.houses.get(id)||this.aliases.get(id)}
  connected(id){
    const h=this.address(id);
    return !h||intact(h)&&intact(h.b);
  }
  live(h){
    const n=h.b.n;
    return n.online&&!n.off&&n.breakers[h.key]&&intact(h.b)&&intact(h);
  }
  // Split standing services and add individual machine orders. A district
  // with no registered addresses retains the original aggregate model.
  prepare(n){
    if(!n.blocks.length)return;
    const homes=n.blocks.flatMap(b=>b.homes);
    const groups=new Map();
    for(const h of homes){
      h.load=h.lamp=0;
      if(!groups.has(h.key))groups.set(h.key,[]);
      groups.get(h.key).push(h);
    }
    for(const row of n.loads){
      if(!row.demand)continue;
      const specific=this.houses.get(row.site);
      const receivers=specific?.b.n===n?[specific]:groups.get(row.key);
      if(!receivers?.length)continue;
      const initial=row.demand;
      let used=0;
      receivers.forEach((h,i)=>{
        if(!intact(h.b)||!intact(h))return;
        const part=split(initial,i,receivers.length);
        h.load+=part;used+=part;
      });
      row.demand=used;n.essential-=initial-used;n.totals[row.key]-=initial-used;
    }
    for(const [key,kw] of Object.entries(n.lightPlan)){
      if(!kw)continue;
      const items=key==='street'?n.blocks:homes.filter(h=>h.light===key);
      if(!items.length)continue;
      n.lightPlan[key]=0;
      items.forEach((q,i)=>{
        const value=intact(q)&&(!q.b||intact(q.b)&&n.breakers[q.key])?split(kw,i,items.length):0;
        q.lamp=value;n.lightPlan[key]+=value;
      });
    }
  }
  event(q,text){
    const b=q.b||q,g=this.grid;
    const msg='ТП '+b.serial+' · '+q.title+' · '+text;
    this.log.unshift({at:g.life.now,msg,b,home:q.b?q:undefined});this.log.length=Math.min(8,this.log.length);
    g.announce(msg);
  }
  command(q,action){
    const b=q.b||q;
    if(action==='switch'){
      if(!q.closed&&q.blown)return this.event(q,'нужна новая вставка');
      q.closed=!q.closed;
      this.event(q,q.closed?'включено':'отключено');
    }else if(action==='fault'){
      if(q.fault||q.blown)return;
      q.fault=true;
      this.event(q,'повреждение изоляции');
    }else if(action==='repair'){
      if(q.closed)return this.event(q,'сначала разомкните рубильник');
      if(!q.fault&&!q.blown)return;
      q.fault=false;q.blown=false;q.heat=0;
      this.event(q,'линия проверена, вставка заменена');
    }
    this.grid.solve(this.grid.life.now,false);
  }
  check(q,tick,energized){
    if(!energized||!intact(q))return false;
    if(tick)q.heat=Math.max(0,q.heat+((q.amps/q.limit)**2-1)*.18);
    if(!q.fault&&q.heat<1)return false;
    q.blown=true;
    this.event(q,(q.fault?'КЗ':'перегрузка')+' · '+(q.b?'ввод погашен':'отключён квартал'));
    return true;
  }
  protect(tick){
    for(const b of this.blocks){
      b.lamp=0;
      const hot=b.n.online&&!b.n.off;
      this.check(b,tick,hot);
      for(const h of b.homes)this.check(h,tick,hot&&intact(b)&&b.n.breakers[h.key]);
    }
  }
  meter(tick){
    for(const b of this.blocks){
      const phases=[0,0,0],n=b.n;
      const live=n.online&&intact(b);
      b.kw=live?b.lamp*n.lit.street:0;
      phases[0]=b.kw;
      for(const h of b.homes){
        h.lit=this.live(h)&&h.lamp?n.lit[h.light]:0;
        h.kw=this.live(h)?h.load+h.lamp*h.lit:0;
        if(h.industrial)for(let i=0;i<3;i++)phases[i]+=h.kw/3;
        else phases[h.phase]+=h.kw;
        b.kw+=h.kw;
        if(tick)h.energy+=h.kw/30;
      }
      b.amps=Math.max(...phases)*1000/(220*.9);
      b.limit=Math.max(63,b.homes.length*16,b.homes.some(h=>h.industrial)?160:0);
      b.volts=live?Math.max(0,220-b.amps*.048):0;
      if(tick)b.energy+=b.kw/30;
      for(const h of b.homes){
        h.amps=b.volts?h.kw*1000/(b.volts*.9*(h.industrial?3:1)):0;
        h.volts=this.live(h)?Math.max(0,b.volts-h.amps*.084):0;
      }
    }
  }
}
