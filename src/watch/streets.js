import {node,kit,ink,iron,sea,sand,gold,rust} from '../park/eastKit.js';
import {shine} from '../under/town.js';
import {halos} from '../rail/night.js';
import {avenue,byId} from '../shore/addresses.js';
import {houses} from '../rotorWorks/layout.js';

// Each frontage is stored in its parent's metre frame. Route a bare neutral
// and three phases on insulators; tap the selected phase at each address.
function wire(f,a,b,sag,thickness=.031){
  const n=sag>.12?6:2;
  let prev=a;
  for(let i=1;i<=n;i++){
    const u=i/n,p=b.map((v,j)=>a[j]+(v-a[j])*u-(j===1?4*sag*u*(1-u):0));
    f.bar(prev,p,thickness,ink);
    prev=p;
  }
}
function transformer(root){
  const f=kit(root,'Трансформатор на двух опорах');
  for(const s of [-1,1]){
    f.pipe([s*.93,-.62,0],[s*.93,7.56,0],.115,rust);
    f.pipe([s*.93,-.28,0],[s*.93,1.08,0],.181,iron);
    f.bar([s*.93,2.4,0],[s*.93,3.55,.93],.14,ink);
    f.bar([s*.93,3.55,0],[-s*.93,6.12,0],.083,iron);
  }
  f.box(0,3.59,.23,2.44,.19,1.47,iron);
  const cover=kit(root,'Съёмный бак');
  cover.box(0,4.23,.38,1.39,1.16,.83,sea);
  cover.box(0,4.83,.38,1.56,.1,.97,ink);
  for(let i=-6;i<=6;i++)cover.box(i*.101,4.2,.83,.048,.96,.32,iron);
  f.box(0,7.25,0,3.26,.15,.18,ink);
  f.box(.94,4.62,.38,.16,.12,1.76,iron);
  for(const dz of [-.63,-.21,.21,.63]){
    f.pipe([.94,4.68,.38+dz],[.94,4.94,.38+dz],.069,sand);
    f.bar([.94,4.94,.38+dz],[.58,4.77,.38+dz*.48],.035,rust);
  }
  for(let i=-1;i<=1;i++){
    for(let j=0;j<4;j++){
      f.pipe([1.23*i,7.32+j*.08,0],[1.23*i,7.38+j*.08,0],.096,sand);
      f.pipe([.49*i,4.91+j*.08,.42],[.49*i,4.97+j*.08,.42],.077,sand);
    }
    const a=[1.23*i,7.65,0],b=[1.23*i,6.52,.38],c=[.49*i,5.23,.42];
    f.bar(a,b,.042,rust);f.pipe(b,[1.23*i,6,.38],.074,sand);
    f.bar([1.23*i,6,.38],c,.038,rust);
    // Armoured underground incoming feeder and cable head.
    f.bar([-.72,6.9,-.21],a,.035,ink);
  }
  f.pipe([-.72,-.39,-.21],[-.72,6.94,-.21],.081,ink);
  f.box(0,.01,0,3.2,.32,2.24,iron);
  f.box(0,1.58,.29,1.63,1.73,.65,sea);
  f.box(0,2.49,.28,1.86,.13,.81,ink);
  f.pipe([0,2.51,.27],[0,3.62,.27],.11,iron);
  f.box(0,1.71,.632,.73,.32,.021,gold);
  f.box(0,1.71,.65,.14,.255,.022,ink);
  for(const x of [-1.23,0,1.23]){
    f.bar([x,6.52,.38],[x,6.52,.59],.064,gold);
    f.bar([x,6.52,.59],[x,6,.59],.044,rust);
    f.bar([x,6,.59],[x,6,.38],.056,gold);
  }
  f.finish();return cover.finish();
}
function panes(h,f){
  const {style,w,height}=h;
  if(style==='avenue'){
    if(h.id!=='homes')for(const i of [-2,-1,1,2]){
      const x=i*(w-2)/5;
      for(const s of [-1,1])f.box(x+s*((w-2)/20-.03),2.61,.12,(w-2)/10-.17,2.36,.026,sand);
    }
    for(let y=8.55;y<height-1.31;y+=3.57)for(let j=-3;j<=3;j++){
      if(h.id==='tabac'&&y>9||(j+Math.floor(y)+h.phase)%3===0)continue;
      f.box(j*(w-1.6)/7,y,-.014,(w-1.6)/7-.23,1.81,.035,sand);
    }
  }else if(style==='workers'){
    for(let i=1;i<height/3-.5;i++)for(let j=1.6;j<w;j+=3)
      f.box(j-w/2,2.1+i*3,.047,1.48,1.91,.023,sand);
  }else if(style==='cottage'){
    f.box(.96,1.75,.035,.94,1.05,.014,sand);
    for(const dx of [-1.25,1.25])f.box(dx,1.75,-4.105,.94,1.05,.014,sand);
    f.box(-1.1,1.67,.029,.44,.38,.015,sand);
  }else if(style==='port'){
    for(let y=1.42;y<height-.4;y+=2.82)for(const d of [-1,1]){
      f.box(d*1.36,y,.04,.79,1.23,.064,sand);
      f.box(d*1.36,y,-h.depth-.04,.79,1.23,.064,sand);
    }
  }else if(style==='station'){
    for(let i=-3;i<=3;i++)f.oval(i*4.8,3.88,.01,.46,.31,.46,sand);
  }
  f.oval(h.drop,2.47,.34,.23,.27,.25,sand);
}
function serviceLine(b,owned,model){
  const line=kit(b.root,'Четырёхпроводная линия'),lights=kit(b.root,'Улица · фонари');
  const points=[],poles=[];
  for(const h of b.homes){
    const {x,y,z,angle=0}=h;
    h.root=node(b.root,h.title,x,y,z);h.root.rotation.y=angle;
    h.drop=Math.min(2.4,h.w*.32);
    const f=kit(h.root,'Ввод и запираемый щит');
    const k=h.drop;
    const depth=({avenue:13,cottage:4.1,port:h.depth,workers:8})[h.style];
    if(depth){
      b.n.water.addRoof(h.w,depth);
      const u=-h.w/2+.24,v=h.style==='cottage'?2.63:h.height-.14;
      f.bar([-h.w/2,v,.17],[h.w/2,v,.17],.073,iron);
      f.pipe([u,v,.17],[u,-.28,.17],.083,'#936244');
      for(let j=.57;j<v;j+=3)f.pipe([u,j,.17],[u,j+.092,.17],.112,iron);
      f.box(u,.085,.23,.49,.17,.48,ink);
    }
    f.box(k,1.46,.142,.64,.88,.25,sea);
    f.box(k,1.96,.14,.75,.084,.36,ink);
    f.box(k,1.53,.28,.54,.67,.037,iron);
    f.box(k,1.65,.32,.28,.13,.036,sand);
    f.pipe([k,1.91,.14],[k,3.17,.14],.042,iron);
    f.box(k,3.23,.13,.73,.09,.26,rust);
    for(const dx of h.industrial?[-.3,-.1,.1,.3]:[-.22,.22])f.pipe([k+dx,3.24,.19],[k+dx,3.43,.19],.075,sand);
    f.bar([k,2.58,0],[k,2.58,.43],.052,ink);
    f.pipe([k,2.58,.34],[k,2.62,.34],.21,ink);
    if(!h.style||h.style==='station')f.box(k,1.64,-.07,.19,3.43,.18,iron);
    f.finish();
    const windows=kit(h.root,'Освещение · '+h.id);
    panes(h,windows);h.windows=windows.finish();
    shine(h.windows,'Свет в доме',3.2,1.51,.49,owned);
    if(h.style==='avenue')halos(h.windows,[-1,1].map(s=>[s*h.w*.3,2.68,.22,5.2,.51,.23,.04]),owned);
    h.windows.setEnabled(false);
    const px=x+k*Math.cos(angle)+.19*Math.sin(angle),pz=z-k*Math.sin(angle)+.19*Math.cos(angle);
    const pole=[px,y,pz+(h.style==='cottage'?2.32:3.37)];
    if(h.id==='homes')continue;
    poles.push({p:pole,h,drop:[px,y+3.43,pz]});
  }
  poles.sort((a,b)=>a.p[0]-b.p[0]);
  const [x,y,z]=poles[0].p;
  b.pole=node(b.root,'ТП '+b.serial,x-2.56,y,z);
  if(!model.parts){
    b.shell=transformer(b.pole);model.parts=b.pole.getChildMeshes(true);model.shell=b.shell;
  }else{
    // Geometry is immutable. Keep only the tank's visibility per substation.
    for(const mesh of model.parts){
      const copy=mesh.clone(mesh.name,b.pole,true);
      if(mesh===model.shell){b.shell=copy;copy.setEnabled(true)}
    }
  }
  if(!poles[0].h.style){
    line.box(x-1.94,y-.27,z-1.51,6.48,.46,5.94,iron);
    for(const dx of [-4.6,.6]){
      line.bar([x+dx,y-.45,z+1.23],[x+dx,y-2,z-3.63],.22,ink);
      line.bar([x+dx,y-2,z-3.63],[x+dx,y-.45,z-3.63],.29,iron);
    }
  }
  const runs=[-.63,-.21,.21,.63];
  let prev=runs.map(dx=>[x-1.62,y+4.94,z+.38+dx]);
  for(const {p:[x,y,z],h,drop} of poles){
    line.pipe([x,y-.4,z],[x,y+6.48,z],.085,rust);
    line.pipe([x,y-.18,z],[x,y+.71,z],.154,iron);
    line.box(x,y+6.17,z,.14,.13,1.68,ink);
    const next=runs.map((dz,i)=>{
      const p=[x,y+6.44,z+dz];
      line.pipe([x,y+6.21,z+dz],p,.08,sand);
      wire(line,prev[i],p,Math.min(.59,Math.abs(prev[i][0]-x)*.03));
      return p;
    });
    if(h.industrial)next.forEach((v,i)=>wire(line,v,[drop[0]+(i-1.5)*.2,drop[1],drop[2]],.14,.026));
    else for(const s of [-1,1])wire(line,next[s<0?h.phase:3],[drop[0]+s*.22,drop[1],drop[2]],.14,.026);
    prev=next;
    line.bar([x,y+4.32,z],[x,y+4.81,z+.86],.074,iron);
    line.pipe([x,y+4.81,z+.86],[x,y+4.73,z+.86],.32,ink);
    lights.oval(x,y+4.58,z+.86,.37,.36,.37,sand);points.push([x,y+4.58,z+.86,2.22]);
  }
  line.finish();b.lights=lights.finish();
  shine(b.lights,'Опаловые шары',4,2,.53,owned);halos(b.lights,points,owned);
  b.lights.setEnabled(false);
  const a=poles[0].p,c=poles.at(-1).p;
  b.center=[(a[0]+c[0])/2,4.7+y,(a[2]+c[2])/2];
  b.span=Math.max(15,c[0]-a[0]+11);
}

export function connections(world,grid,views,owned){
  const local=grid.local;
  const roots=[],model={};
  function street(district,title,root,sites,reverse=false){
    const b=local.block(district,title,local.blocks.length+1);
    b.root=node(root,'Распределение · '+title);roots.push(b.root);
    if(reverse)b.root.rotation.y=Math.PI;
    const s=reverse?-1:1;
    for(const [id,x,y,z,w=5,height=5,style,key='home',label,angle=0,depth=0] of sites){
      const h=local.service(b,id,label||byId[id]?.[1]||title,key,key==='works'?'shop':'home',key==='works'||key==='rail'||key==='guard'||id.startsWith('pump/'));
      Object.assign(h,{x:s*x,y,z:s*z,w,height,style,angle,depth});
    }
    serviceLine(b,owned,model);return b;
  }
  function port(city,rows){
    for(const [block,items] of rows){
      const title=items[0][8].split(' · ')[0];
      street(city,title,block,items);
    }
  }
  function install({yard,homes,halls,factory,renewal,east,fair,street:blanche,lab,tower,sites,region}){
    const t=world.channel.traffic,chain=grid.life.logistics;
    const widths=[15,15,19,24,17,15,15,15],heights=[12,18,13,24,10,16,14,19];
    for(let i=0;i<2;i++){
      const rows=avenue.slice(i*4,i*4+4).map(([id,,,,x],j)=>[id,x,.78,36.08,widths[4*i+j],heights[4*i+j],'avenue']);
      street('yard','Проспект Курьера · '+(i?'восток':'запад'),yard.root,rows,true);
    }
    const one=(district,id,parent,x,z,key='works',label=byId[id]?.[1],y=0,style)=>street(district,label,parent,[[id,x,y,z,5,5,style,key,label]]);
    // The upper dwelling has its own meter on the same lateral as the shop.
    const tabac=local.houses.get('tabac'),b=tabac.b;
    const flat=local.service(b,'homes',byId.homes[1]);
    Object.assign(flat,{root:tabac.root,drop:tabac.drop-1});
    const panel=kit(flat.root,'Щит верхней галереи');
    panel.box(flat.drop,1.47,.15,.63,.94,.33,iron);
    panel.bar([flat.drop,1.89,.21],[tabac.drop,3.21,.21],.056,ink);panel.finish();
    const upstairs=kit(flat.root,'Окна галереи');
    for(let j=-3;j<=3;j++)upstairs.box(j*1.91,12.12,.021,1.63,1.77,.035,sand);
    flat.windows=upstairs.finish();shine(flat.windows,'Свет галереи',2.3,1.17,.38,owned);
    const works=factory.sectors[0][0];
    street('yard','Улица мастеров',works,houses.map(([x,w,h,title],i)=>['masters/'+i,x,0,-34.74,w,h,'workers','home',title]));
    one('yard','gold',views.goldIsland[0],6,9,'works','Золотой остров');
    one('yard','lower',views.atlasBelow[0],0,46,'works','Нижний город');
    one('rig','terminal',world.channel.industry.rig.group,-5,9,'rail','Наливной терминал');
    one('mine','loader',t.pit.root,9,7,'rail','Погрузка руды');
    one('yard','factory',works,6,10,'works','Винтовой завод');
    one('yard','glass',views.glass[0],0,9,'works','Стекольный завод');
    one('yard','repair',renewal.views.repair[0],-12,9,'works','Ремонтный мол');
    one('yard','east',east.root,-3,6,'works','Восточный мол');
    one('yard','yard',yard.root,-55,9);
    one('yard','landing',t.ferry.quay,4,-7,'rail');
    one('boulogne','mill',t.ferry.mill,-2,-7.8);
    one('dover','wharf',t.atlantic.root,-52,-157,'rail');
    one('boulogne','press',homes.boulogne.root,-11,1.52);
    one('boulogne','dock',views.boulogne[0],-38,4,'works','Ремонтный док');
    one('rail','tower',tower.root,0,7,'city');
    one('mine','pit',t.pit.root,0,7);
    one('mine','mineWorks',world.channel.industry.dredger.group,5,3,'works','Драга');
    one('rig','oilworks',world.channel.industry.rig.group,0,-9,'works','Нефтепромысел');
    for(const [id,h] of Object.entries(homes))one(id,id,h.root,0,.32,'home');
    for(const id of ['beacon','pontoon'])one('dover',id,halls[id].root,-2.61,0,'city');
    one('boulogne','station6',homes.boulogne.root,8,.35,'rail');
    one('dover','workshops',homes.dover.root,6,.41,'works','Мастерские Дувра');
    one('rail','depot',chain.stations[3].root,-10,-3,'works','Мастерские депо');
    one('dover','bakery',homes.dover.root,-6,.41,'works','Пекарня');
    one('boulogne','flour',homes.boulogne.root,-6,.41,'works','Мельница');
    one('dover','fish',views.cannery[0],0,-44,'works','Рыбный холодильник');
    one('boulogne','brewery',views.brewery[0],-3,5,'works','Пивоварня');
    one('dover','rouge',blanche.base,3,7,'city','Мулен Руж');
    one('dover','fair',fair.base,-4,5,'city','Ярмарка');
    one('rig','tesla',lab.base,-6,9,'works','Ворденклиф');
    for(const [i,n] of grid.nodes.entries()){
      one(n.id,'boiler/'+n.id,sites.rows[n.id].base,-22,-25,'city','Котельная · '+n.name);
      one(n.id,'press/'+n.id,region.bases[i].deck,13,-2.39,'works','Районный цех · '+n.name);
      one(n.id,'guard/'+n.id,region.bases[i].deck,0,5,'guard','Штаб · '+n.name);
    }
    for(const [i,island] of world.channel.headlands.entries()){
      const id=island.windGenerators[0].generator.id;
      const name=island.name;
      const wharf=one(id,'quay/'+name,island.quay.root,4.1,4.49,'rail',name+' · причал');
      const station=Object.keys(byId).find(k=>k.startsWith('station')&&byId[k][1].startsWith(name+' ·'));
      if(station)local.alias(station,wharf.homes[0]);
      const cottages=island.group.getDescendants().filter(q=>q.serviceCottages);
      for(const [j,g] of cottages.entries()){
        const homes=g.serviceCottages.map(({x,y,z,ry},l)=>['village/'+i+'/'+j+'/'+l,x+2.03*Math.sin(ry),y,z+2.03*Math.cos(ry),5,4,'cottage','home',name+' · дом '+(l+1),ry]);
        if(homes.length)street(id,name+(j?' · верхняя улица':' · пристань'),g,homes);
      }
    }
    chain.stations.forEach((s,i)=>one('rail','nord/'+i,s.root,0,-3.19,'rail','NORD · '+s.name,.46,'station'));
    chain.traction.houses.forEach(({root},i)=>one(i?'boulogne':'rail','traction/'+(i?'boulogne':'rail'),root,4,4.6,'rail','Тяговая · '+(i?'Булонь':'Дьеп')));
    if(chain.trim?.cabin)one('rail','stability',chain.trim.cabin,2,1,'rail','Служба устойчивости');
    one('rail','honnef',chain.traction.high.root,6,-21,'city','ВЭС Хоннефа');
    for(const n of grid.nodes)one(n.id,'pump/'+n.id,sites.rows[n.id].hydro,-9.41,2.1,'city','Водокачка · '+n.name);
  }
  return {install,port,dispose(){for(const r of roots)r.dispose()}};
}
