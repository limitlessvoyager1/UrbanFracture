from pathlib import Path
import shutil,sys,time
R=Path(__file__).resolve().parents[2]; source=R/'artwork/assets'; target=R/'dist/assets'
assert target.resolve().is_relative_to(R.resolve())
if sys.argv[1]=='materialize':
 assert not target.exists()
 shutil.copytree(source,target)
elif sys.argv[1]=='retain':
 assert target.is_dir()
 destination=R/'artwork'/('qa-copy-'+str(time.time_ns()))
 assert destination.resolve().is_relative_to(R.resolve())
 target.rename(destination)
else: raise SystemExit('Use materialize or retain')
