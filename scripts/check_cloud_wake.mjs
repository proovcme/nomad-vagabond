import assert from 'node:assert/strict';
import {WakeHistory,drift} from '../src/cloudWake.js';
function sample(hz,options={}){
  const history=new WakeHistory(50);
  const track={time:NaN,prev:{copyFrom(p){Object.assign(this,p)}},now:{y:200,z:18},step:.125,
    r:3,side:1,seed:7,ax:0,az:1};
  const wind={x:2,y:0,z:-5,cloud:.1,rain:0,...options};
  for(let i=0;i<=hz*4;i++){
    const t=i/hz;
    track.now.x=300-36*t;
    history.emit(track,t,wind,1);
  }
  const last=history.cursor;
  history.emit(track,4,wind,1);
  assert.equal(history.cursor,last,'paused emission');
  track.now.x+=1800;
  history.emit(track,4.4,wind,1);
  assert.equal(history.cursor,last,'teleport streak');
  return history.pool.slice(0,last);
}
const fast=sample(60),slow=sample(2),storm=sample(60,{cloud:1,rain:.8});
assert.equal(fast.length,32);
assert.equal(fast.length,slow.length);
for(const [i,p] of fast.entries()){
  assert.ok(Math.abs(slow[i].x-p.x)<1e-5);
  assert.ok(storm[i].alpha>p.alpha&&storm[i].life>p.life);
  const q=drift(p,2,{});
  assert.ok(q.y<p.y&&q.z<p.z);
  assert.equal(q.x,p.x+4);
  const mirror=drift({...p,side:-1},2,{});
  assert.ok(Math.abs((mirror.z+q.z)/2-(p.z-10))<1e-5);
}
console.log('PASS wake, wind advection, mirrored vortices, sampling, pause and map boundary');
