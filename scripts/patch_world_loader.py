"""Reapply Nomad's opt-in glTF light budget after restoring the pinned loader."""
import hashlib
import json
from pathlib import Path

vendor = Path(__file__).resolve().parents[1] / 'vendor'
manifest = vendor / 'babylon-version.json'
versions = json.loads(manifest.read_text())
record = next(v for v in versions if v['package'] == 'babylonjs-loaders')
loader = vendor / record['file']
original = loader.read_bytes()
digest = hashlib.sha256(original).hexdigest()
if 'upstreamSha256' in record and digest == record['sha256']:
    raise SystemExit(0)
if digest != record.get('upstreamSha256', record['sha256']):
    raise SystemExit('Unexpected upstream loader checksum')
loop = b'for(var e=0,t=A._babylonScene.materials;e<t.length;e++){var n=t[e];void 0!==n.maxSimultaneousLights'
if original.count(loop) != 1:
    raise SystemExit('Check light handling in this version of GLTFLoader')
guard = b'if(!(A._babylonScene.metadata&&A._babylonScene.metadata.authoredLightLimits))'
patched = (b'/* Nomad modification: respect authored light limits in observer scenes. See scripts/patch_world_loader.py */\n'
           + original.replace(loop, guard + loop))
record['upstreamSha256'] = digest
record['sha256'] = hashlib.sha256(patched).hexdigest()
loader.write_bytes(patched)
manifest.write_text(json.dumps(versions, indent=2)+'\n')
