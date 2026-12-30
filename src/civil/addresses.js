import {registerOutworks} from './outworks.js';
// Service drops are on the front wall, local +Z faces the street.
// Dimensions of standalone premises are gameplay bounds around that input,
// never the bounds of the whole island or its common quay.
const footprints={
  beacon:[7,32,8],pontoon:[14,8,11],mill:[17,10,14],yard:[22,12,16],
  wharf:[24,10,15],landing:[16,8,11],repair:[18,11,15],press:[7,6,6],
  depot:[17,10,10],pit:[9,7,9],tower:[10,13,9],honnef:[11,8,10],
  tesla:[14,16,16],fair:[14,9,10],rouge:[20,13,14],brewery:[16,11,11],
  fish:[16,9,12],mineWorks:[12,8,9],oilworks:[13,11,10],
  pump:[12,7,9],boiler:[13,8,10],traction:[9,7,8],quay:[9,7,8],nord:[16,7,8]
};
const districts={avenue:'Проспект',workers:'Мастера',cottage:'Посёлки',station:'Станции'};
const shared={tabac:['homes'],dover:['workshops','bakery'],boulogne:['station6','flour']};
const grouped=new Set(Object.values(shared).flat());
const specialised=new Set(['glass','factory','dover','boulogne','mine','rig']);

// A merged row can lose two houses at once. Keep the unmodified index
// buffer only while required and reapply the union at each state change.
export function buildingMasks(){
  const buffers=new Map();
  function paint(mesh,buffer){
    const {index,holes}=buffer;
    if(mesh.isDisposed()||!holes.size){
      if(!mesh.isDisposed())mesh.setIndices(index);
      buffers.delete(mesh);return;
    }
    const edited=index.slice();
    for(const cuts of holes.values())for(const i of cuts)edited[i+2]=edited[i+1]=edited[i];
    mesh.setIndices(edited);
  }
  return (a,on)=>{
    if(!on){
      for(const [mesh,b] of buffers)if(b.holes.delete(a))paint(mesh,b);
      return;
    }
    const B=BABYLON,V=B.Vector3,inv=B.Matrix.Invert(a.mount.computeWorldMatrix(true));
    const q=new V(),off=a.offset,{halfX,height,halfZ}=a.box;
    const co=Math.cos(a.turn||0),si=Math.sin(a.turn||0);
    for(const mesh of a.structure.getChildMeshes()){
      if(!mesh.getTotalVertices()||mesh.isAnInstance||mesh.hasInstances||mesh.skeleton||mesh.billboardMode)continue;
      const frame=mesh.computeWorldMatrix(true).multiply(inv);
      const bounds=mesh.getBoundingInfo().boundingSphere;
      V.TransformCoordinatesToRef(bounds.center,frame,q);
      if(V.Distance(q,off)>bounds.radiusWorld+halfX+halfZ+height+6)continue;
      const old=buffers.get(mesh);
      const index=old?.index||mesh.getIndices(),p=mesh.getVerticesData('position');
      if(!index||!p)continue;
      const cuts=[];
      for(let i=0;i<index.length;i+=3){
        const u=index[i]*3,v=index[i+1]*3,w=index[i+2]*3;
        V.TransformCoordinatesFromFloatsToRef((p[u]+p[v]+p[w])/3,(p[u+1]+p[v+1]+p[w+1])/3,
          (p[u+2]+p[v+2]+p[w+2])/3,frame,q);
        if(q.y<=off.y+.06||q.y>off.y+height+(a.finial??(a.avenue?6:2.5)))continue;
        const dx=q.x-off.x,dz=q.z-off.z;
        if(Math.abs(dx*co-dz*si)<=halfX+.39&&Math.abs(dx*si+dz*co)<=halfZ+(a.avenue?3.4:.56))cuts.push(i);
      }
      if(!cuts.length)continue;
      if(mesh.geometry?.meshes.length>1)mesh.makeGeometryUnique();
      const b=old||{index:index.slice(),holes:new Map()};
      buffers.set(mesh,b);b.holes.set(a,cuts);paint(mesh,b);
    }
  };
}
export function registerAddresses(c){
  const local=c.life.grid.local,mask=buildingMasks(),byInput=new Map();
  for(const a of c.assets){
    if(a.kind==='works'||a.kind==='command')a.inputs=[(a.kind==='works'?'press/':'guard/')+a.area.id];
    if(a.kind==='home'&&!a.street)a.inputs.push(...(shared[a.area.id]||[]));
    for(const id of a.inputs||[])byInput.set(id,a);
  }
  for(const [id,h] of local.houses){
    if(byInput.has(id)||specialised.has(id)||grouped.has(id)||!h.root)continue;
    const key=id.split('/')[0],style=h.style;
    const residential=['avenue','workers','cottage'].includes(style);
    const [w,height,d]=residential?[h.w,style==='cottage'?5.4:h.height,
      style==='avenue'?13:style==='workers'?8:4.06]:footprints[key]||[10,7,8];
    const category=districts[style]||(h.key==='rail'?'Причалы и депо':h.key==='city'?'Службы':'Предприятия');
    const inputs=[id,...(shared[id]||[])];
    const a=c.add(id,residential?'home':'factory',h.b.n.id,h.title,h.root,0,0,-d/2,w,height,d,{
      inputs,structure:h.b.root.parent,category,avenue:style==='avenue',
      people:residential?Math.max(4,Math.round(w*height/14)):8,
      close(on){
        mask(a,on);
        if(a.avenue)c.avenueDamage=(c.avenueDamage||0)+(on?1:-1);
        if(on)c.offline.add(id);else c.offline.delete(id);
      }
    });
    for(const name of inputs)byInput.set(name,a);
  }
  for(const [alias,h] of local.aliases)if(byInput.has(h.id))byInput.set(alias,byInput.get(h.id));
  registerOutworks(c,mask);
  c.byInput=byInput;
  c.premises=c.assets.filter(a=>a.inputs);
}
