from pathlib import Path
import subprocess,sys
R=Path(__file__).resolve().parents[2];p=R/'reports446/package-verification.json';saved=p.read_bytes();V=R/'reports447';V.mkdir(exist_ok=True)
try:
    subprocess.run([sys.executable,str(R/'tools/levels446/verify.py')],cwd=R,check=True)
    (V/'package-verification.json').write_bytes(p.read_bytes())
finally:p.write_bytes(saved)
