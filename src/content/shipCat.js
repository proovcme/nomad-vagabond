import {fittings} from '../props/shipInteriors.js';

const pets={
  scout:['Муссон','#c48859','#542f2a','Муссон обходит кубрики. Когда с кормы доносится гул лебёдки, он прячется под нижнюю койку.'],
  cruiser:['Боцман','#ca6328','#793920','В ангаре Боцман спит у трапа. Как только заурчат машины, первым проверяет, кто идёт на палубу.'],
  colossus:['Адмирал','#344052','#162331','Адмирал умывается даже во время учений. Матросы оставляют ему место у тёплой переборки.'],
  carrier:['Чиж','#c39b65','#79503d','Чиж любит смотреть на крылья бипланов. Сигнальщик приучил его держаться подальше от лифта.'],
  destroyer:['Шторм','#7b8b92','#324658','Шторм встречает ночную вахту у трапа и каждый раз требует завтрак.'],
  torpedo_boat:['Искра','#e4bc81','#ab4e27','Искра караулит мышей за ящиками. За день ей удаётся обойти весь корабль несколько раз.'],
  coaster:['Сухарь','#f1dfb8','#8e5a36','Сухарь прибыл с мешками муки и остался на грузовой линии. Больше всего его интересуют пустые ящики.'],
  tug:['Кнопка','#353035','#141d29','Кнопка различает буксиры по гудкам. У причала она первой узнаёт соседей.'],
  grain_tender:['Пшено','#efa13b','#b9512c','Пшено ходит между пристанью и рейдом. На обратном пути засыпает на мешке рядом с рубкой.']
};
export function shipCat(parent,key,x,y,z){
  const scene=parent.getScene(),[name,fur,tabby,note]=pets[key],B=BABYLON;
  const white='#fff0cc',ink='#121b29',pink='#e98670',gold='#ffb132';
  function part(owner,id,x,y,z,draw){
    const node=new B.TransformNode(name+' '+id,scene);node.parent=owner;node.position.set(x,y,z);
    const k=fittings(scene,node,node.name);draw(k);k.finish();return node;
  }
  const body=part(parent,'вахта',x,y,z,k=>{
    k.oval(0,.01,0,.49,.018,.34,ink);
    k.oval(0,.169,-.046,.241,.326,.248,fur);
    k.oval(0,.212,.048,.155,.238,.097,white);
    for(const s of [-1,1]){
      k.oval(s*.091,.103,-.026,.127,.175,.192,fur);
      k.oval(s*.056,.118,.074,.076,.187,.079,fur);
      k.oval(s*.057,.039,.096,.088,.062,.105,white);
      k.oval(s*.111,.044,.036,.087,.07,.111,white);
    }
    k.hoop(0,.282,0,.176,.031,'#bc3920','y');
    k.oval(0,.251,.109,.043,.051,.021,gold);
  });
  const head=part(body,'мордочка',0,.365,.021,k=>{
    k.oval(0,0,0,.279,.233,.226,fur);
    for(const s of [-1,1]){
      k.cone(s*.099,.102,-.007,.132,.145,tabby,-s*.35);
      k.cone(s*.1,.108,.023,.079,.102,pink,-s*.35);
      k.oval(s*.032,-.042,.096,.09,.07,.061,white);
      k.oval(s*.069,.075,.069,.021,.051,.015,tabby,s*.37);
      for(let j=0;j<3;j++)k.pipe([s*.042,-.04,.121],[s*(.164+j*.011),-.076+.029*j,.129],.00145,ink);
    }
    k.oval(0,.081,.075,.022,.054,.021,tabby);
    k.oval(0,-.021,.124,.034,.022,.023,pink);
    k.oval(0,-.065,.117,.021,.008,.013,ink);
  });
  const eyes=part(head,'глаза',0,.015,.1,k=>{
    for(const s of [-1,1]){
      k.oval(s*.063,0,0,.058,.068,.035,ink);
      k.oval(s*.063,-.003,.009,.048,.053,.031,'#b3cf77');
      k.oval(s*.06,0,.021,.024,.048,.014,ink);
      k.oval(s*.054,.014,.028,.011,.014,.006,white);
    }
  });
  const tail=part(body,'хвост',-.093,.079,-.092,k=>{
    for(let i=0;i<16;i++){
      const a=i/15;
      k.oval(-.26*Math.sin(a*1.63),.072*a+.16*a**4,-.01+.25*a,.062,.071,.068,i>13?white:i%5<2?tabby:fur);
    }
  });
  return {name,note,body,update(t){
    const blink=Math.cos(t*1.37),sleep=Math.pow(Math.max(0,Math.sin(.57*t)),7);
    head.rotation.set(.33*sleep+.055*Math.sin(1.71*t),.47*Math.sin(.82*t),.145*Math.sin(.9*t));
    head.position.y=.363+.006*Math.cos(t*3)-.021*sleep;
    eyes.scaling.y=Math.max(.084,Math.min(1,24*(1-blink))*(1-sleep));
    tail.rotation.y=.51*Math.sin(2.42*t);tail.rotation.z=.15*Math.cos(1.72*t);
    body.scaling.y=1+.016*Math.sin(t*3);
  }};
}
