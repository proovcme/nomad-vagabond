// Shaft and electrical states share one update per network dispatch.
// Fractional production is rounded only after summing each district.
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
export class WindSet {
  constructor(name,id,rated,root,height,large=false){
    Object.assign(this,{name,id,rated,root,height,large});
    this.speed=this.rpm=this.kw=this.kwh=0;
    this.brake=this.storm=false;
  }
  solve(w,blocked,tick){
    this.speed=Math.hypot(w.x,w.z);this.yaw=Math.atan2(-w.x,-w.z);
    const v=this.speed;
    if(v>24)this.storm=true;
    if(v<19)this.storm=false;
    const stop=this.damaged||blocked||this.brake||this.storm;
    const limit=this.maxRPM||(this.large?30:64);
    const goal=stop?0:limit*clamp((v-2)/7,0,1);
    if(tick||!this.primed){
      this.rpm=this.primed?this.rpm+(goal-this.rpm)*(stop?.63:.42):goal;
      this.primed=true;
    }
    const density=clamp((w.density||1.225)/1.225,.6,1.2);
    const output=clamp((v**3-27)/(11**3-27)*density,0,1);
    this.kw=stop?0:this.rated*output*Math.min(1,this.rpm/Math.max(1,goal));
    if(tick&&!this.high)this.kwh+=this.kw/30;
    return this.kw;
  }
}

export function connectWind(world,grid){
  const sets=[];
  for(const island of world.islands){
    const id=island===world.industrialIsland?'dover':island===world.forestIsland?'boulogne':island.shore===0?'dover':'rail';
    const name=island===world.industrialIsland?'Дувр':island===world.forestIsland?'Булонь':island.name;
    for(const [i,t] of (island.windGenerators||[]).entries()){
      const set=new WindSet(name+' · '+(i+1),id,6,t.root,21.4);
      t.generator=set;sets.push(set);
    }
  }
  for(const t of grid.life.logistics?.traction?.towers||[])sets.push(t);
  const position=new BABYLON.Vector3(),weather={};
  grid.machines=sets;
  grid.windAt=(m,t)=>{
    position.copyFrom(m.root.getAbsolutePosition());position.y+=m.height;
    return world.air.sample(position,grid.life.origin+t,weather);
  };
  grid.solve(grid.life.now,false);
  return ()=>{
    for(const island of world.islands)for(const t of island.windGenerators||[])delete t.generator;
  };
}

export const sourceNames={wind:'Районные ВЭС',coast:'Островные мачты',large:'Башни ВЭС-100',crown:'Хоннеф · выдача',steam:'ТЭЦ',diesel:'Дизель',mobile:'Передвижная станция',wireless:'Приём Теслы',pulse:'Грозовой накопитель'};
export function sources(n){
  return {wind:n.rotorPower,coast:n.coast,large:n.large,crown:n.crown,steam:n.steam,diesel:n.diesel,
    mobile:n.mobile||0,wireless:n.wireless,pulse:n.pulse};
}
export function meter(grid,tick){
  const z=grid.balance,flow=z.sources={};
  grid.meter??={generated:0,served:0,spilled:0,unserved:0};
  for(const n of grid.nodes){
    const breakdown=sources(n);
    n.sources=breakdown;n.energy??={};
    for(const [k,v] of Object.entries(breakdown)){
      flow[k]=(flow[k]||0)+v;
      if(tick)n.energy[k]=(n.energy[k]||0)+v/30;
    }
  }
  if(tick){
    const m=grid.meter;
    m.generated+=z.generated/30;m.served+=z.served/30;
    m.spilled+=z.reserve/30;m.unserved+=z.deficit/30;
  }
}

// Village windows and landing lights share meshes. Split only materials
// that must respond to different district breakers, then restore on exit.
export function shoreLights(world,grid){
  const banks=new Map(),swaps=[];
  const circuits={euCityGlazing:'home',euCityGlow:'home',
    islandPacketQuay_lamp:'street',islandPacketQuay_glass:'street',
    islandGrassRunway_lamp:'street',mooringHeadLight:'street'};
  for(const island of world.islands){
    const id=island.windGenerators?.[0]?.generator?.id;
    if(!id)continue;
    for(const mesh of island.group.getChildMeshes()){
      const key=circuits[mesh.name],old=mesh.material;
      if(!key||!old?.emissiveColor)continue;
      const site=key==='street'?'quay/'+island.name:id;
      const name=site+'/'+id+'/'+key+'/'+old.uniqueId;
      if(!banks.has(name))banks.set(name,{material:old.clone(name),n:grid.byId[id],key,site});
      swaps.push({mesh,old});mesh.material=banks.get(name).material;
    }
  }
  return {
    update(){
      for(const {material,n,key,site} of banks.values()){
        const light=grid.local.connected(site)?n.lit[key]:0;
        material.emissiveColor.set(1.75*light,.89*light,.24*light);
      }
    },
    dispose(){
      for(const {mesh,old} of swaps)mesh.material=old;
      for(const {material} of banks.values())material.dispose();
    }
  };
}

// Balanced three-phase approximation, not an AC load-flow solver.
// The dispatcher's integer kW register must retain fractions of a tick.
// Billing a full tick against the sending bus avoids losing small I²R
// losses to rounding on short spans and prevents preview clicks billing twice.
export function lineMeters(grid,tick){
  let watts=0;
  for(const l of grid.lines){
    const current=Math.abs(l.flow)*1000/(Math.sqrt(3)*6300*.85);
    const km=l.length/1000;
    const r=1.15*km,x=.36*km;
    l.current=current;
    l.drop=Math.sqrt(3)*current*(r*.85+x*Math.sqrt(1-.85**2));
    l.watts=3*current**2*r;watts+=l.watts;
    if(tick){
      const sender=l.flow>=0?l.a:l.b;
      sender.lossDebt+=l.watts/1000;
      l.kwh+=l.watts/30000;
    }
  }
  grid.balance.lossW=watts;
}
