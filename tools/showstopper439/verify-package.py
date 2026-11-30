"""Existing complete verifier plus exact Showstopper/current-home content guards."""
from pathlib import Path
import json,lzma,hashlib
R=Path(__file__).resolve().parents[2];script=R/'tools/orion384/verify.py'
source=script.read_text(encoding='utf8');old="R/'reports384/package-verification.json'";assert source.count(old)==1
source=source.replace(old,"R/'reports439/package-verification.json'")
exec(compile(source,str(script),'exec'),{'__file__':str(script),'__name__':'__main__'})
O=R/'out';bundle=json.loads((O/'__source342-manifest.json').read_text());table=json.loads(lzma.decompress((O/bundle['sourceFile']).read_bytes(),format=lzma.FORMAT_ALONE));entry=(O/'index.html').read_text()
for name in ['showstopper435.js','showstopper436.js','showstopper437.js','showstopper438.js','showstopper435-data.js','showstopper437-data.js','showstopper-view435.js','showstopper-kip-view437.js','showstopper-provocation-view438.js','home434.js','home434-view.js','home434-data.js','gamepad.js']:
    assert f'UF342("{name}")' in entry,name
    assert table[name].encode()==(R/'dist'/name).read_bytes(),name
for folder,pattern in [('nova435','*.webp'),('nova437','*.webp'),('home434','*.avif')]:
    for p in (R/'dist/assets'/folder).glob(pattern):assert (O/p.relative_to(R/'dist')).read_bytes()==p.read_bytes()
for rel in ['assets/sprites/reina-v1.webp','assets/sprites/reina-walk-v1.webp']:
    assert (R/'dist'/rel).is_file() and not (O/rel).exists()
assert 'ShowstopperView435?.hud(ctx,game)' in table['game360.js']
assert 'ShowstopperView435?.bind(game)' in table['game360.js']
status=json.loads((O/'SHOWSTOPPER-STATUS.json').read_text());assert status['certified'] is False and status['githubPR']==37
print('PASS439 exact Showstopper/HQ source and artwork, native parser order, real integration hooks and visible uncertified status')
