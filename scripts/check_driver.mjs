import assert from 'node:assert/strict';
import {NorthLine} from '../src/rail/block.js';
import {CabShift} from '../src/rail/drivePanel.js';

function setup(){
  const line=new NorthLine([86,570,1931,2757,3929].map((x,i)=>({x,name:String(i),mail:0})));
  const d=line.trains[0],driver=new CabShift(line,d);
  function run(t){
    for(let i=0;i<20*t;i++){line.step(.05);driver.step()}
  }
  return {line,d,driver,run};
}
{
 const {line,d,driver,run}=setup();
 run(12);
 assert.ok(d.at&&d.boarded&&!d.doors&&d.authority&&!d.auto);
 driver.handle('power');run(3);
 assert.ok(d.speed>2&&d.section.owner===d);
 const v=d.speed;driver.handle('coast');run(1);assert.ok(d.speed<v&&d.speed>0);
 driver.handle('brake');run(5);assert.equal(d.speed,0);
 driver.handle('power');run(43);assert.equal(d.index,1);
 run(10);assert.ok(d.at&&d.boarded&&!d.open&&!driver.pending);
 driver.handle('power');run(10);assert.ok(d.speed>0&&!d.at);
}
{
 const {d,driver,run}=setup();
 driver.handle('power');run(2);
 assert.ok(d.at&&d.doors&&!d.boarded&&driver.pending);
 run(4);assert.ok(d.at&&!d.doors&&d.boarded&&!d.authority);
 driver.handle('brake');run(5);assert.ok(d.at&&!driver.pending);
}
{
 const {line,d,driver,run}=setup();
 line.sections[0].cut=true;driver.handle('power');run(12);
 assert.ok(d.at&&!d.authority);assert.match(driver.hint,/Обрыв/);
 line.sections[0].cut=false;run(6);assert.ok(!d.at&&d.speed>0);
}
console.log('PASS cab departure, boarding, signal authority, stop, next station, cancellation and wire fault');
