import assert from 'node:assert/strict';
import {PowerGrid} from '../src/power.js';
import {ChannelLife} from '../src/channelLife.js';
import {PortLedger} from '../src/portLedger.js';
import {Laboratory,Teleautomaton,bands} from '../src/tesla/plant.js';

const ledger=new PortLedger(),life=ledger.life=new ChannelLife(ledger,0);
const net=life.grid=new PowerGrid(life,()=>({speed:9,storm:0}));
const lab=life.tesla=new Laboratory(life),cmd=k=>lab.command(k);
const step=(n=1)=>{
  for(let i=0;i<n;i++){
    net.solve(++life.now);lab.frame(1,0);
    const z=net.balance;
    assert.equal(z.generated+z.battery,z.served+z.reserve);
    assert(lab.received<=lab.sent*.8);
  }
};
const stock=life.sites.rig.fuel;
cmd('contact');assert(!lab.air);
cmd('steam');assert.equal(life.sites.rig.fuel,stock-1);
net.command('isolate-rig');step(4);assert.equal(lab.car,1);assert(!lab.charge);
net.command('isolate-rig');step(6);assert(lab.cargo&&lab.car>0&&lab.car<1);
step(33);assert.equal(lab.charge,480);assert.equal(lab.car,1);
cmd('contact');step(5);assert(lab.trip&&!lab.air&&!lab.received);
step(10);cmd('plus');cmd('plus');cmd('contact');step();
assert.equal(net.balance.wireless,24);assert.equal(net.byId.dover.wireless,24);
const sent=lab.sent;net.solve(life.now,false);assert.equal(lab.sent,sent);
cmd('next');lab.dial=bands[1];net.byId.mine.lock=2;step();assert.equal(net.balance.wireless,0);
step();assert.equal(net.byId.mine.wireless,24);
lab.boat.lamps.fill(10);step();assert.equal(net.balance.wireless,32);
step(20);assert(!lab.air&&!lab.boat.relay&&!net.balance.wireless);
lab.fuel=0;life.sites.rig.fuel=1;cmd('steam');assert(!lab.cargo);
for(const wind of [-20,0,20]){
  const a=new Teleautomaton();a.command('pilot');
  for(let i=0;i<650;i++)a.step(.04,wind);
  assert(a.relay);
  a.command('stop');a.step(.02,wind);assert(a.gas&&!a.auto);
  for(let i=0;i<10;i++)a.step(.04,wind);
  assert.equal(a.gas,0);
}
cmd('motor');step(4);assert(lab.stand.vertical>599);
for(let i=0;i<6;i++)cmd('noseDown');
step(8);assert(lab.stand.horizontal>599&&Math.abs(lab.stand.seat)<.1);
console.log('PASS Tesla: suspended fuel delivery, grid conservation, protection, radio, static thrust');
