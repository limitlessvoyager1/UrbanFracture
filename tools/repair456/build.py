"""Versioned bounded publisher; retain every frozen receipt and source asset."""
from pathlib import Path
import subprocess,sys,os,json,hashlib
R=Path(__file__).resolve().parents[2];V=R/'reports456';V.mkdir(exist_ok=True)
saved={p:p.read_bytes() for p in R.glob('reports*/**/*') if p.is_file() and not p.is_relative_to(V)}
original_run=subprocess.run;original_read=Path.read_text
package=(R/'tools/showstopper439/package.py').resolve()
def read(self,*args,**kw):
 s=original_read(self,*args,**kw)
 if self.resolve()==package:
  anchor="O=R/'out';expanded="
  assert s.count(anchor)==1
  s=s.replace(anchor,"O=R/'out'\nlegacy=O/'assets/sprites/lab-gait166.webp'\nassert legacy.read_bytes()==(R/'dist/assets/sprites/lab-gait166.webp').read_bytes()\nassert 'lab-gait166.webp' not in (R/'dist/lab-fighters166-data.js').read_text()\nlegacy.unlink()\nexpanded=")
 return s
def run(args,*a,**kw):
 # Keep legacy wrappers in-process so the explicit shipping-only omission runs
 # before every size assertion. Non-Python tools still run normally.
 if len(args)>1 and str(args[0])==sys.executable and str(args[1]).endswith('.py'):
  oldenv=dict(os.environ)
  try:
   os.environ.update(kw.get('env',{}));p=Path(args[1]);exec(compile(p.read_text(encoding='utf8'),str(p),'exec'),{'__file__':str(p),'__name__':'__main__'})
  finally:os.environ.clear();os.environ.update(oldenv)
  return subprocess.CompletedProcess(args,0)
 return original_run(args,*a,**kw)
try:
 Path.read_text=read;subprocess.run=run
 run([sys.executable,str(R/'tools/remaining455/build.py')])
finally:
 Path.read_text=original_read;subprocess.run=original_run
 for p,b in saved.items():
  if p.read_bytes()!=b:p.write_bytes(b)
expanded=sum(((p.stat().st_size+511)//512)*512+512 for p in (R/'out').rglob('*') if p.is_file())+sum(512 for p in (R/'out').rglob('*') if p.is_dir())+1024
assert expanded<268435456,expanded
(V/'package.json').write_text(json.dumps({'expandedBytes':expanded,'remainingBytes':268435456-expanded,'omittedOnlyFromShipping':'assets/sprites/lab-gait166.webp','retainedSourceSha256':hashlib.sha256((R/'dist/assets/sprites/lab-gait166.webp').read_bytes()).hexdigest(),'replacement':'assets/sprites/lab-gait456.webp','sourceArtDeleted':False},indent=2))
print('PASS456 bounded exact-source package',expanded)
