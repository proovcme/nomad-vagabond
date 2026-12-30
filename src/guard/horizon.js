import {tenderPosition} from '../channelLife.js';

// The watch knows the shipping timetable, never the identity of a sound.
// The port can check a call sign by wire, or wait for visual contact.
export class Horizon{
  constructor(){
    this.phase='';this.stamp=-1;this.text='';this.until=0;
  }
  get obscure(){return this.phase==='heard'||this.phase==='unknown'||this.phase==='incoming'}
  update(s){
    const life=s.life,t=life.now;
    if(t===this.stamp)return;
    this.stamp=t;
    if(s.active){this.phase=this.text='';return}
    const report=(phase,text)=>{
      if(this.phase===phase)return;
      this.phase=phase;this.text=text;this.until=t+12;
      life.event('Слуховой пост · '+text);
      life.meridian.post(t,'Линия Булони',text);
      life.sim?.report('defence','boulogne','Слуховой пост',text,'Наблюдение',undefined,'apron');
    };
    if(s.next-t<=34){
      if(s.next-t>18)report('unknown','Денж. За облаками ровный гул. В расписании пусто.');
      else report('incoming',s.stores?.wired?'Второй пост слышит несколько моторов. Прикрыть окна.':'Булонь не отвечает. У телефониста дрожит чашка.');
      return;
    }
    const ship=life.vessels?.find(v=>v.id==='fuel');
    if(!ship)return;
    const q=tenderPosition(ship,t);
    if(q.outward&&q.eta<=26&&q.u>0&&!ship.waiting&&!ship.detained){
      if(q.eta>5&&this.phase!=='heard'&&this.phase!=='clear')
        report('heard','Шум моторов со стороны вышки. Порт, кто у вас на подходе?');
      if(this.phase==='heard'&&(q.eta<=5||q.eta<=16&&s.stores?.wired))
        report('clear',q.eta<=5?'Виден борт «Фитиля». На мачте бельё. Свои.':'Порт подтвердил позывной «Фитиля». Можно открыть ставни.');
    }else if(this.phase==='heard')report('clear','Вахта опознала «Фитиль» у причала.');
    if(t>=this.until&&!this.obscure)this.phase=this.text='';
  }
}
