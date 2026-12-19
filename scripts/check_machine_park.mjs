import assert from 'node:assert/strict';
import {PortLedger} from '../src/portLedger.js';
import {ChannelLife} from '../src/channelLife.js';
import {pumpPose,arm,headRadius,crankX,crankY,throwRadius,pitman,ferryDrive} from '../src/machineMotion.js';
import {MachineOrders} from '../src/machineOrders.js';

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8);
let bottom=10,top=0;
for(let n=0;n<=3600;n++){
  const p=pumpPose(n*Math.PI/1800);
  close(Math.hypot(p.x-crankX,p.y-crankY),throwRadius);
  close(p.x-pitman*Math.sin(p.link),arm*Math.cos(p.angle));
  close(p.y+pitman*Math.cos(p.link),arm*Math.sin(p.angle));
  close(p.height+p.angle*headRadius,4.16);
  bottom=Math.min(p.height,bottom);top=Math.max(p.height,top);
}
assert.ok(bottom>2.3&&top>5.5&&top<6.45);
assert.equal(ferryDrive(0,true,true,22).thrust,0);
assert.equal(ferryDrive(.1,true,false,4).thrust,0);
assert.ok(ferryDrive(.5,true,false,18).rpm>ferryDrive(.5,false,false,18).rpm);
const life=new ChannelLife(new PortLedger(),0);
const {aval:f}=life;
const traffic={life,machineTimes:{mine:0,rig:0}};
const orders=new MachineOrders();
life.press={repaired:0,serialFinished:false};
f.rolled=1;f.toggleDeparture(life);orders.start('ferry');
const run=n=>{while(life.now<n){f.update(++life.now,life);orders.update(traffic,life.now)}};
run(40);assert.equal(f.hold,1);assert.equal(f.stock,0);assert.equal(f.sailing,false);
life.closed=()=>true;f.toggleDeparture(life);run(45);assert.equal(f.waiting,true);
life.closed=()=>false;run(46);assert.equal(f.sailing,true);assert.ok(!orders.jobs.ferry.done);
run(82);assert.ok(orders.jobs.ferry.done);run(120);assert.equal(f.delivered,1);assert.equal(f.hold,0);
const tick=t=>orders.update(traffic,t);
orders.start('mine');life.toggleMachine('mine');tick(120);tick(123);
life.toggleMachine('mine');tick(124);assert.equal(orders.jobs.mine.step,0);
life.toggleMachine('mine');tick(125);tick(130);assert.equal(orders.jobs.mine.step,1);
life.toggleMachine('mine');tick(131);assert.ok(!orders.jobs.mine.done);
traffic.machineTimes.mine=1.1;tick(132);assert.ok(orders.jobs.mine.done);
orders.start('rig');life.toggleMachine('rig');tick(133);
assert.equal(orders.jobs.rig.step,0);life.toggleMachine('rig');
traffic.machineTimes.rig=Math.PI*1.5/1.46;life.toggleMachine('rig');tick(134);
assert.equal(orders.jobs.rig.step,1);
life.toggleMachine('rig');traffic.machineTimes.rig+=4.4;tick(139);
assert.ok(orders.jobs.rig.done);
const pit=new ChannelLife(new PortLedger(),0);
for(const id of ['mine','rig'])pit.toggleMachine(id);
pit.update(24);
for(const id of ['mine','rig']){
  assert.equal(pit.sites[id].output,0);pit.toggleMachine(id);
}
pit.update(48);
for(const id of ['mine','rig'])assert.equal(pit.sites[id].output,1);
console.log({bottom,top,missions:Object.keys(orders.jobs)});
