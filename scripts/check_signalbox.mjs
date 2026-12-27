import assert from 'node:assert/strict';
import {NorthLine,printTime} from '../src/rail/block.js';
import {loopZ} from '../src/rail/loops.js';
const fresh=()=>new NorthLine([86,570,1931,2757,3929].map((x,i)=>({x,name:String(i)})));
function advance(n,seconds){
  const [a,b]=n.trains;
  for(let i=0;i<Math.round(seconds*20);i++){
    n.step(.05);
    for(const d of [a,b]){
      if(!d.at)assert.equal(d.section.owner,d);
      if(d.section)assert.equal(n.sections.filter(s=>s.owner===d).length,1);
      if(d.phase==='running')assert.equal(d.section.id,Math.min(d.index,d.index+d.dir));
    }
    // Even when two trains are admitted from opposite sides, the cars
    // must be laterally separated for the entire length of both platforms.
    if(Math.abs(a.x-b.x)<23){
      const offset=d=>d.lane*loopZ(d.x-d.here.x)+d.nextLane*loopZ(d.x-d.target.x);
      assert.ok(Math.abs(offset(a)-offset(b))>3.6,'infringement at '+n.now);
    }
  }
}
{
  const n=fresh(),[a,b]=n.trains;
  assert.equal(printTime(n.due(b)),'08:16');
  assert.equal(printTime(480),'00:00');
  for(const d of [a,b])assert.equal(printTime(n.schedule(d)[2].at),'13:10');
  advance(n,144);assert.equal(a.index,2);assert.equal(b.index,2);assert.notEqual(a.lane,b.lane);
  advance(n,1200-144);
  assert.deepEqual([a.visits,b.visits,n.crossings],[16,16,4]);
  assert.ok(a.total>60&&b.total>60);
}
{
  const n=fresh(),[a]=n.trains;
  const act=k=>n.action(a,k);
  const mend=()=>{for(const k of ['inspect','isolate','splice','isolate'])assert.equal(n.station(a,k,a.index),'')};
  act('shift');advance(n,8);assert.ok(a.at);assert.ok(act('issue'));assert.ok(act('signal'));
  act('wire');assert.match(act('call'),/Обрыв/);mend();
  act('road');act('call');assert.ok(act('accept'));advance(n,2.2);assert.equal(act('accept'),'');
  assert.ok(act('road'));assert.equal(a.section.owner,a);act('issue');assert.ok(act('issue'));
  act('later');assert.ok(act('signal'));act('earlier');
  a.here.closed=true;assert.ok(act('signal'));a.here.closed=false;
  a.noPower=true;assert.ok(act('signal'));a.noPower=false;
  act('signal');assert.ok(n.green(0,0,1));advance(n,2);
  assert.ok(act('cancel'));assert.ok(act('return'));assert.equal(a.phase,'running');
  act('wire');advance(n,48);assert.equal(a.phase,'arrived');assert.equal(a.lane,1);
  assert.ok(act('return'));mend();act('return');assert.equal(n.sections[0].owner,null);
  assert.equal(n.journal[0].text,'Прибыл полностью · A сдан');
}
{
  const n=fresh(),[a,b]=n.trains;
  // Delay the westbound train at Dieppe. The meeting moves one station east.
  advance(n,79);n.action(b,'hold');advance(n,135);
  assert.ok(a.at&&b.at&&a.index===3&&b.index===3&&n.crossings===1);
  n.action(b,'hold');advance(n,460);assert.ok(b.visits>=8&&a.visits>=8&&n.crossings>=2);
}
{
  const n=fresh(),[a,b]=n.trains;
  advance(n,9);
  // Opposing staff request for the same section must fail on *either* path.
  b.index=1;b.at=true;b.x=b.here.x;b.dir=-1;b.lane=1;b.nextLane=0;
  b.section.owner=null;b.section=null;b.phase='idle';b.manual=true;
  assert.match(n.action(b,'call'),/занят/);assert.equal(n.sections[0].owner,a);
  advance(n,50);assert.equal(a.index,1);assert.equal(b.index,1);
  assert.equal(n.action(b,'call'),'');
}
console.log('PASS NORD · both timetables, four crossings, delayed meet, telegraph, movements, token exclusion and return');

// Reproducible service interruptions. Reuse the clearance and ownership
// assertions at every step, then allow both trains time to recover.
for(let seed=1;seed<=20;seed++){
  const n=fresh(),[a,b]=n.trains;
  let rng=seed;
  const rand=()=>((rng=1664525*rng+1013904223>>>0)/4294967296);
  for(let i=0;i<150;i++){
    const d=rand()<.5?a:b;
    if(d.at)n.action(d,rand()<.4?'hold':rand()<.5?'later':'earlier');
    if(rand()<.15){
      const keys=n.block(d).cut?['inspect','isolate','splice','isolate']:['wire'];
      for(const key of keys)assert.equal(n.station(d,key,d.index),'');
    }
    advance(n,6);
  }
  a.hold=b.hold=false;
  for(const s of n.sections)s.cut=false;
  const visits=n.trains.map(t=>t.visits);
  advance(n,700);
  n.trains.forEach((t,i)=>assert.ok(t.visits-visits[i]>=7,'failed recovery for seed '+seed));
}
console.log('PASS 20 seeded fault sequences · 640000 steps · lateral clearance and resumption');
