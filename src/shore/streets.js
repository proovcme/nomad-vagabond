// Port town collision shells are baked in 24-vertex cuboids. The first is
// the common terrace. Roofs, parapets and open stalls are not extra houses.
export function houseBounds(street,positions){
  const boxes=[];
  for(let i=72;i+71<positions.length;i+=72){
    let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity,y0=Infinity,y1=-Infinity;
    for(let j=i;j<i+72;j+=3){
      x0=Math.min(x0,positions[j]);x1=Math.max(x1,positions[j]);
      y0=Math.min(y0,positions[j+1]);y1=Math.max(y1,positions[j+1]);
      z0=Math.min(z0,positions[j+2]);z1=Math.max(z1,positions[j+2]);
    }
    boxes.push([x0,x1,y0,y1,z0,z1]);
  }
  return doors(street,boxes);
}
function doors(street,boxes){
  const out=[];
  for(const [x0,x1,y0,y1,z0,z1] of boxes){
    if(y0>.1||y1<2.4||x1-x0<3||z1-z0<3)continue;
    out.push({x:(x0+x1)/2,z0,z1,height:y1,width:x1-x0});
    if(['Castle Hill','Haute Ville'].includes(street))break;
  }
  return out;
}
const names=[
 ['Вильям','Эдвард','Питер','Джеймс','Том','Гарри','Дэвид','Джек','Джордж','Роберт'],
 ['Луи','Марсель','Пьер','Мишель','Жак','Андре','Поль','Роже','Жан','Антуан']
];
const women=[['Мэри','Грейс','Дорис','Джейн','Кейт'],['Адель','Роза','Агата','Ирен','Мари']];
const shops={
 office:['Бюро','Ведомости приходят с западного мола. После шторма половину фамилий приходится сушить над печкой.'],
 cafe:['Кафе','Когда дают гудок, на столах дрожат ложки. По звуку сразу слышно, с грузом идёт паром или порожняком.'],
 hotel:['Пансион','С рассвета пустует всего одна кровать. Её держат для ночного лоцмана.'],
 home:['Квартира','Мы на смену по очереди ходим. Ключ оставляем под половицей, там же и письма.'],
 shop:['Лавка','Как взлетит паром с тюками, я снимаю с витрины табличку «Завтра».'],
 freight:['Склад','Взвесьте ящик до погрузки. Утром к нам вернулся один с пассажиром. Кота взяли в штат.'],
 works:['Мастерская','На ящике подшипников выбито «Кале». Упаковка свежая. Откуда пришли, накладная умалчивает.']
};
export function streetDoors(block,city,street,boxes,register){
  const side=Number(city==='boulogne');
    const seed=[...street].reduce((n,c)=>n+c.charCodeAt(0),0);
    doors(street,boxes.slice(1)).forEach(({x,z0,z1,height,width},i)=>{
      const n=seed+i,kind=height>16||street==='Haute Ville'?'office':height<=3.1?'freight':
        ['cafe','home','office','shop','hotel','home','works'][n%7];
      const id=city+'/'+street+'/'+(i+1),title=street+' · '+(i+1);
      const [use,clue]=shops[kind],person=kind==='cafe'?women[side][n%5]:names[side][n%10];
      const address=[id,title,street.toUpperCase()+'   '+(i+1),kind,null,person,clue];
      register(address,block,x,z0,z1,use,height,width);
    });
}
