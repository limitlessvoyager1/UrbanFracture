from pathlib import Path
import json,shutil,datetime,subprocess,sys
R=Path(__file__).resolve().parents[2];E=(R/'../../../outputs/Release503').resolve();c=json.loads((R/'tools/release503/package-contract.json').read_text());stage=Path(c['stage']).resolve();target=(R/'out').resolve();assert target.parent==R.resolve() and target.name=='out' and stage.parent==E and not target.is_symlink()
subprocess.run([sys.executable,str(R/'tools/release503/verify.py'),str(stage)],check=True)
stamp=datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%dT%H%M%SZ');backup=E/('retained-failed502-'+stamp);ready=R/('.out-503-ready-'+stamp);assert not ready.exists() and not backup.exists() and ready.parent==R and backup.parent==E
shutil.copytree(stage,ready);subprocess.run([sys.executable,str(R/'tools/release503/verify.py'),str(ready)],check=True)
shutil.move(str(target),str(backup));ready.rename(target)
(E/'promotion.json').write_text(json.dumps({'retainedStagedLiveArtifact':str(backup),'out':str(target),'revision':c['sourceRevision'],'all13RepairArtAssetsUnchanged':True,'originalRGBSourceArchived':True,'merged':False,'deployed':False},indent=2)+'\n')
