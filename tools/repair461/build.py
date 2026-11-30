from pathlib import Path
import subprocess,sys,os
R=Path(__file__).resolve().parents[2]
saved={p:p.read_bytes() for p in R.glob('reports*/**/*') if p.is_file()}
try:
 subprocess.run([sys.executable,str(R/'tools/wrestling-arena/build.py')],cwd=R,check=True,env={**os.environ,'PYTHONUTF8':'1'})
finally:
 for p,b in saved.items():
  if p.exists() and p.read_bytes()!=b:p.write_bytes(b)
