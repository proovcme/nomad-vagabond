import {datum} from '../sim/airRaid.js';
import {DamageControl} from '../sim/damageControl.js';
import {cloudTop} from '../park/cloudDeck.js';
import {carrierPose} from '../props/airLine.js';
import {formationOffset} from '../channelFleet.js';
import {escortPosition} from '../atlanticLine.js';

// The ordinary traffic controllers own position and weather roll. Remove
// last frame's damage offset before advancing any of those controllers.
export function registerFleet(c){
  const {world,life}=c,{fleet,atlantic}=world.channel.traffic;
  const V=BABYLON.Vector3,line=world.airLine,[carrier,scout,...screen]=line.carrierGroup.ships;
  const ships=[];
  function hull(id,title,mount,district,length,beam,deck,crew,route){
    const wheels=mount.liftDrive.rotors;
    const navy=new DamageControl(wheels.map(q=>q.mesh.position),crew,text=>{
      life.sim.report('defence',district,title,text,'Живучесть',undefined,'civil');
      life.event(title+' · '+text);
    });
    const ship=c.add('fleet/'+id,'ship',district,title,mount,0,-4,0,length,deck+4,beam,{
      navy,vessel:{},category:'navy',route,deck,
      clearance(){
        return ship.point.y+4-cloudTop(ship.point,world.simTime,world.scene.metadata.graphicsQuality==='low');
      },
      close(on){
        if(route){route.distress=on;route.lostEscort=false}
        if(mount===carrier)life.patrol.deckClosed=on;
        if(mount===fleet.root)life.sounding.closed=on;
        mount.disabled=on;
      }
    });
    const pos=new V(),rot=new V(),p=new V(),local=new V();
    let moved=false;
    ship.undo=()=>{
      if(!moved)return;
      mount.position.copyFrom(pos);mount.rotation.copyFrom(rot);moved=false;
    };
    ship.available=()=>!navy.lost&&(!route||route.age>6&&route.age<268||route.distress);
    ship.apply=()=>{
      if(!navy.active)return;
      pos.copyFrom(mount.position);rot.copyFrom(mount.rotation);moved=true;
      mount.computeWorldMatrix(true).getTranslationToRef(p);
      const top=cloudTop(p,world.simTime,world.scene.metadata.graphicsQuality==='low');
      if(!navy.lost)navy.ceiling=Math.max(0,p.y-top);
      mount.position.y-=navy.drop;
      mount.rotation.x+=navy.roll;mount.rotation.z+=navy.pitch;
      if(navy.lost){
        mount.setEnabled(false);
        if(route&&!navy.pending&&route.distress){
          route.distress=false;route.lostEscort=true;
          life.event(title+' · поиск окончен, конвой следует без охранения');
        }
      }
    };
    ship.aimAt=seconds=>{
      if(!ship.registered)c.sample(ship);
      if(navy.active||mount===fleet.root)return ship.position;
      const t=world.simTime+seconds;
      if(route){
        escortPosition(route.age+seconds,local);
        V.TransformCoordinatesToRef(local,atlantic.root.computeWorldMatrix(true),p);
      }else{
        const yaw=carrierPose(line.fields,t,p);
        local.copyFrom(mount.position);
        if(mount===fleet.colossus)formationOffset(t-life.origin,local);
        const i=screen.indexOf(mount);
        if(i>=0)local.z=(i?-100:94)+5*Math.sin(t*.14+i*Math.PI);
        p.addInPlaceFromFloats(Math.cos(yaw)*local.x+Math.sin(yaw)*local.z,local.y,
          Math.cos(yaw)*local.z-Math.sin(yaw)*local.x);
      }
      p.y-=4;
      const q=V.TransformCoordinates(p,c.projection);
      q.y+=datum;
      return q;
    };
    ship.impact=hit=>{
      const dx=hit.x-ship.position.x,dz=hit.z-ship.position.z;
      const co=Math.cos(ship.position.yaw),si=Math.sin(ship.position.yaw);
      if(!navy.active)navy.ceiling=ship.point.y+4-cloudTop(ship.point,world.simTime,
        world.scene.metadata.graphicsQuality==='low');
      navy.hit(dx*co-dz*si,dx*si+dz*co);
      wheels.forEach((w,i)=>w.shaft=navy.shafts[i]);
    };
    ship.release=()=>{
      ship.undo();ship.close(false);
      for(const q of wheels)delete q.shaft;
      if(navy.lost)mount.setEnabled(true);
    };
    ships.push(ship);
  }
  hull('colossus','Линкор «Колосс»',fleet.colossus,'rail',246,31,14,168);
  hull('cruiser','Крейсер «Бродяга»',fleet.root,'yard',190,24,10.22,108);
  hull('carrier','Авианосец «Чайка»',carrier,'boulogne',212,29,19,144);
  hull('scout','Миноносец «Стриж»',scout,'mine',70,8,4,36);
  screen.forEach((m,i)=>hull('screen'+i,'Эсминец охранения № '+(i+1),m,'rig',94,11,8,54));
  atlantic.escorts.forEach((m,i)=>{
    const route=life.atlantic.groups[i];
    hull('convoy'+i,'Эсминец «'+route.escort+'»',m,'dover',94,11,8,54,route);
  });
  c.fleet=ships;
  c.titles.navy='Боевые';
  c.unpose=()=>{for(const ship of ships)ship.undo()};
  c.releaseShips=()=>{for(const ship of ships)ship.release()};
}

export function shipReport(a,j){
  const n=a.navy;
  if(!n.active)return ['В строю · команда '+n.aboard+' · над облаками '+Math.round(a.clearance())+' м',
    'При пробоине задраить отсеки и включить резерв · '+(n.auto?'вахта действует сама':'приказы отдаёте вы')];
  const phase=n.lost?'Под облаками':n.evacuating?(n.pending?'Оставляем корабль':'Эвакуация завершена'):j?.left?'Ремонт · '+Math.ceil(j.left)+' с':
    n.stable?(j?.heat?'Удерживаем высоту':a.salvage?'Высота устойчива':'Ждём ремкомплект'):n.v>1?'Падение':n.v< -1?'Набираем высоту':'Борьба за живучесть';
  const state=n.lost?'':Math.round(n.height)+' м · '+(n.v>0?'↓':'↑')+Math.abs(n.v).toFixed(1)+' м/с · крен '+Math.round(Math.abs(n.roll)*57.3)+'°';
  const tug=n.tug>0?'«Шмель» через '+Math.ceil(n.tug)+' с':n.rafts&&n.tug<0?'Уходят в туман через '+Math.ceil(n.air)+' с':'';
  const rescue=n.evacuating||n.lost;
  const details=rescue?['На борту '+n.aboard,'В шлюпках '+n.rafts,'Спасены '+n.saved+'/'+n.crew,n.missing?'Пропали '+n.missing:'',tug]:
    ['Винты '+n.shafts.map((s,i)=>s.health===1?String(i+1):s.health?'△':'×').join(' '),'Тяга '+Math.round(n.lift*100)+' %',
      n.sealed&&n.broken?'Обход привода '+Math.floor(n.repair/7*100)+' %':'',tug];
  return [[phase,state,j?.heat?'Огонь '+Math.ceil(j.heat)+' %':''].filter(Boolean).join(' · '),details.filter(Boolean).join(' · ')];
}
