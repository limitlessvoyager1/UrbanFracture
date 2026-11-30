"""Overlay the Forest grapples onto the verified build 500 production files."""
from pathlib import Path
import hashlib
import json
import lzma
import shutil
import sys

root=Path(__file__).resolve().parents[2]
dist=root/'dist'
baseline=Path(sys.argv[1]).resolve()
out=Path(sys.argv[2]).resolve()
assert not out.exists()
base=json.loads((baseline/'__source342-manifest.json').read_text())
assert base['revision']=='eccd36dc07ab52497eff',base
packed=(baseline/base['sourceFile']).read_bytes()
assert hashlib.sha256(packed).hexdigest()==base['sha256']
bank=json.loads(lzma.decompress(packed,format=lzma.FORMAT_ALONE))
updated=['forest-grab501.js','forest-grab501-view.js','game.js','game360.js']
for name in updated:bank[name]=(dist/name).read_text()
raw=json.dumps(bank,ensure_ascii=False,separators=(',',':')).encode()
compressed=lzma.compress(raw,format=lzma.FORMAT_ALONE,filters=[
    {'id':lzma.FILTER_LZMA1,'preset':9|lzma.PRESET_EXTREME,'lc':4,'pb':0}])
assert lzma.decompress(compressed,format=lzma.FORMAT_ALONE)==raw
digest=hashlib.sha256(compressed).hexdigest()
rev=digest[:20]
manifest={'revision':rev,'sourceFile':f'__source342-{rev}.lzma','loaderFile':f'__code342-{rev}.js','sha256':digest}
shutil.copytree(baseline,out)
for key in ('sourceFile','loaderFile'):(out/base[key]).unlink()
(out/manifest['sourceFile']).write_bytes(compressed)
loader=(baseline/base['loaderFile']).read_text()
assert loader.count(base['sourceFile'])==1
(out/manifest['loaderFile']).write_text(loader.replace(base['sourceFile'],manifest['sourceFile']))
(out/'__source342-manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
for name,entrypoint in [('index.html','game360.js'),('downtown360.html','game360.js')]:
    tag='<script>UF342("'+entrypoint+'");</script>'
    entry=(baseline/name).read_text().replace(base['loaderFile'],manifest['loaderFile'])
    assert entry.count(tag)==1
    entry=entry.replace(tag,''.join('<script>UF342("'+mod+'");</script>' for mod in updated[:2])+tag)
    (out/name).write_text(entry)
shutil.copytree(dist/'assets/forest-grab501',out/'assets/forest-grab501')
# The relay normalizes away standalone directory headers.
expanded=1024+sum(((p.stat().st_size+511)//512+1)*512 for p in out.rglob('*') if p.is_file())
print(json.dumps({'revision':rev,'normalizedExpanded':expanded,'headroom':268435456-expanded}))
assert expanded<268435456
