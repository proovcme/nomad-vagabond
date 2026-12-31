import assert from 'node:assert/strict';
import {Work,sites} from '../src/refit/work.js';
import {Boots} from '../src/refit/boots.js';
import {repairs,variants,readLog} from '../src/refit/voyages.js';
const routes={
 refit:[['hand','crank','crank','crank'],['radio']],
 signatures:[['cart','get','plus','plus','plus','cut'],['switch','get','plus','plus','plus','cut']],
 earlycall:[['light',...Array(5).fill('plus'),'fly'],['get','light','moor','stop']],
 sunforge:[['read','beam','join','join','join'],['read','rivets','get',...Array(6).fill('join')]],
 matches:[['get','low','high','stack','fit','fit','fit'],['get','low','high','seal','fit','fit','fit']],
 friday:[['get','plus','plus','mark','plus','plus','mark','minus','minus','minus','mark','open'],
 ['get','plus','plus','mark','plus','plus','mark','minus','minus','minus','mark','close']]
};
for(const hz of [20,60,120])for(const side of [0,1]){
 const log={},boots=new Boots();
 for(const id of repairs){
  let w=new Work(id,log);
  function wait(seconds){for(let i=0;i<seconds*hz;i++)w.step(1/hz)}
  function doWork(k){
   const {site}=w.task();
   assert(!w.act(k,false));
   boots.keys.add('KeyG');
   for(let i=0;i<hz*25&&!boots.near(site);i++){
    boots.step(1/hz,site,log);w.step(1/hz);
   }
   boots.keys.clear();boots.step(1/hz,site,log);
   assert(boots.near(site),id+' '+site+' '+JSON.stringify(boots));
   if(k==='mark')wait(3);
   if(k==='beam')while(w.azimuth!==30)w.step(.04);
   assert(w.act(k,true),id+' '+k+' '+JSON.stringify(w.task()));
  }
  for(const k of routes[id][side]){
   doWork(k);
   if(k==='get'||k==='case')w=new Work(id,log,JSON.parse(JSON.stringify(w.save())));
  }
  if(id==='refit'){
   for(const k of ['case','puller','fit','fit','fit','line','line','line','start','pump'])doWork(k);
   for(const k of ['pair0','pair1','pair2','release']){wait(4);doWork(k)}
   wait(16);
  }
  assert.equal(w.result,variants[id][side],id);
 }
 assert.deepEqual(readLog({getItem:()=>JSON.stringify(log)}),log);
}
const first=new Work('refit');
assert(first.findTool());assert(!first.findTool());
const loaded=new Work('refit',{},first.save());
loaded.act('radio',true);loaded.act('case',true);assert.equal(loaded.task().site,'shaft');
const w=new Work('earlycall',{refit:'hand'});
w.act('light',true);w.step(40);assert.equal(w.stage,1);assert(!w.act('fly',true));
const b=new Boots();b.x=0;b.z=5.5;b.move(0,1,{});assert(b.z<6);
console.log('PASS six chapters, both branches, stairs, pressure, thermal trip, distance lock and work in progress');
