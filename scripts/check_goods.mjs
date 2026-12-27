import assert from 'node:assert/strict';
import {NorthLine} from '../src/rail/block.js';
import {Service,Siding} from '../src/rail/dispatch.js';
import {Goods,feederOrder} from '../src/rail/goods.js';
import {Logistics} from '../src/rail/logistics.js';

function setup(full=false,compare=false){
  const line=new NorthLine([86,570,1931,2757,3929].map((x,i)=>({x,name:String(i),mail:0})));
  const reference=compare?new NorthLine(line.stops):null;
  const life={now:0,press:{stock:2,pit:6},victuals:{wine:{cellar:4,pier:1}},renewal:{voyage:{wood:0}}};
  const c=new Logistics(life),yards=[{r:new Siding()},{r:new Siding()}];
  const forts=line.stops.map(station=>({root:{name:'fort'},station,waiting:0}));
  c.attach(line.stops,forts,{},[],yards);
  for(const f of forts)f.reserve=1;
  c.line[4].parts=2;if(full)c.line[4].wood=8;
  const g=new Goods(line,c);g.connectYards();
  const timber=c.timberTotal;
  function step(seconds){
    for(let i=0;i<Math.round(seconds*20);i++){
      line.step(.05);life.now=line.now;
      if(reference){
        reference.step(.05);
        for(let i=0;i<2;i++)assert.equal(line.trains[i].x,reference.trains[i].x,'passenger conflict at '+line.now);
        assert.ok(g.delay<.1,'missed freight slot at '+line.now);
      }
      for(const {r} of yards)r.step(.05);
      const ore=yards[1].r;
      const aboard=key=>g.wagons.reduce((t,w)=>t+(w.kind===key?w.qty:0),0);
      assert.equal(c.timberTotal,timber);
      assert.equal(life.press.stock+life.press.pit+ore.ready+ore.pending+aboard('ore'),8);
      assert.equal(life.victuals.wine.cellar+life.victuals.wine.pier+aboard('wine'),5);
      assert.equal(c.line[0].parts+c.line[4].parts+aboard('parts'),4);
      assert.equal(c.rations.food+c.mess.food-2+forts.reduce((n,f)=>n+f.reserve,0)+aboard('food'),10);
      if(reference)assert.ok(g.wagons.filter(w=>!g.train.includes(w)).every(w=>!w.qty&&w.station===w.home));
      for(const t of [...line.trains,g]){
        if(!t.at){assert.ok(t.section&&t.section.owner===t);assert.equal(t.section.id,Math.min(t.index,t.index+t.dir))}
      }
    }
  }
  return {line,g,c,yards,step,life};
}
{
  const {line,g,step,yards,life}=setup(false,true);
  step(54);assert.ok(g.at&&g.checked);assert.equal(g.mass,65);
  step(76);assert.equal(g.count,2);assert.equal(g.wagons[1].qty,2);
  assert.ok(yards[0].r.shipped>=2);
  step(500);assert.equal(g.count,4);assert.equal(g.mass,120);
  assert.ok(g.wagons.every(w=>w.lot&&w.to===4&&w.qty===2));
  assert.equal(life.press.stock,2);assert.ok(line.crossings);
  step(220);assert.deepEqual(g.delivered,{wood:4,wine:2,ore:2,parts:0,food:0});
  assert.equal(g.number,72);assert.equal(life.press.stock,4);
  step(420);assert.equal(g.count,2);
  step(448);assert.equal(g.count,1);assert.equal(g.delivered.parts,2);assert.equal(g.delivered.food,5);
  step(5600);assert.ok(g.visits>=32&&line.trains.every(t=>t.visits>35));
}
{
  const {line,g,step,c,yards}=setup();
  g.command('crew');g.command('load');assert.ok(g.notice);
  g.command('join');step(1);g.noPower=true;step(5);assert.equal(g.count,0);
  g.noPower=false;step(16);assert.equal(g.count,1);g.command('load');step(4);
  assert.equal(c.line[0].wood,2);g.command('drop');step(17);assert.equal(g.count,0);assert.equal(g.parked[0].qty,2);
  g.command('join');step(17);assert.equal(g.train[0].qty,2);
  step(60);assert.ok(g.at&&!g.checked);
  line.sections[0].cut=true;g.command('test');step(8);assert.ok(g.at&&g.checked);
  line.sections[0].cut=false;g.command('hold');step(5);assert.ok(g.at);
  g.command('hold');step(3);assert.ok(!g.at);
  const jobs=g.docket.length;g.command('drop');step(1);assert.equal(g.docket.length,jobs);
  assert.equal(g.count,1);g.command('crew');step(300);assert.ok(g.visits>=2);
  assert.equal(yards[0].r.pending,0);
}
{
  const {g,c,step,yards}=setup(true);
  yards[0].r.command('hold');
  step(150);assert.equal(g.wagons[1].qty,0);assert.equal(c.line[1].wood,2);
  step(700);assert.equal(g.wagons[0].qty,2);assert.equal(g.delivered.wood,0);
  assert.equal(g.wagons[0].to,4);assert.equal(c.line[4].parts,2);
}
{
  const d=new Service([{x:0},{x:430}],{limit:11});feederOrder({d},0);
  let calls=0;d.onCall=()=>calls++;
  d.noPower=true;
  for(let i=0;i<200;i++)d.step(.05);
  assert.equal(calls,0);assert.ok(d.at);d.noPower=false;
  for(let i=0;i<20;i++)d.step(.05);
  assert.equal(calls,1);assert.ok(!d.at&&d.order.delay>=2);
}
console.log('PASS NORD goods · round trips, shunters, reservations, full stores, no phantom cargo, no premature departures');
