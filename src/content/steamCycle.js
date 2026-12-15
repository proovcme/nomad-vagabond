// Accelerated exhibition sequence, not a thermodynamic solver. Values are
// fractions of the illustrated working range, not measured pressures or RPM.
const ramp=(value,target,delta)=>value+Math.max(-delta,Math.min(delta,target-value));
const band=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a)));

export function steamCycle(){
  return {
    demand:false, air:0, flame:0, steam:0, valve:0, shaft:0, load:0, condensate:0,
    get stage(){
      if(!this.demand)return this.shaft>.01?'Выбег ротора':this.steam>0?'Остывание':'Остановлено';
      if(this.flame<.05)return 'Вентиляция топок';
      if(this.steam<.15)return 'Розжиг';
      if(this.valve<.02)return 'Подъём давления';
      if(this.shaft<.75)return 'Разгон турбин';
      if(this.load<.99)return 'Приём нагрузки';
      return 'Установившийся ход';
    },
    advance(dt){
      // Small steps keep the interlocks consistent across different frame rates.
      while(dt>0){
        const h=Math.min(dt,1/60);
        dt-=h;
        this.air=ramp(this.air,Number(this.demand||this.flame>0),h*.82);
        this.flame=ramp(this.flame,this.demand?band(this.air,.76,1):0,h*.72);
        this.steam=ramp(this.steam,this.flame,h*(this.demand?.235:.105));
        this.valve=ramp(this.valve,this.demand?band(this.steam,.61,.96)*(this.inlet??1):0,h*.88);
        this.shaft=ramp(this.shaft,this.valve*this.steam,h*(this.demand?.32:.19));
        this.load=ramp(this.load,this.demand?band(this.shaft,.76,.98):0,h*.47);
        this.condensate=ramp(this.condensate,this.valve*this.steam,h*.48);
      }
    }
  };
}
