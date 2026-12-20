import assert from 'node:assert/strict';
import {EastLine} from '../src/park/eastLine.js';
import {eastCards} from '../src/content/eastRecords.js';
const run=(s,t,w=8)=>s.update(t,w,()=>{});
const a=new EastLine();
a.toggle('cable');run(a,62);
assert.equal(a.height,36);assert(a.cargo);assert.equal(a.cars,1);
a.toggle('cable');run(a,1);assert(!a.cargo&&a.hook);
a.toggle('cable');run(a,60);assert(a.cargo&&a.hook);assert.equal(a.height,36);
a.toggle('cable');run(a,63);assert(a.cars>=3);
const b=new EastLine();
b.toggle('pickup');b.toggle('westfalen');run(b,8);
assert.equal(b.wal,13);assert.equal(b.launched,0);assert.equal(b.letters,0);
b.toggle('pickup');run(b,29);assert.equal(b.letters,1);assert.equal(b.received,0);
run(b,7);assert.equal(b.received,1);
b.toggle('westfalen');run(b,3);assert.equal(b.loaded,1);
b.toggle('westfalen');run(b,41);assert.equal(b.wal,13);
const c=new EastLine();
c.toggle('turbine');c.toggle('gas');run(c,180);
assert.equal(c.cars,2);assert.equal(c.battery,0);assert.equal(c.alt,160);
c.toggle('gas');c.toggle('aerostat');run(c,65);assert(c.cars>=4);assert.equal(c.alt,0);
for(const dt of [.05,.27,1.6]){
  const s=new EastLine();let high=0;
  for(let i=0;i<230/dt;i++){
    run(s,dt);
    high=Math.max(high,s.signal);
    assert(s.loaded<=s.received&&s.received<=s.letters&&s.letters<=s.cars+1);
    assert(s.batches>=0&&s.gas>=0&&s.battery>=0&&s.height<=36&&s.height>=0);
  }
  assert(s.cars>=6&&s.loaded>=5&&high>.2);
  const paused=JSON.stringify(s);run(s,0);assert.equal(JSON.stringify(s),paused);
}
assert.equal(eastCards.length,10);
for(const card of eastCards)assert(card.links.length===3&&card.url.startsWith('https://'));
console.log('PASS East pier · interlocks, energy, production, pilot, pickup, launch and mail');
