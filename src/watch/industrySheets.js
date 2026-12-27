import {engraving as plate} from './engravings.js';
import {industrialLedger} from './industrialLedger.js';
import {portOrder} from './portRegister.js';
import {portTime} from '../channelLife.js';

const pages=['plants','routes','guard','ports','signals','defence'];
const legend=['Перед чертой — запас, за ней — потребность или ёмкость. Учёт партиями.',
  'Положение на перегоне условное. В ведомости указан груз на борту.',
  'Припасы на причале в запас форта не входят.',
  'Задержка запрещает следующий отход. Приём груза продолжается.',
  'Вызов со стола в Этрета. Для смены абонента переставьте штепсель.',
  'Показания с постов. Залпы учитываются на всю батарею.'];
const block=(title,body)=>'<div class="bill-cell"><small>'+title+'</small>'+body+'</div>';
const button=(key,title)=>'<button data-bill="'+key+'">'+title+'</button>';
const letters=[
  'В конверте лежал гаечный ключ. «Передайте слесарю в Булонь. Он говорит, такую гайку проще сбить зубилом. Старший брат ставит против него ужин. Если слесарь выиграет, узнайте, что он любит».',
  'Младший Леклер взвесил свёрток на ладони. — А если паром задержат? — Тогда, — сказала сестра, — у нас как раз будут деньги на ужин.',
  'У пристани старший всё ещё держал руку в кармане. Со службы он вернулся с привычкой пересчитывать пальцами вещи, которые оставались при нём.',
  'Слесарь вытер ключ и спрятал его в своей шинели. — Когда же спорить? — Как сдадим судно. Тут до сдачи все согласны друг с другом.',
  'Гайка поддалась. Ужин выиграл Леклер. Слесарь долго выводил адрес на пакете. Обратный адрес он зачеркнул. Дом по этому адресу снесли ещё в восемнадцатом.',
  'Капитан «Чайки» услышал, как в пакете звякают два ключа. При сдаче был один. В графе «Убыль в пути» он поставил плюс.',
  'Второй ключ был от входной двери. — Он, должно быть, сунул его по ошибке, — сказал брат. Сестра сходила в редакцию. Вернувшись, она поставила четвёртую тарелку.'
];
function letter(l,ledger){
  const f=l.aval,k=f.parcel,dock=ledger.plants.find(x=>x.key==='dock');
  const log=f.receipts.slice(-3).map(r=>portTime(r.t).clock+'  '+r.note).join('<br>');
  return '<div class="parcel"><small>ПОРТ-АВАЛ &nbsp; / &nbsp; БАГАЖ БЕЗ МЕСТА &nbsp; № 17</small><strong>Ключ на семнадцать</strong>'+
    '<p>'+letters[k]+'</p><div>'+(log||'Отправитель — мастерская Леклер. Вес — полфунта.')+'</div>'+
    '<i>Из жизни братьев Леклер и их сестры · Посвящается Эриху Марии Ремарку</i></div>'+
    '<div class="bill-buttons">'+(!k?button('consign','Передать на «Чайку»'):k===3?button('#dock',dock.reason?.why||'Ждут сдачи судна'):k===6?
      button('/cinema','К воротам Леклер ↗'):button('ferry','Где «Чайка»'))+button('letter','К ведомости')+'</div>';
}
export function industrySheets(book,board,network,visit,page){
  const life=board.grid.life,north=network.north,el=k=>book.querySelector(k);
  const area=el('select'),districts=area.innerHTML;
  const keys=['slip','ferry','aa0','ferry1','wireless','sector0'];
  let ledger,index=-1,previous='',note=false,returnKey='',district,active='';
  // Moving loads and report times change while the operator is reaching
  // for a button. Keep unchanged groups mounted, including keyboard focus.
  const template=document.createElement('template');
  function updateCard(target,html){
    template.innerHTML=html;
    let at=target.firstElementChild;
    for(const field of [...template.content.children]){
      if(at?.isEqualNode(field)){at=at.nextElementSibling;continue}
      if(at?.className===field.className){
        const next=at.nextElementSibling;
        at.replaceWith(field);
        at=next;
      }else if(at?.nextElementSibling?.isEqualNode(field)){
        const keep=at.nextElementSibling;
        at.remove();
        at=keep.nextElementSibling;
      }else target.insertBefore(field,at);
    }
    while(at){const next=at.nextElementSibling;at.remove();at=next}
  }
  const get=()=>industrialLedger(life,north);
  const rows=()=>ledger[pages[index]];
  const lookup=key=>pages.map(k=>ledger[k].find(r=>r.key===key)).find(Boolean);
  function open(view,forced,sector){
    const special={industry:0,freight:1,military:2,ports:3,signals:4,defence:5,leclerc:1};
    note=forced==='leclerc';
    if(note)keys[1]='ferry';
    const j=special[forced];
    if(j!==undefined){
      if(!note){
        const selected=get()[pages[j]].find(r=>r.view===view);
        if(selected)keys[j]=selected.key;
        if(view==='sectors'&&j===5)keys[5]='sector'+sector;
        if(view==='repair')keys[3]='reper0';
        if(view.startsWith('fort'))keys[2]='post'+network.post;
      }
      return 4+j;
    }
    if(view==='fort'){keys[2]='post'+network.post;return 6}
    if(view==='orders'){keys[0]='shop'+sector;return 4}
    if(view==='sectors'){keys[5]='sector'+sector;return 9}
    if(['hq','chainHome','vnos','mbv','defence','radar'].includes(view)){keys[5]='coast';return 9}
    if(view==='phone'){keys[4]='wire'+north.block(network.current()).id;return 8}
    if(view==='meridian'){keys[4]='wireless';return 8}
    if(view==='yard'||view==='repair'){keys[3]=view==='repair'?'reper0':'ferry1';return 7}
    ledger=get();
    for(const j of [0,1,2,3]){
      const row=ledger[pages[j]].find(x=>x.view===view);
      if(row){keys[j]=row.key;return 4+j}
    }
  }
  function prepare(i){
    const was=index;
    index=i-4;previous='';active='';
    if(was<0)district=area.value;
    if(index<0){
      if(was>=0){area.innerHTML=districts;area.value=district;area.setAttribute('aria-label','Район на чертеже')}
      return;
    }
    ledger=get();
    area.innerHTML=rows().map(r=>'<option value="'+r.key+'">'+r.title+'</option>').join('');
    area.setAttribute('aria-label','Запись ведомости');
    area.value=keys[index];
    el('.bill-index').innerHTML=rows().map(r=>button('#'+r.key,r.title+'<small></small>')).join('');
    el('.drawing-caption span').textContent=legend[index];
  }
  function draw(){
    ledger=get();
    keys[index]=area.value;
    const r=lookup(area.value),route=index===1;
    el('.drawing-caption span').textContent=note?'Частная пересылка · Порт-Авал — Булонь · с возвратом':legend[index];
    const list=el('.bill-index');
    for(const [j,row] of rows().entries()){
      const b=list.children[j],s=b.lastElementChild;
      const name=(row.reason?'! ':'')+(row.place||row.start+' → '+row.end);
      if(b.firstChild.nodeValue!==row.title)b.firstChild.nodeValue=row.title;
      const label=row.title+(row.place?' · '+row.place:'');
      if(area.options[j].textContent!==label)area.options[j].textContent=label;
      if(s.textContent!==name)s.textContent=name;
      b.classList.toggle('alert',!!row.reason);
      b.setAttribute('aria-pressed',String(row.key===r.key&&!note));
      if(row.key===r.key&&active!==r.key)list.scrollTop=b.offsetTop-70;
    }
    active=r.key;
    const link=k=>{
      const x=lookup(k.replace(/^#/,''));
      const label=x.key===returnKey?'← '+x.title:x.key.startsWith('lorry')?'№ '+(Number(x.key.slice(5))+1)+' · '+x.goods:x.title;
      return button(k,label);
    };
    function main(){
      const left=route?block('Откуда',r.start):block(['В наличии','','В наличии','Судно','Станция','Наблюдение'][index],r.inputs.join('<br>'));
      const right=route?block('Куда',r.end):block(['На складе','','Состояние','Стоянка','Сигнал','На посту'][index],r.output);
      const reason=r.reason;
      const links=route?[r.plant,r.recipient,...ledger.ports.filter(q=>q.order===r.key).map(q=>q.key),
        ...ledger.plants.filter(q=>q.shipments.includes(r.key)).map(q=>q.key)].filter(Boolean).map(k=>'#'+k):r.shipments;
      if(returnKey&&r.key!==returnKey)links.unshift('#'+returnKey);
      return '<div class="bill-heading"><small>'+(r.place||'ГРУЗОВАЯ НАКЛАДНАЯ')+'</small><strong>'+r.title+'</strong></div>'+
        '<div class="bill-flow">'+left+plate(['slip','dock','hubs'].includes(r.key)?'pier':r.kind,r.position)+right+'</div>'+
        (r.manifest?'<div class="manifest">'+r.manifest+'</div>':'')+
        (r.track?'<div class="bill-track">'+r.track+'</div>':'')+
        '<div class="bill-status">'+(r.status||r.cycle)+'</div>'+
        (reason?'<div class="bill-fault">'+reason.why+' '+(reason.link?button(reason.link,reason.action):reason.action||'')+'</div>':'')+
        (r.wagons?.length?'<div class="wagons">'+r.wagons.join('<br>')+'</div>':'')+
        '<div class="bill-buttons">'+[...new Set(links)].map(link).join('')+'</div>'+
        (r.actions?'<div class="bill-buttons">'+r.actions.map(([k,t])=>button(k,t)).join('')+'</div>':'');
    }
    const html=note?letter(life,ledger):main();
    const controls=note?'':button('/'+r.view,'На место ↗')+
      (r.key==='wharf'?button('/pilotboat','К буксиру ↗'):'')+
      (r.order?button('hold',r.held?'Разрешить отход':r.alongside?'Задержать отход':'Задержать у причала'):'')+
      button('letter','✉ Ключ на 17'+(life.aval.parcel?' · '+life.aval.parcel+'/6':''));
    const target=el('.bill-main'),bar=el('.drawing-visits');
    if(bar.dataset.state!==controls){bar.dataset.state=controls;bar.innerHTML=controls}
    if(previous!==html&&!target.matches(':active')){
      const focus=target.contains(document.activeElement)&&document.activeElement.dataset.bill;
      updateCard(target,html);previous=html;
      if(focus)target.querySelector('[data-bill="'+focus+'"]')?.focus({preventScroll:true});
    }
  }
  function action(k){
    if(k==='letter')note=!note;
    else if(k==='consign')life.aval.consign(life);
    else if(/^(plug[0-4]|hang)$/.test(k))network.command('signalbox',k);
    else if(k==='hold')portOrder(life,lookup(area.value).order);
    else if(['@','!','/'].includes(k[0])){
      const id=k.slice(1);
      book.close();
      if(k[0]==='@'){board.low.address(id);visit('serviceBox',board.current,true)}
      else if(k[0]==='!')visit('heat',id,false);
      else if(id==='waterworks')visit(id,'boulogne',false);
      else visit(id,board.current,true);
      return;
    }else{
      const key=k.replace(/^#/,'');
      const j=pages.findIndex(p=>ledger[p].some(x=>x.key===key));
      if(j<0)return;
      if(j===index){area.value=key;returnKey='';note=false;draw();return}
      returnKey=j===1&&index!==1?area.value:'';
      note=false;keys[j]=key;page(j+4);return;
    }
    draw();
  }
  return {open,prepare,draw,action,get guide(){return index===4&&area.value==='wireless'?'radio':null},get note(){return note},reset(){note=false;returnKey=''}};
}
