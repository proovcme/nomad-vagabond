import {kit,node,rail,sign,iron,ink,sand,sea,red,gold,rust} from '../park/eastKit.js';

// One batch yields one set of panes. Charge and furnace time are game units.
// A fast pull leaves a thermal gradient; slowing down early can save a sheet.
export class GlassRun{
  constructor(){
    this.phase='idle';this.heat=0;this.length=0;this.stress=0;this.fast=false;
    this.sand=2;this.sent=0;this.scrap=0;this.stock=2;this.recycle=false;this.notice='';
  }
  command(key,life){
    if(key==='charge'&&['idle','crack'].includes(this.phase)){
      if(this.phase==='idle'&&!this.sand)return;
      if(!this.stock){
        const source=life.logistics?life.renewal.store:life.sites.boulogne;
        if(source.fuel<=(life.logistics?1:0)){this.notice='Топливо кончилось. Ждём бочки с «Репера».';return}
        source.fuel--;this.stock=2;
      }
      if(this.phase==='idle')this.sand--;
      this.stock--;this.recycle=this.phase==='crack';this.phase='melt';
      this.heat=this.recycle?.38:0;this.length=this.stress=0;this.fast=false;this.notice='';
    }else if(key==='draw'&&this.phase==='hot')this.phase='pull';
    else if(key==='speed'&&this.phase==='pull')this.fast=!this.fast;
    else if(key==='cut'&&['anneal','ready'].includes(this.phase)){
      if(this.stress>.1){this.phase='crack';this.scrap++}
      else this.phase='rack';
    }else if(key==='send'&&this.phase==='rack'){
      this.sent++;this.phase='idle';this.length=0;this.heat=0;
      if(life.logistics)life.logistics.quay.glass++;
      else life.renewal.store.parts++;
      life.event('Сент-Клер · стёкла переданы экспедиции. Комплект № '+this.sent);
    }
  }
  advance(h){
    if(this.phase==='melt'){
      this.heat=Math.min(1,this.heat+h/(this.team?.onDuty(0)?6:9));
      if(this.heat>=1)this.phase='hot';
    }else if(this.phase==='pull'){
      this.length=Math.min(1,this.length+h/(this.fast?5:13));
      this.stress+=h*(this.fast?.257:.036)*(this.team?.onDuty(2)?.71:1);
      if(this.length>=1)this.phase=this.stress>1?'crack':'anneal';
      if(this.phase==='crack')this.scrap++;
    }else if(this.phase==='anneal'){
      this.stress=Math.max(0,this.stress-h*(this.team?.onDuty(1)?.112:.064));
      if(this.stress<=.1)this.phase='ready';
    }
  }
  get status(){
    if(this.phase==='idle'&&!this.sand)return 'Песок кончился · вызовите вагонетку из карьера';
    return this.notice||({idle:'Заказ аэродрома · лобовые стёкла',melt:'Варка · '+Math.floor(100*this.heat)+' %',hot:'Ванна готова · пустите валки',
      pull:'Лента '+(this.length*8).toFixed(1)+' м · напряжение '+Math.ceil(this.stress*100)+' %',
      anneal:'Отжиг · до резки '+Math.ceil((this.stress-.1)/(this.team?.onDuty(1)?.112:.064))+' с',ready:'Лист остыл · можно резать',
      crack:'Трещина · верните бой в печь',rack:'Стекло в раме · сдайте на мол'})[this.phase];
  }
}

export function glassworks(root){
  const B=BABYLON,scene=root.getScene(),run=new GlassRun();
  const building=node(root,'Стекольный цех'),shell=node(root,'Съёмный фасад и кровля');
  const g=kit(root,'Кессон и переход','quay');
  g.box(0,-.61,0,33,1.22,22,'#ac9776');
  g.box(4.5,-.46,12.25,4.6,.9,2.52,iron);
  for(const s of [-1,1]){
    for(let i=0;i<6;i++)g.bar([-14+i*5.6,-.46,s*9],[-14+i*5.6,-6,s*4],.42,ink);
    g.box(0,-5.95,s*4.11,31,.7,1.09,rust);
    g.bar([4.5+s*2.21,.86,10],[4.5+s*2.21,.86,13.97],.056,gold);
    for(let j=10;j<15;j+=2)g.box(4.5+s*2.21,.44,j,.082,.9,.082,iron);
  }
  g.finish();
  const frame=kit(building,'Кирпич, боров и фермы'),skin=kit(shell,'Витражи вытяжной башни');
  for(const s of [-1,1]){
    const f=s>0?skin:frame;
    f.box(0,1.22,7*s,26,2.44,.43,rust);f.box(0,7.27,s*7,26,.76,.49,sea);
    for(let i=-6;i<=6;i++){
      f.box(2*i,4.76,s*7,1.96,4.39,.14,'#407985');
      f.box(2*i+.96,4,s*7,.16,8,.35,sand);
      for(let j=0;j<4;j++)f.box(2*i,2.51+j*1.12,s*7,2,.079,.26,ink);
      f.bar([2*i-.85,5.9,s*7.1],[2*i+.28,6.8,s*7.1],.031,'#89bcbc');
    }
    skin.bar([-13,7.8,7*s],[-13,9,0],.21,ink);
    for(let i=-2;i<=2;i+=4)skin.box(i*4.26,8.35,3.54*s,9.12,.32,7.06,iron);
    for(const z of [-6.9,6.9])frame.box(s*12.98,3.9,z,.53,7.8,.53,ink);
    frame.box(s*13,6.23,0,.32,3.2,14,rust);
    for(const z of [-4.84,4.84])frame.box(s*13,2.4,z,.38,4.8,4.37,rust);
    for(let j=0;j<13;j++)frame.box(s*13,4.57+j*.241,0,.4,.051,14,'#be7552');
    for(let i=-3;i<=3;i++){
      frame.box(3.92*s,7.5,i*1.03,.22,15,.21,sea);
      skin.box(3.92*s,11.67,i*1.03,.112,6.72,.92,'#598388');
      skin.box(i*1.1,11.47,s*3.4,1.07,6.78,.11,'#3b6973');
      skin.box(i*1.1+.55,11.53,s*3.4,.091,6.83,.21,sand);
    }
    for(let j=0;j<6;j++)skin.box(0,8.27+j*1.21,s*3.41,8.21,.09,.23,ink);
    frame.box(s*2.91,6.41,0,.28,12.82,1.24,sea);
  }
  skin.box(0,15,0,8.6,.37,7.88,ink);skin.box(0,15.48,0,5,.81,4,iron);
  skin.box(0,16,0,5.51,.22,4.31,sea);
  frame.pipe([-10,.2,-4],[-10,22,-4],1.22,rust);
  for(let j=0;j<23;j++)frame.pipe([-10,j,-4],[-10,j+.091,-4],1.25,j>17?sand:ink);
  frame.pipe([-10,22,-4],[-10,22.58,-4],1.39,ink);
  frame.box(0,.91,0,7.9,1.82,4.93,rust);
  frame.box(-6.42,1.57,-1,5,3.14,3.1,rust);
  for(let i=0;i<8;i++){
    frame.box(i-3.5,.87,2.49,.18,1.74,.19,iron);
    frame.box(-6.44,i*.34+.32,.61,4.8,.047,.09,sand);
  }
  frame.box(0,1.85,0,7.98,.14,5,ink);
  frame.pipe([-10,3,-4],[-6,3,-4],.65,iron);frame.pipe([-6,3,-4],[-6,3,0],.65,iron);
  for(const s of [-1,1]){
    frame.pipe([s*3.38,1.11,1],[s*3.38,12.21,1],.11,gold);
    for(let i=0;i<9;i++){
      const y=2.74+i*.86;
      frame.box(2.69*s,y,0,.52,.52,1.22,iron);
      frame.hoop(2.43*s,y,.21,.49,.063,gold);
    }
  }
  for(let j=0;j<30;j++)frame.box(5.47,.16+j*.32,-3.22,.91,.059,.14,sand);
  for(const x of [4.98,5.96])frame.box(x,4.92,-3.22,.081,9.84,.086,ink);
  frame.box(.7,9.91,-2.62,11.42,.19,2.6,iron);rail(frame,0,10,-3.84,10);
  frame.box(8.27,.64,1.07,5.34,1.28,1.43,sea);
  for(let i=0;i<5;i++)frame.hoop(6.48+i*.9,.77,1.86,.47,.057,gold,'z');
  frame.finish();skin.finish();
  sign(shell,'VERRERIE   •   ST CLAIR',0,7.29,7.29,12,.66);
  sign(building,'ÉTIRAGE    04',0,1.1,2.62,3.86,.51);
  const molten=kit(building,'Расплав');
  molten.box(0,1.96,0,6.52,.12,3.79,'#ffb354');
  for(let i=0;i<3;i++)molten.box(-8.1+i*1.61,1.17,.71,.95,1.24,.11,'#ff8627');
  const glow=molten.finish();glow.material=glow.material.clone('Излучение печи');
  const ribbon=node(root,'Лента',0,2.04,0),rack=node(root,'Кассета',8.29,1.43,1.1);
  function pane(parent,width,height){
    const sheet=kit(parent,'Стекло');
    sheet.box(0,height/2,0,width,height,.066,'#8bdad9');
    for(const s of [-1,1])sheet.box(s*width*.49,height/2,.055,.042,height,.044,sand);
    sheet.bar([-.4*width,.12*height,.07],[.33*width,.91*height,.07],.029,'#ccf6ef');
    const m=sheet.finish();m.material=m.material.clone('Кромка стекла');m.material.alpha=.68;
  }
  pane(ribbon,4.55,8);pane(rack,3.64,2.14);
  const fault=node(root,'Трещина',0,2.12,.11),crack=kit(fault,'Излом');
  for(let j=0;j<11;j++)crack.bar([Math.sin(j*3.74)*.53,j*.69,0],[Math.sin((j+1)*3.74)*.53,(j+1)*.69,0],.042,ink);
  crack.finish();
  const rolls=[];
  for(const s of [-1,1]){
    const r=kit(building,'Пары валков');
    for(let j=0;j<9;j++){
      const y=2.74+j*.86;
      r.pipe([-2.47,y,s*.247],[2.47,y,s*.247],.202,s>0?'#ac7556':'#ead8ad');
      for(let i=-2;i<=2;i++)r.pipe([i,y,s*.247],[i+.043,y,s*.247],.21,ink);
    }
    r.finish();
    for(let i=0;i<9;i++){
      const n=node(building,'Привод валка',2.93,2.74+i*.86,s*.247),disc=kit(n,'Муфта');
      disc.pipe([0,0,0],[.17,0,0],.198,iron);
      disc.bar([.18,-.17,0],[.18,.17,0],.025,gold);disc.finish();
      rolls.push({n,s});
    }
  }
  const pointer=node(root,'Маховик подачи',3.24,2.72,1.13),wheel=kit(pointer,'Штурвал');
  wheel.hoop(0,0,0,1.19,.084,red,'z');
  for(let j=0;j<5;j++)wheel.bar([0,0,0],[.58*Math.sin(j*1.257),.58*Math.cos(j*1.257),0],.037,gold);
  wheel.finish();
  return {run,shell,building,update(dt){
    if(dt)for(let i=0,n=Math.ceil(dt*20);i<n;i++)run.advance(dt/n);
    ribbon.setEnabled(run.length>0&&run.phase!=='rack');ribbon.scaling.y=Math.max(.001,run.length);
    rack.setEnabled(run.phase==='rack');fault.setEnabled(run.phase==='crack');
    glow.material.emissiveColor.set(.95*run.heat,.31*run.heat,.025);
    pointer.rotation.z=-run.length*29;
    const near=B.Vector3.DistanceSquared(root.position,scene.activeCamera.position)<44**2;
    for(const {n,s} of rolls){
      if(n.isEnabled(false)!==near)n.setEnabled(near);
      if(near)n.rotation.x=s*run.length*8/.202;
    }
  }};
}
