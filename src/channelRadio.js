import {portTime} from './channelLife.js';
import {Meridian} from './meridian.js';
import {bulletins} from './avalAir.js';
import {loadUserSettings} from './storage/records.js?v=mission1';

const stations=[[198,'Новости'],[261,'Джаз'],[332,'Порт'],[411,'Розыск']];
const storageKey='nomad_aval_receiver_v1';
const stamp=t=>{const p=portTime(t);return 'День '+p.day+' · '+p.clock};

function received(){
  try{
    const archive=JSON.parse(sessionStorage.getItem(storageKey));
    if(archive?.log?.length>0&&archive.log.length<=36&&archive.log.every(s=>Number.isFinite(s.time)&&typeof s.text==='string'))return archive;
  }catch{}
  return {log:new Meridian().log};
}

// The observer owns the clock. Ship interiors have a tape of the last received
// messages, never a second simulation that can advance the same investigation.
export function channelRadio(host,life=null){
  const archive=life?null:received();
  const log=(life?.meridian||archive).log;
  const panel=document.createElement('div'),button=document.createElement('button');
  button.className='radioKey';button.title='Радиоприёмник · R';
  button.setAttribute('aria-expanded','false');
  panel.className='wireless';panel.hidden=true;
  panel.setAttribute('role','region');
  panel.setAttribute('aria-label','Радиоприёмник Порт-Авала');
  panel.innerHTML='<div class="callSign">Порт-Авал &nbsp;◆&nbsp; '+(life?'Прямой эфир':'Бортовая запись')+
    '<button data-close aria-label="Свернуть радио">×</button></div>'+
    '<div class="scale">'+stations.map(([khz,title])=>'<button data-khz="'+khz+'"><b>'+khz+'</b>'+title+'</button>').join('')+'</div>'+
    '<div class="airText" aria-live="polite"><strong></strong><div></div></div>'+
    '<div class="knobs"><button data-power></button><label>Громкость <input type="range" min="0" max="100" value="65"></label></div>'+
    '<details><summary></summary><div class="wires"></div></details>';
  (life?host.querySelector('.tools'):host).prepend(button);
  host.append(panel);
  const $=s=>panel.querySelector(s),volume=$('input'),power=$('[data-power]');
  const player=new Audio();
  const silent=loadUserSettings().soundOn===false;
  if(silent)$('label').textContent='Звук выключен в настройках';
  let station=411,index=log.length-1,count=0,enabled=false,turn=0,replay=false;
  let next,reading=false,revision=0,lastStatus='',track='';
  const status=()=>life?{
    storm:!!life.closed('rig',life.now),held:life.press.stopped,dry:life.press.shortage
  }:archive;
  function choose(){
    const {storm,dry,held}=status();
    if(station===198)return ['moon','route','theory','cafe'][turn%4];
    if(station===261)return 'bluebird';
    if(station===332)return turn%2?(dry?'stalled':held?'rail':'dock'):(storm?'squall':'fair');
    const voice=log[index].voice;
    return Number.isInteger(voice)&&voice>=0&&voice<10?'wire-'+voice:null;
  }
  function display(){
    const s=log[index];
    const label=station===411?stamp(s.time)+' · '+s.from:station===261?'Оркестр «Синей птицы»':station===332?'Портовая служба':'Вестник Ла-Манша';
    button.textContent=(enabled&&!silent?'♫ ':'')+'Радио · '+(enabled?station:log.length);
    for(const b of panel.querySelectorAll('[data-khz]'))b.setAttribute('aria-pressed',String(+b.dataset.khz===station));
    $('strong').textContent=station+' кГц · '+label.replace('411 кГц · ','');
    $('.airText div').textContent=station===411?s.text:station===261?'«Восемь минут» · свинг для трубы, фортепиано и контрабаса':bulletins[track];
    power.textContent=enabled?'Выключить':silent?'Читать':'Включить';
    volume.disabled=silent;
    for(const b of panel.querySelectorAll('[data-wire]'))b.setAttribute('aria-pressed',String(station===411&&+b.dataset.wire===index));
  }
  function schedule(ms){
    clearTimeout(next);
    if(!enabled)return;
    next=setTimeout(()=>{
      if(station===411){
        reading=false;
        if(index===log.length-1){replay=false;return}
        index=replay?log.length-1:index+1;
        replay=false;
      }else turn++;
      broadcast();
    },ms);
  }
  function stop(){
    revision++;reading=false;
    clearTimeout(next);player.onended=null;player.pause();
  }
  function broadcast(){
    stop();
    track=choose();
    display();
    if(!enabled)return;
    // Finish the line even when several dispatches arrive at 16×. The
    // receiver waits in silence between dispatches on the search band.
    reading=station===411;
    if(silent||!track){schedule(9000);return}
    const token=revision;
    player.loop=station===261;
    player.volume=Number(volume.value)/100;
    player.src=new URL('../assets/audio/aval/'+track+'.mp3',import.meta.url).href;
    player.onended=()=>schedule(station===411?640:2250);
    player.play().catch(()=>{
      if(token!==revision)return;
      enabled=false;reading=false;display();
      $('strong').textContent='Нет звука · нажмите «Включить» ещё раз';
    });
  }
  function update(){
    // Retain a small, same-tab snapshot for the ship gallery.
    if(life){
      const state=status(),key=[log.length,state.storm,state.held,state.dry].join('/');
      if(lastStatus!==key){
        try{sessionStorage.setItem(storageKey,JSON.stringify({...state,log}))}catch{}
        lastStatus=key;
      }
    }
    if(count===log.length)return;
    count=log.length;
    $('summary').textContent='«Меридиан» · журнал радиограмм ('+count+')';
    $('.wires').replaceChildren(...log.map(({time,from},i)=>{
      const b=document.createElement('button');
      b.dataset.wire=i;
      b.textContent=stamp(time)+' · '+from;
      return b;
    }).reverse());
    if(!reading)index=count-1;
    if(station===411&&!reading)broadcast();
    else display();
  }
  function toggle(){
    panel.hidden=!panel.hidden;
    button.setAttribute('aria-expanded',String(!panel.hidden));
  }
  volume.oninput=()=>player.volume=Number(volume.value)/100;
  button.onclick=toggle;
  panel.onclick=e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if(b.hasAttribute('data-close'))return toggle();
    if(b===power){enabled=!enabled;replay=false;index=log.length-1}
    else{
      replay=b.hasAttribute('data-wire');
      station=Number(b.dataset.khz)||411;
      index=replay?Number(b.dataset.wire):log.length-1;
      turn=0;enabled=true;
    }
    broadcast();
  };
  update();
  return {toggle,update,tune(frequency){
    if(panel.hidden)toggle();
    panel.querySelector('[data-khz="'+frequency+'"]')?.click();
  },get open(){return !panel.hidden},
    dispose(){stop();player.removeAttribute('src');player.load();panel.remove();button.remove()}};
}
