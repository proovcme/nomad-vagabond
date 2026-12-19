import assert from 'node:assert/strict';
import {Run,marks,home,bearing,range,pulse,origin} from '../src/rescue/run.js';
import {ChannelAir} from '../src/channelAir.js';

const air=new ChannelAir([],{x:0,z:0},1,0,'AETHER-742');
air.frontOffset=-146;
const wind=(p,t)=>air.sample(air.point(origin[0]+p.x,origin[1]+p.z,origin[2]),t);
const flash=t=>pulse('-.-',t);
assert.deepEqual([.08,.88,1.12,1.41,1.79,2.4,3.8,4.85].map(flash),
  [true,true,false,true,false,true,false,true]);
for(const dt of [1/120,1/60,1/24,.1]){
  for(const port of [home,marks[2]]){
    const r=new Run(),a=r.tug,b=r.boat;
    const step=(goal,thrust,brake)=>{
      const turn=Math.min(1,Math.max(-1,bearing(a,goal)*2.1));
      r.advance(dt,turn,thrust,brake,wind(a,r.time),wind(b,r.time));
      assert.ok(range(a,b)>=17.999);
      if(r.phase==='tow')assert.ok(range(a,b)<50);
    };
    assert.equal(r.signal('.'),undefined);
    r.act();assert.equal(r.phase,'search');
    while(r.time<38&&(!r.near||r.speed>=.5)){
      step(b,1,range(a,b)<37);
    }
    assert.ok(r.near);
    for(const s of '---')r.signal(s);
    assert.equal(r.reply,'');assert.equal(r.phase,'search');
    for(const s of '.-.')r.signal(s);
    assert.equal(r.phase,'alongside');
    r.act();assert.equal(r.phase,'tow');
    for(let i=0;i<4/dt;i++)step(port,0,true);
    while(r.time<85&&!r.berth)step(port,1,range(a,port)<54);
    assert.equal(r.berth,port);
    r.act();assert.equal(r.result,port===home?'dock':'light');
    const end=JSON.stringify(r);
    step(port,1,false);
    assert.equal(JSON.stringify(r),end);
  }
}
console.log('Rescue signals, wrong reply, crosswind, tow at 10–120 Hz and both berths passed');
