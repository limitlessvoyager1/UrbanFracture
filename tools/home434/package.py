"""Omit only the four home433 assets replaced by home434's deferred path override."""
from pathlib import Path
import json,hashlib
R=Path(__file__).resolve().parents[2];O=R/'out';D=R/'dist'
assert O.resolve()==R.resolve()/'out'
entry=(D/'downtown360.html').read_text(encoding='utf-8');view=(D/'home433-view.js').read_text(encoding='utf-8')
assert entry.index('home434-data.js')<entry.index('home434-view.js')<entry.index('home-ui327.js')
assert 'Object.entries({...paths,...(r.Home434Data?.assets||{})})' in view
rows=[]
for key in ['default','pheasant-kimono','pheasant-kimono-blue','upper']:
 rel=f'assets/home433/{key}.avif';p=O/rel
 if p.exists():rows.append({'path':rel,'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'reason':'Home434 replaces this home-only load path before ensure; original retained in dist/source-art.'});p.unlink()
(R/'reports434/package-omissions.json').write_text(json.dumps(rows,indent=2))
legacy='assets/home327.webp'
active=entry+'\n'+(D/'home327.css').read_text(encoding='utf-8')+'\n'.join(p.read_text(encoding='utf-8') for p in D.glob('*.js'))
assert 'home327.webp' not in active
p=O/legacy
if p.exists():rows.append({'path':legacy,'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'reason':'Unreferenced original home327 room-picker art; no JS, CSS or entry references remain. Original stays in dist.'});p.unlink()
(R/'reports434/package-omissions.json').write_text(json.dumps(rows,indent=2))
assert not (O/'home434-review.html').exists()
print('Superseded home433 bytes omitted:',sum(x['bytes'] for x in rows))
