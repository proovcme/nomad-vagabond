import {node,kit,sand} from '../park/eastKit.js';
import {cloudTop} from '../park/cloudDeck.js';
import {machine,bridge} from './models.js';
import {below,grounds} from './range.js';
import {Expedition,pi} from './expedition.js';
import {watch} from './post.js';
import {range} from '../sim/cloudOcean.js';

const keys={KeyW:'more',KeyS:'less',KeyA:'left',KeyD:'right',ArrowUp:'up',ArrowDown:'down',
  KeyX:'stop',KeyL:'lamp',KeyE:'work',KeyC:'cab',KeyV:'cut'};
export function oceanStation(world,views,life,service,audio){
  const B=BABYLON,V=B.Vector3,scene=world.scene,sub=service.ships.surcouf;
  const query=new URLSearchParams(location.search);
  let s,root,active=false,mode='out',desk,read,sea,beam,tow,hose,assets,plane;
  const models=new Map(),sample=new V(),air={};
  function start(){
    s=new Expedition(life);
    root=new B.TransformNode('Глубинная служба',scene);
    root.metadata={independentVisibility:true};
    root.position.copyFrom(world.channel.yard.root.getAbsolutePosition());root.position.y=0;root.position.z+=1660;root.position.x+=260;
    if(Object.hasOwn(s.fleet,query.get('craft')))s.select(query.get('craft'));
    if(query.get('cut')==='1'||query.get('section')==='1')mode='cut';
    if(query.get('first')==='1'||query.get('seat')==='1')mode='cab';
    plane=sub.root.getChildTransformNodes().find(n=>n.name==='Besson MB.411');
    desk=node(root,'Рубка');read=bridge(desk);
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
    sea=below(root,s);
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
    sample.set(a.x+root.position.x,a.y,a.z+root.position.z);
    const w=world.air.sample(sample,world.simTime,air);
    s.wind.x=w.x;s.wind.z=w.z;s.wind.y=w.y;s.wind.storm=w.storm;
    s.top=cloudTop(sample,world.simTime,scene.metadata.graphicsQuality==='low');
    if(s.launch||!f.besson.linked)sub.run.order='deploy';
    s.ready=sub.run.level>=.999;s.stage=sub.run.stage;
    const mount=plane||sub.root;
    mount.computeWorldMatrix().getTranslationToRef(hangarPoint);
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
    if(!assets&&centre.y> -108&&range(centre,{x:0,z:0})<940){
      assets=node(root,'Верхняя станция');grounds(assets);
    }
    const limit=scene.metadata.graphicsQuality==='low'?260:470;
    if(assets){
      const show=centre.y> -108&&Math.hypot(centre.x,centre.z)<940;
      if(assets.isEnabled(false)!==show)assets.setEnabled(show);
    }
    for(const boat of s.boats){
      const here=active&&a===boat,hidden=boat.id==='besson'&&f.besson.linked&&plane?.isEnabled(false);
      if(hidden||!here&&(range(boat,centre)>limit||Math.abs(boat.y-centre.y)>320)){
        models.get(boat.id)?.root.setEnabled(false);continue;
      }
      const m=display(boat,here);
      if(!m.root.isEnabled(false))m.root.setEnabled(true);
      m.root.position.set(boat.x,boat.y,boat.z);
      m.root.rotation.set(boat.bank,boat.yaw,boat.pitch);
      m.update(s.time,here&&mode==='cut'||boat.id==='covert'&&active&&a.id==='hook'&&a.linked&&boat.level<.95&&mode!=='cab',here&&mode!=='cab');
    }
    sea();
    tow(f.sail.towed&&range(centre,f.tug)<limit,f.tug,f.sail);
    hose(f.tanker.open&&range(centre,f.tanker)<limit,f.tanker,f.tanker.open?s.pad('fuel'):null);
    desk.setEnabled(active&&mode==='cab');beam.setEnabled(!!a.lamp);
    if(!active)return;
    const m=display(a,true),[x,y,z,scale=1]=m.eye;
    if(a.lamp){beam.parent=m.root;beam.position.set(-a.len*.5,0,0);beam.rotation.z=.1}
    if(mode==='cab'){
      desk.parent=m.root;desk.scaling.setAll(scale);desk.position.set(x,y,z);desk.rotation.y=pi/2;read(a);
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
  function command(k){
    if(k.startsWith('pick-'))s.select(k.slice(5));
    else if(k==='cab'||k==='cut')mode=mode===k?'out':k;
    else{
      s.command(k);
      if(k==='work')audio?.playPing?.(.32);
    }
  }
  return {
    open(id){if(id==='ocean'){if(!s)start();update(0,id)}else if(s){desk.setEnabled(false);active=false}},
    update,command,key:e=>!e.repeat&&keys[e.code],panel:(id,el)=>watch(s,mode,el),
    dispose(){
      if(!root)return;
      plane?.setEnabled(true);
      for(const m of desk.getChildMeshes())if(m.material instanceof B.StandardMaterial)m.material.dispose(false,true);
      beam.dispose(false,true);root.dispose();
    }
  };
}
