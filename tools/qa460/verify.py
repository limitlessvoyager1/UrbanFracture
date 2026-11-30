from pathlib import Path
import runpy
R=Path(__file__).resolve().parents[2];V=R/'reports460';V.mkdir(exist_ok=True)
saved={p:p.read_bytes() for p in R.glob('reports*/**/*') if p.is_file() and not p.is_relative_to(V)}
try:
 runpy.run_path(str(R/'tools/repair456/verify.py'),run_name='__main__')
 (V/'package-verification.json').write_bytes((R/'reports456/package-verification.json').read_bytes())
finally:
 for p,b in saved.items():
  if p.read_bytes()!=b:p.write_bytes(b)
