import {node,kit,sand,sea,iron,ink,gold,rust,red} from '../park/eastKit.js';

// One folding trolley per active job. Parked assets have no meshes until
// their first visit. The hose follows the same local datum as the tank.
export function servicing(tank,engine){
  let frame,arm,drum,hopper;
  function build(){
    frame=node(engine,'Экипировочная тележка',tank.kind==='railcar'?4.21:0,0,2.38);
    const k=kit(frame,'Рама и насос');
    // Folding step on the frame carries the trolley even on an open span.
    k.box(0,-.071,-.31,2.86,.132,1.94,iron);
    for(const x of [-1,1]){
      k.bar([x,-.12,.54],[x,-.52,-1.23],.047,ink);
      k.box(x,-.004,.62,.31,.033,.074,gold);
    }
    k.box(0,.35,0,2.12,.19,.91,iron);
    for(const x of [-.78,.78]){
      k.pipe([x,.19,-.53],[x,.19,.53],.079,ink);
      for(const z of [-1,1]){
        k.pipe([x,.19,.41*z],[x,.19,.52*z],.191,ink);
        k.pipe([x,.19,.515*z],[x,.19,.55*z],.103,rust);
      }
    }
    for(const z of [-1,1]){
      k.bar([1,.39,.39*z],[1.27,1.04,.39*z],.034,sand);
      k.pipe([.74,.44,.28*z],[.74,1.64,.28*z],.07,iron);
    }
    k.pipe([1.27,1.04,-.43],[1.27,1.04,.43],.04,rust);
    k.box(.74,1.51,0,.37,.31,.73,red);
    k.pipe([.74,1.39,.31],[.74,1.39,.49],.096,gold);
    k.hoop(.74,1.39,.48,.34,.036,gold,'z');k.finish();
    drum=node(frame,'Бочка');const f=kit(drum,'Резервуар');
    f.pipe([-.91,.92,0],[.44,.92,0],.44,tank.kind==='steam'?'#207e9a':sea);
    for(const x of [-.86,-.41,.03,.38])f.hoop(x,.92,0,.889,.049,sand);
    f.pipe([0,1.26,0],[0,1.47,0],.068,iron);
    f.bar([0,1.47,0],[.79,1.47,0],.061,gold);f.finish();
    hopper=node(frame,'Угольная клеть');const a=kit(hopper,'Бункер');
    a.box(-.25,.78,0,1.32,.68,.85,rust);
    for(let i=0;i<20;i++)a.oval(-.74+.246*(i%5),1.11+.073*Math.cos(i),-.29+.19*Math.floor(i/5),.31,.27,.25,ink);
    a.finish();
    arm=node(frame,'Рукав',.75,1.55,0);
    const hose=kit(arm,'Поворотная труба');
    hose.bar([0,0,0],[0,.38,-.53],.062,iron);
    hose.bar([0,.38,-.53],[0,.17,-1.09],.063,ink);
    hose.pipe([0,.17,-1.09],[0,.17,-1.28],.082,gold);
    hose.finish();
  }
  const update=()=>{
    if(!tank.busy||tank.wait>1.5){frame?.setEnabled(false);return}
    if(!frame)build();
    const coal=tank.key==='coal';
    frame.setEnabled(true);drum.setEnabled(!coal);hopper.setEnabled(coal);
    arm.setEnabled(!coal);arm.rotation.y=Math.max(0,tank.wait);
  };
  update.dispose=()=>frame?.dispose();
  return update;
}
