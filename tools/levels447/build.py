from pathlib import Path
import subprocess,sys
R=Path(__file__).resolve().parents[2];V=R/'reports447';V.mkdir(exist_ok=True)
saved={str(p.relative_to(R)):p.read_bytes() for p in (R/'reports446').rglob('*') if p.is_file()}
try:
    subprocess.run([sys.executable,str(R/'tools/levels446/build.py')],cwd=R,check=True)
    for p in (R/'reports446').rglob('*'):
        if p.is_file() and (str(p.relative_to(R)) not in saved or p.read_bytes()!=saved[str(p.relative_to(R))]):
            dest=V/'packaging'/p.relative_to(R/'reports446');dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(p.read_bytes())
finally:
    for rel,b in saved.items():(R/rel).write_bytes(b)
