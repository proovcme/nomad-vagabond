import assert from 'node:assert/strict';
import {Passage,berths,racks} from '../src/refit/passage.js';
import {Work} from '../src/refit/work.js';
import {Boots} from '../src/refit/boots.js';
import {WatchRoute} from '../src/refit/watchRoute.js';
import {basketPose} from '../src/refit/handling.js';

for(const hz of [20,60,120]){
 const b=new Boots();
 let r,p;
 function load(id,draft){
  const w=new Work(id,{},draft);w.visible={};
  r=new WatchRoute(w,b,draft,false);p=r.p;
 }
 function tick(s,...keys){
  b.keys=new Set(keys);
  for(let i=0;i<Math.round(s*hz);i++)r.update(1/hz,false);
  b.keys.clear();
 }
 function go(k){
  b.keys.add('KeyG');
  for(let i=0;i<36*hz&&!r.commands()?.some(a=>a[0]===k);i++)r.update(1/hz,false);
  b.keys.clear();
  assert(r.action(k),[hz,k,p.phase,b.x,b.z,r.w.id].join(' '));
 }
 load('refit');
 r.w.r.bushed=true;
 assert(!r.action('basket'));
 go('basket');tick(2);
 assert(r.action('brake'));
 const held=basketPose(p);
 const restored=new Passage('refit',p.save());
 assert(restored.paused);assert.deepEqual(held,basketPose(restored));
 tick(4,'KeyW');assert.deepEqual(held,basketPose(p));assert(!r.action('mend'));
 assert(r.action('brake'));tick(5);
 for(let i=0;i<4;i++)assert(r.action('mend'));
 for(const k of ['bow','stern']){
  assert(r.action(k));tick(25);
  assert.equal(p.lower,1);assert.equal(basketPose(p)[0],k==='bow'?-57:49);
  assert(r.action('service'));assert(!r.action('service'));
 }
 assert(r.action('mend'));tick(13);
 assert(!r.active);assert.equal(p.serviced,6);
 b.keys.add('KeyT');for(let i=0;i<20*hz;i++)r.update(1/hz,false);b.keys.clear();
 assert(r.action('right'));tick(10);assert(p.right&&basketPose(p)[2]<0);
 assert(r.action('service'));
 for(const k of ['bow','stern']){
  assert(r.action(k));tick(25);assert.equal(p.lower,1);assert(basketPose(p)[2]<0);
  assert(r.action('service'));
 }
 assert.equal(p.serviced,62);assert(r.action('mend'));tick(13);assert(!r.busy);
 for(const {id} of berths.slice(1)){
  load(id);
  go('helm');assert(!r.action('moor'));assert(!r.action('search'));
  assert(r.action('pilot'));tick(1,'KeyW','KeyA','ArrowUp');
  assert(!p.pilot&&p.speed>0&&p.yaw<0&&p.climb>0);
  tick(1,'Space');assert.equal(p.throttle,0);
  assert(r.action('pilot'));tick(50);
  assert(p.ready,id+' '+JSON.stringify(p.save()));assert(r.action('moor'));
  tick(2);assert(p.rope>0&&p.rope<1);tick(3);
  assert.equal(p.phase,'search');assert(!r.action('install'));
  tick(19,'KeyG');assert(b.z>=48&&b.z<49);
  const [x,z]=racks[p.order[3]];
  if(Math.abs(x-b.x)>1)tick(Math.abs(x-b.x)/3.85,x>b.x?'KeyA':'KeyD');
  tick((z-2-b.z)/3.85,'KeyW');
  assert(r.action('search'),[id,b.x,b.z,b.yaw].join(' '));assert(r.action('take'));assert.equal(p.phase,'return');
  assert.equal(new Passage(id,p.save()).part,p.order[1]);
  if(id==='earlycall')load(id,{...r.w.save(),passage:p.save()});
  tick(31,'KeyG');assert.equal(p.phase,'install',id+' '+b.x+' '+b.z);
  assert(r.action('install'));assert.equal(p.phase,'job');assert(!r.active);
  assert.equal(new Passage(id,p.save()).phase,'job');
 }
}
console.log('PASS six suspended repairs and five port calls at 20, 60 and 120 Hz');

// A straight run with only player inputs. Counter the wind with side thrust
// and arrest headway using the measured stopping distance under braking.
for(const {id} of berths.slice(1)){
 const p=new Passage(id);assert(p.sail());
 for(let frame=0;frame<60*90&&!p.ready;frame++){
  const input=new Set();
  if(p.dx>Math.max(4,p.speed*1.08))input.add('KeyW');
  else if(p.speed>1.8||p.throttle>0)input.add('Space');
  if(Math.abs(p.dz-p.drift)>1)input.add(p.dz>p.drift?'KeyQ':'KeyR');
  if(Math.abs(p.dy-p.climb)>.4)input.add(p.dy>p.climb?'ArrowUp':'ArrowDown');
  p.step(1/60,input);
  assert(!p.pilot);
 }
 assert(p.moor(),'Manual approach to '+id);p.step(4,new Set());
 const empty=(p.order[3]+1)%racks.length;
 p.find(empty);
 assert(!p.part&&p.phase==='search');
 assert(new Passage(id,p.save()).opened&(1<<empty));
}
console.log('PASS unaided approach by throttle, side thrust, lift and brake');
