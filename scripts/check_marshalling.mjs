import assert from 'node:assert/strict';
import {NorthLine} from '../src/rail/block.js';
import {Siding} from '../src/rail/dispatch.js';
import {goodsFleet} from '../src/rail/goods.js';
import {Logistics} from '../src/rail/logistics.js';

import {arcs} from '../src/rail/goodsStock.js';

// Sweep both throats and every vehicle reference, including the camera.
// An invalid transform for even one frame poisons subsequent camera targets.
for(const arc of arcs){
  for(let i=-11000;i<=11000;i++){
    const x=i/100;
    assert.ok(Math.abs(arc(x,0)-x)<1e-8);
    for(const offset of [-19,-11.4,-3.8,3.8,11.4,19]){
      const out=arc(x,offset);
      assert.ok(Number.isFinite(out)&&Math.sign(out-x)===Math.sign(offset));
      assert.ok(Math.abs(arc(out,-offset)-x)<1e-8);
    }
  }
}

function setup(){
  const line=new NorthLine([86,570,1931,2757,3929].map((x,i)=>({x,name:String(i),mail:0})));
  const life={now:0,press:{stock:2,pit:6},victuals:{wine:{cellar:4,pier:1}},renewal:{voyage:{wood:0}}};
  const c=new Logistics(life),yards=[{r:new Siding()},{r:new Siding()}];
  const forts=line.stops.map(station=>({root:{name:'fort'},station,waiting:0}));
  c.attach(line.stops,forts,{},[],yards);
  for(const f of forts)f.reserve=1;
  c.line[4].parts=2;
  const [g]=goodsFleet(line,c);
  const timber=c.timberTotal;
  const fleet=line.freights,all=[...line.trains,...fleet];
  const aboard=kind=>g.wagons.reduce((t,w)=>t+(w.kind===kind?w.qty:0),0);
  const turned=new Set(),meets=new Set(),order=[];
  function step(seconds){
    for(let i=0;i<Math.round(20*seconds);i++){
      const before=fleet.map(t=>t.side);
      const old=fleet.map(t=>t.at);
      const last=fleet.map(t=>t.train.slice());
      line.step(.05);life.now=line.now;
      for(const {r} of yards)r.step(.05);
      for(const t of all){
        if(!t.at)assert.equal(line.block(t).owner,t);
        if(t.section)assert.equal(t.section.owner,t);
      }
      const occupied=new Set();
      for(const t of fleet){
        assert.ok(t.count<=4);
        if(old[t.slot]&&!t.at)order.push(t.number);
        if(t.task||t.pending||t.turning)assert.ok(t.at&&!t.authority&&!t.checked);
        if(t.side!==before[t.slot]&&t.count){
          assert.ok(t.index===0||t.index===4);
          assert.deepEqual(t.train,[...last[t.slot]].reverse());
          turned.add(t.number);
        }
        if(!t.at)assert.equal(t.side,t.dir);
        if(t.task?.w){assert.ok(!occupied.has(t.index));occupied.add(t.index)}
        if(t.at&&fleet.some(o=>o!==t&&o.at&&o.index===t.index&&o.dir!==t.dir))meets.add(t.index);
      }
      const stands=new Set();
      for(const w of g.wagons){
        const trains=fleet.filter(t=>t.train.includes(w));
        assert.equal(trains.length+Number(w.station!=null),1);
        if(w.station!=null){
          const key=w.station+'-'+w.stand;
          assert.ok(w.stand>=0&&w.stand<5&&!stands.has(key));stands.add(key);
        }
      }
      const ore=yards[1].r;
      assert.equal(c.timberTotal,timber);
      assert.equal(life.press.stock+life.press.pit+ore.ready+ore.pending+aboard('ore'),8);
      assert.equal(life.victuals.wine.cellar+life.victuals.wine.pier+aboard('wine'),5);
      assert.equal(c.line[0].parts+c.line[4].parts+aboard('parts'),4);
      assert.equal(c.rations.food+c.mess.food+forts.reduce((n,f)=>n+f.reserve,0)+aboard('food'),12);
    }
  }
  return {line,fleet,step,order,meets,turned};
}
{
  const {fleet:[g,,other],step}=setup();
  g.command('crew');other.command('crew');
  function job(t,id,k,first=false){
    t.command('car-'+id);if(first)t.command('position');
    t.command(k);assert.equal(t.task?.key,k,t.status);step(7);
  }
  job(g,705,'join');job(g,701,'join',true);job(g,706,'join');
  assert.deepEqual(g.train.map(w=>w.id),[701,705,706]);
  job(g,705,'move',true);assert.deepEqual(g.train.map(w=>w.id),[705,701,706]);
  job(g,701,'load');
  const w=g.train[1],lot=w.lot;
  assert.equal(w.qty,2);g.command('drop');assert.equal(g.task.w,w);
  other.command('car-709');other.command('drop');assert.equal(other.pending,'drop');
  step(14);assert.ok(g.parked.includes(w));assert.deepEqual(g.train.map(w=>w.id),[705,706]);
  job(other,701,'join',true);
  assert.equal(other.train[0],w);assert.equal(w.lot,lot);assert.equal(w.to,4);
  assert.equal(w.qty,2);assert.ok(!g.checked&&!other.checked);
  other.command('test');step(4);assert.ok(!other.at);
  other.command('drop');assert.ok(other.notice);
}
{
  const {fleet:[a,,b],step,line,order}=setup();
  b.command('priority');step(56);
  assert.equal(line.sections[0].owner,b);assert.ok(a.at);assert.equal(order[0],75);
  assert.match(a.status,/75/);assert.equal(line.sections[0].priority,null);
  step(60);assert.ok(!a.at);
}
{
  const {fleet,step,meets,turned,line,order}=setup();
  step(7200);assert.equal(order[0],71);
  assert.equal(turned.size,6);assert.ok(meets.has(2));
  assert.ok(fleet.every(t=>t.visits>=30&&Object.values(t.delivered).some(n=>n>0)));
  assert.ok(line.trains.every(t=>t.visits>=94));
  console.log('Calls', [...line.trains,...fleet].map(t=>[t.number,t.visits]),'runarounds', [...turned], 'meets', [...meets]);
}
console.log('PASS NORD marshalling, loaded handoff, crane queue, block priority, two terminals and 10 days of traffic');
