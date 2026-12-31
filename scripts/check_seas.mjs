import assert from 'node:assert/strict';
import {Exchange} from '../src/seas/exchange.js';
import {inland} from '../src/seas/channel.js';
import {cross} from '../src/seas/passage.js';
import {position} from '../src/seas/convoys.js';
const copy=o=>JSON.parse(JSON.stringify(o));
const unbroken=new Exchange();
let sea=new Exchange();
const route=sea.state.routes[0];
sea.advance(7,true);
assert.equal(route.load.kind,'spares');
const before=sea.state.tyne.spares;
assert.equal(sea.ledger.spares+route.load.lots,3);
sea.advance(7,true);
assert.equal(sea.state.tyne.spares,before);
const nav={stamps:['wrecks'],signal:'light',x:-100,port:'Дувр',serviced:7,places:{channel:{stamps:['wrecks']}}};
const next=cross({sea:'channel'},nav);
assert(!next.x&&!next.port&&next.target==='tyne'&&next.sea==='north');
assert.equal(next.serviced,7);assert(!next.stamps.length);
assert.deepEqual(cross({sea:'north'},next).stamps,nav.stamps);
const points=new Map([['dover',{x:0,z:0,y:0}]]),remote=new Map([['tyne',{x:20,z:0,y:0}]]);
for(const elapsed of [0,47,48,96]){
 const here=position(route,'channel',points,route.depart+elapsed),there=position(route,'north',remote,route.depart+elapsed);
 assert(!!here!==!!there);assert.equal(!!here,elapsed<48);
}
sea.advance(103,true);
assert.equal(sea.state.tyne.spares,before-2);
assert.equal(sea.state.transfer.tyne.id,1);
assert.equal(sea.state.routes[0].to,'boulogne');
assert(sea.state.journal.some(t=>t.includes('квитанция № 1')));
const ledger=inland();
const line={ledger};
sea=new Exchange(copy(sea.record()),line);
assert.equal(line.freightClock,103);
assert.equal(line.lastClock,129);
sea.advance(118,true);
assert.equal(sea.state.tyne.spares,before);
assert(sea.state.transfer.tyne.unloaded);
for(let t=119;t<3600;t+=41){
 sea.advance(t,true);
 sea=new Exchange(copy(sea.record()));
 for(const [id,kinds] of Object.entries({tyne:['coal','spares'],esbjerg:['fish','flour'],dogger:['fish','flour'],helgoland:['coal'],dover:['fish'],boulogne:['coal']})){
  for(const kind of kinds)assert(sea.amount(id,kind)>=0&&sea.amount(id,kind)<=12);
 }
}
unbroken.advance(sea.state.now,true);
assert.deepEqual(copy(sea.record()),copy(unbroken.record()));
assert(sea.ledger.life.sites.dover.output>0&&sea.ledger.life.sites.boulogne.meals>0);
assert(sea.ledger.life.press.mined&&sea.ledger.life.atlantic.received&&sea.ledger.life.bunker.delivered);
assert(sea.state.mined&&sea.state.caught&&sea.state.received);
const player=new Exchange();
assert(player.trade('dover','buy'));assert(!player.trade('dover','buy'));
assert(!player.trade('boulogne','sell'));assert(player.trade('tyne','sell'));
assert(!player.trade('tyne','sell'));assert(player.state.cash>42);
console.log('PASS cross-sea cargo identity, transfer exactly once, five days of shipments with restarts and backhaul');
