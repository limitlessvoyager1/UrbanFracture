"""Build the existing lossless artifact while preserving old QA evidence files."""
from pathlib import Path
import subprocess,sys
R=Path(__file__).resolve().parents[2];V=R/'reports439';V.mkdir(exist_ok=True)
paths=['reports342/package-source.json','reports384/package.json']
original={p:subprocess.check_output(['git','show','a2be0bd5b926dc399c10756da99620cee612897f:'+p],cwd=R) for p in paths}
try:
    subprocess.run([sys.executable,str(R/'tools/orion384/build.py')],cwd=R,check=True)
    for p in paths:
        target=V/'generated-package-receipts'/p;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes((R/p).read_bytes())
finally:
    for p,data in original.items():(R/p).write_bytes(data)
subprocess.run([sys.executable,str(R/'tools/showstopper439/package.py')],cwd=R,check=True)
