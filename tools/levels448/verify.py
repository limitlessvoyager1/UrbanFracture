from pathlib import Path
import subprocess,sys
R=Path(__file__).resolve().parents[2];p=R/'reports447/package-verification.json';saved=p.read_bytes();V=R/'reports448';V.mkdir(exist_ok=True)
try:
    subprocess.run([sys.executable,str(R/'tools/levels447/verify.py')],cwd=R,check=True)
    (V/'package-verification.json').write_bytes(p.read_bytes())
finally:p.write_bytes(saved)
