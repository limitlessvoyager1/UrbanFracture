from pathlib import Path
import subprocess,hashlib,json
root=Path.cwd().resolve();changed=subprocess.check_output(['git','diff','--name-only','--','reports552'],text=True).splitlines();rows=[]
for name in changed:
 p=(root/name).resolve();assert p.is_relative_to(root/'reports552');target=root/'reports554/pre-niko-cleanup/absolute-output'/name;target.parent.mkdir(parents=True,exist_ok=True);b=p.read_bytes();target.write_bytes(b);rows.append({'path':name,'newSHA256':hashlib.sha256(b).hexdigest()})
(root/'reports554/first-output-preservation.json').write_text(json.dumps({'accepted':False,'reason':'First wrapper missed Windows absolute output paths. New outputs archived before restoring original frozen552 evidence. Final wrapper normalizes separators. Initial renderer pins also sampled files after image readiness, so that first run is not accepted for final-source certification.','restoredOriginalFiles':rows},indent=2)+'\n')
if changed:subprocess.run(['git','restore','--source=HEAD','--worktree','--','reports552'],check=True)
assert not subprocess.check_output(['git','diff','--name-only','--','reports552'],text=True).strip()
print('Preserved '+str(len(rows))+' new outputs; original552 evidence restored exactly')
