import assert from 'node:assert/strict';
import {Midnight,endings} from '../src/midnight/run.js';
for(const end of Object.keys(endings)){
  const s=new Midnight();
  s.command(end);s.command('ring');s.command('clutch');s.step(2);
  assert(!s.route&&!s.clutch&&!s.signal&&s.checked);
  for(let i=0;i<8;i++)s.command('back');
  s.command('ring');s.command('forward');
  assert.equal(s.minute,17);assert(s.signal);
  for(let i=0;i<3;i++)s.command('slower');
  s.command('clutch');assert(!s.clutch);
  s.step(6);assert(s.ready);s.command('clutch');s.step(4);
  assert(Math.abs(s.capture-.5)<1e-6);
  s.command('faster');s.step(5);
  assert(!s.clutch&&!s.capture);s.command(end);assert(!s.route);
  s.command('slower');s.step(2);s.command('clutch');s.step(9);
  assert(s.docked);s.command(end);s.command('faster');s.step(9);
  assert(!s.arrived&&s.docked);s.command(end==='radio'?'hotel':'radio');s.step(10);
  assert(s.arrived&&s.route===end);
}
console.log('PASS Midnight clock, aborted capture and both mail runs');
