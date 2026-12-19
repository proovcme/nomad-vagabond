import assert from 'node:assert/strict';
import {Tow,Asymmetric,Plate,PostFlight} from '../src/park/operations.js';

for(const hz of [10,24,30,60,120,144]){
  const operate=(run,steps)=>{
    run.started=true;
    for(const [command,duration=0] of steps){
      run.command(command);
      for(let i=0;i<Math.round(duration*hz);i++)run.advance(1/hz);
    }
    return run;
  };
  const pass=[['back',5.5],['stop',1],['pass']];
  const tow=operate(new Tow(),pass);
  assert.ok(tow.attached&&tow.slack>1.5);
  tow.advance(0);assert.equal(tow.tension,0);
  operate(tow,[['heave',3],['hold'],['ahead',17.5],['stop',3],['secure']]);
  assert.ok(tow.done&&tow.peak>1.3&&tow.peak<22,tow.status);
  const shock=operate(new Tow(),[...pass,['full',4]]);
  assert.ok(shock.peak===22&&shock.paid>0);
  const bad=operate(new Tow(),[['pass'],['back',5.5],['pass']]);
  assert.ok(!bad.attached);
  const straight=operate(new Asymmetric(),[['cut'],['port'],['port'],['ahead',14.2],['stop',2.4]]);
  assert.ok(straight.done&&Math.abs(straight.z)<.01);
  const lost=operate(new Asymmetric(),[['cut'],['ahead',15]]);
  assert.ok(lost.failure&&!lost.done);
  assert.equal(operate(new Asymmetric(),[['ahead',2]]).x,0);
  const crane=operate(new Plate(),[['right',1],['sling'],['right',1]]);
  assert.equal(crane.hoist.x,-2);
  operate(crane,[['up',2.3],['stop',1],['right',3.3],['stop',2],['down',6],['unhook']]);
  assert.ok(crane.done&&crane.hoist.landed);
  const start=[['send',7.4],['rotate',6],['down',1]];
  const flight=operate(new PostFlight(),[...start,['hook',60],['mail',3]]);
  assert.ok(flight.done&&flight.bag===1&&flight.v===0&&flight.wire);
  const missed=operate(new PostFlight(),[...start,['mail',60]]);
  assert.ok(missed.failure&&!missed.done);
  const abort=operate(new PostFlight(),[['send',1],['rotate',11]]);
  assert.ok(abort.failure);
}
console.log('PASS towing, brake slip, asymmetric thrust, lifting, arresting gear and missed approaches at 10–144 Hz');
