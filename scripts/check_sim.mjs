import assert from 'node:assert/strict';
import {Simulation,desks,sheets} from '../src/sim/core.js';
import {TimberBook} from '../src/sim/timber.js';

let t=0;
const sim=new Simulation(()=>t,3);
const seen=[];
sim.subscribe(e=>{
  if(e.kind==='report')sim.emit({kind:'chronicle',text:e.body});
});
const stop=sim.subscribe(e=>seen.push(e.seq));
for(const desk of sheets){
  sim.report(desk,'rail','Дувр',desks[desk],'Проба');
  t++;
}
assert.deepEqual(seen,Array.from({length:seen.length},(_,i)=>i+1));
assert.equal(sim.since().length,sim.capacity);
assert.deepEqual(sim.since(sim.sequence-1).map(e=>e.kind),['chronicle']);
assert.throws(()=>{sim.since()[0].seq=42},TypeError);
assert.throws(()=>sim.report('absent','mine','A','B','C'),TypeError);
const seq=sim.sequence;
for(const invalid of [{kind:'unknown'},{kind:'order',stage:'bad',source:'station',text:'turn'},
  {kind:'movement',action:'lost',station:0,observed:2},{kind:'transfer',lot:'A',to:'B',qty:-1}]){
  assert.throws(()=>sim.emit(invalid),TypeError);
}
assert.throws(()=>sim.report('power','missing','A','B','C'),TypeError);
assert.equal(sim.sequence,seq);
stop();
const ledger=new TimberBook(sim),a={},b={},ship={},plant={};
const oak=ledger.add(a,3,'Ла-Аг'),pine=ledger.add(b,2,'Барфлёр');
ledger.pass(a,b,2,1,'Вагон 705',41);
ledger.pass(b,ship,3,1,'Репер');
assert.deepEqual(ledger.rows(ship).map(q=>[q.id,q.qty,q.waybill]),[[pine,2,null],[oak,1,41]]);
assert.equal(ledger.total(a)+ledger.total(b)+ledger.total(ship),5);
assert.throws(()=>ledger.debit(ship,4),RangeError);
assert.equal(ledger.total(ship),3);
ledger.pass(ship,plant,3,0,'Шпиндель');
for(const id of [1,2,3])ledger.issue(plant,id);
assert.deepEqual(ledger.products.get(3)[0].path,['Ла-Аг','Вагон 705','Репер','Шпиндель','Винт № 3']);
assert.equal(ledger.products.get(3)[0].waybill,41);
assert.equal(ledger.total(plant),0);
assert.ok(sim.sequence>seen.at(-1));
console.log('PASS ordered bounded events, unsubscribe, nested publication, split, merge, FIFO and receipt');
