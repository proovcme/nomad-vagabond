import {airframeKit,sides} from '../props/airframeKit.js';
import {node,kit,sand,gold,iron,ink} from '../park/eastKit.js';
import {shine} from '../under/town.js';
import {datum} from '../sim/airRaid.js';

// The long canopy, twin tail stripes and pale wing tips identify the
// fictional escort from either hemisphere. Body and wings share one batch.
function kite(parent,owned){
  const k=airframeKit(parent.getScene(),'Ястреб · сопровождение'),g=k.fixed;
  k.oval(g,'navy',0,0,[[0,.46],[.6,.64],[1.75,.69],[3.3,.55],[5.55,.21],[6.36,.06]]);
  k.oval(g,'gold',0,0,[[.02,.52],[.39,.62],[.5,.64]]);
  k.oval(g,'glass',.48,0,[[1.65,.04],[2.12,.42],[2.72,.44],[3.46,.06]]);
  k.box(g,'ink',1.53,-.57,0,1.22,.39,.69);
  for(const s of sides){
    k.wing(g,'sage',s,[[.24,.68,2.88,-.11,.35],[3.63,1.24,2.57,.14,.18],[4.62,1.79,2.27,.28,.05]],'gold');
    k.wing(g,'gold',s,[[3.71,1.31,2.54,.15,.181],[4.55,1.8,2.29,.28,.067]]);
    k.wing(g,'navy',s,[[0,4.91,6.21,.26,.16],[1.82,5.46,6.08,.41,.057]]);
    for(let i=0;i<5;i++)k.rod(g,'silver',[.55+i*.19,.14,.61*s],[.74+i*.19,.12,.76*s],.078);
    k.rod(g,'ink',[1,-.01,1.1*s],[.44,-.01,1.1*s],.081);
    k.line(g,'linen',[[2,.56,.31*s],[2.22,.88,0],[2.25,.56,-.31*s]],.042);
    for(let i=0;i<2;i++)k.box(g,'gold',4.38+i*.26,.02,.3*s,.108,.55,.033);
  }
  k.wing(g,'gold',1,[[0,4.88,6.3,0,.11],[1.21,5.49,6.01,0,.052]],'ink',true);
  k.rod(g,'ink',[3,.7,0],[3.16,1.37,0],.04);
  k.rod(g,'ink',[3.16,1.37,0],[5.65,1.17,0],.013);
  k.screw(-.11,0,0,1.42,3);
  const m=k.finish();m.root.parent=parent;owned.push(m.mat);
  const f=kit(m.root,'Огонь ведомого');
  for(const s of sides)f.oval(.12,0,1.1*s,.88,.13,.13,sand);
  const flash=f.finish();shine(flash,'Вспышка Ястреба',5,1.7,.26,owned);
  return (e,t,age)=>{
    const p=e.pose;
    m.root.position.set(p.x,p.y,p.z);m.root.rotation.set(p.bank,p.yaw,p.pitch);
    m.root.setEnabled(!e.gone);
    flash.setEnabled(!e.down&&age<e.flashUntil);
    m.tick(e.damage.motor||e.down?0:t);
    return m.root;
  };
}

function store(parent){
  const b=node(parent,'Подвеска'),g=kit(b,'Корпус и оперение');
  g.oval(0,0,0,2.04,.62,.62,iron);
  g.hoop(-.47,0,0,.57,.047,gold);
  g.pipe([.64,0,0],[1.52,0,0],.21,ink);
  for(const y of [0,1])g.box(1.34,0,0,.55,y?.05:.74,y?.74:.05,iron);
  g.finish();return b;
}

export function raidArt(root,views,owned){
  const stage=node(root,'Выход на цель'),deck=node(root,'Наблюдатель у цеха');
  stage.metadata={independentVisibility:true};
  views.raidSite=[deck,[3,4,-6],[24,18,29]];
  const chase=node(root,'За крылом Ястреба'),hook=node(root,'Бомба над целью');
  views.airCover=[chase,[1,0,0],[14,4.7,9]];
  views.bombCam=[hook,[0,-1,0],[6,4.5,6]];
  let fighters,racks;
  return (s,targets,id,t)=>{
    const c=s.wave?.combat;
    const site=s.stations.find(r=>r.row.n.id===s.siteId)||s.stations.find(r=>r.row.n.id==='boulogne');
    if(site){
      deck.position.set(site.x,site.y-datum,site.z);
      deck.rotation.y=site.yaw||0;
    }
    stage.setEnabled(!!c);
    if(!c){
      if(racks)for(const m of racks)m.setEnabled(false);
      views.airCover[0]=deck;views.bombCam=views.raidSite;return;
    }
    if(!fighters){
      fighters=c.cover.map(()=>kite(stage,owned));
      racks=c.planes.map(()=>store(stage));
    }
    const selected=c.opponent;
    for(const e of c.cover){
      const m=fighters[e.i](e,t,s.age);
      if(e===selected){
        chase.position.copyFrom(m.position);chase.rotation.y=e.pose.yaw;
        views.airCover[0]=e.gone?deck:chase;
      }
    }
    if(id==='bombCam'){
      const over=b=>b.group.goal===site&&!b.down&&!b.exit&&!b.released;
      const bomb=c.bombs.falling.find(o=>o.g.goal===site);
      const plane=c.planes.find(over);
      const p=bomb||plane?.pose;
      if(p){
        hook.position.set(p.x,p.y,p.z);hook.rotation.y=plane&&!bomb?p.yaw:Math.PI/2+Math.atan2(p.vx,p.vz);
        if(!bomb)hook.position.addInPlaceFromFloats(6*Math.cos(p.yaw),-1.23,-6*Math.sin(p.yaw));
        views.bombCam=[hook,[0,-.52,0],bomb?[5,4,4]:[4,-1.7,5]];
      }else views.bombCam=s.wave.groups[0].asset?views.civil:views.raidSite;
    }
    for(const b of c.planes){
      const m=racks[b.i],q=c.bombs.falling.find(o=>o.i===b.i);
      m.setEnabled(!!q||!b.released&&!b.down&&!b.exit&&!b.group.outcome);
      if(q){
        m.parent=stage;m.position.set(q.x,q.y,q.z);
        m.rotation.set(0,Math.PI/2+Math.atan2(q.vx,q.vz),Math.atan2(-q.vy,Math.hypot(q.vx,q.vz)));
      }else if(m.isEnabled()){
        m.parent=targets[b.i].root;m.position.set(6,-1.23,0);m.rotation.setAll(0);
      }
    }
  };
}
