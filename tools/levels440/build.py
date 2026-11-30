"""Rebuild the existing lossless playtest without replacing frozen receipts."""
from pathlib import Path
import subprocess,sys
R=Path(__file__).resolve().parents[2]
V=R/'reports440';V.mkdir(exist_ok=True)
paths=['reports342/package-source.json','reports384/package.json']
original={p:(R/p).read_bytes() for p in paths}
try:
    subprocess.run([sys.executable,str(R/'tools/orion384/build.py')],cwd=R,check=True)
    for p in paths:
        dest=V/'generated-package-receipts'/p;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes((R/p).read_bytes())
finally:
    for p,data in original.items():(R/p).write_bytes(data)
script=R/'tools/showstopper439/package.py'
source=script.read_text(encoding='utf8').replace('reports439','reports440')
exec(compile(source,str(script),'exec'),{'__file__':str(script),'__name__':'__main__'})
