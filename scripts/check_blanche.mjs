import assert from 'node:assert/strict';
import {PortLedger} from '../src/portLedger.js';
import {ChannelLife} from '../src/channelLife.js';
import {Street} from '../src/blanche/street.js';

function street(){
  const grid={on:true,power(id){assert.equal(id,'dover');return this.on}};
  return new Street({ledger:{spares:1},grid,event(){}});
}
for(const wind of [-22,-10,0,9,22]){
  const s=street();
  s.step(5,wind);s.command('fault');s.command('coast');s.step(18,wind);
  assert(s.tram>55&&s.angle<-.29&&s.safe===8&&!s.showOn);
  s.command('pin');assert(!s.clutch);
  s.command('call');s.command('call');s.command('hook');assert(!s.pull);
  assert.equal(s.life.ledger.spares,0);
  s.step(13,wind);s.command('hook');s.step(4,wind);
  const x=4*Math.round(s.balance/4);
  s.command('brake');
  for(let i=0;i<30&&s.target!==x;i++)s.command(s.target>x?'west':'east');
  s.step(32,wind);assert(s.ready,'not aligned at '+wind);
  s.command('pin');s.step(3,wind);s.life.grid.on=false;
  const repair=s.repair;s.step(30,wind);assert.equal(s.repair,repair);assert(!s.repairs);
  s.life.grid.on=true;s.step(17,wind);assert(s.showOn&&s.auto&&!s.damage&&s.repairs===1&&!s.tug);
  s.command('fault');s.command('call');assert(!s.bolt);
}
// The first coastal sailing can claim every spare before the rescue call.
const ledger=new PortLedger(),life=ledger.life=new ChannelLife(ledger,0);
const shift=new Street(life);
ledger.update(22);ledger.load(false,'shipCargo');
assert.equal(ledger.spares,0);
shift.command('fault');shift.command('call');assert(!shift.bolt);
ledger.update(54);
const ore=life.sites.dover.ore,flour=ledger.portFlour;
ledger.update(55);
assert.equal(life.sites.dover.ore,ore-1);assert.equal(ledger.portFlour,flour-1);
assert.equal(ledger.spares,2);
shift.command('call');assert(shift.bolt);assert.equal(ledger.spares,1);
assert.equal(ledger.shipCargo.lots,3);
const a=street(),b=street();
a.command('fault');b.command('fault');
a.step(10,4);
for(let i=0;i<300;i++)b.step(1/30,4);
assert(Math.abs(a.angle-b.angle)<1e-6);
a.life.grid.on=false;a.command('coast');a.step(16,3);assert(Math.abs(a.velocity)<.001);
console.log('PASS Blanche: roll, braking, trolley ballast, stores, blackout and relatch');
