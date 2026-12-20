import assert from 'node:assert/strict';
import {RotorLine} from '../src/rotorWorks/line.js';
import {stops,passable,houses,stepHeight,stair} from '../src/rotorWorks/layout.js';

const s=new RotorLine();
s.command('auto');s.advance(42);
assert.equal(s.phase,3);assert.equal(s.wood,4);assert.equal(s.hubs,1);
s.command('start');s.advance(20);assert.equal(s.phase,3);assert.equal(s.rpm,0);
s.command('more');s.command('more');assert.equal(s.error,0);
s.command('power');s.command('start');s.advance(20);assert.equal(s.phase,3);
s.command('power');s.command('start');s.advance(9.4);assert.equal(s.rpm,84);
s.command('brake');s.advance(2);assert(s.rpm>0&&s.rpm<84);
s.advance(12);assert.equal(s.rpm,0);assert.equal(s.phase,3);assert(!s.passed);
s.command('start');s.advance(16);s.command('power');s.advance(15);assert.equal(s.rpm,0);
s.command('power');s.advance(10);assert(!s.passed);
s.command('hold');s.advance(90);
assert.equal(s.phase,7);assert.equal(s.sent,0);assert(s.passed);
s.command('hold');s.advance(6);assert.equal(s.phase,8);assert.equal(s.sent,0);
s.advance(8);assert.equal(s.distance,1);assert.equal(s.speed,0);assert(s.lift>0);
s.advance(3);assert.equal(s.sent,0);assert(s.unload>.5);
s.advance(3);assert.equal(s.sent,1);assert.equal(s.wood,4);
s.advance(19);assert.equal(s.phase,0);assert.equal(s.wood,8);assert.equal(s.hubs,2);
for(const dt of [.016,.17,1.6]){
  const a=new RotorLine(),sizes=[];
  while(a.sent<6&&a.time<850){
    const count=a.sent;
    a.advance(dt);
    if(a.sent!==count)sizes.push(a.size);
    assert(a.rpm>=0&&a.rpm<=84);assert(a.wood>=4&&a.hubs>=1);
    if(a.rpm>0)assert.equal(a.error,0);
    if(a.phase>6)assert(a.passed);
  }
  assert.deepEqual(sizes,[32,32,28,28,26,26]);
  const frozen=JSON.stringify(a);a.advance(0);assert.equal(JSON.stringify(a),frozen);
}
// Reach every spawn via the pedestrian network, without changing cameras.
const seen=new Set(),queue=[[-54,21]];
for(let i=0;i<queue.length;i++){
  const [x,z]=queue[i],key=x+','+z;
  if(seen.has(key)||!passable(x,z))continue;
  seen.add(key);
  for(const d of [1,-1])queue.push([x+d,z],[x,z+d]);
}
for(const [id,data] of Object.entries(stops)){
  if(id==='barge'||id==='gallery')continue;
  const [x,z]=data[6];
  assert(passable(x,z)&&seen.has(Math.round(x)+','+Math.round(z)),id);
}
for(const [x,,,name] of houses)assert(seen.has(x+',-40'),name);
for(let x=-70;x<=43;x+=.15)assert(passable(x,0));
for(const [x,z] of [[67,0],[44,0],[-36,5],[-54,-10],[18,-12],[-18,-40]])assert(!passable(x,z));
let height=0;
for(let i=0;i<=150;i++){
  height=stepHeight(stair.x,-2-i*.1,height);assert.notEqual(height,null);
}
assert.equal(height,stair.height);
for(let x=32;x>4;x-=.1)assert.equal(stepHeight(x,-17,height),height);
assert.equal(stepHeight(18,-15,height),null);
assert.equal(stepHeight(18,-17,0),null);
assert.equal(stepHeight(5,-17,0),0);
for(let i=0;i<=150;i++){
  height=stepHeight(stair.x,-17+i*.1,height);assert.notEqual(height,null);
}
assert.equal(height,0);
console.log('PASS Crown Works · interlocks, returns, all six rotors and gallery ascents and supply runs');
