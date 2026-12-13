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
const categories=[era,history,'Авиация','Корабли','Техника','Архитектура','Живопись','Литература',game,islands,people,air,navy,'Оборудование','Прототипы игры','Все'];
const shortcuts={era,history,game,islands,people,fleet:navy,classes:air,equipment:'Оборудование',prototypes:'Прототипы игры',painting:'Живопись'};
const records=[...references,...gamePrototypes];
const get=id=>document.getElementById(id);
const list=get('list'),article=get('article'),filters=get('filters'),query=get('query');
const assets=new URL('../../assets/encyclopedia/',location.href);
const defaultCard=references.find(record=>record.title==='Что такое интербеллум?');
let active=records.find(record=>record.title===params.get('card')) || (!location.search?defaultCard:null);
let category=active?.family||active?.category||Object.entries(shortcuts).find(([key])=>params.has(key))?.[1] || (workshop?history:era);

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
  href.searchParams.set('card',entry.title);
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
    category=entry.family||entry.category;
    active=entry;
    list.scrollTop=0;
    historyAPI.replaceState(null,'',href);
    render();
    article.scrollIntoView({block:'start'});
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
  const tag=node('div',(active.files?'Игра · ':'История · ')+(active.family||active.category));
  tag.className='tag';
  article.append(tag,node('h2',title));
  if(active.section){
    const show=node('button','Открыть «Бродягу» в разрезе · 3D');
    show.className='open-section';
    show.onclick=()=>{
      if(parent===window) location.assign('./cruiser.html?from=atlas');
      else parent.postMessage('nomad:open-section',location.origin);
    };
    article.append(show);
  }
  const original=itemsFor(active);
  if(models || modelViews){
    gallery(null,[...(modelViews||[]),...(models||[])]);
    article.append(node('p',body));
    for(const paragraph of active.paragraphs||[])article.append(node('p',paragraph));
    gallery('Схема игровой модели',plans);
    const historical=original.filter(item=>!item.file.startsWith('fleet-'));
    gallery('Исторические материалы',historical);
  }else{
    if(active===defaultCard)openingPlates();
    gallery(null,original);
    article.append(node('p',body));
    for(const paragraph of active.paragraphs||[])article.append(node('p',paragraph));
    if(workshop && note && active.category!=='Прототипы игры')article.append(node('h3','Для «Бродяги»'),node('p',note));
  }
  if(gameConnection)article.append(node('h3','В мире «Бродяги»'),node('p',gameConnection));
  const links=node('p');
  links.className='links';
  if (source&&url) links.append(link(source+(date?' · '+date:'')+' ↗',url));
  if(active.section)links.append(link('Bremen · модель 1930 года ↗','https://www.dhm.de/lemo/bestand/objekt/modell-des-schnelldampfers-bremen-1930'));
  if(view){
    const shot=new URLSearchParams({...viewParams,shot:view,hud:'0'});
    links.append(link('Посмотреть в игре ↗','../../?'+shot));
  }
  const automatic=active.files?references.filter(ref=>ref.title===active.historicalPrototype)
    :gamePrototypes.filter(entry=>entry.historicalPrototype===title);
  const manual=(active.seeAlso||[]).map(name=>records.find(entry=>entry.title===name)).filter(Boolean);
  const related=[...new Set([...manual,...automatic])];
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
  const inCategory=category==='Все'||record.category===category||record.family===category||
    (category===game&&(record.family||record.modelViews))||
    (category===history&&['Техника','Авиация','Корабли'].includes(record.category));
  const searchable=[record.title,record.category,record.family,record.date,record.source,record.article,record.reading,
    ...[record.modelViews,record.models,record.plans].flatMap(items=>items?.map(item=>item.caption)||[]),
    ...(record.paragraphs||[]),record.gameConnection,workshop?record.note:null]
    .filter(Boolean).join(' ').toLocaleLowerCase('ru').replaceAll('ё','е');
  return search ? searchable.includes(search) : inCategory;
}
function render(){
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
render();
