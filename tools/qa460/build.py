from pathlib import Path
import subprocess,sys,os
R=Path(__file__).resolve().parents[2];V=R/'reports460';V.mkdir(exist_ok=True)
saved={p:p.read_bytes() for p in R.glob('reports*/**/*') if p.is_file() and not p.is_relative_to(V)}
try:
 subprocess.run([sys.executable,str(R/'tools/repair456/build.py')],cwd=R,check=True,env={**os.environ,'PYTHONUTF8':'1'})
 subprocess.run([sys.executable,str(R/'tools/repair456/verify.py')],cwd=R,check=True,env={**os.environ,'PYTHONUTF8':'1'})
 for name in ['package.json','package-verification.json']:(V/name).write_bytes((R/'reports456'/name).read_bytes())
finally:
 for p,b in saved.items():
  if p.read_bytes()!=b:p.write_bytes(b)
