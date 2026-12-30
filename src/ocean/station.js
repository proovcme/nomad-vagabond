import {dispatch} from './logbook.js';
import {node,kit,sand} from '../park/eastKit.js';
import {cloudTop} from '../park/cloudDeck.js';
import {Passage,shipPlans} from './decks.js';
import {watchCrew} from './watchCrew.js';
import {outfit} from './interior.js';
import {strip} from './airfield.js';
import {hasPassage} from './layout.js';
import {bridge} from './console.js';
import {machine} from './models.js';
import {below,grounds} from './range.js';
import {Expedition,pi} from './expedition.js';
import {watch} from './post.js';
import {range} from '../sim/cloudOcean.js';

const keys={KeyW:'more',KeyS:'less',KeyA:'left',KeyD:'right',ArrowUp:'up',ArrowDown:'down',
  KeyI:'walk',KeyX:'stop',KeyL:'lamp',KeyE:'work',KeyC:'cab',KeyV:'cut'};
export function oceanStation(world,views,life,service,audio){
  const B=BABYLON,V=B.Vector3,scene=world.scene,sub=service.ships.surcouf;
  const query=new URLSearchParams(location.search);
  let s,root,crew,active=false,mode='out',desk,read,sea,beam,tow,hose,assets,plane;
  const walkers=new Map(),cabins=new Map(),models=new Map(),sample=new V(),air={};
  function start(){
    s=new Expedition(life);
    root=new B.TransformNode('Глубинная служба',scene);
    root.metadata={independentVisibility:true};
    root.position.copyFrom(world.channel.yard.root.getAbsolutePosition());root.position.y=0;root.position.z+=1660;root.position.x+=260;
    s.traffic.locate(world,root);
    crew=watchCrew(root,scene.metadata.graphicsQuality==='low');
    if(Object.hasOwn(s.fleet,query.get('craft')))s.select(query.get('craft'));
    if(query.get('cut')==='1'||query.get('section')==='1')mode='cut';
    if(query.get('walk')==='1'&&hasPassage(s.id))mode='walk';
    if(query.get('first')==='1'||query.get('seat')==='1')mode='cab';
    plane=sub.root.getChildTransformNodes().find(n=>n.name==='Besson MB.411');
    desk=node(root,'Рубка');
    const lamp=node(root,'Фара'),mat=new B.StandardMaterial('Рассеяние',scene);
    mat.disableLighting=true;mat.emissiveColor.set(1,.86,.54);mat.alpha=.14;mat.backFaceCulling=false;
    const cone=B.MeshBuilder.CreateCylinder('Луч',{diameterTop:.5,diameterBottom:12,height:64,tessellation:18},scene);
    cone.parent=lamp;cone.rotation.z=-pi/2;cone.position.x=-32;cone.material=mat;cone.isPickable=false;
    beam=lamp;
    function line(name,r){
      const wire=node(root,name),k=kit(wire,name),target=new V();
      k.pipe([0,0,0],[0,0,1],r,sand);k.finish();
      return (show,start,end)=>{
        if(wire.isEnabled(false)!==show)wire.setEnabled(show);
        if(!show)return;
        wire.position.set(start.x,start.y,start.z);
        wire.scaling.z=Math.hypot(start.x-end.x,start.y-end.y,start.z-end.z);
        wire.lookAt(target.set(end.x,end.y,end.z),0,0,0,B.Space.LOCAL);
      };
    }
    tow=line('Буксирный трос',.049);hose=line('Рукав',.11);
    const deep=node(root,'Нижний рейд'),advance=below(deep,s);
    sea=visible=>{
      if(deep.isEnabled(false)!==visible)deep.setEnabled(visible);
      if(visible)advance();
    };
  }
  function display(a,detail){
    let m=models.get(a.id);
    if(!m||detail&&!m.detail){
      if(m)m.root.dispose();
      const entry=node(root,a.title);
      m={root:entry,detail,...machine(entry,a,detail)};
      models.set(a.id,m);
    }
    return m;
  }
  // Keep the recently used interiors and the shared instruments alive.
  // Evict the other high-detail hulls only once they are out of frame.
  function trimModels(){
    let count=0;
    for(const m of models.values())if(m.detail)count++;
    if(count<=6)return;
    for(const [id,m] of models){
      if(!m.detail||cabins.has(id)||m.root.isEnabled(false)||m.root===desk.parent||m.root===beam.parent)continue;
      m.root.dispose();models.delete(id);if(--count<=6)break;
    }
  }
  let tour,viewYaw=0;
  function reset(){tour?.keys.clear()}
  function move(dt,yaw,enabled){
    viewYaw=yaw;
    if(!tour)return;
    if(!enabled)reset();
    tour.tick(dt,viewYaw);
  }
  function key(e){
    if(!e.repeat&&e.code==='KeyJ')return 'book';
    if(mode==='walk'&&tour){
      if(['KeyW','KeyS','KeyA','KeyD','ShiftLeft'].includes(e.code))return 'held-'+e.code;
      if(!e.repeat&&e.code==='KeyE')return 'use';
      if(!e.repeat&&e.code==='KeyC')return 'low';
      if(!e.repeat&&e.code==='KeyR')return 'ascend';
      if(!e.repeat&&e.code==='KeyF')return 'descend';
      if(!e.repeat&&e.code==='KeyH')return 'hatch';
      return !e.repeat&&({KeyI:'walk',KeyV:'cut'})[e.code];
    }
    return !e.repeat&&keys[e.code];
  }
  const hangarPoint=new V();
  function update(dt,key){
    active=key==='ocean';
    const eye=scene.activeCamera.position;
    if(!s){
      if(!active){
        const p=world.channel.yard.root.getAbsolutePosition();
        if(Math.abs(eye.x-p.x-260)>570||Math.abs(eye.z-p.z-1660)>570)return;
      }
      start();
    }
    const a=s.a,f=s.fleet;
    if(mode==='walk'&&!hasPassage(a.id))mode='cab';
    if(!active)reset();
    const now=world.simTime;
    function weather(p,out){
      sample.set(p.x+root.position.x,p.y,p.z+root.position.z);
      const w=world.air.sample(sample,now,air);
      out.x=w.x;out.z=w.z;out.y=w.y;out.storm=w.storm;
    }
    if(!s.nextWind||now>=s.nextWind){weather(s.wreck,s.background);s.nextWind=now+.2}
    let index=0;
    for(const boat of s.boats){
      index++;
      if(boat.nextWind>now)continue;
      weather(boat,boat.air??={});
      if(!boat.landing)boat.top=cloudTop(sample,now,scene.metadata.graphicsQuality==='low');
      boat.nextWind=now+(boat.nextWind ? .2 : .2*index/s.boats.length);
    }
    s.top=a.top??-135;
    if(s.launch||!f.besson.linked)sub.run.order='deploy';
    s.ready=sub.run.level>=.999;s.stage=sub.run.stage;
    const mount=plane||sub.root;
    mount.computeWorldMatrix().getTranslationToRef(hangarPoint);
    s.home.heave=dt>0&&s.home.sampled?Math.max(-8,Math.min(8,(hangarPoint.y-s.home.y)/dt)):0;
    s.home.sampled=true;
    s.home.x=hangarPoint.x-root.position.x;s.home.y=hangarPoint.y;s.home.z=hangarPoint.z-root.position.z;
    s.home.yaw=sub.root.rotation.y+(plane?.rotation.y||0);
    const was=f.besson.linked;
    s.update(dt);
    if(!was&&f.besson.linked)sub.run.order='recover';
    plane?.setEnabled(f.besson.linked&&(s.id!=='besson'||!active||mode==='out'&&!s.ready));
    const centre=active?a:{x:eye.x-root.position.x,y:eye.y,z:eye.z-root.position.z};
    const near=active||range(centre,{x:0,z:0})<1270;
    if(root.isEnabled(false)!==near)root.setEnabled(near);
    if(!near)return;
    const walking=cabins.get(a.id)?.walk;
    const enclosed=active&&mode==='walk'&&!walking?.d.outside&&!walking?.route?.target.outside;
    if(!enclosed&&!assets&&centre.y> -108&&range(centre,{x:0,z:0})<940){
      assets=node(root,'Верхняя станция');grounds(assets);
    }
    const limit=scene.metadata.graphicsQuality==='low'?260:470;
    if(assets){
      const show=!enclosed&&centre.y> -108&&Math.hypot(centre.x,centre.z)<940;
      if(assets.isEnabled(false)!==show)assets.setEnabled(show);
    }
    tour=null;
    for(const [id,room] of cabins)if((id!==a.id||!active)&&room.base.isEnabled(false))room.base.setEnabled(false);
    for(const boat of s.boats){
      const here=active&&a===boat,hidden=boat.id==='besson'&&f.besson.linked&&plane?.isEnabled(false);
      if(hidden||!here&&(enclosed||range(boat,centre)>limit||Math.abs(boat.y-centre.y)>320)){
        const old=models.get(boat.id);
        if(old?.root.isEnabled(false))old.root.setEnabled(false);
        continue;
      }
      const m=display(boat,here);
      if(!m.root.isEnabled(false))m.root.setEnabled(true);
      m.root.position.set(boat.x,boat.y,boat.z);
      m.root.rotation.set(boat.bank,boat.yaw,boat.pitch);
      if(here&&hasPassage(boat.id)&&(mode==='cut'||mode==='walk')&&!cabins.has(a.id)){
        if(cabins.size>=3){
          const oldest=cabins.keys().next().value;
          crew.detach(cabins.get(oldest).base);
          cabins.get(oldest).dispose();cabins.delete(oldest);
        }
        const deck=outfit(m.root,a.id,walkers.get(a.id));
        walkers.set(a.id,deck.walk);cabins.set(a.id,deck);
      }
      const room=here&&cabins.get(a.id);
      const exterior=!(room&&mode==='walk');
      if(m.outer.isEnabled(false)!==exterior)m.outer.setEnabled(exterior);
      if(room){
        room.update(mode==='cut',mode==='cut'||mode==='walk',a.charge>0);
        if(mode==='walk')tour=room.walk;
      }
      if(exterior)m.update(s.time,here&&mode==='cut'||boat.id==='covert'&&active&&a.id==='hook'&&a.linked&&boat.level<.95&&mode!=='cab',here&&mode!=='cab'&&mode!=='walk');
    }
    crew.update(active&&['walk','cut'].includes(mode)?cabins.get(a.id):null,s,mode==='cut');
    trimModels();
    sea(!enclosed);
    const launch=f.sail.landing.phase==='launch';
    if(launch)tow(!enclosed&&range(centre,f.sail)<limit,
      {x:strip.x+(f.sail.landing.reverse?448:-448),y:strip.y+2,z:strip.z},f.sail);
    else tow(!enclosed&&f.sail.towed&&range(centre,f.tug)<limit,f.tug,f.sail);
    hose(!enclosed&&f.tanker.open&&range(centre,f.tanker)<limit,f.tanker,f.tanker.open?s.pad('fuel'):null);
    desk.setEnabled(active&&mode==='cab');beam.setEnabled(!enclosed&&!!a.lamp);
    if(!active)return;
    const m=display(a,true),[x,y,z,scale=1]=m.eye;
    if(a.lamp){beam.parent=m.root;beam.position.set(-a.len*.5,0,0);beam.rotation.z=.1}
    if(mode==='walk'&&tour){
      const {x,d}=tour,y=tour.eye+d.y+tour.rise,z=tour.z+d.shift;
      const pitch=tour.route?.stage==='climb'?tour.route.sign*1.35:-.27;
      views.ocean=[cabins.get(a.id).base,[x+3,y+pitch,z],[x,y,z],true];
    }else if(mode==='cab'){
      const width=scale===.72 ? .73 : .94;
      desk.parent=m.root;desk.scaling.set(scale*width,scale,scale);
      desk.position.set(x,y,z);desk.rotation.y=pi/2;(read??=bridge(desk)).update(s);
      views.ocean=[desk,[0,.77,-4],[0,1.65,.18],true];
    }else if(a.id==='besson'&&a.linked&&!s.ready&&mode==='out'){
      views.ocean=[sub.root,[22,5,0],[40,14,34]];
    }else if(a.id==='phare'&&mode==='out'){
      views.ocean=[m.root,[0,3,2],[-9,6,-18]];
    }else{
      const cut=mode==='cut',l=a.id==='geddes'&&!cut?132:a.id==='hook'&&!cut?11:a.id==='besson'&&!cut?12:a.len;
      views.ocean=[m.root,[0,a.id==='shed'?11:0,0],cut?[.035*l,.119*l,.734*l]:[-.52*l,.411*l,.927*l]];
    }

  }
  function setView(next){
    reset();
    mode=next==='walk'&&!hasPassage(s.id)?'cab':next;
    // Transfer input ownership immediately. R and F also have world bindings
    // and may be pressed before the new compartment's first rendered frame.
    tour=null;
    if(mode==='walk'){
      if(!walkers.has(s.id))walkers.set(s.id,new Passage(shipPlans(s.id)));
      tour=walkers.get(s.id);
    }
  }
  function command(k){
    if(k==='book'){s.book=!s.book;reset();return}
    if(dispatch(s,k))return;
    if(k.startsWith('pick-'))s.book=false;
    if(k.startsWith('held-')){tour?.keys.add(k.slice(5));return}
    if(k.startsWith('step-')&&tour){
      const sign=k==='step-up'?1:-1;
      tour.move(sign*1.13*Math.cos(viewYaw),sign*1.13*Math.sin(viewYaw));return;
    }
    if(tour&&(k==='ascend'||k==='descend')){tour.request(k==='ascend');return}
    if(tour&&k==='hatch'){tour.toggle();return}
    if(k==='low'&&tour){tour.crouch=!tour.crouch;return}
    if(k==='use'&&tour){
      const job=tour.use();
      if(job==='cab'){setView('cab');return}
      if(['work','fill','empty','stop'].includes(job))s.command(job);
      else s.log(job||'Здесь нет органов управления');
      return;
    }
    if(k==='walk'){setView(mode==='walk'?'cab':'walk');return}
    if(k.startsWith('pick-')){s.select(k.slice(5));setView(mode)}
    else if(k==='cab'||k==='cut')setView(mode===k?'out':k);
    else{
      s.command(k);
      if(k==='work')audio?.playPing?.(.32);
    }
  }
  return {
    open(id){reset();if(id==='ocean'){if(!s)start();update(0,id)}else if(s){desk.setEnabled(false);active=false}},
    tap:e=>mode==='cab'&&read?.tap(e),
    move,key,release:code=>tour?.keys.delete(code),reset,
    get inside(){return mode==='walk'||mode==='cab'},
    update,command,panel:(id,el)=>watch(s,mode,el,tour),
    dispose(){
      if(!root)return;
      plane?.setEnabled(true);
      for(const room of cabins.values())room.dispose();
      read?.dispose();
      beam.dispose(false,true);root.dispose();
    }
  };
}
