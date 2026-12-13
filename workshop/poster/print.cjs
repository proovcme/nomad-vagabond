// Run with Node and Playwright. The menu uses the unlettered illustration on its own.
const {chromium} = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const library = path.resolve(__dirname, '../../assets/encyclopedia');
const sections = [
  ['ВОЗДУШНЫЙ ФЛОТ',4,[
    ['cruiser','Крейсер «Бродяга»'],['carrier','Авианосец «Чайка»'],['destroyer','Эсминец № 27'],['escort','Эсминец № 21'],
    ['torpedoBoat','Миноносец «Стриж»'],['colossus','Линкор «Колосс»'],['coaster','Каботажный сухогруз'],['tug','Портовый буксир'],
    ['tender','Рейдовый катер'],['airship','Пассажирский дирижабль'],['albatross','Дирижабль «Альбатрос»'],['monolith','Дозорный форт «Монолит»'],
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
  const header='brodyaga-flight-deck';
  const images=Object.fromEntries([header,...sections.flatMap(([, ,items])=>items.map(([id])=>id))].map(id=>[id,image(id)]));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const page=await browser.newPage();
    const result=await page.evaluate(async({header,images,sections})=>{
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
      const pictureWidth=hero*pictures[header].width/pictures[header].height;
      rect(0,0,width,hero,ink);
      ctx.drawImage(pictures[header],width-pictureWidth,0,pictureWidth,hero);
      rect(width-pictureWidth-7,0,7,hero,brass);
      frame(25,25,width-50,hero-50,'#f8dca8b0',3);frame(36,36,width-72,hero-72,'#f8dca898',1);
      const titleWidth=width-pictureWidth-2*margin;
      ctx.save();ctx.translate(0,170);
      type('ВЫСТАВКА ТЕХНИКИ',margin,158,66,'#ffcb7c',titleWidth,7);
      type('БРОДЯГА',margin-6,401,308,cream,titleWidth);
      for(const d of [0,1,2]){
        const w=titleWidth/2-36-38*d;
        rect(margin+titleWidth/2-36-w,451+10*d,w,3,brass);
        rect(margin+titleWidth/2+36,451+10*d,w,3,brass);
      }
      diamond(margin+titleWidth/2,459,15,cream);
      type('НЕБЕСНЫЙ АРХИПЕЛАГ',margin,554,60,cream,titleWidth,5);
      type('ЛА-МАНШ   •   1938',margin,630,43,'#ffd991',titleWidth,6,'Arial');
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
          ctx.drawImage(img,x+(w-img.width*scale)/2,y+(h-img.height*scale)/2,img.width*scale,img.height*scale);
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
    },{header,images,sections});
    console.log(result[0],result[1]);
    fs.writeFileSync(path.join(library,'brodyaga-interbellum-poster.webp'),Buffer.from(result[2],'base64'));
  } finally {await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
