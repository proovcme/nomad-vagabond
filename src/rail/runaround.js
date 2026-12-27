import {clamp} from './dispatch.js';
import {nose,loopEnd} from './marshalling.js';

// Distances are in the incoming direction, relative to the stopped wagons.
// Only release a switch after the trailing buffer clears its heel.
const jobs=[
  ['chock','Поставить башмаки'],['isolate','Закрыть краны'],['part','Разъединить рукава'],
  ['unhook','Снять стяжку'],['drive','Вытянуть за стрелку'],['diverge','Перевести на обгонный'],
  ['drive','По обгонному пути'],['straight','Вернуть стрелки'],['drive','Подойти к хвосту'],
  ['hook','Накинуть стяжку'],['tighten','Затянуть винт'],['connect','Соединить рукава'],
  ['open','Открыть краны'],['free','Снять башмаки']
];
export class Runaround {
  constructor(g){
    this.g=g;this.x=nose(g.count);this.v=0;this.index=0;this.mode='coast';this.age=0;
    this.secured=false;this.cocks=true;this.hoses=true;this.hook=true;this.tight=true;
    this.loop=false;
  }
  get key(){return jobs[this.index]?.[0]}
  get label(){return jobs[this.index]?.[1]}
  get target(){return this.index===4?loopEnd+7:this.index===6?-loopEnd-7:-nose(this.g.count)}
  get remaining(){return Math.abs(this.target-this.x)}
  get facing(){return this.g.side*(this.loop?-1:1)}
  get joint(){return (this.index<8?1:-1)*this.g.side*(nose(this.g.count)-3.8)}
  next(){
    this.index++;this.v=0;this.mode='coast';this.age=0;
    if(!this.key)this.g.finish();
  }
  command(k){
    if(this.g.noPower)return;
    if(this.key==='drive'&&['power','brake','coast'].includes(k)){this.mode=k;return}
    if(k!==this.key||this.key==='drive'||this.v!==0){
      this.g.notice='Заперто · '+this.label;this.g.expiry=this.g.line.now+2;return;
    }
    switch(k){
      case 'chock':this.secured=true;break;
      case 'isolate':this.cocks=false;break;
      case 'part':this.hoses=false;break;
      case 'unhook':this.hook=this.tight=false;break;
      case 'diverge':this.loop=true;break;
      case 'straight':this.loop=false;break;
      case 'hook':this.hook=true;break;
      case 'tighten':this.tight=true;break;
      case 'connect':this.hoses=true;break;
      case 'open':this.cocks=true;for(const w of this.g.train)w.shut=false;break;
      case 'free':this.secured=false;break;
    }
    this.next();
  }
  step(h){
    const auto=!this.g.orders;
    this.age+=h;
    if(this.key!=='drive'){
      if(auto&&this.age>=1.15)this.command(this.key);
      return;
    }
    const distance=this.remaining;
    const mode=auto?'power':this.mode;
    const old=this.v;
    // Leave room to coast onto the buffers at walking pace.
    const soft=this.index===8?.35:0;
    const limit=Math.min(4.5,Math.sqrt(Math.max(0,1.58*(distance-(soft?1:0)))+soft*soft));
    this.v=clamp(old+(mode==='power'?.72:mode==='brake'?-.88:-.09)*h,0,limit);
    const dx=(old+this.v)*h/2;
    if(dx+.002>=distance){this.x=this.target;this.next()}
    else this.x+=Math.sign(this.target-this.x)*dx;
  }
}
