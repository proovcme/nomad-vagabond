import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {Service,Siding,trackZ} from '../src/rail/dispatch.js';
globalThis.BABYLON=createRequire(import.meta.url)('../vendor/babylon.js');
const {alignment,placeTrain}=await import('../src/rail/line.js');
const {buildFort}=await import('../src/rail/forts.js');
const {trainPosition}=await import('../src/props/railwayTraffic.js');
import {FreightDrive} from '../src/freightDrive.js';

function advance(run,seconds){
  for(let n=0;n<Math.round(seconds*20);n++)run.step(.05);
}
const cars=new Siding(),mail=[];
cars.onMail=n=>mail.push(n);
cars.command('power');advance(cars,4);cars.command('join');assert.equal(cars.count,0);
advance(cars,18);assert.ok(cars.contact);
cars.command('join');cars.command('join');assert.equal(cars.count,2);
cars.command('points');assert.equal(cars.branch,0);
cars.command('reverse');advance(cars,24);assert.equal(cars.locked,false);
cars.command('points');assert.equal(cars.branch,1);
cars.command('splitAll');assert.equal(cars.count,2);
cars.command('hold');cars.command('power');advance(cars,2);assert.equal(cars.x,6);
cars.command('hold');cars.command('power');advance(cars,25);
assert.equal(trackZ(cars.x,cars.branch),6.6);
cars.command('split');assert.equal(cars.count,1);cars.command('splitAll');assert.deepEqual(mail,[1,1]);
cars.command('join');cars.command('join');cars.command('splitAll');assert.equal(cars.shipped,2);
cars.command('reverse');advance(cars,24);assert.ok(cars.cars.every(c=>c.x>=69&&c.branch===1));

const points=[[0,35,0],[420,57,51],[1690,49,305],[2580,53,407],[3290,31,1146]];
const path=alignment(['cotentinRail','seineRail','normandyRail','picardyRail'].map((name,i)=>({
  name,stations:points.slice(i,i+2).map(([x,y,z])=>({x,y,z}))
})));
const d=new Service(path.stations,{passenger:true,limit:28}),visited=[];
d.onBoard=i=>visited.push(i);
d.command('power');advance(d,5);assert.equal(d.x,d.here.x);
d.command('doors');advance(d,1);d.command('doors');assert.ok(d.open);
advance(d,3);d.command('power');advance(d,1);assert.equal(d.x,d.here.x);
d.command('doors');advance(d,1);d.here.closed=true;d.command('power');advance(d,2);assert.equal(d.x,d.here.x);
d.here.closed=false;d.command('power');advance(d,8);assert.ok(d.speed>6);
d.command('doors');assert.ok(!d.open);d.command('brake');advance(d,8);assert.equal(d.speed,0);
d.command('auto');d.target.closed=true;advance(d,70);assert.ok(d.at&&d.index===1&&d.blocked);
d.here.closed=false;advance(d,520);assert.deepEqual(visited.slice(0,9),[0,1,2,3,4,3,2,1,0]);
assert.ok(d.total>30);
for(const t of [0,3,21,34,35,39,43,69]){
  const local=new Service([{x:27},{x:132}]);local.take(t,0,30);
  assert.ok(Math.abs(local.x-trainPosition(t,0))<1e-6);
}
const p={trainTime:t=>t,half:35,wagon:0,loadOre(){},unloadOre(){}};
const freight=new FreightDrive(p,{phase:0,from:27,to:132,run:30,grade:0},0);
freight.command('hold');freight.command('power');freight.advanceTo(18);
assert.equal(freight.x,27);freight.command('hold');freight.advanceTo(21);assert.ok(freight.x>27);

const B=BABYLON,scene=new B.Scene(new B.NullEngine()),root=new B.TransformNode('station',scene);
new B.FreeCamera('test',B.Vector3.Zero(),scene);
const train=new B.TransformNode('train',scene);
for(const s of path.stations){
  placeTrain(train,path,s.x);assert.equal(train.position.y,s.py);
  assert.ok(Math.abs(train.rotation.z)<1e-7);
}
for(let i=0;i<6;i++){
  const f=buildFort(root,i,d.here);
  f.update(12,12,'fortcut',true,train.position);
  assert.equal(f.root.position.y>0,i===3||i===4);
  f.moored=true;f.update(60,72,'fortdesk',true,train.position);
  assert.equal(f.root.position.length(),0);
}
for(const n of scene.transformNodes)assert.ok(n.computeWorldMatrix(true).m.every(Number.isFinite),n.name);
for(const mesh of scene.meshes)assert.ok(mesh.getVerticesData('position').every(Number.isFinite),mesh.name);
console.log('PASS five stops both directions, doors, freight hold, shunting, mail, six forts and mooring');
