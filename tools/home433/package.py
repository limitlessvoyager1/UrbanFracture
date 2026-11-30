"""Only superseded home encodings omitted from deployment; source art preserved."""
from pathlib import Path
import json,hashlib
R=Path(__file__).resolve().parents[2];O=R/'out';D=R/'dist'
assert O.resolve()==R.resolve()/'out'
rows=[]
for rel in ['assets/home-interior338.webp','assets/home-exterior338.webp','assets/home339/sitting.webp']+[p.relative_to(D).as_posix() for p in (D/'assets/home433').glob('*.webp')]:
 p=O/rel
 if p.exists():
  rows.append({'path':rel,'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'reason':'Home433 selected assets and seating initializer replace this runtime encoding; original remains in dist/source-art.'})
  p.unlink()
(R/'reports433/package-omissions.json').write_text(json.dumps(rows,indent=2))
print('Home-only superseded runtime bytes omitted:',sum(q['bytes'] for q in rows))
