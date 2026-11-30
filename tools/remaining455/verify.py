from pathlib import Path
import subprocess,sys,os
R=Path(__file__).resolve().parents[2];p=R/'reports454/package-verification.json';saved=p.read_bytes();V=R/'reports455';V.mkdir(exist_ok=True)
try:
    subprocess.run([sys.executable,str(R/'tools/levels454/verify.py')],cwd=R,check=True,env={**os.environ,'PYTHONUTF8':'1'})
    (V/'package-verification.json').write_bytes(p.read_bytes())
finally:p.write_bytes(saved)
