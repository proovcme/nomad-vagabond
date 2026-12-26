import {mountHyperboloid} from '../props/navalFittings.js';
import {kit,node,sign,consoleDesk,rail,sea,ink,gold,sand,iron,red,rust} from '../park/eastKit.js';
import {clamp} from './dispatch.js';

// Fictional optical bench. The first disc is cut from a night-shift blank.
// Subsequent blanks divert the actual rack from the aircraft order.
export class OpticalBench{
  constructor(glass,line){
    this.glass=glass;this.line=line;
    this.blank=true;this.offset=-2;this.focus=5;this.progress=this.heat=this.sent=0;
    this.open=this.cooling=false;
  }
  get ready(){return this.progress===1}
  get aligned(){return !this.offset&&this.focus===7}
  get status(){
    if(!this.blank)return this.glass.phase==='rack'?'Заберите лист со стеллажа':'Нужен новый лист из Сент-Клера';
    if(this.ready)return 'Защитное стекло готово · на паром в Булонь';
    if(this.cooling)return 'Заслонка закрыта · охладите оправу';
    if(this.open&&!this.aligned)return 'Пятно мимо риски · закройте заслонку!';
    if(this.open)return 'Рез по окружности · '+Math.floor(100*this.progress)+' %';
    if(this.offset)return 'Сместите пятно '+(this.offset<0?'вправо':'влево')+' на '+Math.abs(this.offset)+' дел.';
    return this.aligned?'В фокусе · откройте заслонку':'Мишень в 7 м · сведите пятно';
  }
  command(k){
    if(k==='load'&&!this.blank&&this.glass.phase==='rack'){
      this.glass.phase='idle';this.glass.length=this.glass.heat=0;
      this.blank=true;this.progress=0;this.offset=this.sent%2?2:-2;this.focus=6;
    }
    if(!this.blank)return;
    if(this.ready){
      if(k==='ship'){this.line.windows++;this.sent++;this.blank=false;this.progress=0}
      return;
    }
    if(k==='fire'&&!this.cooling)this.open=!this.open;
    if(k==='cool'){this.open=false;this.cooling=true}
    if(this.open)return;
    if(k==='left'||k==='right')this.offset=Math.min(3,Math.max(-3,this.offset+(k==='left'?-1:1)));
    if(k==='near'||k==='far')this.focus=Math.min(9,Math.max(4,this.focus+(k==='near'?-1:1)));
  }
  advance(h){
    this.heat=clamp(this.heat+h*(this.open?this.aligned?.064:.39:this.cooling?-.31:-.025));
    if(this.heat===1){this.open=false;this.cooling=true}
    if(this.cooling&&this.heat<=.065)this.cooling=false;
    if(this.open&&this.aligned){
      this.progress=clamp(this.progress+h/9);
      if(this.ready)this.open=false;
    }
  }
}

export const opticalViews=['hyperboloid','opticalcut','opticalseat','opticalglass'];
export function opticalShop(works,glass,line,views){
  const B=BABYLON,root=node(works,'Бюро оптики · станок Г-2',4,0,-15.6);
  root.rotation.y=Math.PI;
  const run=new OpticalBench(glass,line),f=kit(root,'Балкон оптической мастерской');
  f.box(0,-.32,0,13,.64,9.42,iron);
  for(const s of [-1,1]){
    if(s>0)rail(f,0,0,s*4.44,12.6);
    else for(const x of [-3.76,3.76])rail(f,x,0,s*4.44,5.08);

    f.box(5.91*s,1.98,-3.69,.176,4,.176,rust);
    f.box(5.91*s,1.98,3.54,.176,4,.176,rust);
    f.bar([5*s,-.35,-4],[5*s,-4,4.81],.18,ink);
    f.box(5*s,-2.16,4.74,.48,4.32,.48,ink);
    f.box(-3.59,1.46,1.49*s,.32,2.95,.19,sea);
    f.pipe([-3.59,.66,1.5*s],[-3.59,3.71,1.5*s],.064,gold);
    f.box(-3.59,2.05+1.23*s,0,.24,.14,3.13,ink);
    f.box(.1,.085,1.23*s,9.9,.17,.13,gold);
    for(let i=0;i<17;i++)f.box(-3.98+i*.49,.19,1.23*s,.074,.056,.21,ink);
  }
  // The workshop can be reached along either side of the windbreak.
  f.box(0,2.02,-3.8,10.06,4.06,.12,sea);
  f.box(0,-.12,-4.76,2.4,.24,.92,iron);
  for(let i=-4;i<=4;i++){
    f.box(i,2.84,-3.72,.92,1.62,.06,'#213d49');f.box(i,2.88,-3.659,.938,.045,.066,sand);
    f.box(i+.49,2.05,-3.646,.062,4.11,.079,gold);
    f.box(i,.84,-3.7,.74,.91,.138,iron);
  }
  f.box(.1,4.17,-3.73,12.3,.24,.73,ink);
  sign(root,'OPTIQUE    /    G - 2',0,1.64,-3.49,4.18,.61);
  const rig=mountHyperboloid(root,[3.5,0,0]),jacket=rig.pitch.getChildMeshes().find(m=>m.name.endsWith('OpticalJacket'));
  const core=kit(rig.pitch,'Сменная кассета и водяная рубашка');
  for(let i=0;i<7;i++)core.hoop(.15+i*.173,0,0,.91,.079,i%2?rust:gold);
  core.pipe([-.68,0,0],[1.53,0,0],.237,red);
  for(const s of [-1,1])core.pipe([-.56,s*.33,0],[1.22,s*.33,0],.054,'#8bdad9');
  core.finish();
  const cell=node(root,'Рамка листа',-3.5,2.05,0),sheet=kit(cell,'Стекло');
  sheet.box(0,0,0,.058,2.34,2.91,'#5bacaf');
  for(const s of [-1,1])sheet.bar([.041,.16*s,1.24*s],[.041,.96*s,.54*s],.016,'#d7ffff');
  const pane=sheet.finish();pane.material=pane.material.clone('Оптическая заготовка');pane.material.alpha=.76;
  f.hoop(-3.396,2.05,0,1.44,.023,sand);
  for(let i=0;i<32;i++){
    const a=i*Math.PI/16,u=Math.sin(a),v=Math.cos(a),r=i%4?.86:.97;
    f.bar([-3.395,2.05+.77*u,.77*v],[-3.395,2.05+r*u,r*v],.012,i%4?ink:sand);
  }
  f.finish();
  const desk=node(root,'Наводчик',1.33,0,2.34);desk.rotation.y=Math.PI/2;
  const panel=kit(desk,'Регуляторы фокуса'),read=consoleDesk(panel,0,0,0,['ФОКУС','НАГРЕВ','РЕЗ']);
  panel.finish();
  const beam=B.MeshBuilder.CreateCylinder('Тонкий луч',{height:1,diameter:.032,tessellation:8},root.getScene());
  beam.parent=rig.pitch;beam.rotation.z=Math.PI/2;beam.material=rig.light;beam.isPickable=false;
  const dot=B.MeshBuilder.CreateSphere('Визир',{diameter:1,segments:12},root.getScene());
  dot.parent=root;dot.material=rig.light;dot.isPickable=false;
  const rim=B.MeshBuilder.CreateTorus('Пройденная дуга',{diameter:1.44,thickness:.049,tessellation:48},root.getScene());
  rim.parent=cell;rim.position.x=.117;rim.rotation.z=Math.PI/2;rim.isPickable=false;
  rim.material=rig.light;
  const n=rim.getTotalIndices();
  const disc=kit(cell,'Вырезанный диск');
  disc.pipe([.04,0,0],[.12,0,0],.708,'#a4eddb');disc.hoop(.133,0,0,1.411,.033,gold);
  const window=disc.finish();
  Object.assign(views,{
    hyperboloid:[root,[.25,.84,0],[7.25,5.23,9.8]],
    opticalcut:[root,[3.52,1.65,0],[2.12,3.07,5.03]],
    opticalseat:[root,[-3.46,.17,.6],[3.17,2.04,2.57]],
    opticalglass:[root,[-3.5,1.71,0],[.38,2.69,1.3]]
  });
  const centre=root.computeWorldMatrix(true).getTranslation();
  return {run,update(dt,id){
    for(let i=0,n=Math.ceil(dt*25);i<n;i++)run.advance(dt/n);
    if(!opticalViews.includes(id)&&B.Vector3.DistanceSquared(centre,root.getScene().activeCamera.position)>110**2)return;
    jacket.setEnabled(id!=='opticalcut');
    const a=run.progress*2*Math.PI,y=.72*Math.sin(a),z=.72*Math.cos(a)-.19*run.offset;
    const dist=Math.hypot(7,z,y);
    rig.yaw.rotation.y=Math.atan2(z,7);
    rig.pitch.rotation.z=-Math.atan2(y,Math.hypot(7,z));
    const active=run.blank&&!run.ready;
    cell.setEnabled(run.blank);window.setEnabled(run.ready);
    dot.setEnabled(active);beam.setEnabled(active&&run.open);
    const dia=.089+.134*Math.abs(run.focus-7);
    dot.position.set(-3.342,2.05+y,z);dot.scaling.set(.067,dia,dia);
    beam.scaling.y=dist-1.11;beam.position.x=-(.94+beam.scaling.y*.5);
    rig.light.emissiveColor.set(run.open?4:1.2,run.open?.82:.31,.054);
    rim.setEnabled(run.progress>0);rim.subMeshes[0].indexCount=Math.floor(n*run.progress/6)*6;
    read(run.focus/10,run.heat,run.progress);
  }};
}
