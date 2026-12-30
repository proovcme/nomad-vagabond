import {coasterVisitAt} from '../content/fairway.js';
import {convoyPose} from '../atlanticLine.js';
import {datum} from '../sim/airRaid.js';
import {smooth} from '../rail/dispatch.js';

export function coastManifest(life){
  const l=life.ledger,log=life.logistics,aux=log.aux.shipCargo;
  const boat=life.coaster.lighter={kits:0,fuel:0,lots:0};
  function count(){return l.shipCargo.lots+aux.kits+(aux.fuel||0)}
  function take(lost=false){
    const h=l.shipCargo;
    if(h.lots){
      if(!lost){boat.kind=h.kind;boat.lots++}
      if(!--h.lots)h.kind=null;
    }else{
      const k=aux.kits?'kits':'fuel';
      aux[k]--;if(!lost)boat[k]++;
    }
  }
  return {count,take,discard(){while(count())take(true)},land(){
    const east=boat.kind==='spares'||boat.kits;
    if(life.closed?.(east?'boulogne':'dover',life.now))return false;
    l[boat.kind==='spares'?'millParts':'portFlour']+=boat.lots;
    log.dock.kits+=boat.kits;log.airfield.fuel+=boat.fuel;
    boat.lots=boat.kits=boat.fuel=0;boat.kind=null;
    return true;
  }};
}

// Customs works on convoy totals. A casualty can only release its share.
// The inbound lighter goes to the bonded store. The outward one hands
// spares to the other merchant before sailing, never back to the factory.
export function oceanManifest(life,route,slot,index){
  const lighter={incoming:0,outgoing:0};
  function count(){return slot.incoming+slot.outgoing}
  function take(lost=false){
    const k=slot.incoming?'incoming':'outgoing';
    route[k]--;slot[k]--;
    if(!lost)lighter[k]++;
    else if(k==='outgoing')life.atlantic.shipped--;
  }
  return {count,take,discard(){while(count())take(true)},land(){
    if(life.civil.offline.has('wharf')||life.closed?.('dover',life.now))return false;
    life.atlantic.store[index]+=lighter.incoming;
    life.atlantic.received+=lighter.incoming;
    const mate=route.hulls.find(q=>q!==slot&&!q.lost);
    if(mate){mate.outgoing+=lighter.outgoing;route.outgoing+=lighter.outgoing}
    else{
      life.ledger.spares+=lighter.outgoing;
      life.atlantic.shipped-=lighter.outgoing;
    }
    lighter.incoming=lighter.outgoing=0;
    return true;
  }};
}

export function merchants(c){
  const {world,life}=c,V=BABYLON.Vector3,line=world.airLine;
  const coast=life.coaster={delay:0};
  function add(key,title,mount,v,manifest,where){
    const p=new V();
    return c.add('ship/'+key,'ship','dover',title,mount,0,-2,0,45,11,10,{
      vessel:v,manifest,crew:26,close(on){v.disabled=on},
      aimAt(dt){
        if(v.disabled)return this.position;
        where(dt,p);
        const aim=V.TransformCoordinates(p,c.projection);aim.y+=datum-2;
        return aim;
      }
    });
  }
  add('coaster','Сухогруз · Дувр — Булонь',line.harbourShips[0],coast,coastManifest(life),(dt,p)=>{
    const t=world.simTime+dt-coast.delay,visit=coasterVisitAt(t);
    const u=smooth((t-visit.departure)/(visit.next-visit.departure));
    V.LerpToRef(line.quays[visit.port].berth,line.quays[1-visit.port].berth,u,p);
    p.addInPlace(line.fields.side.scale(-32*Math.sin(Math.PI*u)**2));
  });
  const atlantic=world.channel.traffic.atlantic;
  for(const [j,g] of life.atlantic.groups.entries()){
    for(const [i,v] of g.hulls.entries()){
      const m=atlantic.vessels[2*j+i];
      const a=add('ocean'+j+i,'«'+g.names[i]+'» · '+g.from,m,v,oceanManifest(life,g,v,j),(dt,p)=>{
        convoyPose(g.age+(g.waiting?0:dt),i,p);
        V.TransformCoordinatesToRef(p,atlantic.root.computeWorldMatrix(true),p);
      });
      // Prefer the slowdown at the outer roads to a high-speed crossing.
      a.berth=()=>g.age<104?{end:142-g.age}:null;
      a.onLost=()=>{v.lost=true;v.disabled=!!a.salvage.loaded||a.navy.pending};
      a.inRange=()=>g.age>6&&g.age<275||v.disabled;
    }
  }
}
