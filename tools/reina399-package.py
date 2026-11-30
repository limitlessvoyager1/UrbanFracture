"""Omit superseded encodings and proven orphan/pre-excluded assets only from out."""
from pathlib import Path
import json,re,hashlib
R=Path(__file__).resolve().parents[1];D=R/'dist';O=R/'out'
assert O.resolve()==R.resolve()/'out'
text=(D/'downtown360.html').read_text(encoding='utf8')
excluded=set(json.loads((R/'qa/system242/published-downtown-render.json').read_text())['excluded'])
modules=[p for p in re.findall(r'<script src="([^"?]+)',text) if p not in excluded]
current=text+'\n'+'\n'.join((D/p).read_text(encoding='utf8') for p in modules)
rows=[]
def omit(rel,reason):
    p=O/rel
    assert (D/rel).is_file(),rel
    assert rel not in current,rel
    if p.exists():
        rows.append({'path':rel,'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'reason':reason})
        p.unlink()
for p in D.glob('assets/reina-royal-*.webp'):
    omit(p.relative_to(D).as_posix(),'Superseded 86-pixel Royal Uniform/portrait; originals remain in dist.')
for p in D.glob('assets/reina399/royal-*.webp'):
    if p.name!='royal-portrait.webp':
        omit(p.relative_to(D).as_posix(),'Unselected WebP study encoding; selected AVIF keeps the same 220-pixel source geometry.')
assert {'airport-view312.js','airport-weather312.js','reina312-data.js'}<=excluded
for name in ['interior-windows.webp','terminal.webp','terminal-windows.webp','shuttle.webp']:
    omit('assets/recording312/'+name,'Referenced exclusively by the already-excluded legacy airport presentation.')
# PCBI atlas paths are decoded by pcbi316-data.js at runtime. Keep those sprites in the package.
assert 'downtown-view350.js' not in modules
assert "inventory.retail='assets/visual362/neon-cell.webp'" in (D/'downtown-view351.js').read_text(encoding='utf8')
omit('assets/downtown350/retail.webp','Superseded before image loading by the existing Neon Cell override in the sole Downtown351 renderer; old350 is not an entry module.')
# The Downtown entry routes every Forest and Gunner animation loader to the
# new sheets. Keep the original atlases in dist for the standalone inspectors.
assert 'forest-downtown-art.js' in modules
for renderer in ['forest-view125.js','forest-view177.js','repair-view134.js']:
    assert 'ForestDowntownArt?.path(' in (D/renderer).read_text(encoding='utf8')
for atlas in (D/'assets/forest-downtown').glob('*.webp'):
    original=D/'assets/sprites'/atlas.name
    if not original.is_file():
        continue
    assert (O/atlas.relative_to(D)).is_file(),atlas
    old=O/original.relative_to(D)
    if old.exists():
        rows.append({'path':original.relative_to(D).as_posix(),'bytes':old.stat().st_size,'sha256':hashlib.sha256(old.read_bytes()).hexdigest(),'reason':'Downtown uses the updated Forest and Gunner atlas at the same pose geometry.'})
        old.unlink()

(R/'reports-reina399').mkdir(exist_ok=True)
(R/'reports-reina399/package-routing.json').write_text(json.dumps({'omissions':rows,'sourceArtworkDeleted':False,'activeArtDownsampled':False},indent=2))
print(json.dumps({'omittedBytes':sum(x['bytes'] for x in rows),'omittedFiles':len(rows),'sourceArtworkDeleted':False}))
