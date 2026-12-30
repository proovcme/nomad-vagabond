import assert from 'node:assert/strict';
import {setup} from './sortie_fixture.mjs';
import {advanceRound,strike} from '../src/sim/gunnery.js';
import {approach,along,strip,touchdown} from '../src/guard/strip.js';

assert.equal(setup(0,true).s.active,false);
for(const dt of [.016,.05,.115,.2]){
  const {s,a,wave,life}=setup(2,true),c=wave.combat;
  assert.equal(life.sites.boulogne.fuel,1);
  assert.equal(life.logistics.airfield.fuel,2);
  assert.ok(a.manual&&a.ground&&a.gear&&!a.speed);
  const until=check=>{while(!check()&&s.age<40&&!a.loss)s.step(dt);assert.ok(check(),a.loss||String(s.age))};
  s.command('gear');assert.ok(a.gear);
  a.controls.power=1;until(()=>a.speed>=37);
  a.controls.power=0;a.controls.pitch=1;until(()=>a.y>=106);
  a.release();s.command('gear');assert.ok(!a.ground&&!a.gear);
  until(()=>s.age>=25);assert.equal(c.shots,0);
  c.trigger=true;until(()=>c.down>0);
  assert.ok(c.hits>1&&c.shots>=c.hits&&c.ammo+c.shots===480);
  assert.ok(!wave.groups[0].outcome,'the wingman keeps attacking');
  until(()=>s.age>=32);c.trigger=false;
  s.command('return');s.command('controls');s.step(.3);
  assert.ok(c.returning&&c.leg);
  while(!(c.leg==='прямая'&&a.y<=43)&&s.age<200&&!a.loss)s.step(dt);
  assert.ok(!a.loss&&a.gear&&c.leg==='прямая');
  s.command('controls');a.controls.pitch=-.22;
  while(!a.ground&&s.age<230&&!a.loss)s.step(dt);
  assert.ok(a.manual&&a.ground&&!a.loss);
  a.controls.pitch=0;a.controls.power=-1;a.brake=true;s.step(9);
  assert.ok(a.landed&&!a.loss&&a.speed===0);
}
{
  const {s,a,wave}=setup(3,true),c=wave.combat;
  s.command('controls');
  while(!s.result&&s.age<320)s.step(.1);
  assert.ok(c.hits&&c.down&&c.incoming&&a.damage.hits);
  assert.ok(a.ground&&a.landed&&a.gear&&!a.loss&&a.speed===0);
  const {d,side}=approach(a,s.field);
  assert.ok(Math.abs(d)<strip.half&&Math.abs(side)<strip.width);
  assert.ok(s.result&&s.note.includes('стоянке'));
  s.step(28);assert.ok(!s.active&&!s.wave);
}
{
  const {s,a,wave}=setup(3,true),c=wave.combat;
  s.step(1);a.controls.power=1;s.step(20);
  assert.match(a.loss,/Выкат/);
  assert.equal(c.shots,0);
  const v={x:0,y:0,z:0,yaw:0};
  const through=(y,z)=>strike({x:-10,y,z},{x:22,y,z},v,v,false)?.part;
  assert.equal(through(.1,4),'мотор');
  assert.equal(through(1.7,0),'стрелок');
  assert.equal(through(.5,8),'крыло');assert.equal(through(0,20),undefined);
  const p={...v,time:0,vx:500,vy:0,vz:0,enemy:false};
  advanceRound(p,.05);assert.ok(p.x>0&&p.y<0&&p.vx<500);
}
{
  const {s,a,wave}=setup(3,true),c=wave.combat;
  s.step(.05);const b=c.planes[0],p=b.pose;
  // Forward blind sector, then the upper rear arc. A hit stops this gunner.
  const front=along({x:p.x,z:p.z,heading:s.field.heading},-120);
  Object.assign(a,front,{y:p.y+12});
  c.gunner(b,1,1);c.gunner(b,2,1);assert.equal(c.incoming,0);
  Object.assign(a,along({x:p.x,z:p.z,heading:s.field.heading},120));
  for(let t=3;t<6;t++)c.gunner(b,t,1);
  assert.ok(c.incoming>0);const n=c.incoming;
  c.impact(b,'стрелок',6);c.gunner(b,7,1);assert.equal(c.incoming,n);
  c.trigger=true;for(let i=0;i<130;i++)c.fire(i*.05,.05);
  assert.ok(c.jammed);const ammo=c.ammo;c.fire(6.6,.05);assert.equal(c.ammo,ammo);
  Object.assign(a,s.field,{gear:false,y:s.field.y+1});
  touchdown(a,s.field,{y:s.field.y+2});assert.match(a.loss,/без шасси/);
}
console.log('PASS manual takeoff and kill at four time steps, gunner arc, heat, damage, misses, overruns and recovery')

// A hit on one nacelle forces a withdrawal, not a kill. The other aircraft
// stays on the board under the same raid number and has to be stopped too.
for(const dt of [.025,.4,1.3]){
  const {s,wave,messages}=setup(2,true),c=wave.combat;
  const [lead,wing]=c.planes,g=wave.chosen;
  s.step(3);
  const old=g.fix;
  c.impact(lead,'мотор',s.age,1);c.impact(lead,'мотор',s.age,1);
  assert.equal(lead.damage.motor,1);
  assert.equal(c.down,0);assert.equal(c.diverted,0);
  for(let n=0;n<10/dt;n++)s.step(dt);
  assert.equal(c.leader(g),wing);assert.equal(wave.chosen,g);
  assert.ok(lead.exit.speed<g.speed&&lead.pose.y<g.y);
  assert.ok(g.fix&&g.fix.at>old.at&&g.actual.x===wing.pose.x);
  assert.ok(Math.abs(wing.pose.bank)>.01);
  assert.equal(c.diverted,1);assert.equal(c.down,0);
  assert.ok(messages.some(row=>row[3].includes('Ведомый')));
  c.impact(wing,'бак',s.age);s.step(3);
  assert.equal(g.outcome,'отбой');assert.notEqual(wave.chosen,g);
  assert.equal(c.diverted,2);assert.equal(c.down,0);
  assert.equal(g.goal.row.damage,0);
  c.impact(lead,'мотор',s.age,-1);
  assert.equal(c.diverted,1);assert.equal(c.down,1);
  assert.equal(wave.events.filter(e=>e.id===g.id&&e.body.startsWith('Отбой')).length,1);
}
{
  const {s,a,wave}=setup(2,true),c=wave.combat;
  const [lead,wing]=c.planes;
  s.step(.05);
  Object.assign(lead.pose,{x:0,y:110,z:0,yaw:Math.PI/2});
  Object.assign(wing.pose,{x:0,y:112,z:-60,yaw:Math.PI/2});
  Object.assign(a,{x:0,y:113,z:-145,speed:0,climb:0});
  lead.gunYaw=Math.PI;
  for(let t=0;t<3;t+=.05)c.gunner(lead,t,.05);
  assert.equal(c.incoming,0);
  wing.pose.x=50;
  for(let t=3;t<5;t+=.05)c.gunner(lead,t,.05);
  assert.ok(c.incoming>0);
}
console.log('PASS individual engines, breakaway and replot, outward weave, masked turret, diversion versus loss')

{
  const v={x:0,y:0,z:0,yaw:0};
  const through=(y,z,pose)=>strike({x:-10,y,z},{x:22,y,z},v,pose,false);
  const bank={...v,bank:Math.PI/2};
  assert.equal(through(-4,.1,bank)?.side,1);
  assert.equal(through(4,.1,bank)?.side,-1);
  assert.equal(through(-4,.1,v),null);
  const pitched={...v,pitch:Math.PI/2};
  assert.equal(through(5,-4,pitched)?.part,'мотор');
  for(const night of [true,false]){
    const {s,life}=setup(0,true);
    life.grid.nightTest=night;
    life.grid.command=k=>assert.notEqual(k,'night');
    life.sites.boulogne.fuel=1;s.command('sortie');
    assert.ok(s.wave?.combat);assert.equal(life.grid.nightTest,night);
    s.step(240);assert.ok(!s.active);assert.equal(life.grid.nightTest,night);
  }
}
console.log('PASS banked and pitched nacelles, time of day persists through combat and handover')
{
  const {s,a,wave}=setup(2,true),c=wave.combat;
  // A damaged crew breaks off. A human pilot retains the choice, even
  // with the same damage and the same number of attackers still inbound.
  Object.assign(a,{ground:false,airborne:true,speed:64,y:131});
  c.impact(a,'крыло',1);c.impact(a,'крыло',2);
  assert.ok(a.manual&&!c.returning&&!a.loss);
  s.command('controls');c.impact(a,'корпус',3);
  assert.ok(!a.manual&&c.returning&&!a.loss&&wave.open.length&&c.down===0);
  s.command('return');assert.equal(c.returning,false);
}
console.log('PASS damaged crew recall and manual pilot authority')
