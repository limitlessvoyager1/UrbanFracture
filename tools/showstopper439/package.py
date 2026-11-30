"""Preserve historical packaging receipts; run existing bounded omissions under439."""
from pathlib import Path
import json
R=Path(__file__).resolve().parents[2];(R/'reports439').mkdir(exist_ok=True)
for rel,old,prefix in [('tools/reina399-package.py','reports-reina399','reina399'),('tools/home433/package.py','reports433','home433'),('tools/home434/package.py','reports434','home434')]:
    file=R/rel;source=file.read_text(encoding='utf-8')
    assert old in source
    source=source.replace(old,'reports439').replace("'package-omissions.json'",repr(prefix+'-package-omissions.json')).replace("'package-routing.json'",repr(prefix+'-package-routing.json'))
    exec(compile(source,str(file),'exec'),{'__file__':str(file),'__name__':'__main__'})
O=R/'out';expanded=sum(((p.stat().st_size+511)//512)*512+512 for p in O.rglob('*') if p.is_file())+sum(512 for p in O.rglob('*') if p.is_dir())+1024
(R/'reports439/size-before-extra-omissions.json').write_text(json.dumps({'expandedBytes':expanded,'capBytes':268435456,'remainingBytes':268435456-expanded},indent=2))
print('Expanded size after preserved omission rules:',expanded)
# These retained v1 source sheets are not named by any runtime JS/CSS or the
# sole shipping entry. Current sheets remain untouched; no image is re-encoded.
active=(R/'dist/downtown360.html').read_text(encoding='utf8')+'\n'+'\n'.join(p.read_text(encoding='utf8') for p in (R/'dist').rglob('*') if p.is_file() and p.suffix in ['.js','.css'])
import hashlib
rows=[]
for rel in ['assets/sprites/reina-v1.webp','assets/sprites/reina-walk-v1.webp']:
    source=R/'dist'/rel;target=O/rel
    assert source.exists() and source.stem not in active,rel
    assert target.resolve().is_relative_to(O.resolve())
    if target.exists():
        assert source.read_bytes()==target.read_bytes()
        rows.append({'path':rel,'bytes':target.stat().st_size,'sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'reason':'Unreferenced v1 sheet; no JS/CSS/entry stem reference; original remains byte-identical in dist. Current sprite sheets unchanged.'})
        target.unlink()
(R/'reports439/extra-package-omissions.json').write_text(json.dumps(rows,indent=2))
expanded=sum(((p.stat().st_size+511)//512)*512+512 for p in O.rglob('*') if p.is_file())+sum(512 for p in O.rglob('*') if p.is_dir())+1024
assert expanded<268435456,expanded
print('Expanded size after two unreferenced legacy sheets omitted:',expanded)
