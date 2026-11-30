"""Retain existing exact-source/art verification and assert the published fixes."""
from pathlib import Path
import json,lzma
R=Path(__file__).resolve().parents[2]
script=R/'tools/showstopper439/verify-package.py'
source=script.read_text(encoding='utf8').replace('reports439','reports440')
exec(compile(source,str(script),'exec'),{'__file__':str(script),'__name__':'__main__'})
O=R/'out';bundle=json.loads((O/'__source342-manifest.json').read_text())
table=json.loads(lzma.decompress((O/bundle['sourceFile']).read_bytes(),format=lzma.FORMAT_ALONE))
for name in ['downtown345.js','uptown-art-view.js','riverfront-view151.js']:
    assert table[name].encode()==(R/'dist'/name).read_bytes(),name
assert 'U.rebuilt.water(c,g' in table['riverfront-view151.js']
assert 'function water(c,g,paint)' in table['uptown-art-view.js']
assert 'function seamFor(' not in table['uptown-art-view.js'],'Unfinished seam prototype must not ship'
print('PASS440 exact Downtown/Uptown fix bytes; unfinished seam prototype excluded; original artwork retained')
