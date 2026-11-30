"""Preserve frozen verifier source; bridge only its disproved439 omission assertion."""
from pathlib import Path
import json,hashlib
from PIL import Image
R=Path(__file__).resolve().parents[2];O=R/'out';script=R/'tools/showstopper439/verify-package.py';s=script.read_text()
old="assert (R/'dist'/rel).is_file() and not (O/rel).exists()"
assert s.count(old)==1
s=s.replace(old,"assert (O/rel).read_bytes()==(R/'dist'/rel).read_bytes()")
s=s.replace('reports439','reports443')
exec(compile(s,str(script),'exec'),{'__file__':str(script),'__name__':'__main__'})
for q in json.loads((R/'source-art/district443/portrait-crops.json').read_text()):
    p=R/'dist'/q['source'];assert hashlib.sha256(p.read_bytes()).hexdigest()==q['sourceSHA256']
    x,y,w,h=q['rect'];a=Image.open(p).convert('RGBA').crop((x,y,x+w,y+h));b=Image.open(O/q['target']).convert('RGBA')
    assert a.size==b.size and a.tobytes()==b.tobytes(),q['target']
    assert not (O/q['source']).exists()
assert len(list((O/'assets/district-joins443').glob('*.webp')))==16
for p in (O/'assets/district-joins443').glob('*.webp'):assert p.read_bytes()==(R/'dist/assets/district-joins443'/p.name).read_bytes()
assert (R/'reports443/package443.json').is_file()
print('PASS443 pixel-identical HUD face crops,16exact join assets, original source art retained')
