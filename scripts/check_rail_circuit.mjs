import assert from 'node:assert/strict';
import {patch} from '../src/rail/circuit.js';
import {NorthLine} from '../src/rail/block.js';
const fresh=()=>{
  const n=new NorthLine([86,570,1931,2757,3929].map((x,i)=>({x,name:String(i)})));
  const [d]=n.trains,b=n.block(d);
  n.action(d,'shift');
  const step=t=>{for(let i=0;i<Math.round(20*t);i++)n.step(.05)};
  const home=k=>n.station(d,k,d.index),far=k=>n.station(d,k,d.index+d.dir);
  const ok=(...keys)=>keys.forEach(k=>assert.equal(home(k),'',k));
  return {n,d,b,step,home,far,ok};
};
{
  const {n,d,b,step,home,far,ok}=fresh();
  assert.ok(home('crank'));ok('hook','crank');assert.ok(home('speak'));step(1.1);
  assert.equal(b.phone.connected,true);assert.ok(home('road'));assert.ok(far('issue'));
  assert.equal(far('tend'),'');assert.equal(far('road'),'');
  ok('speak');step(6);
  assert.equal(d.phase,'offered');assert.ok(home('accept'));assert.ok(far('accept'));assert.ok(far('bolt'));
  assert.equal(far('throw'),'');assert.equal(n.points[1][0],1);assert.equal(far('bolt'),'');
  assert.ok(far('road'));assert.equal(far('accept'),'');assert.equal(d.phase,'accepted');
  assert.ok(far('throw'));assert.ok(home('signal'));ok('issue');assert.ok(home('issue'));
  step(2);ok('signal');step(45);assert.equal(d.phase,'arrived');ok('return');
  assert.equal(b.owner,null);assert.equal(b.phone,null);
  assert.deepEqual(n.sounds.filter(e=>e.train===38).map(e=>e.code),['1','1','1','1 3-1','3-1','2','2-1']);
}
{
  const {n,d,b,step,home,ok}=fresh();
  ok('hook','crank','wire');step(2);assert.equal(b.phone,null);assert.ok(home('dot'));
  assert.ok(home('splice'));ok('inspect');assert.ok(home('splice'));ok('isolate');assert.ok(home('isolate'));
  ok('splice','isolate');
  const code=s=>{for(const c of s)ok(c===' '?'letter':c==='.'?'dot':'dash');ok('send')};
  code('... - --- .--.');assert.equal(d.hold,true);assert.equal(b.last,'СТОП');
  code('.... --- -..');assert.equal(d.hold,false);assert.equal(b.last,'ХОД');
  d.noPower=true;step(91);assert.equal(b.charge,0);assert.ok(home('hook'));d.noPower=false;step(31);
  assert.equal(b.charge,1);ok('call');step(5);assert.equal(d.phase,'accepted');
  ok('relay');assert.ok(home('issue'));ok('inspect','isolate','reset','isolate','issue','jam');
  assert.match(home('signal'),/крыло/);ok('inspect','free','signal');step(.1);assert.equal(d.at,false);
  assert.equal(n.block(d),b);assert.ok(home('cancel'));
}
{
  const {n,d,b,step,home,far,ok}=fresh();
  ok('wire');assert.ok(far('pilot'));ok('inspect','isolate');assert.ok(home('pilot'));
  assert.equal(far('pilot'),'');assert.equal(b.owner,d);assert.ok(far('pilot'));ok('issue');
  step(9);ok('signal');assert.equal(n.green(0,0,1),false);
  step(20);assert.ok(d.speed<=10&&d.speed>0);assert.equal(b.owner,d);assert.ok(home('return'));
  step(50);assert.equal(d.phase,'arrived');ok('return');assert.equal(b.owner,null);
  assert.equal(d.pilot,false);assert.equal(b.cut,true);
}
{
  const {n,d,step,ok}=fresh();
  patch(n,d,0);step(1.2);assert.match(n.extension.reply,/38/);
  ok('wire');step(.1);assert.match(n.extension.reply,/Обрыв/);
  patch(n,d,3);step(1.2);assert.match(n.extension.reply,/свободна/);
  patch(n,d,3);assert.equal(n.extension,null);
}
console.log('PASS paired operators, bell codes, call interruption, keying, battery, turnout, lock, semaphore and pilot order');
