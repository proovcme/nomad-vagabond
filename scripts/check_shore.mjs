import assert from 'node:assert/strict';
import fs from 'node:fs';
import {chapters,campaignSlot,chapterIndex,journey,advance,readCampaign,postmark} from '../src/campaign.js';
import {fresh,slot} from '../src/calais/case.js';
import {Hoist} from '../src/shore/hoist.js';
import {buildings} from '../src/shore/addresses.js';
import {houseBounds} from '../src/shore/streets.js';
import {AvalLine} from '../src/avalLine.js';

const storage=data=>({getItem:key=>data[key]??null});
const blank=()=>null;
assert.equal(journey.step,0);
for(const light of ['dock','light']){
  for(const ending of ['ferry','bridge','secret']){
    const s=readCampaign(storage({}),blank);
    assert.ok(!advance(s,'dover'));
    for(const id of chapters.slice(0,chapterIndex('rescue')).map(c=>c[0]))assert.ok(advance(s,id));
    assert.ok(!advance(s,'rescue','error'));
    assert.ok(advance(s,'rescue',light));
    assert.ok(advance(s,'post'));
    assert.match(postmark(s.light),light==='light'?/билет/:/восемь/);
    assert.ok(advance(s,'calais',ending));
    assert.ok(!advance(s,'rescue','dock'));
    assert.deepEqual(readCampaign(storage({[campaignSlot]:JSON.stringify(s)}),blank),{step:chapters.length,light,ending});
  }
}
assert.equal(readCampaign(storage({[slot]:JSON.stringify({...fresh(),log:['voice']})}),blank).step,chapterIndex('calais'));
assert.equal(readCampaign(storage({'nomad.fourth.v1':'dock'}),blank).step,chapterIndex('post'));
assert.equal(readCampaign(storage({}),id=>id==='prologue'?{}:null).step,chapterIndex('dover'));
assert.equal(readCampaign(storage({'nomad.return.v1':'{"step":3,"light":"dock"}'}),blank).step,chapterIndex('post'));
assert.equal(readCampaign(storage({'nomad.return.v2':'{"step":2}'}),blank).step,chapterIndex('dover'));
assert.equal(readCampaign(storage({'nomad.return.v2':'{"step":1}'}),blank).step,chapterIndex('refit'));
for(const fps of [20,30,60,120,144]){
  const h=new Hoist(),run=(seconds,x,y,b=false)=>{
    for(let i=0;i<seconds*fps;i++)h.update(1/fps,x,y,b);
  };
  run(1,1,0);assert.equal(h.x,-2);
  run(3,0,1);run(.5,1,0);assert.ok(h.angle<-.02);
  run(.5,0,0,true);assert.ok(Math.abs(h.v)<.001);
  run(4,1,0);run(3,0,0);run(3,0,-1);
  assert.ok(h.landed&&h.target);assert.ok(Math.abs(h.bottom-.74)<.001);
}
const line=new AvalLine();
const life={press:{repaired:8},working:()=>true,event(){}};
line.steam=96;
line.switchDrive('mill',false,life);line.switchDrive('yard',false,life);
for(let t=0;t<45;t++)line.update(t,life);
assert.equal(line.steam,96);assert.equal(line.pressTime,0);
line.switchDrive('mill',true,life);
for(let t=45;t<610;t++)line.update(t,life);
assert.equal(line.installed,0);assert.equal(line.delivered,4);
line.switchDrive('yard',true,life);
for(let t=610;t<750;t++)line.update(t,life);
assert.equal(line.installed,4);assert.equal(line.stock,0);
assert.equal(new Set(buildings.map(b=>b[0])).size,buildings.length);
for(const [city,expected] of [['dover',38],['boulogne',46]]){
  const bytes=fs.readFileSync(new URL('../assets/models/'+city+'.glb',import.meta.url));
  const end=20+bytes.readUInt32LE(12),doc=JSON.parse(bytes.toString('utf8',20,end));
  let count=0;
  for(const mesh of doc.meshes.filter(m=>m.name.endsWith(' proxy'))){
    const attr=doc.accessors[mesh.primitives[0].attributes.POSITION],view=doc.bufferViews[attr.bufferView];
    const pos=new Float32Array(bytes.buffer,bytes.byteOffset+end+8+(view.byteOffset??0)+(attr.byteOffset??0),attr.count*3);
    count+=houseBounds(mesh.name.slice(0,-6),pos).length;
  }
  assert.equal(count,expected,city);
}
console.log('Campaign choices, legacy saves, 5 frame rates, stopped and restarted production, 84 town addresses and '+buildings.length+' other locations');
