"""Refresh exact JavaScript in a verified existing471 static package; never re-encode art."""
from pathlib import Path
import json,lzma,hashlib
R=Path(__file__).resolve().parents[2];O=R/'out';V=R/'reports478';V.mkdir(exist_ok=True)
hash=lambda b:hashlib.sha256(b).hexdigest()
manifest=json.loads((O/'__source342-manifest.json').read_text())
assert manifest['revision']=='60edc374d110e1b84a7b','Use verified475 output or full current build first'
old=json.loads(lzma.decompress((O/manifest['sourceFile']).read_bytes(),format=lzma.FORMAT_ALONE))
current={p.relative_to(R/'dist').as_posix():p.read_bytes().decode('utf8') for p in sorted((R/'dist').rglob('*.js'))}
allowed={'worker-regular233-data.js','worker-heavy233-data.js','workers-view233.js'}
assert set(old)==set(current)
assert {p for p in current if current[p]!=old[p]}==allowed
before={p.relative_to(O).as_posix():hash(p.read_bytes()) for p in O.rglob('*') if p.is_file()}
raw=json.dumps(current,ensure_ascii=False,separators=(',',':')).encode()
packed=lzma.compress(raw,format=lzma.FORMAT_ALONE,filters=[{'id':lzma.FILTER_LZMA1,'preset':9|lzma.PRESET_EXTREME,'lc':4,'pb':0}])
assert lzma.decompress(packed,format=lzma.FORMAT_ALONE)==raw
rev=hash(packed)[:20];source='__source342-'+rev+'.lzma';loader='__code342-'+rev+'.js'
code=(O/manifest['loaderFile']).read_text();assert code.count(manifest['sourceFile'])==1
(O/source).write_bytes(packed);(O/loader).write_text(code.replace(manifest['sourceFile'],source))
changed=[]
for p in O.rglob('*.html'):
 text=p.read_text(encoding='utf8');new=text.replace(manifest['loaderFile'],loader).replace('r342='+manifest['revision'],'r342='+rev)
 if new!=text:p.write_text(new,encoding='utf8');changed.append(p.relative_to(O).as_posix())
for rel in [manifest['sourceFile'],manifest['loaderFile']]:
 target=O/rel;assert target.resolve().parent==O.resolve();target.unlink()
(O/'__source342-manifest.json').write_text(json.dumps({'revision':rev,'sourceFile':source,'loaderFile':loader,'sha256':hash(packed)},indent=2)+'\n')
corrected={'assets/workers/worker-regular233.webp','assets/workers/worker-heavy233.webp'}
for rel in corrected:(O/rel).write_bytes((R/'dist'/rel).read_bytes())
after={p.relative_to(O).as_posix():hash(p.read_bytes()) for p in O.rglob('*') if p.is_file()}
untouched=set(before)-corrected-set(changed)-{manifest['sourceFile'],manifest['loaderFile'],'__source342-manifest.json'}
assert all(after[k]==before[k] for k in untouched)
size=sum(((p.stat().st_size+511)//512)*512+512 if p.is_file() else 512 for p in O.rglob('*'))+1024
assert size<268435456,size
proof={'passed':True,'revision':rev,'exactSourceStrings':len(current),'changedModules':sorted(allowed),'unchangedOutputFiles':len(untouched),'unchangedAssetHashesPreserved':True,'correctedWorkerAtlases':sorted(corrected),'expandedBytes':size,'priorRevision':manifest['revision'],'htmlUpdated':changed}
(V/'package.json').write_text(json.dumps(proof,indent=2)+'\n');print(json.dumps(proof))



