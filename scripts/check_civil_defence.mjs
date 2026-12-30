import assert from 'node:assert/strict';
import {BunkerRun} from '../src/park/bunker.js';
import {RepairYard} from '../src/repairYard/state.js';
import {Response} from '../src/sim/response.js';
import {ChannelLife,tenderPosition} from '../src/channelLife.js';
import {NorthLine} from '../src/rail/block.js';
import {Waterworks} from '../src/watch/water.js';
import {CivilDefence} from '../src/civil/defence.js';
const pass=(r,n)=>{for(let i=0;i<n*10;i++)r.step(.1)};
const make=id=>({id,water:new Waterworks(id),wind:9,rain:0,stock:1,
  kit(){if(!this.stock)return false;this.stock--;return true}});
{
  const west=make('dover'),east=make('mine'),engine=new Response([west,east],()=>{});
  const site={id:'road',kind:'home',name:'test',area:west,people:24,close(v){this.closed=v}};
  const j=engine.warn(site);
  pass(engine,18);
  assert.equal(j.sheltered,24);
  west.stock=0;west.water.main=false;
  engine.auto=false;engine.strike(site);pass(engine,10);
  assert.ok(site.closed&&j.heat>54&&!j.water);
  assert.ok(engine.dispatch(j)&&engine.dispatch(j)&&!engine.dispatch(j));
  pass(engine,35);
  assert.equal(west.water.out+east.water.out,engine.used+engine.teams.reduce((n,e)=>n+e.tank,0));
  assert.ok(!j.heat&&site.closed&&!j.left);
  west.stock++;pass(engine,95);
  assert.equal(west.stock,0);assert.ok(!site.closed&&!engine.calls.size&&engine.restored===1);
}
{
  const n=new NorthLine([0,600,1200,1800,2400].map((x,i)=>({x,name:String(i)})));
  const d=n.trains[0];
  const advance=seconds=>{for(let i=0;i<seconds*20;i++)n.step(.05)};
  advance(17);assert.ok(!d.at);
  const section=d.section,visits=d.visits,closure={name:'Мост',x:360,radius:36};
  section.closures=new Set([closure]);section.closure=closure;
  advance(60);
  assert.equal(d.speed,0);assert.ok(d.x<closure.x-closure.radius);
  assert.equal(section.owner,d);assert.equal(d.visits,visits);assert.ok(!n.green(0,0,1));
  assert.equal(d.status,'Мост');section.closures.clear();section.closure=null;
  advance(40);assert.ok(d.visits>visits&&section.owner!==d);
}
{
  const l=new ChannelLife({kits:2,portFlour:0,flour:0},0);
  l.update(15);
  const v=l.vessels[0],x=tenderPosition(v,l.now).u,hold=v.hold;
  assert.ok(x>0&&hold);v.disabled=true;
  const before=l.sites.dover.ore;l.update(92);
  assert.equal(tenderPosition(v,l.now).u,x);assert.equal(v.hold,hold);
  assert.equal(l.sites.dover.ore,before);
  v.disabled=false;l.update(124);
  assert.equal(l.sites.dover.ore,before+hold.lots);assert.equal(v.hold,null);
}
{
  // A fast hull crosses the bomb path between rendered frames.
  const a={mount:true,vessel:true,position:{x:12,y:33,z:0},previous:{x:-12,y:33,z:0},
    box:{halfX:7,halfZ:2,height:4,x:0,z:0}};
  const c={assets:[a],frameTime:.24,frameEnd:10};
  const hit=CivilDefence.prototype.firstHit.bind(c),p={x:0,y:5,z:0};
  assert.ok(hit(p,{...p,y:1},Infinity,10,.24));
  assert.ok(!hit(p,{...p,y:1},Infinity,10,.02));
}
{
  const tanker=new BunkerRun(),supply=new RepairYard();
  const life={sites:{rig:{fuel:8},boulogne:{fuel:0}},space:()=>8,event(){}};
  for(let t=1;t<=16;t++)tanker.step(life,t);
  assert.ok(tanker.underway&&tanker.lots>0);
  const shipped=tanker.lots;
  supply.house.work=false;
  Object.assign(supply.voyage,{mode:'sailing',progress:.6,kits:2});
  tanker.disabled=supply.disabled=true;
  for(let t=17;t<=106;t++){tanker.step(life,t);supply.step(life,t)}
  assert.equal(supply.position,.6);assert.equal(supply.voyage.kits,2);
  assert.equal(tanker.delivered,0);assert.equal(tanker.lots,shipped);
  tanker.disabled=supply.disabled=false;
  supply.step(life,107);assert.ok(supply.position>.6);
  for(let t=107;t<=169;t++)tanker.step(life,t);
  assert.equal(life.sites.boulogne.fuel,shipped);
  assert.equal(tanker.lots,0);
}
{
  // A line may share its district with the usual secondary target.
  const yard={id:'yard'},rail={id:'rail'},port={id:'dover'};
  const site=(kind,area)=>({area,kind,position:{x:1,y:5,z:9},box:{height:4}});
  for(const area of [yard,rail,port]){
    const current=site('line',area);
    const assets=[current,site('home',port),site('rail',rail),site('factory',yard)];
    const plan=CivilDefence.prototype.plan.call({current,assets,calls:new Map()});
    assert.ok(plan.every(g=>g.asset&&Number.isFinite(g.level)));
    assert.equal(new Set(plan.map(g=>g.target)).size,plan.length);
  }
}
console.log('PASS evacuation, shared water, outside brigade, stock wait, protected block, held freight, fuel, supply, moving hull and line routing')
