import {sectorTable} from './sectorTable.js';
import {sectorClock} from './plot.js';
import {course,aerial} from './listening.js';


const straw='#ffde99',white='#ffefc1',green='#88f8b3',red='#ff8863',blue='#89d1de';
const age=(s,q)=>Math.max(0,Math.floor(s.age-q.at))+' с';
const heading={chlDesk:'C H L    /    ДАНДЖЕНЕСС',earDesk:'Д Е Н Ж    /    ПОСТ ЗВУКА',filterRoom:'Д У В Р    /    ФИЛЬТР',vectorDesk:'Д У В Р    /    НАВЕДЕНИЕ'};

export function plotInstrument(g,s,id){
  if(s.wave&&['filterRoom','vectorDesk'].includes(id))return sectorTable(g,s);
  const w=s.watch,t=s.age;
  const text=(x,y,v,n=24,c=white,width=990-x)=>{
    g.font='bold '+n+'px Georgia';g.fillStyle=c;g.fillText(v,x,y,width);
  };
  const rect=(x,y,l,h,c)=>{g.fillStyle=c;g.fillRect(x,y,l,h)};
  const line=(x,y,u,v,c,width=2)=>{
    g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=c;g.lineWidth=width;g.stroke();
  };
  const ring=(x,y,r,c,width=2,fill=false)=>{
    g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.strokeStyle=g.fillStyle=c;g.lineWidth=width;
    if(fill)g.fill();else g.stroke();
  };
  const label=(i,k,v,color=green)=>{
    const y=114+83*i;
    text(500,y,k,22,'#bbdecf');text(500,y+37,v,30,color);
  };
  rect(0,0,1024,512,'#10252b');
  rect(12,65,461,431,'#17363a');
  text(27,45,heading[id],30,straw);
  text(510,43,!s.active?'СМЕНА   •   04':s.result?s.damage?'ПРОРЫВ':'ОТБОЙ':(s.wave?.chosen.id||'H'+s.sequence)+'    /    '+s.eta+' с до рубежа',25,s.active?straw:blue);
  line(490,406,994,406,'#76978a');
  const footer=msg=>{
    const report=!s.active&&s.horizon?.text;
    if(!report)return text(500,464,msg,25,straw);
    const i=report.indexOf(' ',Math.floor(report.length*.39));
    text(500,446,report.slice(0,i),22,straw);
    text(500,479,report.slice(i+1),22,s.horizon.obscure?red:green);
  };
  if(id==='chlDesk'){
    const a=239,b=280,r=188,rad=Math.PI/180;
    ring(a,b,r+15,'#89643a',7);ring(a,b,r+9,'#061a18',1,true);
    for(let i=1;i<=4;i++)ring(a,b,r*i/4,'#35664c');
    for(let j=0;j<360;j+=15){
      const x=Math.sin(j*rad),y=-Math.cos(j*rad);
      line(a,b,a+x*r,b+y*r,'#224332',1);
      line(a+x*176,b+y*176,a+x*191,b+y*191,'#7aa67a',3);
    }
    text(221,131,'0°',21);text(376,286,'90',21);text(69,286,'270',21);
    const q=w.fix,seen=q&&s.live&&t-q.at<7;
    if(s.live){
      for(let j=0;j<24;j++){
        const u=(w.angle-j)*rad;
        line(a,b,a+Math.sin(u)*r,b-Math.cos(u)*r,'rgba(110,255,158,'+(.58/(j+1))+')',4);
      }
      if(s.wave)for(const group of s.wave.open){
        if(group===s.wave.chosen||!group.blip||t-group.scan>7)continue;
        const echo=group.blip;
        ring(a+(echo.x-aerial.x)*r/3700,b-(echo.z-aerial.z)*r/3700,6,green,0,true);
      }
      if(seen){
        const x=a+(q.x-aerial.x)*r/3700,y=b-(q.z-aerial.z)*r/3700;
        g.save();g.globalAlpha=Math.max(.16,1-(t-q.at)/7);g.shadowColor=green;g.shadowBlur=14;
        ring(x,y,7,green,0,true);ring(x,y,11,green);g.restore();
      }
    }
    label(0,'ПРИВОД    /    10 ОБ·МИН',!s.live?'НЕТ ПИТАНИЯ':w.motor?'ОБЗОР   '+course(w.angle):'ОСТАНОВЛЕН');
    label(1,'ПОСЛЕДНЯЯ ЗАСЕЧКА',seen?course(q.bearing)+'   •   '+Math.round(q.distance)+' м   /   '+age(s,q):'—');
    label(2,'РАДИОТЕНЬ   /   СДВИГ СКАЛЫ',(w.shade||'Чисто')+'   /   '+((w.islands[0]?.x??-103)+103).toFixed(1)+' м',w.shade?red:blue);
    label(3,'ТЕЛЕФОН',w.wire?'Соединён с фильтром':'Обрыв',w.wire?green:red);
    footer(!s.active?'Начните ночной рейд':'Оборот решётки за 6 секунд');
  }else if(id==='earDesk'){
    const x=243,y=377;
    rect(38,137,409,249,'#e1c892');
    for(let j=-50;j<=50;j+=2){
      const u=j*Math.PI/146,dx=Math.sin(u),dy=-Math.cos(u),k=j%10?189:175;
      line(x+k*dx,y+k*dy,x+201*dx,y+201*dy,'#372e28',j%10?2:4);
      if(!(j%10))text(x+151*dx-12,y+151*dy,j+50,18,'#2a2a27');
    }
    const a=(100*w.level-50)*Math.PI/146;
    line(x,y,x+197*Math.sin(a),y-197*Math.cos(a),'#a53723',5);
    ring(x,y,12,'#201f1d',1,true);text(140,442,'ГУЛ МОТОРОВ',25);
    label(0,'РУПОР    /    ПЕЛЕНГ',course(w.horn)+(w.follow?'   •   слушатель':'   •   вручную'));
    label(1,'ПРИЁМ',w.level>.23?'Моторы   /   '+Math.round(100*w.level):'Шум ветра',w.level>.23?green:straw);
    label(2,'ЗАПАЗДЫВАНИЕ   /   ОЦЕНКА',w.level>.23?w.delay.toFixed(1)+' с':'—');
    label(3,'ДОНЕСЕНИЕ',!w.wire?'Нет связи':w.reports.ear?'Денж   /   '+age(s,w.reports.ear):'Ждём устойчивого гула');
    footer(w.follow?'Ручной поиск кнопками ±2°':'Найдите максимум стрелки');
  }else{
    const x=228,y=446,k=.101;
    for(let j=-4;j<=4;j++)line(x+j*50,y-350,x+j*50,y,'#355957',1);
    for(let j=0;j<8;j++)line(28,y-50*j,449,y-50*j,'#396265');
    line(20,461,108,430,straw,4);line(108,430,225,456,straw,4);line(225,456,451,441,straw,4);
    sectorClock(g,99,156,62,s.life.now);
    text(252,481,'ДАНДЖЕНЕСС',17);
    const marks=w.joined?[w.track]:[w.reports.chl,w.reports.high];
    for(const q of marks)if(q&&t-q.at<=15){
      const u=x+q.x*k,b=y-q.z*k,c=t-q.at>10?red:straw;
      ring(u,b,8,c,2,true);text(u+16,b+6,w.joined?'H'+s.sequence:q.source==='chl'?'CHL':'CH',19,c);
    }
    const a=w.pilot;
    if(a){
      const u=x+a.x*k,v=y-a.z*k,dir=a.heading*Math.PI/180;
      ring(u,v,8,blue,4);line(u,v,u+34*Math.sin(dir),v-34*Math.cos(dir),blue,4);
      text(u-65,v+8,'Сова',19,blue);
    }
    if(id==='filterRoom'){
      for(const [i,key,name] of [[0,'chl','CHAIN HOME LOW'],[1,'ear','ДЕНЖ   /   АКУСТИКА'],[2,'high','CHAIN HOME']]){
        const q=w.reports[key];
        label(i,name,!q?'—':course(q.bearing)+'    '+(q.distance?Math.round(q.distance)+' м':'на слух')+'    /    '+age(s,q),!q?blue:t-q.due>10?red:green);
      }
      label(3,'ФИЛЬТР',w.joined?'Принято   /   H'+s.sequence:w.pair||'Ждём совпадения',straw);
      footer(!w.wire?'Проверьте телефон':!s.active?'Вызовите учебную группу':s.result?s.note:w.joined?'Перейдите на наведение':w.pair?'Сведите доклады':w.message);
    }else{
      label(0,'ГРУППА',!w.joined?'Ждём фильтр':w.fresh?'H'+s.sequence+'   /   '+age(s,w.track):'Потеря контакта',w.fresh?green:red);
      label(1,'СОВА   /   И-16',a?course(a.heading)+'    •    '+Math.round(a.y)+' м':'Дежурный патруль',blue);
      label(2,'ЭФИР   /   СЕКТОР 04',!w.link?'Обрыв связи':w.guide?'Ведение':'Ожидание',w.link?green:red);
      label(3,'ПОСЛЕДНЯЯ ПЕРЕДАЧА',w.radio||'—',straw);
      footer(s.result?s.note:!w.link?'Проверьте питание и радио':!w.joined?'Сначала сведите доклады':!w.pilot?w.message:!w.fresh?'Без поправок до новой засечки':w.guide?'Поправка каждые 4 секунды':'Задайте поправку ±10°');
    }
  }
}
