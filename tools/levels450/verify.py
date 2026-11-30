from pathlib import Path
import subprocess,sys,os
R=Path(__file__).resolve().parents[2];p=R/'reports449/package-verification.json';saved=p.read_bytes();V=R/'reports450';V.mkdir(exist_ok=True)
try:
    subprocess.run([sys.executable,str(R/'tools/levels449/verify.py')],cwd=R,check=True,env={**os.environ,'PYTHONUTF8':'1'})
    (V/'package-verification.json').write_bytes(p.read_bytes())
finally:p.write_bytes(saved)
