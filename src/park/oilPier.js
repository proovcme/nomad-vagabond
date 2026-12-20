import {fittings,plaque} from '../props/shipInteriors.js';

// The grain ship occupies x=-56 at the main apron. The oil branch
// passes behind the passenger platform, well outside its vertical climb.
export function oilPier(quay,life){
  const B=BABYLON,scene=quay.getScene();
  const cream='#f9e4b7',steel='#476272',ink='#15344a',red='#bc3c23',gold='#ecaa36',sea='#2c7678',glass='#1a4657';
  const pivot=(parent,name,x,y,z)=>{
    const node=new B.TransformNode(name,scene);node.parent=parent;node.position.set(x,y,z);return node;
  };
  const pier=pivot(quay,'Мол № 3',-53,0,112);
  const dock=fittings(scene,pier,'Нефтяная эстакада');
  dock.box(0,-.71,-11,5.8,1.42,103,steel);
  dock.box(2.06,-.53,-63,4.49,1.06,5.8,steel);
  dock.box(2.05,.08,-63,4.51,.15,5.74,cream);
  for(const s of [-1,1]){
    dock.pipe([s*1.92,.58,-61],[s*1.92,.58,31],.19,s>0?red:gold);
    for(let i=-6;i<4;i++){
      const z=10*i;
      dock.box(s*2.33,-2,z,.36,9,.36,ink);
      dock.bar([s*2.33,-6.4,z],[s*2.33,-.77,z+10],.138,ink);
      dock.box(s*1.92,.2,z,.79,.4,.55,ink);
      for(let j=0;j<4;j++)dock.box(s*2.71,.56,z+2.5*j,.09,1.14,.11,red);
    }
    dock.pipe([s*2.71,1.12,-60],[s*2.71,1.12,39],.062,cream);
    const z=s*17;
    dock.pipe([-1.92,.6,z],[-1.92,6.6,z],.31,ink);
    dock.pipe([-1.92,6.6,z],[-5,7.36,z],.23,red);
    dock.pipe([-5,7.36,z],[-6.84,3.8,z],.21,gold);
    dock.hoop(-5,7.36,z,.73,.11,cream,'z');
  }
  dock.finish();
  const halls={};
  for(const id of ['beacon','pontoon']){
    const high=id==='beacon',h=high?53:12;
    const root=pivot(pier,high?'Семафор № 3':'Плавучий аэродром',10,0,high?-27:19);
    const f=fittings(scene,root,'Pylône'),cover=fittings(scene,root,'Façade');
    f.box(0,-.5,0,14.4,1,13.8,steel);
    f.box(-3.52,.11,0,6.48,.21,2.54,gold);
    for(const s of [-1,1]){
      for(const d of [-1,1]){
        f.pipe([s*4.8,-9,d*4.8],[s*4.8,h,d*4.8],high?.33:.48,ink);
        f.pipe([s*4.8,-14,d*4.8],[s*4.8,-4,d*4.8],1.53,red);
        for(let y=0;y<h-5;y+=6){
          f.bar([s*4.8,y,d*4.8],[-s*4.8,y+6,d*4.8],.135,steel);
          f.bar([s*4.8,y,d*4.8],[s*4.8,y+6,-d*4.8],.135,sea);
        }
      }
      f.box(s*5.45,h+2.54,0,.26,5,9.42,high?cream:sea);
      f.box(0,h+2.54,s*4.69,10.91,5,.24,high?cream:sea);
      for(let i=-3;i<=3;i++){
        f.box(i*1.43,h+3,s*4.84,1.23,2.2,.09,glass);
        f.box(s*5.63,h+3,i*1.24,.1,2.2,1.05,glass);
      }
    }
    f.pipe([0,.01,0],[0,h-.23,0],2.42,cream);
    for(let i=0;i<5;i++){
      f.pipe([0,2+i*1.86,0],[0,2.31+i*1.86,0],2.48,red);
    }
    f.box(-2.41,1.48,0,.21,2.93,2.16,ink);
    f.box(0,h-.27,0,14,.62,12.67,steel);
    cover.box(0,h+5.25,0,12.39,.38,10.7,red);
    if(high){
      for(const y of [16,34,52]){
        f.pipe([0,y-.61,0],[0,y,0],10.7,ink);
        f.pipe([0,y,0],[0,y+.18,0],10.83,gold);
        for(let j=0;j<12;j++){
          const a=j*Math.PI/6;
          f.bar([3.2*Math.cos(a),y-6,3.2*Math.sin(a)],[10.5*Math.cos(a),y-.31,10.5*Math.sin(a)],.23,red);
        }
      }
      cover.pipe([0,h+5.39,0],[0,h+7.82,0],2.47,ink);
      cover.pipe([0,h+7.82,0],[0,h+8.41,0],2.84,cream);
      cover.pipe([0,h+8.41,0],[0,h+16,0],.17,red);
    }else{
      cover.box(0,h+5.69,0,14.4,.48,33,ink);
      for(const s of [-1,1])cover.box(s*6.66,h+5.947,0,.23,.024,32,cream);
      for(let i=-5;i<=5;i++)cover.box(0,h+5.96,i*2.8,.26,.038,1.36,gold);
      for(const z of [-14,14])for(const x of [-5,5])cover.bar([x,h-.2,Math.sign(z)*5.5],[x,h+5.46,z],.23,steel);
    }
    // A removable top exposes the lift lobby, switchboard and workstations.
    for(const s of [-1,1]){
      f.box(3,h+1.25,2*s,2.1,2.4,2.7,high?red:ink);
      for(let i=0;i<5;i++)f.box(3,h+.5+i*.38,s*2,2.16,.11,2.76,gold);
      f.box(-1.6,h+.59,s*1.9,3.9,1.12,1.37,sea);
      f.box(-1.6,h+1.21,s*1.9,4.11,.16,1.47,cream);
      for(let i=0;i<3;i++)f.pipe([-3+i*1.2,h+1.34,s*1.9],[-3+i*1.2,h+1.89,s*1.9],.27,red);
    }
    if(!(scene.getEngine() instanceof B.NullEngine))plaque(scene,root,id,high?'TSF · 03':'AÉROPOSTE',[0,h+1,4.99],0,6.85,.94,ink);
    f.finish();const cap=cover.finish();
    halls[id]={root,h,cap};
  }
  const rotor=pivot(halls.beacon.root,'Feu tournant',0,59.51,0);
  const lamp=fittings(scene,rotor,'Фонарь');
  lamp.bar([-3.53,0,0],[3.53,0,0],.48,red);
  for(const s of [-1,1])lamp.pipe([s*3.48,0,0],[s*3.8,0,0],.65,gold);
  lamp.finish();
  let last=0;
  return {halls,update(t){
      rotor.rotation.y+=(t-last)*(life.bunker?.waiting?2.45:.66);last=t;
      life.beaconPhase=rotor.rotation.y;
    },
    cut(key){for(const [id,b] of Object.entries(halls))b.cap.setEnabled(id!==key);rotor.setEnabled(key!=='beacon')}};
}
