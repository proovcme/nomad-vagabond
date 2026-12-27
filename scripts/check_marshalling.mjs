import assert from 'node:assert/strict';
import {setup} from './rail_fixture.mjs';
import {arcs} from '../src/rail/goodsStock.js';

// Sweep both throats and every vehicle reference, including the camera.
// An invalid transform for even one frame poisons subsequent camera targets.
for(const arc of arcs){
  for(let i=-24000;i<=24000;i++){
    const x=i/100;
    assert.ok(Math.abs(arc(x,0)-x)<1e-8);
    for(const offset of [-19,-11.4,-3.8,3.8,11.4,19]){
      const out=arc(x,offset);
      assert.ok(Number.isFinite(out)&&Math.sign(out-x)===Math.sign(offset));
      assert.ok(Math.abs(arc(out,-offset)-x)<1e-8);
    }
  }
}

{
  const {fleet:[g,,other],step}=setup();
  g.command('crew');other.command('crew');
  other.command('car-709');other.command('hose');other.command('test');
  step(1);
  assert.ok(other.pipe>4&&other.train.every(w=>w.pipe===0));
  step(60);
  assert.match(other.warning,/709/);assert.ok(!other.checked&&other.at&&!other.section);
  other.command('hose');other.command('test');step(.4);
  const [a,b]=other.train;assert.ok(a.pipe>b.pipe&&b.pipe>0);
  step(9);assert.ok(other.checked&&b.pipe>4.93&&b.cylinder<.16);
  step(5);assert.ok(!other.at&&b.slack>0);
}
{
  const {fleet:[g,,other],step}=setup();
  other.command('receive');assert.equal(other.destination,'III');
  step(125);
  assert.ok(other.at&&!other.section);assert.match(other.routeFault,/III.*71/);
  other.command('receive');assert.equal(other.destination,'IV');
  step(70);assert.ok(!other.at||other.index===1);
  step(10);assert.equal(other.index,1);assert.equal(other.track,'IV');
}
{
  const {fleet:[g,,other],step}=setup();
  g.command('crew');g.command('orders');g.command('car-705');g.command('join');
  other.command('crew');other.command('car-709');other.command('drop');
  assert.equal(other.pending,'drop');
  g.command('execute');step(1);g.command('execute');step(1);
  const p=g.yard;
  assert.ok(p.waiting&&p.steps[p.index].route);
  g.command('execute');assert.match(g.notice,/переведите/);assert.ok(p.waiting);
  g.command('points');g.command('execute');step(.5);
  g.command('power');step(.5);assert.ok(p.drive.v>3);
  g.command('points');assert.match(g.notice,/заперт/);
  g.command('brake');step(.5);assert.equal(p.drive.v,0);
  const x=p.drive.d;step(1);assert.equal(p.drive.d,x);
  g.command('power');g.command('orders');step(20);
  assert.equal(g.train[0].id,705);assert.ok(!g.yard);
}
{
  const {fleet:[g,,other],step}=setup();
  g.command('crew');other.command('crew');
  function finish(t){
    for(let i=0;i<600&&(t.task||t.pending);i++)step(.5);
    assert.ok(!t.task&&!t.pending);
  }
  function job(t,id,k,first=false){
    t.command('car-'+id);if(first)t.command('position');
    t.command(k);assert.equal(t.task?.key,k,t.status);finish(t);
  }
  job(g,705,'join');job(g,701,'join',true);job(g,706,'join');
  assert.deepEqual(g.train.map(w=>w.id),[701,705,706]);
  job(g,705,'move',true);assert.deepEqual(g.train.map(w=>w.id),[705,701,706]);
  job(g,701,'load');
  const w=g.train[1],lot=w.lot;
  assert.equal(w.qty,2);g.command('drop');assert.equal(g.task.w,w);
  other.command('car-709');other.command('drop');assert.equal(other.pending,'drop');
  finish(g);finish(other);assert.ok(g.parked.includes(w));assert.deepEqual(g.train.map(w=>w.id),[705,706]);
  job(other,701,'join',true);
  assert.equal(other.train[0],w);assert.equal(w.lot,lot);assert.equal(w.to,4);
  assert.equal(w.qty,2);assert.ok(!g.checked&&!other.checked);
  other.command('test');finish(other);step(8);assert.ok(!other.at);
  other.command('drop');assert.ok(other.notice);
}
{
  const {fleet:[a,,b],step,line,order}=setup();
  b.command('priority');step(56);
  assert.equal(line.sections[0].owner,b);assert.ok(a.at);assert.equal(order[0],75);
  assert.match(a.status,/75/);assert.equal(line.sections[0].priority,null);
  step(85);assert.ok(!a.at);
}
{
  const {fleet,step,meets,turned,line,order}=setup();
  step(7200);assert.equal(order[0],71);
  assert.equal(turned.size,6);assert.ok(meets.has(2));
  assert.ok(fleet.every(t=>t.visits>=30&&Object.values(t.delivered).some(n=>n>0)));
  assert.ok(line.trains.every(t=>t.visits>=94));
  console.log('Calls', [...line.trains,...fleet].map(t=>[t.number,t.visits]),'runarounds', [...turned], 'meets', [...meets]);
}
console.log('PASS NORD marshalling, loaded handoff, ladder reservation, block priority, two terminals and 10 days of traffic');
