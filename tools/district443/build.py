"""Versioned live repair package: retain decoded sprite dependencies and exact HUD crops."""
from pathlib import Path
import subprocess,sys,json,re,hashlib
R=Path(__file__).resolve().parents[2];O=R/'out';V=R/'reports443';V.mkdir(exist_ok=True)
frozen=['reports342/package-source.json','reports384/package.json'];saved={p:(R/p).read_bytes() for p in frozen}
try:
    subprocess.run([sys.executable,str(R/'tools/orion384/build.py')],cwd=R,check=True)
    for p in frozen:
        dest=V/'generated-package-receipts'/p;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes((R/p).read_bytes())
finally:
    for p,b in saved.items():(R/p).write_bytes(b)
# Reuse the bounded, reviewed home/Forest/encoding rules, without the invalid
# literal-only v1 sprite omission appended in439. Its frozen source stays intact.
script=R/'tools/showstopper439/package.py';source=script.read_text(encoding='utf8').split('# These retained v1 source sheets')[0].replace('reports439','reports443')
exec(compile(source,str(script),'exec'),{'__file__':str(script),'__name__':'__main__'})
entry=(R/'dist/downtown360.html').read_text(encoding='utf8')
excluded=set(json.loads((R/'qa/system242/published-downtown-render.json').read_text())['excluded'])
modules=[p for p in re.findall(r'<script src="([^"?]+)',entry) if p not in excluded]
active=entry+'\n'+(R/'dist/style.css').read_text()+'\n'+'\n'.join((R/'dist'/p).read_text(encoding='utf8') for p in modules)
crops=json.loads((R/'source-art/district443/portrait-crops.json').read_text());rows=[]
for q in crops:
    p=O/q['source'];assert q['source'] not in active,q['source']
    assert (R/'dist'/q['source']).is_file() and (O/q['target']).is_file()
    assert p.read_bytes()==(R/'dist'/q['source']).read_bytes()
    rows.append({'path':q['source'],'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'replacement':q['target'],'reason':'The selected game HUD uses only its exact lossless face crop. Source posters remain unchanged. Shipping cast cards link to the matching portraits.'})
    assert p.resolve().is_relative_to(O.resolve());p.unlink()
for p in ['assets/sprites/reina-v1.webp','assets/sprites/reina-walk-v1.webp']:
    assert (O/p).read_bytes()==(R/'dist'/p).read_bytes(),p
expanded=sum(((p.stat().st_size+511)//512)*512+512 for p in O.rglob('*') if p.is_file())+sum(512 for p in O.rglob('*') if p.is_dir())+1024
assert expanded<268435456,expanded
(V/'package443.json').write_text(json.dumps({'expandedBytes':expanded,'capBytes':268435456,'remainingBytes':268435456-expanded,'retainedDecodedSpriteAssets':['assets/sprites/reina-v1.webp','assets/sprites/reina-walk-v1.webp'],'sourceArtDeleted':False,'imagesResized':False,'omittedPosters':rows},indent=2))
print('PASS443 live dependency restoration; exact HUD crop routing; expanded bytes',expanded)
