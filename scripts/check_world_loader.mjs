import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

const sha=data=>createHash('sha256').update(data).digest('hex');
const manifest=JSON.parse(readFileSync('vendor/babylon-version.json','utf8'));
for(const asset of manifest){
  const data=readFileSync('vendor/'+asset.file);
  assert.equal(sha(data),asset.sha256,asset.file);
  if(asset.package!=='babylonjs-loaders')continue;
  const guard='if(!(A._babylonScene.metadata&&A._babylonScene.metadata.authoredLightLimits))';
  const loader=data.toString('utf8');
  assert(loader.includes(guard+'for(var e=0,t=A._babylonScene.materials;'));
  const upstream=loader.slice(loader.indexOf('\n')+1).replace(guard,'');
  assert.equal(sha(upstream),asset.upstreamSha256,'Only the opt-in light budget may differ from the pinned loader');
}
console.log('PASS pinned Babylon engine, glTF loader provenance and scoped light limit');
