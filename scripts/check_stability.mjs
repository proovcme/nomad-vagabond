import assert from 'node:assert/strict';
import {TrimStation,distribute,travel} from '../src/sim/trim.js';
import {RailAirspace} from '../src/rail/airspace.js';
import {stability,weigh} from '../src/rail/stability.js';
import {Mooring} from '../src/rail/drift.js';
import {Service} from '../src/rail/dispatch.js';
const close=(a,b,tol=1e-6)=>assert.ok(Math.abs(a-b)<tol,a+' vs '+b);
const a=new TrimStation(),b=new TrimStation();
distribute(a,b,.25,160);
close(a.tons,120);close(b.tons,40);
const tank={diesel:100};
const settle=(s,seconds=16,power=true)=>{for(let i=0;i<seconds*30;i++)s.step(1/30,power,tank)};
settle(a);settle(b);
assert.ok(a.z<b.z&&a.force>b.force&&a.flow>b.flow&&a.ram>b.ram);
close(a.level,0,.001);close(100-tank.diesel,[...a.drives,...b.drives].reduce((n,d)=>n+d.used,0));
a.jack(.05);settle(a);close(a.level,.05,.001);
const before=a.ram;a.jack(.1);settle(a,6,false);close(a.ram,before);
assert.equal(a.draw,0);assert.ok(a.reason);
a.auto=true;settle(a);assert.ok(!a.reason);
a.drives[1].running=false;settle(a);
assert.ok(a.force<921&&a.drives[1].rpm<.01);
tank.diesel=0;settle(a);assert.ok(a.force<.1&&a.capacity<120);
const moor=new Mooring(.4),taut=new Mooring(.4);
for(const m of [moor,taut])m.load({x:8,y:0,z:4},42);
for(let i=0;i<900;i++){moor.step(.04);taut.step(.04,.9)}
assert.ok(Math.abs(moor.d[0])>Math.abs(taut.d[0]));close(moor.d[1],taut.d[1]);

const stops=Array.from({length:5},(_,i)=>({name:'S'+i,x:1000*i}));
const d=new Service(stops,{passenger:true});d.riders=40;
const wagon={station:0,tare:8,qty:2,kind:'ore'};
const ferry={locked:true,ends:[3100,3900],carried:null,port:0};
const north={trains:[d],freights:[],goods:{wagons:[wagon]},stops,ferry};
let live=true;const calls=[];
const chain={life:{press:{wagon:0,drive:{x:0}},grid:{power:()=>live},sim:{report:(...args)=>calls.push(args)}},
  north,depot:{store:{diesel:200}},trials:[],holds:{},traction:{train:{length:100,x:0,riders:0},
  oil:{length:100,x:0,cargo:{diesel:0,petrol:0},fuel:0}}};
const ore={length:100,from:0,to:100,line:{rotation:{y:0}},run:30};
const s=stability(chain,[],[],ore),p=s.posts;
const run=(drift=0)=>s.step(.04,[drift,0,0]);
const sum=()=>{weigh(chain,[],[],ore,p);return p.reduce((n,q)=>n+q.tons,0)};
const total=sum();close(p[0].tons,60.2);
d.at=false;d.x=500;close(sum(),total);close(p[1].tons,21.1);
d.index=3;d.x=3100;ferry.carried=d;close(sum(),total);
ferry.locked=false;close(sum(),total-42.2);
ferry.port=1;ferry.locked=true;close(sum(),total);close(p[4].tons,42.2);
ferry.carried=null;d.at=true;
run(travel*.86);assert.equal(d.pathLimit,5);
run(travel+1);assert.ok(d.pathFault);assert.equal(chain.traction.train.pathLimit,0);
run();assert.ok(!d.pathFault);s.command('isolate');run();
assert.ok(d.pathFault);assert.equal(calls.at(-1).at(-1),'balance-3');
s.command('isolate');run();assert.ok(!d.pathFault);
live=false;run();assert.equal(s.draw,0);assert.ok(chain.life.press.pathFault);
live=true;run();assert.ok(!d.pathFault);
const air=new RailAirspace();
air.reserve(-500,100,0,500,110,0);
for(const id of ['supply','airship','akron','dreadnought']){
  let prev=0;
  for(let z=-700;z<=700;z+=3){
    const p={x:0,y:52,z};
    const delta=air.guide(p,Math.PI/2,id);
    if(Math.abs(z)<60)assert.ok(p.y>=134);
    if(Math.abs(z)>660)assert.equal(delta,0);
    assert.ok(Math.abs(delta-prev)<6);prev=delta;
  }
}
const bow={x:0,y:60,z:240};
air.guide(bow,Math.PI/2,'akron');assert.ok(bow.y>=158);
console.log('PASS load transfer, locked/unlocked ferry, sidings, trim, fuel, isolation, joint limits, mooring and hull clearance');
