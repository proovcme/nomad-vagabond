// Nominal shaft speed is 180 rpm. Loads and inertia are fictional.
// A separate accumulator can always be brought back by hand.
export const slot='nomad.refit.v1';
export class Refit{
  constructor(saved){
    this.choice='';this.bushed=false;this.primed=false;this.lashed=true;
    this.fuel=48;this.diesel=false;this.pump=false;this.oil=0;this.charge=0;
    this.pairs=[false,false,false];this.rotors=Array.from({length:6},()=>({rpm:0}));
    this.height=0;this.speed=0;this.pitch=0;this.pull=0;this.done=false;this.trip='';
    if(saved){
      try{
        const r=JSON.parse(saved);
        if(['radio','hand'].includes(r.choice)){
          this.choice=r.choice;this.bushed=r.bushed===true;this.primed=r.primed===true;
          this.charge=1;
        }
      }catch{}
    }
  }
  save(){return JSON.stringify({choice:this.choice,bushed:this.bushed,primed:this.primed})}
  act(k){
    if(this.done)return;
    this.trip='';
    if(!this.choice&&['radio','hand'].includes(k)){
      this.choice=k;this.charge=k==='radio'?1:.25;return;
    }
    if(!this.choice)return;
    if(k==='barrel'&&!this.diesel&&this.fuel<=0){this.fuel=48;return}
    if(k==='crank'){this.charge=Math.min(1,this.charge+.25);return}
    if(k==='bush'&&!this.diesel){this.bushed=true;return}
    if(k==='line'){this.primed=true;return}
    if(k==='start'&&this.primed&&!this.diesel&&this.charge>=.99){
      this.diesel=true;this.charge=0;return;
    }
    if(k==='pump'&&this.diesel){this.pump=!this.pump;return}
    if(k==='release'&&this.pull>1){this.lashed=false;return}
    if(!this.diesel)return;
    if(k.startsWith('pair')){
      const i=Number(k.at(-1));
      if(![0,1,2].includes(i))return;
      if(!this.pairs[i]&&this.oil<2.4){this.trip='Масло ниже 2,4 атм. Муфта заблокирована.';return}
      if(i===1&&!this.bushed){this.trip='Средний вал разобран.';return}
      this.pairs[i]=!this.pairs[i];
    }
  }
  step(dt){
    if(this.done)return;
    for(let left=dt;left>1e-8;left-=1/60){
      const h=Math.min(left,1/60);
      let load=0,thrust=0,moment=0;
      this.oil+=((this.pump?4.1:0)-this.oil)*(1-Math.exp(-h*.68));
      for(const [i,r] of this.rotors.entries()){
        const pair=i>>1,on=this.diesel&&this.pairs[pair];
        const diff=Number(on)-r.rpm;
        if(on)load+=.11+.22*diff;
        r.rpm+=diff*(1-Math.exp(-h*(on?.62:.35)));
        thrust+=r.rpm**2;moment+=(pair-1)*r.rpm**2;
      }
      this.pull=1.19*thrust/6;
      if(this.diesel){
        this.charge=Math.min(1,this.charge+h*.17);
        this.fuel-=h*(.065+.23*load);
        if(load>1.24||this.pairs.some(Boolean)&&this.oil<1.6||this.fuel<=0){
          this.trip=this.fuel<=0?'Смена бочки. Ручной пуск.':load>1.24?'Перегрузка. Включайте по паре, дождитесь 150 об/мин.':'Нет смазки. Сработала защита.';
          if(this.fuel<=0)this.fuel=0;
          this.diesel=this.pump=false;this.pairs.fill(false);
        }
      }
      this.pitch+=h*(.05*moment-this.pitch);
      if(!this.lashed){
        this.speed+=h*(9.81*(this.pull-1)-.28*this.speed);
        this.height=Math.max(0,this.height+h*this.speed);
        if(!this.height)this.speed=Math.max(0,this.speed);
        if(this.height>=38){this.done=true;return}
      }
    }
  }
}
