from pathlib import Path
import subprocess,sys
R=Path(__file__).resolve().parents[2];V=R/'reports448';V.mkdir(exist_ok=True)
saved={str(p.relative_to(R)):p.read_bytes() for name in ['reports445','reports446','reports447'] for p in (R/name).rglob('*') if p.is_file()}
try:
    subprocess.run([sys.executable,str(R/'tools/levels447/build.py')],cwd=R,check=True)
    subprocess.run([sys.executable,str(R/'tools/levels447/verify.py')],cwd=R,check=True)
    (V/'package-verification.json').write_bytes((R/'reports447/package-verification.json').read_bytes())
finally:
    for rel,b in saved.items():(R/rel).write_bytes(b)
