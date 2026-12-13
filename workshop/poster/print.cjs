// Start the game server first. Set URL to override the local base URL.
const {chromium} = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const library = path.resolve(__dirname, '../../assets/encyclopedia');
const sections = [
  ['ГАЛЕРЕЯ КОРАБЛЕЙ',3,[
    ['cruiser','Крейсер «Бродяга»'],['carrier','Авианосец «Чайка»'],['colossus','Линкор «Колосс»'],
    ['scout','Крейсер «Шквал»'],['destroyer','Эсминец № 27'],['torpedo_boat','Миноносец «Стриж»'],
    ['coaster','Каботажный сухогруз'],['tug','Колёсный буксир'],['grain_tender','Рейдовый катер'],
  ]],
  ['ЭКСПЕРИМЕНТАЛЬНАЯ АВИАЦИЯ',5,[
    ['dox','Dornier Do X'],['g38','Junkers G 38'],['stipa','Stipa-Caproni'],['zveno','«Звено»'],['akron','USS Akron'],
  ]],
  ['ВОЗДУШНЫЕ ЛИНИИ И ДОЗОР',4,[
    ['escort','Эсминец № 21'],['airship','Пассажирский дирижабль'],['albatross','Дирижабль «Альбатрос»'],['monolith','Дозорный форт «Монолит»'],
  ]],
  ['АВИАЦИЯ',5,[
    ['fighter','Истребитель «Оса»'],['attacker','Штурмовик «Клык»'],['bomber','Бомбардировщик «Молот»'],['cargo','Грузовой «Бродяга»'],['autogiro','Автожир «Чибис»'],
    ['torpedo','«Рыба-меч»'],['diver','«Поморник»'],['feeder','Почтовая «Ласточка»'],['express','Пассажирский экспресс'],['flying-boat','Летающая лодка «Океан»'],
  ]],
  ['ПОРТОВЫЕ ГОРОДА ЛА-МАНША',2,[
    ['dover-town','Дувр · меловые утёсы и Адмиралтейская гавань'],['boulogne-town','Булонь-сюр-Мер · квартал Сен-Пьер и рыбный рынок'],
  ]],
  ['ОСТРОВА И АЭРОДРОМЫ',3,[
    ['bellevue','Бельвю · город на скалах'],['dover-airfield','Дувр · аэродром'],['wight-airstrip','Уайт · травяная полоса'],
    ['northlight','Северный огонь · маяк'],['boulogne-airfield','Булонь · аэродром'],['dieppe-airstrip','Дьеп · травяная полоса'],
  ]],
  ['НАЗЕМНАЯ ТЕХНИКА',5,[
    ['mill','Полевой трактор'],['ramp-tug','Аэродромный тягач'],['tanker','Грузовик-заправщик'],['dover-tank','Лёгкий танк Дувра'],['signal-tank','Танк гарнизона Булони'],
  ]],
  ['ЖЕЛЕЗНЫЕ ДОРОГИ',3,[
    ['freight','Поезд Дьеп — Булонь'],['railcar','Местный пассажирский поезд'],['inspection-railcar','Рельсовый цеппелин'],
  ]],
  ['ПОРТЫ И ПЕРЕПРАВЫ',4,[
    ['harbourCrane','Портовый кран'],['mast','Причальная мачта'],['rotorBridge','Винтовой мост'],['airBridge','Аэростатный мост'],
  ]],
  ['ПАЛУБНАЯ СЛУЖБА',5,[
    ['pilot','Лётчик'],['deck','Сигнальщик'],['hangar','Авиамеханик'],['radar','Палубный радар'],['flak','Зенитная установка'],
  ]],
];
function image(id) {
  const file = [path.join(__dirname,id+'.webp'),path.resolve(__dirname,'../blender/flightwear',id+'.jpg'),
    path.join(library,'plates',id+'.webp'),path.join(library,id+'.webp')].find(p=>fs.existsSync(p));
  if(!file)throw Error('Missing plate '+id);
  return 'data:image/'+(file.endsWith('.jpg')?'jpeg':'webp')+';base64,'+fs.readFileSync(file,'base64');
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]});
  try {
    const keys=i=>sections[i][2].map(([key])=>key);
    const images=await require('./gallery.cjs')(browser,{fleet:keys(0),aircraft:keys(1)},process.env.URL||'http://127.0.0.1:5188/');
    for(const [,,items] of sections.slice(2))for(const [id] of items)images[id]=image(id);
    const page=await browser.newPage();
    const result=await page.evaluate(async({images,sections})=>{
      const pictures={};
      await Promise.all(Object.entries(images).map(async([key,url])=>{
        const img=new Image();img.src=url;await img.decode();pictures[key]=img;
      }));
      const width=2640,hero=1120,margin=84,gap=20,caption=74,heading=124;
      const span=width-2*margin;
      const cell=cols=>(span-(cols-1)*gap)/cols;
      const panel=cols=>Math.round(cell(cols)*.524);
      const canvas=document.createElement('canvas');
      canvas.width=width;
      canvas.height=hero+sections.reduce((h,[,cols,items])=>h+heading+(panel(cols)+caption+gap)*items.length/cols,0)+120;
      const ctx=canvas.getContext('2d');ctx.imageSmoothingQuality='high';
      const cream='#fff1cc',ink='#0b3645',red='#a63823',brass='#d9a153',paper='#f2e7c8';
      const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)};
      function frame(x,y,w,h,color,line=2){
        ctx.strokeStyle=color;ctx.lineWidth=line;ctx.strokeRect(x,y,w,h);
      }
      function type(label,x,y,size,color,limit,tracking=0,font='"DIN Condensed", "Arial Narrow", sans-serif'){
        ctx.font='bold '+size+'px '+font;ctx.fillStyle=color;ctx.letterSpacing=tracking+'px';
        ctx.fillText(label,x,y,limit);return Math.min(limit,ctx.measureText(label).width);
      }
      function diamond(x,y,r,color){
        ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4);rect(-r,-r,r*2,r*2,color);ctx.restore();
      }
      rect(0,0,width,canvas.height,paper);
      function plate(id,x,y,w,h,angle=0){
        const img=pictures[id],s=Math.min(w/img.width,h/img.height);
        ctx.save();ctx.translate(x,y);ctx.rotate(angle);
        ctx.drawImage(img,-img.width*s/2,-img.height*s/2,img.width*s,img.height*s);
        ctx.restore();
      }
      // The fractured moon, the ship and both flying carriers are rendered
      // by the galleries themselves, with the type and sky printed in layers.
      ctx.save();ctx.beginPath();ctx.rect(0,0,width,hero);ctx.clip();
      rect(0,0,width,hero,ink);
      const ox=2000,oy=377;
      for(let j=0;j<36;j++){
        const a=j*Math.PI/18;
        ctx.beginPath();ctx.moveTo(ox,oy);ctx.arc(ox,oy,3200,a,a+.072);
        ctx.closePath();ctx.fillStyle='#194958';ctx.fill();
      }
      for(const [y,c] of [[820,'#265b67'],[925,'#367681'],[1040,'#83aaaa']]){
        rect(0,y,width,hero-y,c);
        for(let i=0;i<8;i++){
          const r=28+73*((i*17+y)%31)/31;
          ctx.beginPath();ctx.ellipse(i*404+(y%301),y,r*2,r,0,0,2*Math.PI);
          ctx.fillStyle=c;ctx.fill();
        }
      }
      plate('moon',ox,oy,1280,1280);
      plate('akron',1428,235,684,290,-.06);
      plate('zveno',550,762,822,302,-.24);
      plate('cruiser',1783,784,1546,620,-.042);
      frame(25,25,width-50,hero-50,'#f8dca8b0',3);frame(36,36,width-72,hero-72,'#f8dca898',1);
      type('ВЫСТАВКА ТЕХНИКИ',margin,158,66,'#ffcb7c',839,7);
      type('БРОДЯГА',margin-6,449,344,cream,1050);
      for(let j=0;j<3;j++)rect(margin,486+j*11,1012-j*74,4,brass);
      type('ЛА-МАНШ    •    1938',margin,1055,49,ink,770,6,'Arial');
      ctx.restore();
      rect(0,hero-5,width,6,red);
      let y=hero,count=0;
      const digits=n=>String(n).padStart(2,'0');
      sections.forEach(([title,cols,items],section)=>{
        const w=cell(cols),h=panel(cols);
        rect(margin,y+33,80,68,red);
        type(digits(section+1),margin+17,y+86,55,cream,49,1);
        const end=margin+111+type(title,margin+111,y+93,78,ink,span-220,2);
        rect(end+30,y+61,width-margin-end-55,3,'#967747');
        rect(end+30,y+72,width-margin-end-55,1,'#967747');
        diamond(width-margin-10,y+65,8,red);
        y+=heading;
        items.forEach(([id,label],i)=>{
          const x=margin+(w+gap)*(i%cols);
          const img=pictures[id],scale=Math.max(w/img.width,h/img.height);
          ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
          if(section<2){
            rect(x,y,w,h,'#faefd4');
            for(let u=0;u<w;u+=42)rect(x+u,y,1,h,'#17394519');
            for(let v=0;v<h;v+=42)rect(x,y+v,w,1,'#17394519');
            ctx.beginPath();ctx.arc(x+w*.69,y+h*.45,h*.348,0,2*Math.PI);
            ctx.fillStyle='#f0cb8e';ctx.fill();
            plate(id,x+w/2,y+h/2,w*.93,h*.88);
          }else ctx.drawImage(img,x+(w-img.width*scale)/2,y+(h-img.height*scale)/2,img.width*scale,img.height*scale);
          ctx.restore();
          rect(x,y+h,w,caption,'#fff4d8');frame(x,y,w,h+caption,'#a49774');
          type(digits(++count),x+14,y+h+51,38,red,44,1);
          rect(x+65,y+h+14,2,caption-28,'#b89563');
          type(label,x+83,y+h+54,cols===3?52:46,ink,w-96);
          if(i%cols===cols-1)y+=h+caption+gap;
        });
      });
      rect(0,y+18,width,102,ink);
      type('БРОДЯГА    /    АТЛАС ИНТЕРБЕЛЛУМА',margin,y+88,45,cream,1400,4);
      type(count+' ЭКСПОНАТОВ',width-margin-340,y+88,45,'#ffd08b',340,3);
      return [canvas.width,canvas.height,canvas.toDataURL('image/webp',.94).split(',')[1]];
    },{images,sections});
    console.log(result[0],result[1]);
    fs.writeFileSync(path.join(library,'brodyaga-interbellum-poster.webp'),Buffer.from(result[2],'base64'));
  } finally {await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
