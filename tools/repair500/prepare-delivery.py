"""Promote verified staging atomically; retain the complete prior out directory."""
from pathlib import Path
import json,hashlib,datetime,shutil,subprocess,sys
R=Path(__file__).resolve().parents[2];O=(R/'../../../outputs/Repair500').resolve();target=R/'out'
assert target.resolve().parent==R.resolve() and target.name=='out' and not target.is_symlink()
pointer=json.loads((O/'latest-candidate.json').read_text());stage=Path(pointer['stagingDirectory']).resolve();assert stage.is_relative_to(O) and stage.name.startswith('candidate-')
receipt=Path(pointer['receipt']).resolve();assert receipt.is_relative_to(O) and hashlib.sha256(receipt.read_bytes()).hexdigest()==pointer['receiptSHA256']
assert all(not p.is_symlink() for p in stage.rglob('*')),'no staged links'
subprocess.run([sys.executable,str(R/'tools/repair500/verify-package.py'),str(stage)],check=True,cwd=R)
stamp=datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%dT%H%M%SZ');ready=(R/('.out-500-ready-'+stamp)).resolve();backup=(O/('out-before-500-'+stamp)).resolve()
assert ready.parent==R.resolve() and backup.parent==O and not ready.exists() and not backup.exists()
shutil.copytree(stage,ready)
subprocess.run([sys.executable,str(R/'tools/repair500/verify-package.py'),str(ready)],check=True,cwd=R)
before={p.relative_to(target).as_posix():hashlib.sha256(p.read_bytes()).hexdigest() for p in target.rglob('*') if p.is_file()}
assert all(not p.is_symlink() for p in target.rglob('*'))
# Both fully resolved destinations have been checked above. No recursive deletion.
shutil.move(str(target),str(backup));ready.rename(target)
assert before=={p.relative_to(backup).as_posix():hashlib.sha256(p.read_bytes()).hexdigest() for p in backup.rglob('*') if p.is_file()},'complete prior artifact retained'
subprocess.run([sys.executable,str(R/'tools/repair500/verify-package.py'),str(target)],check=True,cwd=R)
(O/'delivery-promotion.json').write_text(json.dumps({'status':'passed','currentOut':str(target),'retainedPriorOut':str(backup),'priorOutFiles':len(before),'stagedReceiptSHA256':pointer['receiptSHA256'],'oldCapFailurePreserved':True,'approvedCapBytes':276824064,'merged':False,'deployed':False},indent=2)+'\n')
