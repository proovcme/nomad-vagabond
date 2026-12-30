import {Rebuild} from '../src/districts/rebuild.js';
import {Raid} from '../src/guard/raid.js';
import {Service} from '../src/rail/dispatch.js';

const stations=[['dover',577,-11,77],['mine',-556,35,-614],['rail',-1177,113,-1514],
  ['yard',-250,99,-790],['boulogne',694,84,-511],['rig',-1569,13,-563]];
export function setup(fuel=3,combat=false,observe=false){
  const messages=[];
  const life={now:1,grid:{command(){},power:()=>true,lines:[{},{}],trip(l){l.broken=1}},
    logistics:{forts:[{},{},{reserve:4}],routes:[{key:'chalkCoastRail',d:new Service([{x:0},{x:500}])}],
      airfield:{fuel},coast:[{},{}]},event(){},meridian:{post(){}},districts:{serial:17,rows:[]},
    sim:{report(...args){messages.push(args)}}};
  const s=new Raid(life),w=s.watch;
  s.stations=stations.map(([id,x,y,z],i)=>{
    const row={n:{id,name:id,links:[{}]},damage:0,i,auto:true,wired:true};
    row.net={log(){}};row.bins=[];row.rebuild=new Rebuild(row);row.hitBuilding=key=>row.rebuild.hit(key);
    life.districts.rows.push(row);return {row,x,y:y+33,z};
  });
  w.islands.push({x:-103,y:17,z:1190,rx:14,ry:36,rz:26,yaw:0,name:'Страж'});
  if(combat){
    life.sites={boulogne:{fuel}};
    s.field={x:839.2,y:31.74,z:-387.1,heading:168.85};
  }
  s.command(observe?'watchRaid':combat?'sortie':'wingRaid');
  return {s,w,a:w.pilot,wave:s.wave,messages,life};
}
