import {propDirection} from './hangarAirframes.js';
import {deck,hangar,liftX} from './cruiserHull.js';
import {animateLiftPropellers} from '../props/liftPropellers.js';

const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>clamp(t)**2*(3-2*clamp(t));

// A continuous circuit, parameterised in local deck coordinates. Tangents
// are in metres per second, including both sides of the touchdown.
const takeoff=[
  [0,liftX,0,0,0],[1.6,liftX,0,0,0],[5.3,-7,0,11,0],[8.65,50,0,23,0],
  [9.6,73,1.3,25,3.8],[12.5,148,19,26,6],[15,214,33,26,5]
];
const landing=[
  [0,209,21,-24,-4],[4.5,105,4,-21,-3.15],[6.8,58,0,-19.5,0],
  [10,10,0,-10,0],[14,liftX,0,0,0]
];
function sample(keys,time){
  let i=1;
  while(i<keys.length-1&&time>keys[i][0])i++;
  const a=keys[i-1],b=keys[i],dt=b[0]-a[0],t=clamp((time-a[0])/dt);
  return [1,2].map(j=>a[j]+(b[j]-a[j])*ease(t)+dt*t*(1-t)*((1-t)*a[j+2]-t*b[j+2]));
}
export function demonstrations(scene,ship,hull,inside,plane){
  const B=BABYLON;
  const props=plane.getChildMeshes().filter(m=>m.name.startsWith('propeller_'));
  for(const prop of props){prop.rotationQuaternion?.toEulerAnglesToRef(prop.rotation);prop.rotationQuaternion=null}
  const particles=(n,name,c)=>{
    const mat=new B.StandardMaterial(name,scene);mat.disableLighting=true;mat.emissiveColor.set(...c);mat.alpha=.67;
    return Array.from({length:n},()=>{
      const mesh=B.MeshBuilder.CreateIcoSphere(name,{radius:1,subdivisions:1,flat:true},scene);
      mesh.parent=ship.group;mesh.material=mat;mesh.setEnabled(false);return mesh;
    });
  };
  const smoke=particles(28,'Steam',[.32,.36,.38]);
  const cloud=particles(14,'Powder smoke',[.74,.65,.49]);
  const flash=particles(5,'Flash',[1,.74,.19]);
  const drive=ship.liftDrive, cycle=inside.engineering.cycle;
  let delivery=0,showing=false;
  let turn=0,flight='parked',time=0,clock=0,shot=5,spool=0;
  return {
    get showing(){return showing},
    get deliveryTitle(){return delivery<.62?'Погреб':delivery<4.2?'Подъём':delivery<5.6?'Досылание':delivery<6.2?'Затвор закрыт':'Возврат платформы'},
    present(){delivery=0;showing=true;inside.cargo.setEnabled(true);inside.cargo.position.set(0,0,0);inside.cargo.rotation.z=0},
    get moving(){return flight!=='parked'&&flight!=='away'},
    get away(){return flight==='away'},
    get running(){return cycle.demand},
    rate:1,
    get ready(){return shot>=4.5},
    get follow(){return this.moving&&flight!=='raising'?plane.position:null},
    get message(){
      if(shot<0)return 'Носовая башня';
      if(!this.ready)return shot<.46?'Вспышка и откат':'Перезарядка · '+Math.floor(100*shot/4.5)+' %';
      if(flight==='raising')return 'Подъём из ангара';
      if(flight==='out')return time<1.6?'Запуск мотора':time<8.65?'Разбег':'Набор высоты';
      if(flight==='in')return time<6.8?'Заход со стороны кормы':time<7.3?'Касание':'Пробег';
      if(flight==='turn')return 'Разворот';
      if(flight==='away')return '«Оса» в воздухе';
      return '';
    },
    toggle(){cycle.demand=!cycle.demand},
    fire(){if(this.ready){shot=-.62;if(!showing)this.present()}},
    fly(){
      if(this.moving)return;
      inside.raised=true;
      flight=this.away?'in':'raising';time=0;
    },
    update(dt,still,compare){
      const step=dt*this.rate;
      clock+=step;shot+=dt;
      // This vignette only drives an exhibit in the cutaway. It has no
      // connection to the flight game's inventory or combat model.
      if(showing){
        delivery+=step;
        const up=ease((delivery-.62)/3.58);
        const down=ease((delivery-6.2)/2.6);
        const travel=up*(1-down);
        inside.carriage.position.y=-7.42+12.76*travel;
        // Open breech block as carriage reaches gun house, close after rammer retracts
        const openB=ease((delivery-3.35)/.65)*(1-ease((delivery-5.55)/.55));
        if(inside.breechBlock)inside.breechBlock.position.y=-openB*.72;
        // Rammer extends forward to push shell into open breech, then retracts
        const ram=ease((delivery-4.25)/.7)*(1-ease((delivery-4.95)/.6));
        if(inside.rammer)inside.rammer.position.x=-59.1-ram*2.1;
        // Tilt shell horizontal at top and push into breech
        const tilt=ease((delivery-3.75)/.5);
        const push=ease((delivery-4.25)/.7);
        inside.cargo.rotation.z=tilt*Math.PI*.5;
        inside.cargo.position.set(-push*2.35,tilt*.68,0);
        if(delivery>=4.95)inside.cargo.setEnabled(false);
        if(delivery>=8.8){
          showing=false;
          inside.cargo.position.set(0,0,0);inside.cargo.rotation.z=0;
          if(inside.breechBlock)inside.breechBlock.position.y=0;
          if(inside.rammer)inside.rammer.position.x=-59.1;
        }
      }
      cycle.advance(step);
      drive.power=cycle.load;
      ship.stern.update(step,cycle.load);
      animateLiftPropellers(scene,step);
      inside.update(dt,still,step);
      for(const [j,m] of smoke.entries()){
        const t=(clock*.29+j/14)%1;
        m.setEnabled(!compare&&cycle.flame>.03);
        m.position.set((j%2?.65:-3.88)+t*t*18+Math.sin(j*23)*t,24+t*9,-10.64+Math.sin(j*9)*t);
        m.scaling.setAll((1.21+2.42*t)*cycle.flame);m.visibility=.63*(1-t)*cycle.flame;
      }
      const recoilX=shot<.76?1.03*ease(shot/.105)*(1-ease((shot-.105)/.655)):0;
      hull.recoil.position.x=recoilX;
      if(inside.breech)inside.breech.position.x=-64.25+recoilX;
      for(const [j,m] of flash.entries()){
        m.setEnabled(!compare&&shot>=0&&shot<.29);m.position.set(-74.2-j*.57,6.51+j*.07,0);
        const size=Math.sin(Math.PI*clamp(shot/.29))*(.79+.41*j);
        m.scaling.set(2*size,size,size);m.rotation.z=j*4;
      }
      for(const [j,m] of cloud.entries()){
        const t=clamp((shot-j*.014)/2.94);m.setEnabled(!compare&&t>0&&t<1);
        m.position.set(-74.18-(j%5+1)*t*2.9,6.5+(Math.sin(j*3.4)*4+5)*t,Math.cos(j*2.6)*(1.72+3.43*t));
        m.scaling.setAll(.18+3.54*Math.sqrt(t));m.visibility=.91*(1-t);
      }
      if(flight==='raising'&&inside.elevator.position.y>=deck-.001){flight='out';time=0}
      if(flight==='in'||flight==='out'){
        const out=flight==='out',keys=out?takeoff:landing;
        time+=dt;
        const [x,y]=sample(keys,time);
        const pitch=out?.16*ease((time-8.3)/1.88):.082*(1-ease((time-6.64)/.56));
        plane.position.set(x,deck+.034+y+2*Math.sin(pitch),0);
        plane.rotationQuaternion=B.Quaternion.RotationYawPitchRoll(out?-Math.PI/2:Math.PI/2,pitch,0);
        if(time>=keys[keys.length-1][0]){
          flight=out?'away':'turn';turn=0;
        }
      }else if(flight==='turn'){
        turn+=dt;
        plane.rotationQuaternion=B.Quaternion.RotationYawPitchRoll(Math.PI/2-Math.PI*ease(turn/2.5),0,0);
        if(turn>=2.5)flight='parked';
      }else if(flight!=='away'){
        plane.position.set(liftX,inside.elevator.position.y+.034,0);
        plane.rotationQuaternion=B.Quaternion.RotationYawPitchRoll(-Math.PI/2,0,0);
      }

      spool+=(Number(this.moving&&flight!=='raising')-spool)*(1-Math.exp(-dt*3));
      for(const prop of props)prop.rotation.z+=propDirection('fighter',prop)*dt*spool*27;
    }
  };
}
