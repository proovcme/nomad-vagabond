import {Response} from '../sim/response.js';
import {buildings,datum,contact} from '../sim/airRaid.js';
import {tenderPosition} from '../channelLife.js';
import {smooth} from '../rail/dispatch.js';

// Static addresses occupy narrow strips in the raid coordinate system.
// Moving hulls are swept separately, including at the fastest clock rate.
const strip=x=>Math.floor(x/96);
const titles={home:'Дома',factory:'Заводы',bridge:'Мосты',rail:'Путь',line:'ЛЭП',ship:'Суда'};
const cover={home:['bridge','ship'],bridge:['ship','home'],ship:['home','bridge'],
  factory:['rail','line'],rail:['line','factory'],line:['factory','rail']};
const district=r=>({
  id:r.n.id,get water(){return r.n.water},get wind(){return r.wind||0},get rain(){return r.n.weather?.rain||0},
  kit(){if(!r.bins[3])return false;r.bins[3]--;return true}
});

// Addresses belong to the simulation. Meshes are only used to read the
// moving coordinate frames. Damage survives culling and changes of view.
export class CivilDefence{
  constructor(world,views,board,network,factory){
    const B=BABYLON,V=B.Vector3,{life,homes,stops}=world.channel.traffic;
    this.world=world;this.life=life;this.assets=[];this.offline=new Set();
    this.projection=new B.Matrix();
    this.areas=life.districts.rows.map(district);
    this.service=new Response(this.areas,(j,text)=>{
      const s=j.site;
      life.sim.report('defence',s.area.id,s.name,text,'Спасение',undefined,'civil');
      life.event(s.name+' · '+text);
    });
    this.calls=this.service.calls;
    const add=this.add=(id,kind,area,name,mount,x,y,z,width,height,depth,options={})=>{
      const row=life.districts.rows.find(r=>r.n.id===area);
      const a={id,name,kind,row,index:this.assets.length,area:this.areas[row.i],mount,offset:new V(x,y,z),point:new V(),yaw:0,
        box:{x:0,y:0,z:0,key:kind,name,halfX:width/2,height,halfZ:depth/2},position:new V(),people:0,
        close(){},...options};
      this.assets.push(a);return a;
    };
    for(const id of ['boulogne','dover','mine','rig']){
      const h=homes[id];
      add('home/'+id,'home',id,h.name,h.root,0,0,-3.6,16.7,h.top+.5,9.3,
        {inputs:[id],people:id==='mine'?12:id==='rig'?16:32,parts:[h.house],close(on){h.closed=on}});
    }
    const works=(key,name,mount,x,z,w,h,d,parts)=>add(key,'factory','yard',name,mount,x,0,z,w,h,d,
      {inputs:[key],people:18,parts,close:on=>on?this.offline.add(key):this.offline.delete(key)});
    works('glass','Стекольный завод',views.glass[0],0,0,26,10,14,views.glass[0].casings);
    works('factory','Винтовые заводы',factory.sectors[0][0],-18,-7,108,14,34,factory.halls);
    for(const {point,l,trolley} of board.wires){
      add('line/'+l.i,'line',l.a.id,'ЛЭП № '+(l.i+1)+' · '+l.a.name+' — '+l.b.name,
        point,0,-2,0,18,4,8,{turn:trolley.rotation.y,line:l,external:()=>!!l.broken,
          close(on){if(on)life.grid.trip(l)}});
    }
    for(const v of life.vessels){
      const a=add('ship/'+v.id,'ship',v.from,'«'+v.name+'» · '+(v.id==='fuel'?'топливо':'руда'),
        v.boat,0,0,0,15,4,5.6,{vessel:v,close(on){v.disabled=on}});
      // Aim at the predicted position. A late departure can invalidate it.
      a.forecast=dt=>{
        if(v.disabled)return a.position;
        const leg=tenderPosition(v,world.simTime-life.origin+dt),from=stops[leg.a],to=stops[leg.b],u=leg.u;
        const p=V.Lerp(from,to,smooth((u-.18)/.64));
        p.y=u<.18?from.y+(v.ceiling-from.y)*smooth(u/.18):
          u>.82?to.y+(v.ceiling-to.y)*smooth((1-u)/.18):v.ceiling;
        const q=V.TransformCoordinates(p,this.projection);
        return {x:q.x,y:q.y+datum,z:q.z};
      };
    }
    const berth=(key,area,name,mount,v,length,beam,loaded)=>{
      const a=add('ship/'+key,'ship',area,name,mount,0,-1,0,length,8,beam,
        {vessel:v,loaded,close(on){v.disabled=on}});
      a.berth=()=>{
        // A scheduled port call is only a prediction. A held vessel,
        // an empty loading stage or a late tow can foil this attack.
        const oil=key==='tanker',sailing=oil?v.underway:v.voyage.mode!=='berth';
        const from=oil?Number(v.end==='boulogne'):v.voyage.from;
        let eta=oil?sailing?v.departed+v.crossing-life.now:
          Math.max(0,12-(life.now-v.since))+v.crossing:
          sailing?(1-v.voyage.progress)*42/(.48+.52*v.ship.parts[2].hp/100):
          Math.max(0,13-(life.now-v.voyage.docked))+42/(.48+.52*v.ship.parts[2].hp/100);
        let port=1-from;
        if(eta<35){eta+=oil?70:60;port=from}
        const q=V.TransformCoordinates(v.berths[port],this.projection);
        return {end:eta+3,aim:{x:q.x,y:q.y+datum-1,z:q.z}};
      };
    };
    const oil=life.bunker,yard=life.renewal;
    if(oil.berths)berth('tanker','rig','Танкер «Мазут»',views.tanker[0],oil,43,9,()=>oil.lots);
    if(yard.berths)berth('supply','yard','Снабженец «Репер»',world.channel.traffic.renewalBoat.boat,
      yard,32,8,()=>yard.voyage.kits+yard.voyage.wood+yard.voyage.drums);
    const {north,path}=network;
    for(const [i,section] of north.sections.entries()){
      const start=north.stops[i].x,end=north.stops[i+1].x;
      const spans=path.beams.filter(b=>b.x>=start+45&&b.end<=end-45);
      for(const [kind,f] of [['bridge',.45],['rail',.72]]){
        const span=spans[Math.floor(spans.length*f)];
        if(!span)continue;
        const {mesh,a,b}=span,mid=(span.x+span.end)/2;
        const bridge=kind==='bridge',name=(bridge?'Мост':'Путь')+' · '+north.stops[i].name+' — '+north.stops[i+1].name;
        const closure={x:mid,radius:(span.end-span.x)/2,name:(bridge?'Обрушение моста':'Разрыв пути')+' · '+section.code};
        add(kind+'/'+i,kind,'rail',name,mesh,(a[0]+b[0])/2,-4+(a[1]+b[1])/2,(a[2]+b[2])/2,span.end-span.x,4.4,4.6,{
          turn:-Math.atan2(b[2]-a[2],b[0]-a[0]),span,section,closure,
          close(on){
            section.closures??=new Set();
            if(on)section.closures.add(closure);else section.closures.delete(closure);
            section.closure=section.closures.values().next().value;
            north.record({number:0},(on?'Закрыт · ':'Осмотрен · ')+name,i,i+1);
          }
        });
      }
    }
    for(const r of life.districts.rows)for(const part of buildings){
      const key=part.key;
      add(r.n.id+'/'+key,key,r.n.id,r.n.name+' · '+part.name,null,part.x,0,part.z,part.halfX*2,part.height,part.halfZ*2,
        {external:()=>!!r.rebuild[key],people:key==='works'?8:4});
    }
    this.current=this.assets[0];
    this.titles={...titles};
  }
  project(root,dt){
    this.frameEnd=this.life.raid.age+dt;this.frameTime=dt;
    root.computeWorldMatrix(true).invertToRef(this.projection);
    const V=BABYLON.Vector3;
    const wave=this.life.raid.wave;
    // The full address book is only needed during the bomb runs. At other
    // times evaluate the current view and live jobs, including moving ships.
    const sweep=wave?.groups.some(g=>!g.outcome&&(g.pendingBombs||g.end-this.frameEnd<9));
    // One last visual fix of the drifting quay, before the final run.
    // The flight path and bombs are never steered after release.
    if(wave)for(const g of wave.groups){
      if(g.asset?.manifest&&!g.fixed&&g.end-this.frameEnd<16){
        g.fixed=true;
        const q=g.asset.aimAt(Math.max(0,g.end-this.frameEnd)+.6);
        if(Math.hypot(q.x-g.aim.x,q.z-g.aim.z)<30)Object.assign(g.aim,{x:q.x,y:q.y,z:q.z});
      }
    }
    const refresh=sweep&&!this.sweeping;
    this.sweeping=sweep;
    const visible=this.visible??=new Set();
    visible.clear();visible.add(this.current);
    for(const j of this.calls.values())visible.add(j.site);
    for(const a of this.fleet||[])if(a.navy.lost)visible.add(a);
    if(sweep&&!this.strips){
      this.strips=new Map();
      this.mobile=this.assets.filter(a=>a.mount&&(a.mobile||a.vessel));
    }
    for(const a of sweep?this.assets:visible){
      if(!refresh&&a.registered&&!a.vessel&&!a.mobile&&!a.span&&this.world.simTime<a.nextSample)continue;
      this.sample(a,V);
    }
  }
  sample(a,V=BABYLON.Vector3){
    a.nextSample=this.world.simTime+.32+.13*(a.index%23)/23;
    if(a.mount){
      a.apply?.();
      const m=a.mount.computeWorldMatrix(!a.street);
      V.TransformCoordinatesToRef(a.offset,m,a.point);
      a.yaw=Math.atan2(m.m[8],m.m[10])+(a.turn||0);
    }else a.point.copyFrom(a.row.p).addInPlace(a.offset);
    const p=a.position;
    if(a.vessel||a.mobile){
      a.previous??=new V();
      a.previous.copyFrom(p);
    }
    V.TransformCoordinatesToRef(a.point,this.projection,p);
    if(this.strips&&a.mount&&!a.mobile&&!a.vessel){
      const margin=a.box.halfX+a.box.halfZ+1;
      const lo=strip(p.x-margin),hi=strip(p.x+margin);
      if(a.lo!==lo||a.hi!==hi){
        for(let i=a.lo;i<=a.hi;i++)this.strips.get(i).delete(a);
        for(let i=lo;i<=hi;i++){
          if(!this.strips.has(i))this.strips.set(i,new Set());
          this.strips.get(i).add(a);
        }
        a.lo=lo;a.hi=hi;
      }
    }
    a.registered=true;p.y+=datum;p.yaw=a.yaw+Math.atan2(this.projection.m[8],this.projection.m[10]);
  }
  plan(){
    const a=this.current;
    const keys=a.navy?['home','line']:cover[a.kind]||['bridge','ship'];
    const targets=[a];
    for(const key of keys){
      const options=this.assets.filter(q=>q.kind===key&&(!q.available||q.available())&&!q.category&&!targets.some(t=>t.area===q.area));
      // The selected line can itself start in the industrial or railway district.
      targets.push(options.find(q=>!this.calls.has(q.id))||options[0]||
        this.assets.find(q=>q.kind==='home'&&!targets.some(t=>t.area===q.area)));
    }

    return targets.map((asset,i)=>{
      if(asset.mount&&(!asset.navy||asset.salvage))this.sample(asset);
      const speed=29-i*2,angle=[2.6,-1.23,.58][i];
      let end=58+i*19;
      const call=asset.berth?.();
      if(call)end=call.end;
      if(asset.forecast){
        const v=asset.vessel,t=this.world.simTime-this.life.origin;
        const leg=tenderPosition(v,t+end);
        // Intercept the horizontal leg above the cloud deck, away from the pier.
        const u=(leg.elapsed-8)/v.duration;
        if(u>.75)end+=leg.eta+8+v.duration*.43;
        else end+=v.duration*(.49-u);
      }
      const fall=Math.sqrt(2*(datum+65-.96)/9.81);
      const lead=fall-(1-Math.exp(-.044*fall))/.044+6/speed;
      const aim=asset.aimAt?.(end+lead)||call?.aim||asset.forecast?.(end+lead)||asset.position;
      return {asset,aim:{x:aim.x,y:aim.y,z:aim.z},target:asset.area.id,speed,end,level:aim.y+asset.box.height+65,
        from:[aim.x-Math.sin(angle)*speed*end,aim.z-Math.cos(angle)*speed*end]};
    });
  }
  firstHit(from,to,limit,t,h){
    let victim;
    if(this.strips){
      const lo=strip(Math.min(from.x,to.x)),hi=strip(Math.max(from.x,to.x));
      for(let i=lo;i<=hi;i++){
        const sites=this.strips.get(i);
        if(!sites)continue;
        for(const a of sites){
          if(i>lo&&a.lo<i)continue;
          const radius=a.box.halfX+a.box.halfZ+1;
          if(Math.min(from.z,to.z)>a.position.z+radius||Math.max(from.z,to.z)<a.position.z-radius)continue;
          const k=contact(from,to,a.position,a.box);
          if(k<limit){victim=a;limit=k}
        }
      }
    }
    for(const a of this.mobile||this.assets){
      if(!a.mount||a.navy&&(a.navy.lost||!a.mount.isEnabled()))continue; // sector buildings are tested in the same sweep by BombRun
      if(!a.vessel&&!a.mobile&&Math.abs(to.x-a.position.x)+Math.abs(to.z-a.position.z)>2*(a.box.halfX+a.box.halfZ)+7)continue;
      // Sweep in the moving vessel's frame, including substeps at 4x / 16x.
      let k;
      if(a.previous&&this.frameTime>0){
        const relative=(p,at)=>{
          const u=Math.max(0,Math.min(1,(this.frameEnd-at)/this.frameTime));
          const m=a.position,r=a.previous;
          return {x:p.x+(m.x-r.x)*u,y:p.y+(m.y-r.y)*u,z:p.z+(m.z-r.z)*u};
        };
        k=contact(relative(from,t-h),relative(to,t),a.position,a.box);
      }else k=contact(from,to,a.position,a.box);
      if(k<limit){victim=a;limit=k}
    }
    return victim&&{victim,k:limit};
  }
  strike(id,hit){
    const a=this.assets.find(a=>a.id===id);
    a.impact?.(hit||a.position);
    const j=this.service.strike(a);
    for(const id of a.inputs||[]){
      const h=this.life.grid.local.address(id);
      if(h)h.isolated=true;
    }
    if(!a.mount)a.row.rebuild[a.kind].fire=true;
    if(a.kind==='line'&&!this.life.grid.repair)this.life.grid.command('mend-'+a.line.i);
    return j;
  }
  tick(dt){
    const wave=this.life.raid.wave;
    if(wave?.groups[0].asset)for(const g of wave.groups){
      const a=g.asset,j=this.calls.get(a.id);
      if(!g.outcome&&a.people&&!j&&g.end-wave.s.age<22)this.service.warn(a);
      if(g.outcome&&j&&!j.hit)j.allClear=true;
    }
    for(let left=dt;left>1e-8;left-=.2)this.service.step(Math.min(.2,left));
    if(!this.calls.size&&!this.displaced)return;
    for(const site of Object.values(this.life.sites))site.evacuated=0;
    this.displaced=false;
    this.yardShelter=false;
    for(const j of this.calls.values()){
      const a=j.site;
      if(!j.blocked&&j.hit)for(const id of a.inputs||[]){
        const h=this.life.grid.local.address(id);
        if(h)h.isolated=false;
      }
      if(a.street&&j.heat>50&&!j.spray&&!j.spread&&j.burn>16){
        const wx=a.row.n.weather?.x||0,wz=a.row.n.weather?.z||0;
        const cross=wx*Math.cos(a.yaw)-wz*Math.sin(a.yaw);
        const near=this.assets.filter(v=>v!==a&&v.mount===a.mount&&v.street&&!this.calls.has(v.id)&&
          (v.offset.x-a.offset.x)*cross>0&&Math.abs(v.offset.x-a.offset.x)<a.box.halfX+v.box.halfX+5);
        if(near.length&&Math.abs(cross)>2){
          j.spread=true;
          this.strike(near[0].id).spread=true;
          this.life.event(a.name+' · искры перенесло на соседнюю крышу.');
        }
      }
      if(a.kind==='home'&&a.area.id==='yard'&&j.sheltered){
        this.yardShelter=this.displaced=true;
      }
      if(a.kind==='home'&&this.life.sites[a.area.id]){
        this.life.sites[a.area.id].evacuated+=Math.floor(j.sheltered);
        this.displaced=true;
      }
      if(!a.mount&&a.row.rebuild[a.kind])a.row.rebuild[a.kind].fire=!!j.heat;
    }
  }
}
