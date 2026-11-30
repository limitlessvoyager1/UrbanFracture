from pathlib import Path
import subprocess,sys,os
R=Path(__file__).resolve().parents[2];V=R/'reports454';V.mkdir(exist_ok=True)
saved={str(p.relative_to(R)):p.read_bytes() for n in range(445,452) for p in (R/f'reports{n}').rglob('*') if p.is_file()}
try:
    subprocess.run([sys.executable,str(R/'tools/levels451/build.py')],cwd=R,check=True,env={**os.environ,'PYTHONUTF8':'1'})
    (V/'package-verification.json').write_bytes((R/'reports451/package-verification.json').read_bytes())
finally:
    for rel,b in saved.items():(R/rel).write_bytes(b)
