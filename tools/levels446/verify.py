"""Verify exact current shipping source; preserve prior packaging evidence."""
from pathlib import Path
import hashlib,json
R=Path(__file__).resolve().parents[2];V=R/'reports446';V.mkdir(exist_ok=True)
saved={str(p.relative_to(R)):p.read_bytes() for p in (R/'reports445').rglob('*') if p.is_file()}
try:
    p=R/'tools/routes445/verify.py';source=p.read_text(encoding='utf8')
    assert hashlib.sha256(source.encode()).hexdigest()=='d9bb192f7c6fb1d54bc22d10badf5791c4fd91d3efaad40eb28035ff20f43c19'
    old='assert len(hospitalArt)==19\nfor p in hospitalArt:assert (O/p.relative_to(D)).read_bytes()==p.read_bytes()'
    new="""assert len(hospitalArt)==20
legacyRoof={'roof-hospital.avif':'c73d757a0815de072843c902ffcf5bea1d3bbb79224c99a17c8009de0f7f7798','roof-annex-hospital.avif':'ea5003922867b75897bd5d1c2fec45ced9bde4abc48883beee53aa5718a562cf'}
assert len(list((O/'assets/hospital-rebuild').glob('*.avif')))==18
for p in hospitalArt:
 if p.name in legacyRoof:
  assert hashlib.sha256(p.read_bytes()).hexdigest()==legacyRoof[p.name]
  assert not (O/p.relative_to(D)).exists()
 else:assert (O/p.relative_to(D)).read_bytes()==p.read_bytes()"""
    anchor='    return text.replace(anchor,replacement)'
    assert source.count(anchor)==1
    source=source.replace(anchor,'    text=text.replace('+repr(old)+','+repr(new)+')\n'+anchor)
    exec(compile(source,str(p),'exec'),{'__file__':str(p),'__name__':'__main__'})
    from PIL import Image
    roof=R/'out/assets/hospital-rebuild/roof446-hospital.avif';im=Image.open(roof)
    assert im.size==(2880,648)
    assert hashlib.sha256(roof.read_bytes()).hexdigest()==json.loads((R/'source-art/levels446/roof-registration.json').read_text())['sha256']
    p=R/'reports445/package-verification.json';(V/'package-verification.json').write_bytes(p.read_bytes())
finally:
    for rel,b in saved.items():(R/rel).write_bytes(b)
