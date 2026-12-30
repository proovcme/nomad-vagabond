import {island} from './island.js';
import {DistrictNetwork,works} from './network.js';
import {express} from './express.js';
import {emplacement} from './works.js';
import {node,kit,sea,iron,sand,ink,red,gold,rust} from '../park/eastKit.js';
import {installLiftPropellers} from '../props/liftPropellers.js';
import {smooth} from '../rail/dispatch.js';

const v=(key,label)=>'<button data-view="'+key+'">'+label+'</button>';
const b=(key,label,on=false,off=false)=>'<button data-district="'+key+'" aria-pressed="'+on+'" '+(off?'disabled':'')+'>'+label+'</button>';
const groups={
  lights:['lights','mirror'],goldIsland:['goldIsland','goldCut','goldCab'],
  sectors:['sectors','sectorCut','bastion','flak','gunSeat','lamp','lampSeat','kite','drum','attackers'],
  orders:['orders','millCut','millCab','delivery'],
  nightTrain:['nightTrain','trainCab','trainCut']
};
const group=id=>Object.keys(groups).find(k=>groups[k].includes(id));
const deg=x=>Math.round(x*180/Math.PI)+'°';
function tug(root){
  const n=node(root,'Районный грузовик'),g=kit(n,'Курьер');
  g.rounded(0,0,0,7.27,.91,2.4,ink);g.rounded(-2,1.43,0,2.86,2.11,2.3,sea);
  g.rounded(-2,1.77,0,2.94,.76,2.41,ink);
  for(const s of [-1,1]){
    g.box(-3.52,1.07,s*.71,.23,.33,.31,gold);
    g.pipe([-2.7,-.74,s*.81],[2.5,-.74,s*.81],.11,iron);
  }
  g.box(1.47,1.31,0,3.8,1.92,2.15,rust);
  for(const x of [.21,2.61])g.box(x,1.32,0,.24,1.99,2.28,sand);
  const m=g.finish().material;
  installLiftPropellers(n,[-2,2].map(x=>({x,y:.16,offset:3.37,radius:1.75,anchorY:0,anchorZ:1})),{blade:m,mount:m});
  return n;
}
export function districts(world,life,views,host,audio,homes,board){
  const B=BABYLON,V=B.Vector3,root=new B.TransformNode('Группы воздушной обороны',world.scene),owned=[];
  const net=life.districts=new DistrictNetwork(life,life.grid.nodes.map(n=>n.location.add(new V(82,0,0))));
  const train=net.train,engine=express(root,views,owned);
  const sky=island(world,root,life,views,homes,owned);
  const bases=net.rows.map(r=>{
    const deck=node(root,r.n.name);deck.position.copyFrom(r.p);
    return {deck,van:tug(root),shots:0};
  });
  const nav=host.querySelector('nav [data-view=sectors]');
  let current=0,barrel=0,html='',previous=-1;
  const report=()=>net.rows[current];
  function command(k){
    const [cmd,arg]=k.split('-'),r=report();
    if(cmd==='sun'){
      if(arg==='city')life.sun.point(r.n.id);
      else life.sun.command(arg);
      life.grid.solve(life.now,false);
    }
    else if(cmd==='lux')life.grid.command(arg+'-'+r.n.id);
    else if(cmd==='pick')current=Number(arg);
    else if(cmd==='barrel')barrel=(barrel+1)%4;
    else if(cmd==='cycle')current=(current+1)%6;
    else if(cmd==='wave')net.attack();
    else if(cmd==='dispatch')net.dispatch=!net.dispatch;
    else if(cmd==='send')net.send(+arg,current);
    else if(cmd==='route')train.send(current);
    else if(cmd==='train')train.command(arg);
    else if(cmd==='fault')r.n.brake=!r.n.brake;
    else r.command(k);
    html='';
  }
  function bind(r,site){
    const {aa,room,plant}=site.obj;
    views.sectors=[room,[0,2.37,-3.69],[0,2.57,6.91]];
    views.orders=views.sectors;
    views.bastion=[site.deck,[0,9,0],[54,46,89]];
    views.sectorCut=[room,[0,2,0],[4,7,13]];
    views.flak=[aa.guns[barrel].ring,[0,2,1],[-9,6.6,11]];
    views.gunSeat=[aa.guns[barrel].pitch,[.5,.87,12],[.5,1.08,-1.47]];
    views.lamp=[aa.lamp.lens,[0,0,0],[6,2.61,7]];
    views.lampSeat=[aa.lamp.lens,[1.54,.21,15],[1.54,.37,-1.21]];
    views.kite=[aa.bag.sail,[0,-3,0],[15,9,30]];
    views.drum=[site.deck,[24,1.5,-7],[28,4,-1]];
    views.attackers=[r.raid?aa.formation:site.deck,[0,1,0],[57,33,96]];
    views.millCut=[plant.room,[0,2,0],[4,5,10]];
    views.millCab=[plant.room,[1.48,1.79,-.23],[2.67,1.87,3.18]];
    const cargo=net.trips.find(t=>t.to===r||t.from===r);
    views.delivery=[cargo?bases[cargo.from.i].van:site.deck,[0,.78,0],cargo?[-8,4,11]:[36,20,43]];
  }
  function panel(id,watch){
    const r=report(),n=r.n,a=r.raid,f=group(id),s=train;
    const district=net.rows.map((x,j)=>b('pick-'+j,((x.incoming.length||(x===r?x.alert:x.relayed))?'⚠ ':'')+x.n.name,j===current)).join('');
    const links=v('sectors','Штабы')+v('orders','Заводы')+v('nightTrain','Экспресс');
    let body='',title=n.name,info='',hint='';
    const sun=life.sun,grid=life.grid,z=grid.balance;
    const night=b('lux-night','Пробная ночь',grid.nightTest);
    if(f==='lights'){
      title=id==='mirror'?'Зеркало Оберта':'Освещение · '+n.name;
      body=night+b('lux-home','Дома',n.lights.home)+b('lux-street','Улицы',n.lights.street)+b('lux-shop','Цеха',n.lights.shop)+
        b('lux-shade','Затемнение',n.shade)+b('lux-cogen','ТЭЦ',grid.cogen&&grid.auto,!grid.auto)+b('lux-shed','Сброс нагрузки',grid.shed)+b('sun-city','Солнце сюда',sun.target===n.id&&sun.open)+
        b('sun-shutter',sun.open?'Закрыть створки':'Раскрыть')+v('lights','На улицу')+v('mirror','Зеркало')+v('goldIsland','К Гарину')+v('bastion','К цехам');
      info=(n.masked?'Светомаскировка':!grid.night?'Дневная смена':!n.online?'Нет тока':'Свет '+n.lighting+' кВт')+' · '+(n.saved?'отражение −'+n.saved+' кВт':sun.open?(sun.locked?'Луч · '+(sun.mine?'шахта':grid.byId[sun.target].name):'Наведение'):'Зеркало закрыто');
      hint='ТЭЦ '+z.steam+' · сеть '+z.generated+' / '+z.wanted+' кВт · свет '+z.lights+' · резерв '+z.reserve+' · дефицит '+z.deficit;
    }else if(f==='goldIsland'){
      title='Гарин · Золотой остров';info=sun.message;
      hint='Оливиновый пояс · '+Math.floor(sun.depth)+' % · нагрев '+Math.floor(sun.heat*100)+' % · '+sun.draw('yard')+' кВт';
      body=(!sun.contract?b('sun-contract','Принять заказ'):sun.depth<100?
        b('sun-gold','Луч на шахту',sun.mine)+b('sun-motor',sun.motor?'Стоп':'Гиперболоид',sun.motor,!sun.mine||!!sun.fuse)+
        b('sun-cool','Охлаждение',sun.cool):sun.done?'':b('sun-rolling','Роллингу')+b('sun-zoe','Зое')+b('sun-town','Шельге'))+
        v('goldCut','Разрез шахты')+v('goldCab','За пульт')+v('goldIsland','Остров')+v('mirror','Зеркало')+v('garin','Кабаре')+v('hyperboloid','Г-2')+night;
    }else if(f==='sectors'){
      const gun=id==='flak'||id==='gunSeat',lamp=id==='lamp'||id==='lampSeat',bag=id==='kite'||id==='drum';
      const transfers=r.incoming.map(g=>g.pending?.to.row===r?b('receive:'+g.id,'Принять '+g.id,false,!r.wired):'').join('');
      const mission=transfers+v('nightCab','Перехват')+v('vectorDesk','Наведение')+(!a?b('raid','Налёт')+b('low','Низкий'):'')+b('wave','Волна',false,!!net.count)+
        b('duty','Дежурный',r.auto)+b('link','Связь',r.online)+(r.danger?b('report','Донести',a.reported,a.reported||a.t<3||!r.live)+v('attackers','Группа'):'');
      const gunner=b('barrel','Орудие '+(barrel+1)+' / 4 →')+b('follow','Сопровождение',r.tracking)+b('left','← 3°')+b('right','3° →')+b('up','↑ 3°')+b('down','↓ 3°')+
        b('fire','Залп',false,!r.danger||!r.live||!!r.cool||!!r.reloading||!r.ammo)+b('reload','Зарядить',false,!!r.reloading||r.ammo>3||!r.bins[0])+v('gunSeat','К прицелу');
      const winch=b('pay','Травить',r.winch>0)+b('stop','Тормоз',r.winch===0)+b('haul','Выбрать',r.winch<0)+v('drum','Лебёдка');
      body=mission+(gun?gunner:bag?winch:lamp?b('lamp','Дуга',r.lamp)+b('follow','Сопровождение',r.tracking)+b('left','← 3°')+b('right','3° →')+b('up','↑ 3°')+b('down','↓ 3°')+v('lampSeat','К зеркалу'):v('sectorCut','Разрез')+v('hq','Штаб группы'))+
        v('bastion','Позиция')+v('flak','Батарея')+v('lamp','Прожектор')+v('kite','Аэростат');
      title='КП 0'+(current+1)+' · '+n.name+(r.incoming.length?' · '+r.incoming.map(g=>g.id+(g.pending?.to.row===r?' ↙':'')).join(' '):'');
      info=(r.rebuild.describe('command')||(!r.live?'Нет тока':r.damage?'Ремонт '+Math.ceil(r.damage)+' с':r.last))+(r.alert?' · до цели '+Math.ceil(a.eta)+' с · ушли '+a.turned+'/'+a.count:'');
      hint=gun?'№ '+(barrel+1)+' · ствол '+deg(r.yaw)+' / '+deg(r.tilt)+(a?.reported?' · цель '+deg(r.bearing)+' / '+deg(r.elevation):'')+' · '+r.ammo+' залпов'+(r.cool?' · откат '+r.cool.toFixed(1)+' с':''):
        bag?'Трос '+r.cable.toFixed(1)+' м · '+r.rate.toFixed(1)+' м/с · '+r.tension.toFixed(1)+' кН · ветер '+r.wind.toFixed(1)+' м/с':
        (r.connected?'В сети':'Нет связи')+' · '+(r.light?'Луч включён':'Свет погашен')+' · '+(a?.relay?'Сосед · '+a.relay.n.name:'Тревог '+net.alerts+' / 6');
    }else if(f==='orders'){
      title=works[current][0]+' · '+n.name;
      const orders=works.map((x,i)=>b('send-'+i,x[1]+' '+r.bins[i],false,!net.rows[i].stock||!net.rows[i].live||r.bins[i]>=3||net.trips.some(t=>t.from.i===i))).join('');
      body=v('millCut','Разрез')+v('millCab','К станку')+b('machine','Мастер',r.autoMill)+b('power','Привод',r.power)+b('feed','Подача',r.feed)+b('oil','Смазка',r.oil)+
        b('batch','Партия',false,!!r.rebuild.works||!!r.job||!r.canMake||!r.press&&(!r.live||r.trip||!r.power||r.cold)||!!r.damage||r.stock>=4)+
        b('fix','Ремонт',false,!r.bins[3]||!(r.rebuild.works&&!r.rebuild.works.left||r.rebuild.command&&!r.rebuild.command.left||r.speed<=.15&&(r.damage||r.trip||r.wear)))+b('dispatch','Автоподвоз',net.dispatch)+v('delivery','За грузом')+orders;
      info=r.state+' · '+works[current][2]+' → '+works[current][1]+' · запас '+r.stock;
      hint=Math.round(r.speed*720)+' об/мин · масло '+Math.round(r.heat)+' °C · выпущено '+r.made+' · рейсов '+net.trips.length;
    }else{
      title='Ночной экспресс · '+s.station.n.name;
      body=b('route','Вызвать сюда',false,s.moving||s.to===current||!!s.breaker||!s.fuel)+b('train-driver','Машинист',s.auto)+
        b('train-diesel','Дизель',s.motor,!!s.breaker||!s.fuel)+b('train-thrust','Тяга +',false,!s.moving)+b('train-idle','Выбег',false,!s.moving)+
        b('train-brake','Тормоз',s.brake,!s.moving)+b('train-couple','Сцепка',s.latched,s.moving||s.breaker)+
        b('train-contact','На шины',s.breaker,!s.ready)+b('train-refuel','Заправить',false,!s.latched||!s.station.bins[5]||s.fuel>160)+
        b('fault',n.brake?'Включить ВЭС':'Остановить ВЭС',n.brake)+v('trainCab','В кабину')+v('trainCut','Разрез')+v('generation','Генератор');
      info=s.moving?'→ '+net.rows[s.to].n.name+' · '+Math.ceil(s.left)+' м':s.breaker?'В сети · '+s.load+' кВт':s.station.n.off?'Ввод отключён':s.note;
      hint='Выбран '+n.name+' · '+Math.round(3.6*s.speed)+' км/ч · тяга '+s.gear+'/4 · '+Math.round(s.rpm*900)+' об/мин · бак '+Math.floor(s.fuel);
    }
    const next=(f==='goldIsland'?'':district)+body+links+(f==='lights'?'':v('lights','Свет'));
    if(html!==next||!watch.querySelector('[data-district]'))watch.innerHTML=html=next;
    return [title,info,hint];
  }
  return {bases,has:group,command,panel,report,pickGrid(){current=net.rows.findIndex(r=>r.n.id===board.current)},update(dt,id){
    sky(dt,id,current);
    net.dark=life.grid.night;
    net.step(dt);
    if(net.alerts!==previous){
      previous=net.alerts;nav.textContent=previous?'ПВО · '+previous+' ⚠':'Сектора ПВО';nav.classList.toggle('alarm',!!previous);
    }
    const eye=world.scene.activeCamera.position;
    for(const [i,site] of bases.entries()){
      const r=net.rows[i],focus=group(id)&&current===i,d2=V.DistanceSquared(eye,r.p);
      const visible=!!focus||d2<1150**2||r.danger&&d2<2000**2;
      if(site.deck.isEnabled(false)!==visible)site.deck.setEnabled(visible);
      if(visible){
        site.obj??=emplacement(site.deck,r,owned);
        if(focus)bind(r,site);
        site.obj.update(focus?id:'',d2<65**2||focus&&['flak','gunSeat'].includes(id));
        if(site.shots!==r.shots&&focus)audio?.playFlakCannon?.();
        site.shots=r.shots;
      }
      const t=net.trips.find(t=>t.from===r),van=site.van;
      van.setEnabled(!!t);
      if(!t)continue;
      const u=Math.min(1,t.left/t.time),a=t.from.p,z=t.to.p;
      V.LerpToRef(a,z,smooth(u),van.position);
      van.position.addInPlaceFromFloats(24,5+Math.sin(Math.PI*u)*(104+i*11),2);
      van.rotation.y=Math.atan2(z.z-a.z,a.x-z.x);
    }
    engine(train,id,dt);
  },dispose(){
    for(const m of owned)m?.dispose();
    for(const n of life.grid.nodes){delete n.mobile;delete n.defence}
    root.dispose();delete life.districts;delete life.sun;
  }};
}
