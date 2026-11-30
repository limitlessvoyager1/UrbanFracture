from pathlib import Path
import subprocess,sys,os
R=Path(__file__).resolve().parents[2];V=R/'reports450';V.mkdir(exist_ok=True)
saved={str(p.relative_to(R)):p.read_bytes() for name in ['reports445','reports446','reports447','reports448','reports449'] for p in (R/name).rglob('*') if p.is_file()}
try:
    subprocess.run([sys.executable,str(R/'tools/levels449/build.py')],cwd=R,check=True,env={**os.environ,'PYTHONUTF8':'1'})
    (V/'package-verification.json').write_bytes((R/'reports449/package-verification.json').read_bytes())
finally:
    for rel,b in saved.items():(R/rel).write_bytes(b)
