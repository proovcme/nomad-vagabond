// The tender holds are single commodity. On the supply ship "plates" are
// the subset of kits containing just steel. Timber retains its waybill.
export function manifest(life,v){
  const supply=v===life.renewal,oil=v===life.bunker;
  const boat=v.lighter={wood:0,drums:0,kits:0,plates:0,lots:0};
  const count=()=>supply?v.voyage.wood+v.voyage.kits+v.voyage.drums:oil?v.lots:v.hold?.lots||0;
  function take(lost=false){
    if(!count())throw Error('Пустой трюм');
    if(supply){
      const h=v.voyage;
      if(h.wood){
        h.wood--;
        if(!lost)boat.wood++;
        life.logistics.timber.pass(h,lost?null:boat,1,h.wood,lost?'Потеря судна':'Лихтер');
      }else if(h.kits){
        h.kits--;if(!lost)boat.kits++;
        if(h.plates){h.plates--;if(!lost)boat.plates++}
      }else{h.drums--;if(!lost)boat.drums++}
    }else{
      if(!lost){
        boat.kind=oil?'fuel':v.hold.kind;
        boat.to=oil?'boulogne':boat.kind==='food'?v.from:v.to;
        boat.lots++;
      }
      if(oil)v.lots--;
      else if(!--v.hold.lots)v.hold=null;
    }
  }
  return {count,take,discard(){
    while(count())take(true);
  },land(){
    if(life.closed?.(supply?'yard':boat.to,life.now))return false;
    if(supply){
      const s=v.store;
      while(boat.wood)life.logistics.deliverShip(boat);
      s.steel+=2*boat.kits;s.parts+=boat.kits-boat.plates;s.fuel+=boat.drums;
      boat.kits=boat.plates=boat.drums=0;
    }else{
      life.sites[boat.to][boat.kind]+=boat.lots;
      if(oil)v.delivered+=boat.lots;
      boat.lots=0;
    }
    return true;
  }};
}
