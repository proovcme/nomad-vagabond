import {engraving} from '../watch/engravings.js';
import {systemShelf,systemGuides} from './systemGuides.js';
import {channelProjects} from './channelReading.js';
import {projectPlate} from './projectPlate.js';
import {aircraft,drawings as aircraftDrawings} from './aircraftRecords.js';
import {catalogue,archives} from './techCatalogue.js';
import {guides,machinery,fleet,plate,shipKey} from './atlasRooms.js';
import {moonPlate} from './moon.js';
import {references} from './references.js';
import {gamePrototypes} from './gamePrototypes.js';

const params=new URLSearchParams(location.search);
const workshop=params.has('studio');
const game='Техника «Бродяги»';
const air='Классы самолётов';
const navy='Типы кораблей';
const history='Техника эпохи';
const era='Об эпохе';
const islands='Острова и порты';
const people='Люди';
const projects='Проекты эпохи';
const categories=[fleet,machinery,systemShelf,projects,'Литература','Чертежи','Редкая техника','После 1940',era,history,'Авиация','Корабли','Техника','Архитектура','Живопись',game,islands,people,air,navy,'Оборудование','Прототипы игры','Все'];
const shortcuts={systems:systemShelf,projects,books:'Литература',drawings:'Чертежи',tech:'Редкая техника',era,history,game,islands,people,fleet,rooms:machinery,classes:air,equipment:'Оборудование',prototypes:'Прототипы игры',painting:'Живопись'};
const relatedSheet={1:'N3 ·',14:'S-511-4 ·',18:'S-584-183 ·',36:'S-584-157/158/159 ·',37:'S-511-3 ·'};
const additions=catalogue.map(([i,name,date,status,group,article,links])=>({
  category:i>168?'После 1940':'Редкая техника',title:String(i).padStart(3,'0')+' · '+name,article,
  paragraphs:[group+' · '+date+' · '+status],links,
  seeAlso:relatedSheet[i]?[references.find(r=>r.title.startsWith(relatedSheet[i]))?.title]:[]
}));
for(const a of aircraft){
  const card=additions.find(entry=>entry.title.startsWith(a.number+' · '));
  if(card){card.aircraftId=a.id;card.seeAlso.push(aircraftDrawings.find(d=>d.aircraftId===a.id).title)}
}
const mayo=additions.find(a=>a.title.startsWith('132 · '));
if(mayo)mayo.links=[['Выпустить Mercury','../../?observe=1&view=ocean&craft=mayo'],['Разрез','../../?observe=1&view=ocean&craft=mayo&cut=1'],...mayo.links];
const caproni=additions.find(a=>a.title.startsWith('120 · '));
caproni.aircraftId='ca60';
caproni.links=[['Музей Капрони · лётчик Федерико Семприни','https://mostre.museocaproni.it/sala/pilota/semprini-federico/'],...caproni.links];
const records=[...systemGuides,...aircraftDrawings,...references,...gamePrototypes,...guides,...additions,
  {category:'Редкая техника',title:'Музеи и коллекции',article:'Указатель архивов и коллекций.',links:archives}];
const get=id=>document.getElementById(id);
const list=get('list'),article=get('article'),filters=get('filters'),query=get('query');
const assets=new URL('../../assets/encyclopedia/',location.href);
const defaultCard=references.find(record=>record.title==='Что такое интербеллум?');
const liveSheet=parent!==window&&params.has('duty');
if(liveSheet)get('close').textContent='К вахте';
let active=systemGuides.find(g=>g.id===params.get('systems'))||records.find(record=>record.title===params.get('card')) || (!location.search?defaultCard:null);
let category=channelProjects.includes(active)?projects:active?.family||active?.category||Object.entries(shortcuts).find(([key])=>params.has(key))?.[1] || (workshop?history:era);

function node(tag,text){
  const el=document.createElement(tag);
  if(text)el.textContent=text;
  return el;
}
function link(text,href){
  const a=node('a',text);
  a.href=href;
  a.target='_blank';
  a.rel='noopener';
  return a;
}
function closeBook(){
  if(parent!==window)parent.postMessage('nomad:close-atlas',location.origin);
  else location.href=workshop?'../../workshop/':'../../';
}
function cardAddress(entry){
  const href=new URL(location.href);
  href.search='';
  if(workshop)href.searchParams.set('studio','');
  if(liveSheet)href.searchParams.set('duty','1');
  if(entry.category===systemShelf)href.searchParams.set('systems',entry.id);
  else href.searchParams.set('card',entry.title);
  return href;
}
function articleLink(entry){
  const href=cardAddress(entry);
  const a=node('a',entry.title);
  a.href=href;
  a.addEventListener('click',event=>{
    if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    query.value='';
    category=channelProjects.includes(entry)?projects:entry.family||entry.category;
    active=entry;
    list.scrollTop=0;
    historyAPI.replaceState(null,'',href);
    render();
    window.scrollTo(0,0);
  });
  return a;
}
const historyAPI=window.history;
get('close').onclick=closeBook;
window.addEventListener('keydown',e=>{if(e.key==='Escape')closeBook();});

function itemsFor(record){
  return record.gallery || (record.image ? [{file:record.image,caption:record.title+' · '+record.date}] : []);
}
function gallery(title,items){
  if(!items?.length)return;
  if(title)article.append(node('h3',title));
  const grid=node('div');
  grid.className='gallery';
  if(!title && active.files && items.length>2 && items.length%2)grid.classList.add('lead');
  items.forEach((item,index)=>{
    const figure=node('figure'),caption=node('figcaption',item.caption),image=node('img');
    const href=new URL(item.file,assets);
    const a=link('',href);
    a.title='Открыть изображение в полном размере';
    image.src=href;
    image.alt=item.caption;
    image.decoding='async';
    if(index || title==='Исторические материалы')image.loading='lazy';
    a.append(image);
    if(item.source){
      const byline=node('small');
      byline.append(link(item.credit||'Источник',item.source));
      if(item.license)byline.append(' · ',item.licenseUrl?link(item.license,item.licenseUrl):item.license);
      caption.append(byline);
    }
    figure.append(a,caption);
    grid.append(figure);
  });
  article.append(grid);
}
function openingPlates(){
  const strip=node('div');
  strip.className='opening-plates';
  for(const [title,label] of [['Берега Ла-Манша',islands],['Крейсер, палуба и ангар','Крейсер «Бродяга»'],['Пилот и полётная сумка','Пилот почтовой линии']]){
    const record=gamePrototypes.find(r=>r.title===title);
    const anchor=articleLink(record);
    const cover=(record.modelViews||record.models)[0];
    const image=node('img');
    image.src=new URL(cover.file,assets);
    image.alt='';
    anchor.replaceChildren(image,node('span',label+' →'));
    strip.append(anchor);
  }
  article.append(strip);
}
function renderArticle(){
  article.replaceChildren();
  if(!active){
    article.append(node('p','Совпадений нет'));
    return;
  }
  const {title,date,source,note,url,rights,article:body,models,plans,modelViews,view,viewParams,reading,gameConnection}=active;
  const project=channelProjects.includes(active);
  const tag=node('div',project?'Альтернативная история · Ла-Манш':(active.files?'Игра · ':'История · ')+(active.family||active.category));
  tag.className='tag';
  article.append(tag,node('h2',title));
  if(active.category===systemShelf){
    tag.textContent='Устройство архипелага   /   '+systemShelf;
    const flow=node('ol');flow.className='system-chain';
    for(const step of active.steps)flow.append(node('li',step));
    article.append(flow,node('p',body),node('h3','В архипелаге'),node('p',active.principle),
      node('h3','Проверьте на вахте'),node('p',active.tryIt));
    if(liveSheet){
      const b=node('button','К действующему листу');
      b.className='open-section';
      b.onclick=()=>parent.postMessage({type:'nomad:read-sheet',sheet:active.sheet},location.origin);
      article.append(b);
    }else article.append(link('Открыть в мире ↗',active.address));
    const sources=node('p');sources.className='links';
    for(const [name,href] of active.links)sources.append(link(name+' ↗',href));
    article.append(node('h3','Материалы и маршруты'),sources);
    if(active.id==='leclerc'){
      for(const r of references.filter(r=>r.title.startsWith('Эрих Мария Ремарк')))sources.append(articleLink(r));
    }
    return;
  }
  const key=shipKey(active);
  function open(label,url){
    const button=node('button',label);
    button.className='open-section';button.onclick=()=>location.assign(url);article.append(button);
  }
  const plane=active.aircraftId||(title.startsWith('Dornier Do X')||title==='Летающая лодка «Океан»'?'dox':null);
  if(plane){
    open('В галерее · 3D','./aircraft.html?atlas#'+plane);
    if(plane==='ca60')open('В разрезе','./aircraft.html?atlas&mode=cut#ca60');
    else open('Сверить разрез','./aircraft.html?atlas&mode=cut&verify#'+plane);
  }
  if(active.drawingKey&&!active.files)open('Сверить в 3D','./fleet.html?atlas&cut&verify#'+active.drawingKey);
  if(title.startsWith('S-511-4 ·'))open('Сверить в 3D','./cruiser.html?from=book#verify');
  if(active.room?.startsWith('hangar-')){
    open('В ангаре · 3D','./cruiser.html?from=book#'+active.room);
    open('Роспись крупно','./cruiser.html?from=book&paint#'+active.room);
  }else if(active.room)open('В разрезе · 3D','./cruiser.html?from=book#'+active.room);
  if(active.moon)moonPlate(article);
  if(project)article.append(node('p',gameConnection));
  if(active.diagram)projectPlate(article,active.diagram);
  if(project)article.append(node('h3','Исторический прототип · '+date));
  if(key){
    open('В галерее · 3D','./fleet.html?atlas#'+key);
    if(!active.section)open('Разрез','./fleet.html?atlas&cut#'+key);
    else open('Разрез','./cruiser.html?from=book');
  }
  const original=itemsFor(active);
  if(models || modelViews){
    if(key)gallery(null,[{file:plate(key),caption:title+' · Модель из галереи кораблей'}]);
    else gallery(null,[...(modelViews||[]),...(models||[])]);
    article.append(node('p',body));
    for(const paragraph of active.paragraphs||[])article.append(node('p',paragraph));
    if(!key)gallery('Схема игровой модели',plans);
    if(active.section)article.append(...guides.filter(g=>g.room).map(g=>{
      const p=node('p');p.append(articleLink(g));return p;
    }));
    const historical=original.filter(item=>!item.file.startsWith('fleet-'));
    gallery('Исторические материалы',historical);
  }else{
    if(active===defaultCard)openingPlates();
    gallery(null,original);
    article.append(node('p',body));
    for(const paragraph of active.paragraphs||[])article.append(node('p',paragraph));
    if(workshop && note && active.category!=='Прототипы игры')article.append(node('h3','Для «Бродяги»'),node('p',note));
  }
  if(gameConnection&&!project)article.append(node('h3','В мире «Бродяги»'),node('p',gameConnection));
  const links=node('p');
  links.className='links';
  for(const [name,href] of active.links||[])links.append(link(name+' ↗',href));
  if (source&&url) links.append(link(source+(date&&!project?' · '+date:'')+' ↗',url));
  if(active.section)links.append(link('Bremen · модель 1930 года ↗','https://www.dhm.de/lemo/bestand/objekt/modell-des-schnelldampfers-bremen-1930'));
  if(view){
    const shot=new URLSearchParams({...viewParams,shot:view,hud:'0'});
    links.append(link('Посмотреть в игре ↗','../../?'+shot));
  }
  const automatic=active.files?references.filter(ref=>ref.title===active.historicalPrototype)
    :gamePrototypes.filter(entry=>entry.historicalPrototype===title);
  const manual=(active.seeAlso||[]).map(name=>records.find(entry=>entry.title===name)).filter(Boolean);
  const incoming=references.filter(entry=>entry.category==='Чертежи'&&entry.seeAlso?.includes(title));
  const related=[...new Set([...manual,...automatic,...incoming])];
  if(related.length){
    article.append(node('h3',manual.length?'Читайте также':active.files?'Исторический прототип':'В мире «Бродяги»'));
    const seeAlso=node('p');
    seeAlso.className='links';
    seeAlso.append(...related.map(articleLink));
    article.append(seeAlso);
  }
  if(reading){
    const book=node('p');
    book.append(node('small','А. Громский, А. Чаусов. «Интербеллум 1918–1939. Мир между великими войнами». '+reading+'.'));
    article.append(book);
  }
  article.append(links);
  if(rights)article.append(node('small',rights));
}
function matches(record,search){
  const inCategory=(category===projects&&channelProjects.includes(record))||(category==='Авиация'&&record.aircraftId)||(category==='Чертежи'&&record.gallery?.some(i=>['s511-04.jpg','nelson-sheet.webp'].includes(i.file)))||(category===fleet&&shipKey(record))||category==='Все'||record.category===category||record.family===category||
    (category===game&&(record.family||record.modelViews))||
    (category===history&&['Техника','Авиация','Корабли'].includes(record.category));
  const searchable=[record.title,record.category,record.family,record.date,record.source,record.article,record.reading,record.principle,record.tryIt,
    ...[record.modelViews,record.models,record.plans].flatMap(items=>items?.map(item=>item.caption)||[]),
    ...(record.paragraphs||[]),record.gameConnection,workshop?record.note:null]
    .filter(Boolean).join(' ').toLocaleLowerCase('ru').replaceAll('ё','е');
  return search ? searchable.includes(search) : inCategory;
}
function cover(){
  active=null;query.value='';
  document.querySelector('main').hidden=true;
  const shelf=get('cover');
  shelf.replaceChildren();shelf.hidden=false;
  for(const button of filters.children)button.setAttribute('aria-pressed','false');
  const leads=[gamePrototypes.find(r=>r.section),systemGuides[0],guides.find(r=>r.moon),channelProjects[0],guides.find(r=>r.room==='turbines'),
    ...gamePrototypes.filter(r=>shipKey(r)&&!r.section),...guides.filter(r=>r.room),defaultCard];
  const sequence=[...new Set([...leads,...references,...gamePrototypes,...guides])];
  for(const [i,entry] of sequence.entries()){
    const item=articleLink(entry);item.className='plate';
    item.replaceChildren(node('small',String(i+1).padStart(2,'0')+'  /  '+(shipKey(entry)?fleet:entry.family||entry.category)));
    const source=shipKey(entry)?plate(shipKey(entry)):(entry.modelViews||entry.models||itemsFor(entry))[0]?.file;
    if(entry.category===systemShelf){
      const cover=node('div');cover.className='system-plate';
      cover.innerHTML=engraving('rail');item.append(cover);
    }else if(entry.moon)moonPlate(item);
    else if(entry.diagram)projectPlate(item,entry.diagram,true);
    else if(source){
      const image=node('img');image.alt='';image.src=new URL(source,assets);if(i>4)image.loading='lazy';
      item.append(image);
    }
    item.append(node('strong',entry.section?'Крейсер «Бродяга»':entry.title));
    if(entry.category===systemShelf)item.append(node('p','Четырнадцать статей об устройстве архипелага. От жезла и тяговой подстанции до мельницы, форта и почтовой верфи.'));
    if(!i)item.append(node('p','Девять кораблей архипелага в трёх измерениях. Сравните их в одном масштабе, загляните под палубу и запустите механизмы.'));
    shelf.append(item);
  }
  window.scrollTo(0,0);
}
get('contents').onclick=()=>{historyAPI.replaceState(null,'',workshop?'?studio':'./atlas.html');cover()};
function render(){
  document.querySelector('main').hidden=false;
  get('cover').hidden=true;
  const search=query.value.trim().toLocaleLowerCase('ru').replaceAll('ё','е');
  const visible=records.filter(record=>matches(record,search));
  if(!visible.includes(active))active=visible[0];
  list.replaceChildren();
  for(const entry of visible){
    const button=node('button',entry.title);
    button.setAttribute('aria-pressed',String(entry===active));
    button.onclick=()=>{
      active=entry;
      historyAPI.replaceState(null,'',cardAddress(entry));
      for(const other of list.children)other.setAttribute('aria-pressed',String(other===button));
      renderArticle();
      if(matchMedia('(max-width:660px)').matches)article.scrollIntoView({block:'nearest'});
    };
    list.append(button);
  }
  for(const button of filters.children)button.setAttribute('aria-pressed',String(button.textContent===category));
  renderArticle();
}
for(const name of categories){
  const button=node('button',name);
  button.onclick=()=>{
    category=name;
    query.value='';
    list.scrollTop=0;
    active=null;
    render();
    if(active)historyAPI.replaceState(null,'',cardAddress(active));
  };
  filters.append(button);
}
query.addEventListener('input',render);
document.querySelector('header p').textContent=records.length+' статей и иллюстраций · Мир «Бродяги» · 1918–1940';
if(location.search)render();else cover();
