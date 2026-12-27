import {kit,ink,gold} from '../park/eastKit.js';

import {instruments} from '../props/engraved.js';

export function trimInstruments(cabin,levers){
  if(cabin.getScene().getEngine() instanceof BABYLON.NullEngine)return {};
  const kit=instruments(cabin),{plate,targets}=kit;
  const main=plate('Служба устойчивости',0,1.58,-1.58,2.1,.38,['previous','minus','plus','next']);
  const left=plate('Регуляторы',-1.71,1.00,-.66,1.22,.245,['isolate','pump','trim']);
  const right=plate('Винты',1.71,1.00,-.66,1.22,.245,['first','second','winch']);
  plate('Журнал',-.39,.905,-.93,.74,.46,['journal'],-.5*Math.PI)(['ДЕЖУРНЫЙ\nЖУРНАЛ'],true);
  plate('Оптика',.53,.967,-1.02,.5,.18,['trimScope'],-.28*Math.PI)(['НИВЕЛИР']);
  const actions=['trim','pump','isolate','first','second','winch'];
  levers.forEach((v,i)=>{for(const m of v.getChildMeshes())targets.set(m,[actions[i]])});
  let age=1;
  return {
    tap:kit.tap,
    update(trim,dt){
      const p=trim.post;
      age+=dt;
      if(age>.28){
        age=0;
        main(['‹ ПОСТ\n'+p.name.toUpperCase(),'− 5 СМ\n'+Math.round(p.tons)+' т','+ 5 СМ\n'+Math.round(p.level*100)+' см','ПОСТ ›\n'+(p.notice?'СТОЙ':'ПУТЬ СВОБ.')]);
        left(['ПУТЬ\n'+(p.hold?'ЗАКР.':'ОТКР.'),'НАСОС\n'+(p.offline?'СЕТЬ ×':p.pump?'ВКЛ.':'ВЫКЛ.'),'ШТОК\n'+(p.auto?'АВТО':'РУЧН.')]);
        right([...p.drives.map((d,i)=>'ВИНТ '+(i+1)+'\n'+(d.running?Math.round(d.rpm)+' ОБ':'СТОП')),'ТРОС\n'+(trim.auto?'АВТО':'РУЧН.')]);
      }
    },
    dispose:kit.dispose
  };
}

// A single removable brass instruction plate moves with the occupied cab.
// Its buttons feed the very same interlocks as the driver's keyboard.
const consoles={
  goodscab:[.62,1.56],moysecab:[.62,1.56],oilcab:[.62,1.56],
  expresscab:[9.78,1.17],emucab:[11.36+9.78,1.17],michcab:[6.21,1.15],kempcab:[6.21,1.15]
};
function fitFrame(root){
  const f=kit(root,'Рамка контроллера');
  f.box(0,1.365,.072,1.81,.206,.058,ink);
  for(const s of [-1,1]){
    f.pipe([s*.87,.91,.08],[s*.87,1.29,.08],.023,gold);
    f.box(0,1.365+s*.093,.099,1.76,.009,.012,gold);
  }
  f.finish();
}
export const cabViews=Object.keys(consoles);
export function cabControls(scene){
  if(scene.getEngine() instanceof BABYLON.NullEngine)return {};
  const root=new BABYLON.TransformNode('Памятка машинисту',scene);
  root.rotation.y=-Math.PI/2;
  const kit=instruments(root),actions=[];
  fitFrame(root);
  const set=kit.plate('Управление поездом',0,1.365,.106,1.75,.171,actions);
  const slip=kit.plate('Путевой лист',-.17,.762,.345,1.22,.136,['journal']);
  let last='',until=0;
  return {
    tap:kit.tap,
    show(id,base,d,dt){
      const on=!!consoles[id]&&!!d;
      if(on!==root.isEnabled(false))root.setEnabled(on);
      if(!on){last='';return}
      if(last!==id||base!==root.parent){
        last=id;root.parent=base;root.position.set(...consoles[id],0);
        until=0;
        const buttons=id==='oilcab'?['pump','hold','horn']:id==='moysecab'?['power','brake','reverse','points','horn']:
          ['power','coast','brake',id==='goodscab'?'auto':'doors','horn'];
        actions.splice(0,actions.length,...buttons);
      }
      if((until-=dt)>0&&dt)return;
      until=.15;
      const labels={pump:d.pump?'НАСОС ●':'НАСОС ○',hold:d.braked?'ОТПУСК':'ТОРМОЗ',horn:'ГУДОК',
        reverse:'НАЗАД',points:'СТРЕЛКА',power:'ТЯГА',coast:'ВЫБЕГ',brake:'ТОРМОЗ',auto:d.auto?'РУЧН.':'АВТО',doors:d.open?'ЗАКРЫТЬ':'ДВЕРИ'};
      set(actions.map(k=>(d.mode===k?'• ':'')+labels[k]));
      const reason=d.pathFault||d.warning||d.notice||d.status||'';
      const short=reason.replace(/^[^·]+ · \d+ км\/ч · /,'');
      slip([(d.number?'№ '+d.number+'  ·  ':'')+Math.round((d.speed??d.v??0)*3.6)+' км/ч   '+short.slice(0,29)+'   /   ЖУРНАЛ'],true);
    },
    dispose(){kit.dispose();root.dispose()}
  };
}
