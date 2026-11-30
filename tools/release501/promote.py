from pathlib import Path
import json,shutil,subprocess,sys,datetime
R=Path(__file__).resolve().parents[2];c=json.loads((R/'tools/release501/selection.json').read_text());E=(R/'../../../outputs/Release501').resolve();stage=Path(c['stage']).resolve();target=(R/'out').resolve()
assert stage.parent==E and target.parent==R.resolve() and target.name=='out' and not target.is_symlink()
subprocess.run([sys.executable,str(R/'tools/release501/verify.py'),str(stage)],check=True)
stamp=datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%dT%H%M%SZ');backup=E/('retained-full-repair500-'+stamp);ready=R/('.out-501-ready-'+stamp)
assert not backup.exists() and not ready.exists() and ready.parent==R and backup.parent==E
shutil.copytree(stage,ready);subprocess.run([sys.executable,str(R/'tools/release501/verify.py'),str(ready)],check=True)
shutil.move(str(target),str(backup));ready.rename(target)
(E/'promotion.json').write_text(json.dumps({'retainedArtworkCandidate':str(backup),'stagedArtifact':str(target),'revision':c['sourceRevision'],'githubStackMerged':False},indent=2)+'\n')
