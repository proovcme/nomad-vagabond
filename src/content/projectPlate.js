// Original, schematic Channel proposals. Dimensions and operating schedules are fictional.
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
const ink='#153d48',paper='#f7e9c7',rust='#c2492d',gold='#efb554',glass='#8ebbb6';
const person=(x,y)=>`<g transform="translate(${x} ${y})" fill="${ink}"><circle cy="-29" r="4.3"/><path d="M-5-23h10l2 14H4L3 0H1L0-10-2 0H-5l1-10h-3z"/></g>`;
const aircraft='<path d="M-8 9L-53 16V4L-8-13Q-7-39 0-40Q7-39 8-13L53 4V16L8 9L4 34L17 39V44H-17V39L-4 34Z"/>';
function market(cinema){
  return `<circle cx="665" cy="93" r="64" fill="${cinema?paper:gold}"/>
    <path d="M0 266V230H66V202H96V239H714V211H750V239H800V274H0" fill="#699999"/>
    <path d="M118 269V64H211V97H337V113H210V269ZM549 97H687V269H675V113H549Z" fill="${ink}"/>
    <path d="M128 263V78H199V263M208 263V113H675V263" fill="${paper}"/>
    ${repeat(6,i=>`<path fill="${glass}" d="M${213+77*i} 119h72v139h-72z"/>`)}
    <path d="M211 146H675M211 218H675" stroke="${paper}" stroke-width="4"/>
    ${repeat(4,i=>`<path transform="translate(128 ${114+43*i})" d="M0 0h19l37-36h16" fill="none" stroke="${ink}" stroke-width="5"/>`)}
    <path fill="${rust}" d="M111 62h106v12H111zM207 86h${cinema?484:147}v10H207z${cinema?'':'M544 86h147v10H544z'}"/>
    <path stroke="${ink}" stroke-width="17" d="M334 105H551" opacity="${cinema?1:0}"/>
    ${cinema?`<path fill="${ink}" d="M210 114h462v71H210z"/><path fill="${gold}" d="M236 135l392-18v61z" opacity=".6"/>
      <path d="M220 130h22v11H220M630 117h7v60h-7" fill="${paper}"/>
      <path fill="${rust}" d="M201 184h478v10H201z"/>
      ${repeat(12,i=>`<g transform="translate(${272+26*i+(i>8?22:0)} 184)"><path fill="${i===8?gold:rust}" d="M0-22h5v9h12v8h-4v5h-3v-6H6v6H2z"/>${i===8?'':'<circle fill="'+paper+'" cx="9" cy="-23" r="4"/>'}</g>`)}
      ${person(248,263)}${person(262,263)}<path d="M385 263v-31h112v31" fill="${ink}"/>
      <text x="441" y="253" fill="${paper}" text-anchor="middle" font-size="18">КАССА</text>`:
      `<path d="M208 189H336M549 189H675" stroke="${rust}" stroke-width="10"/>
      ${repeat(3,i=>`<g transform="translate(${239+145*i} 263)"><path d="M0 0v-19h92V0M3-17v-39h5v39M82-17v-39h5v39" fill="${ink}"/>
      ${repeat(7,j=>`<path d="M${j*13}-63h13l5 14h-14z" fill="${j%2?paper:rust}"/>`)}
      ${repeat(8,j=>`<circle cx="${15+j*9}" cy="-23" r="5" fill="${gold}"/>`)}${person(111,0)}${person(127,0)}</g>`)}
      <path d="M385 60v85l-8-9m8 9l8-9M489 60v85l-8-9m8 9l8-9" fill="none" stroke="${rust}" stroke-width="3"/>`}
    <path d="M80 266h644" stroke="${ink}" stroke-width="10"/>`;
}
function sun(i){
  const angle=[-52,0,52][i];
  return `<circle cx="284" cy="167" r="134" fill="${paper}" opacity=".57"/>
    <path d="M0 257L100 185L173 241L348 159L564 267H0" fill="#6a999a"/>
    <path d="M0 263L160 228L292 261L433 214L580 270H0" fill="#416f77"/>
    <path d="M47 132H512L345 188H214Z" fill="${ink}"/>
    <path d="M97 136H467L342 178H219Z" fill="${glass}"/>
    ${repeat(8,j=>`<path d="M${104+j*45} 134l${(4-j)*26} 46" stroke="${ink}" stroke-width="4"/>`)}
    <path d="M209 265v-91h144v91" fill="${ink}"/>
    <path d="M127 265v-52h307v52M233 182h97v31h-97" fill="${paper}"/>
    ${repeat(13,j=>`<path d="M${137+j*22} 225h17v24h-17" fill="${ink}"/>`)}
    <path d="M114 205h334v10H114zM90 264h385v9H90z" fill="${ink}"/>
    <g transform="translate(281 0) scale(${i===1?1:.8} 1)">
      <path d="M-235 77h470v60h-470z" fill="${ink}"/>
      ${repeat(12,j=>`<path d="M${-228+j*38} 83h33v41h-33" fill="${j===[1,5,10][i]?gold:paper}"/>`)}
      <path d="M-244 69h488v10h-488zM-242 128h484v9h-484z" fill="${rust}"/>
    </g>${person(155,264)}${person(172,264)}
    <g transform="translate(650 157)">
      <circle r="114" fill="${paper}"/><circle r="103" stroke="${ink}" fill="none" stroke-dasharray="2 7" stroke-width="6"/>
      <circle r="49" fill="${glass}"/><g transform="rotate(${angle})">
        <circle cy="-102" r="20" fill="${gold}"/>
        <path d="M-44-20L0-85L44-20" fill="${gold}" opacity=".5"/>
        <path d="M-92-18h184v36H-92z" fill="${ink}"/><path d="M-92-18h184v10H-92z" fill="${rust}"/>
        <circle r="9" fill="${paper}"/>
      </g>
    </g>`;
}
function wheel(i){
  const angle=[0,45,90,135][i];
  return `<g transform="translate(400 152)">
    ${repeat(6,j=>`<path stroke="#64999b" stroke-width="12" d="M-420 ${j*23+10}H410" />`)}
    ${repeat(5,j=>`<path fill="${ink}" d="M${-375+37*j} ${10+j*23-5}h138v10h-138z"/>`)}
    <circle r="127" fill="${ink}" stroke="${paper}" stroke-width="7"/>
    <circle r="105" fill="none" stroke="${glass}" stroke-width="2"/>
    ${repeat(4,j=>`<g transform="rotate(${j*45})"><path d="M-12-123h24v246h-24z" fill="${j===i?rust:glass}"/>
      <path d="M0-120V120" stroke="${paper}" stroke-width="2" stroke-dasharray="10 6"/></g>`)}
    <circle r="21" fill="${gold}"/><circle r="9" fill="${ink}"/>
    <g transform="rotate(${angle}) translate(0 76) scale(.53)" fill="${paper}">${aircraft}</g>
    <g transform="translate(-268 -62)"><circle r="62" fill="${paper}"/>
      <g transform="rotate(${angle})"><path d="M0 50l-17-48h13v-49h8V2h13Z" fill="${rust}"/></g>
    </g>
    <g transform="translate(266 -61) rotate(-35)" fill="${ink}">${aircraft}</g>
  </g>`;
}
function tilt(i){
  const pitch=45*i-90;
  return `<circle cx="650" cy="96" r="65" fill="${gold}"/>
    <path d="M75 277H737M241 277L379 151 502 277" fill="none" stroke="${ink}" stroke-width="9"/>
    <g transform="translate(379 151) rotate(${pitch})">
    ${repeat(2,j=>`<path fill="${paper}" stroke="${ink}" stroke-width="4" d="M-78 ${j?70:-70}h136q20 6 0 12h-136z"/>`)}
    <path fill="none" stroke="${ink}" stroke-width="5" d="M-54-65V76M42-65V76M-54-66L42 76M-54 76L42-66M42 0H107"/>
    <rect x="36" y="-19" width="56" height="38" rx="14" fill="${rust}"/>
    <ellipse cx="104" rx="6" ry="105" fill="${ink}"/>
    <g transform="rotate(${-pitch})">
    <circle r="33" fill="${paper}" stroke="${ink}" stroke-width="4"/>
    <path d="M-18-9V14H7" fill="none" stroke="${rust}" stroke-width="6"/>
    <circle cy="-14" r="6" fill="${ink}"/><path d="M0-6V6H13L16 21" fill="none" stroke="${ink}" stroke-width="7"/>
    </g></g>${person(583,273)}${person(602,273)}`;
}
function liner(cut){
  return `<path fill="${glass}" d="M0 238H800V304H0z"/>
    <circle cx="665" cy="96" r="64" fill="${gold}"/>
    <g stroke="${ink}" stroke-width="4" fill="${paper}">
    ${repeat(2,i=>`<g transform="translate(${i?560:240} 135)">
    <path d="M-20 0L-34 90H34L20 0Z"/><rect x="-68" y="83" width="136" height="35" rx="17"/>
    <path fill="${rust}" d="M-64 105H64V111H-64Z"/></g>`)}
    <path d="M30 91L261 88 336 53H464L539 88 770 91 473 161H327Z" fill="${cut?ink:paper}"/></g>
    ${repeat(10,i=>`<g transform="translate(${125+61*i} 91)"><circle r="16" fill="${ink}"/><ellipse rx="3" ry="29" fill="${rust}" transform="rotate(${i%2?34:-34})"/></g>`)}
    ${cut?repeat(3,j=>`<path fill="${gold}" d="M${312+12*j} ${115+14*j}h${176-24*j}v9h-${176-24*j}z"/>`):repeat(17,i=>`<circle cx="${240+i*20}" cy="120" r="4" fill="${ink}"/>`)}
    <path d="M0 257H138M421 267H616M312 238H454M649 245H800" stroke="${paper}" stroke-width="4"/>`;
}
const plates={
  tilt:{draw:tilt,labels:['Взлёт','Переход','Полёт'],captions:[
    'Винт над головой. Крылья стоят вертикально.',
    'Вся машина повернулась на 45°. Сиденье сохраняет горизонт.',
    'Винт тянет вперёд. Крыльям нужна скорость.']},
  liner:{draw:liner,labels:['С причала','В разрезе'],captions:[
    'Два поплавка держат крыло над гаванью.',
    'Вариант для Булони. Под моторами разместили три яруса кают.']},
  market:{draw:market,labels:['Утро · рынок','Вечер · кино'],captions:[
    'Кровлю раздвинули. Над рыбными рядами открыт просвет.',
    'Пол сомкнулся. Девятое кресло пустует до конца смены.']},
  sun:{draw:sun,labels:['Утро','Полдень','Вечер'],captions:[
    'Галерея встречает рассвет. Справа показан вид сверху.',
    'В полдень галерея развёрнута на юг. Башня под ней неподвижна.',
    'Последний сеанс достался ночной смене. Галерея смотрит на закат.']},
  wheel:{draw:wheel,labels:['Север','Северо-восток','Восток','Юго-восток'],captions:[
    'Северный ветер. Самолёт идёт от южного края к центру.',
    'При северо-восточном ветре открыта диагональная полоса.',
    'Ветер с востока. Разбег идёт вдоль железной дороги.',
    'При юго-восточном ветре почту подают к северо-западному краю.']},
};
export function projectPlate(host,key,cover=false){
  const {draw,labels,captions}=plates[key];
  const box=document.createElement(cover?'div':'figure');
  box.className='project-plate';
  const picture=document.createElement('div');
  box.append(picture);
  const caption=document.createElement('figcaption');
  caption.setAttribute('aria-live','polite');
  const buttons=labels.map((label,i)=>{
    const b=document.createElement('button');
    b.textContent=label;b.onclick=()=>show(i);
    return b;
  });
  function show(i){
    picture.innerHTML=`<svg role="img" aria-label="${captions[i]}" viewBox="0 0 800 304" xmlns="http://www.w3.org/2000/svg">
      <path fill="#b9d6c9" d="M0 0h800v304H0z"/>
      <path fill="${paper}" opacity=".42" d="M0 59h320l-126 11H0zM800 146H310l125 8h365zM0 175h340L0 190z"/>
      ${draw(i)}</svg>`;
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    caption.textContent='Эскиз для «Бродяги» · '+captions[i];
  }
  if(!cover)box.append(...buttons,caption);
  show(key==='wheel'?1:0);
  host.append(box);
}
