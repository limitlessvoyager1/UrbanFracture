from pathlib import Path
import json,runpy
R=Path(__file__).resolve().parents[2];saved={p:p.read_bytes() for p in R.glob('reports*/**/*') if p.is_file() and 'reports456' not in p.parts}
try:
 runpy.run_path(str(R/'tools/remaining455/verify.py'),run_name='__main__')
 q=json.loads((R/'reports455/package-verification.json').read_text())
 for rel in ['assets/sprites/lab-gait456.webp','assets/lab456/doors.webp']:assert (R/'out'/rel).read_bytes()==(R/'dist'/rel).read_bytes()
 assert not (R/'out/assets/sprites/lab-gait166.webp').exists()
 (R/'reports456/package-verification.json').write_text(json.dumps(q,indent=2))
finally:
 for p,b in saved.items():
  if p.read_bytes()!=b:p.write_bytes(b)
