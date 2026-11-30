"""Build the focused counter update from the verified live Forest/Broxton snapshot."""
from pathlib import Path
import hashlib
import json
import lzma
import re
import shutil
import sys

root=Path(__file__).resolve().parents[2]
dist=root/'dist'
baseline=Path(sys.argv[1]).resolve()
output=Path(sys.argv[2]).resolve()
assert not output.exists() or not any(output.iterdir()),'Use a new or empty output directory'
sha=lambda b:hashlib.sha256(b).hexdigest()
base=json.loads((baseline/'__source342-manifest.json').read_text())
contract=json.loads((root/'tools/release503/package-contract.json').read_text())
assert base['revision']==contract['sourceRevision']
packed=(baseline/base['sourceFile']).read_bytes()
assert sha(packed)==base['sha256']
bank=json.loads(lzma.decompress(packed,format=lzma.FORMAT_ALONE))
assert {key:sha(text.encode()) for key,text in bank.items()}==contract['sourceJS']
updated=['counters248.js','jack-taylor.js','broxton-body359.js','broxton-gloves499-data.js',
         'broxton-gloves499.js','counter-ready499.js','nightshade-counters496.js','game360.js','game.js']
for key in updated:
    bank[key]=(dist/key).read_text()
for key,text in bank.items():
    assert (dist/key).read_bytes().decode('utf8')==text,key
raw=json.dumps(bank,ensure_ascii=False,separators=(',',':')).encode()
compressed=lzma.compress(raw,format=lzma.FORMAT_ALONE,filters=[
    {'id':lzma.FILTER_LZMA1,'preset':9|lzma.PRESET_EXTREME,'lc':4,'pb':0}])
assert lzma.decompress(compressed,format=lzma.FORMAT_ALONE)==raw
digest=sha(compressed); revision=digest[:20]
m={'revision':revision,'sourceFile':'__source342-'+revision+'.lzma','loaderFile':'__code342-'+revision+'.js','sha256':digest}
shutil.copytree(baseline,output,dirs_exist_ok=True)
for key in ('sourceFile','loaderFile'):(output/base[key]).unlink()
loader=(baseline/base['loaderFile']).read_text()
assert loader.count(base['sourceFile'])==1
(output/m['sourceFile']).write_bytes(compressed)
(output/m['loaderFile']).write_text(loader.replace(base['sourceFile'],m['sourceFile']))
(output/'__source342-manifest.json').write_text(json.dumps(m,indent=2)+'\n')
for key in ('index.html','downtown360.html'):
    entry=(baseline/key).read_text()
    for anchor,modules in [('broxton-body359.js',updated[3:5]),('game360.js',['counter-ready499.js'])]:
        tag='<script>UF342("'+anchor+'");</script>'
        assert entry.count(tag)==1
        entry=entry.replace(tag,''.join('<script>UF342("'+mod+'");</script>' for mod in modules)+tag)
    assert base['loaderFile'] in entry
    entry=entry.replace(base['loaderFile'],m['loaderFile'])
    entry=entry.replace('Punch counter: press Attack for kick and drone missile.',
                        'Punch counter: kicks and fires a drone missile after the catch.')
    (output/key).write_text(entry)
assets=Path('assets/counter-ready499')
shutil.copytree(dist/assets,output/assets)
assert len(list((output/assets).glob('*.avif')))==9
assert len(list(output.rglob('*.avif')))==len(list(baseline.rglob('*.avif')))+9
size=sum((p.stat().st_size+511)//512*512+512 if p.is_file() else 512 for p in output.rglob('*'))+20480
print(json.dumps({'revision':revision,'modules':len(bank),'approxArchiveBytes':size}))
assert size<268435456,size
