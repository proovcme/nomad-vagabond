import assert from 'node:assert/strict';
import {Raid} from '../src/guard/raid.js';
import {Service} from '../src/rail/dispatch.js';
import {shadow,agrees} from '../src/sim/sight.js';
import {aerial,mirror} from '../src/guard/listening.js';
import {Mooring} from '../src/rail/drift.js';

function setup(){
  const messages=[];
  const life={now:1,grid:{nightTest:false,on:true,command(k){if(k==='night')this.nightTest=!this.nightTest},power(){return this.on},lines:[{},{}],trip(l){l.off=true}},
    logistics:{forts:[{},{},{reserve:4}],routes:[{key:'chalkCoastRail',d:new Service([{x:0},{x:500}])}],airfield:{fuel:4},coast:[{},{}]},
    event(){},meridian:{post(){}},sim:{disconnected:new Set(),report(...m){messages.push(m)}}};
  const s=new Raid(life),w=s.watch;
  w.islands.push({x:-103,y:17,z:1190,rx:14,ry:36,rz:26,yaw:0,name:'Страж'});
  s.command('nightRaid');
  return {s,w,life,messages};
}
const {s,w,life}=setup();
assert.ok(life.grid.nightTest);
s.step(2);
assert.ok(w.fix&&!w.reports.ear&&!w.sound&&!s.echo);
s.command('mergePlot');s.command('guide');assert.ok(!w.pilot&&!s.tracked);
s.command('scan');const hold=w.angle;
life.sim.disconnected.add('dover');s.step(12);
assert.ok(w.level>0&&w.delay>7&&!w.reports.ear&&!w.pair);
assert.equal(w.angle,hold);
for(let i=0;i<9;i++)s.command('hornLeft');
s.step(.3);assert.ok(w.level<.1);
s.command('focusEar');s.command('scan');
life.grid.on=false;s.step(4);assert.ok(!s.echo&&w.level>.23);
assert.equal(w.angle,hold);
assert.ok(!agrees({source:'chl',at:10,x:0,z:1000},{source:'ear',bearing:62,at:9},mirror,34));
{
  const {s,w}=setup();
  const rock=w.islands[0],p={x:120,y:36,z:2640},moor=new Mooring(.4);
  const x=rock.x;
  assert.equal(shadow(aerial,p,[rock]),rock.name);
  for(let i=0;i<500;i++){moor.load({x:18,y:0,z:0},i/20);moor.step(.05)}
  rock.x=x+moor.d[0];
  assert.equal(shadow(aerial,p,[rock]),'');
  assert.equal(shadow(aerial,{x:-190,y:32,z:700},[rock]),'');
  rock.x=x;
  w.angle=5;w.observe(2,p,.05,0);assert.ok(!w.fix);
  rock.x=x+moor.d[0];w.observe(2,p,.05,0);assert.equal(w.fix.at,2);
  s.step(5);
}
for(const dt of [.033,.45,1.43]){
  for(const mute of [false,true]){
    const {s,w,life,messages}=setup();
    let lost=false,restored=false,first=0;
    for(let i=0;i<Math.ceil(102/dt)&&!s.result;i++){
      life.now+=dt;s.step(dt,.1,3);
      if(!w.joined&&w.pair){
        s.command('mergePlot');s.command('guide');
        assert.ok(s.tracked&&s.alert&&s.branch.d.alarm&&w.pilot);
        assert.equal(life.logistics.airfield.fuel,3);
      }
      if(w.pilot?.calls&&!first){first=w.pilot.calls;if(mute)s.command('radioLink')}
      if(w.joined&&!w.fresh)lost=true;
      if(lost&&w.fresh)restored=true;
    }
    assert.ok(lost&&restored&&s.result&&!s.branch.d.alarm);
    assert.ok(messages.some(m=>m.at(-1)==='vectorDesk'));
    assert.equal(s.damage,mute);
    if(mute){assert.equal(w.pilot.calls,first);assert.ok(life.grid.lines[0].off&&s.repair)}
    else assert.equal(s.repelled,s.flight.length);
    s.step(28);assert.ok(!s.active&&!life.grid.nightTest&&!w.track&&!w.pilot);
  }
}
console.log('PASS CHL sweep, real drift shadow, late sound, wire, filter, interrupted radio vs interception and all clear');
{
  const {s,w,life}=setup();
  s.step(13);s.command('mergePlot');
  life.logistics.airfield.fuel=0;s.command('guide');assert.equal(w.pilot,null);
  life.logistics.airfield.fuel=1;s.command('guide');s.step(1.1);s.command('holdCourse');
  const course=w.pilot.order;
  s.command('port10');s.step(.3);assert.equal(w.pilot.order,course);
  s.step(.6);assert.equal(w.pilot.order,course-10);
  s.command('star10');s.command('radioLink');s.step(1);assert.equal(w.pilot.order,course-10);
  s.command('radioLink');s.command('star10');s.step(1);assert.equal(w.pilot.order,course);
  console.log('PASS fuel check, manual heading, propagation time, radio cutoff and recovery');
}
