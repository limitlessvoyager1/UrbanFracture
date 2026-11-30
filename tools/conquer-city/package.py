"""Build a local Conquer the City preview from the exact build 502 artifact."""
from pathlib import Path
import hashlib
import json
import lzma
import re
import shutil
import sys

root=Path(__file__).resolve().parents[2]
dist=root/'dist'
baseline,target=(Path(v).resolve() for v in sys.argv[1:3])
assert not target.exists()
manifest=json.loads((baseline/'__source342-manifest.json').read_text())
assert manifest['revision']=='3ed91cc0cfdbd7fc6853',manifest
container=(baseline/manifest['sourceFile']).read_bytes()
assert hashlib.sha256(container).hexdigest()==manifest['sha256']
modules=json.loads(lzma.decompress(container,format=lzma.FORMAT_ALONE))
added=['conquer-city.js','kiyomi-city-view.js','conquer-city-ui.js']
edited=['environment-ui156.js','game360.js','phone323.js','syndicate-base.js','syndicate-base-view.js']
original_modules={filename:f'original-{filename}' for filename in edited}
for filename,alias in original_modules.items():
    modules[alias]=modules[filename]
for filename in added+edited:
    modules[filename]=(dist/filename).read_text()
raw=json.dumps(modules,ensure_ascii=False,separators=(',',':')).encode()
packed=lzma.compress(raw,format=lzma.FORMAT_ALONE,filters=[{'id':lzma.FILTER_LZMA1,'preset':9|lzma.PRESET_EXTREME,'lc':4,'pb':0}])
assert lzma.decompress(packed,format=lzma.FORMAT_ALONE)==raw
digest=hashlib.sha256(packed).hexdigest()
revision=digest[:20]
m={'revision':revision,'sourceFile':f'__source342-{revision}.lzma','loaderFile':f'__code342-{revision}.js','sha256':digest}
shutil.copytree(baseline,target)
# The original entry loads its original modules from the shared source bank.
for key in ('loaderFile','sourceFile'):(target/manifest[key]).unlink()
source_console=(dist/'downtown360.html').read_text()
header=re.search(r'<header>.*?</header>',source_console,re.S)[0]
header=header.replace('href="index.html"','href="original-game.html"')
(target/m['sourceFile']).write_bytes(packed)
loader=(baseline/manifest['loaderFile']).read_text()
assert loader.count(manifest['sourceFile'])==1
(target/m['loaderFile']).write_text(loader.replace(manifest['sourceFile'],m['sourceFile']))
(target/'__source342-manifest.json').write_text(json.dumps(m,indent=2)+'\n')
original=(baseline/'index.html').read_text().replace(manifest['loaderFile'],m['loaderFile'])
for filename,alias in original_modules.items():
    original=original.replace(f'UF342("{filename}")',f'UF342("{alias}")')
(target/'original-game.html').write_text(original)
for filename in ['index.html','downtown360.html']:
    page=(baseline/filename).read_text().replace(manifest['loaderFile'],m['loaderFile'])
    page, count=re.subn(r'<header>.*?</header><section class="starting-route">.*?</section>',lambda _:header,page,count=1,flags=re.S)
    assert count==1
    marker='<script>UF342("game360.js");</script>'
    assert page.count(marker)==1
    page=page.replace(marker,''.join(f'<script>UF342("{mod}");</script>' for mod in added)+marker)
    (target/filename).write_text(page)
shutil.copytree(dist/'assets/kiyomi-city',target/'assets/kiyomi-city')

# This legacy walk atlas has no references in either entry's runtime. Preserve
# the exact released bytes in source, outside the hosted artifact's size budget.
legacy_path=Path('assets/sprites/thug-walk-v1.webp')
archived=root/'art-archive197/released-build502'/legacy_path
legacy_asset=target/legacy_path
assert all(legacy_path.stem not in source for source in modules.values())
assert all(legacy_path.stem not in p.read_text() for p in target.glob('*.html'))
assert archived.read_bytes()==legacy_asset.read_bytes()
legacy_asset.unlink()
print(revision,target)
