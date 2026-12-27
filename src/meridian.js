// Port seconds. The radio, press and shipyard are readers of the same log.
// Each pair of completed dock jobs releases one gang for the next fitting.
export class Meridian {
  constructor(){
    this.log=[];this.serial=0;
    this.panels=0;
    this.departure=null;
    this.berth=12;
    this.story(0,'Бюро розыска','Три года назад «Меридиан» ушёл за нижний слой облаков. Сегодня в гостиницу «Атлас» пришла бронь на имя его радистки Лизы Моро. Номер двенадцать, на одну ночь.');
  }
  get latest(){return this.log.at(-1)}
  // Only the ten recorded scenes have voice files. Live reports may be
  // interleaved at any point and must never shift the audio indices.
  story(time,from,text){this.log.push({time,from,text,voice:this.serial++})}
  post(time,from,text){this.log.push({time,from,text})}
  update(t,life){
    this.panels=life.aval.installed;
    const count=this.log.length;
    if(t===34)this.story(t,'411 кГц · Моро','Порт-Авал, ответьте. У нас на борту всё в порядке. Скажите отцу, я взяла его часы. Они опять спешат на восемь минут.');
    if(t===147)this.story(t,'Кафе «Синяя птица»','Старик Моро узнал голос дочери. Снял с руки часы и положил на стойку. Завсегдатаи подтвердили, что он носит их каждый день.');
    if(t===342)this.story(t,'411 кГц · Моро','Вижу два жёлтых крана и освещённое окно на третьем этаже. Поднимите у гостиницы красный флаг. Попробуем подойти.');
    if(t===630)this.story(t,'Начальник верфи','Для поиска выделен почтовый теплоход «Июнь». Отправим, когда из дока освободится четвёртая бригада. У гостиницы подняли флаг.');
    if(t>=630&&this.panels===4&&this.departure===null&&!life.closed?.('yard',t)){
      this.departure=t;
      this.story(t,'Порт-Авал','«Июнь» вышел на поиски. Капитан взял две фотографии Лизы и одну её отца. На случай, если там, внизу, спросят документы.');
    }
    if(this.departure!==null){
      const age=t-this.departure;
      if(age===105)this.story(t,'«Июнь»','Под нижней кромкой облаков виден наш порт. В окне гостиницы женщина. На месте верфи сад. Идём ближе.');
      if(age===218)this.story(t,'411 кГц · Моро','Спасибо за флаг. Только почему вы вывесили его вчера? У нас ещё среда.');
      if(age===360){
        this.berth=null;
        this.story(t,'Багажная контора','«Июнь» вернулся без экспедиции. На пустом причале нашли чемодан с биркой «Атлас, № 12». Внутри идут часы. Отстают на восемь минут.');
      }
      if(age===490)this.story(t,'Ночной портье','Из двенадцатого попросили разбудить в шесть. Телефон там сняли три года назад. Я всё-таки записал.');
    }
    if(count!==this.log.length)life.event('«Меридиан» · '+this.latest.from+' · '+this.latest.text);
  }
  report(t){
    if(this.departure===null)return this.panels<4?'«Июнь» · обшито секций '+this.panels+' из 4':
      t<630?'«Июнь» · ждёт назначения':'«Июнь» · ждёт погоды у верфи';
    const age=t-this.departure;
    return age<360?'«Июнь» · на поисках, в пути '+Math.floor(age/30)+' ч':'«Июнь» · у причала. «Меридиан» не найден';
  }
}
