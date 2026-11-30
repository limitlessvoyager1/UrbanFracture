from pathlib import Path
import shutil,json,hashlib
src=Path.cwd();dst=Path(r'C:/Users/spiri/Documents/Codex/2026-11-15/ca/work/Publish575Source/.sites-checkout');paths=set()
for p in ['dist/downtown360.html','dist/downtown-view351.js','dist/legthrow-view286.js','dist/reina-costume.js','dist/sprite-edge577.js','dist/reina577-view.js','dist/marcus577-view.js','dist/server/index.js','dist/server/previous575.js','qa/system242/features.json','qa/system242/suites.json','qa/system242/reina576-spec.md','qa/system242/reina577-spec.md']:paths.add(src/p)
for folder in ['tools/reina576','tools/reina577','tools/publish577','tools/repair577','release577']:
 paths.update(p for p in (src/folder).rglob('*') if p.is_file())
paths.update((src/'tests').glob('reina576*.cjs'));paths.update((src/'tests').glob('reina577*.cjs'))
for folder in ['reports576','reports577']:
 paths.update(p for p in (src/folder).rglob('*') if p.is_file() and (p.suffix.lower()!='.png' or 'identity' in p.relative_to(src/folder).parts))
for folder in ['reports242/runs/20261129T020024645Z-c89498f8','reports242/runs/20261129T011743770Z-28a47858']:
 paths.update(p for p in (src/folder).rglob('*') if p.is_file())
rows=[]
for p in sorted(paths):
 rel=p.relative_to(src);target=dst/rel;target.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(p,target);a=p.read_bytes();assert hashlib.sha256(a).digest()==hashlib.sha256(target.read_bytes()).digest();rows.append({'path':rel.as_posix(),'bytes':len(a),'sha256':hashlib.sha256(a).hexdigest()})
report={'baseSource':'0575c76b1c62764c87db3365cdcef2176093a877','fullAuditPreservedAt':str(src),'included':rows,'scope':'Runtime/QA/current identity render proof copied byte-for-byte; intermediate PNGs and prior oversized575 raw evidence remain in full audit checkout. No artwork changes. No GitHub merge.'}
for root in [src,dst]:
 (root/'reports577/publication').mkdir(exist_ok=True,parents=True);(root/'reports577/publication/source-transfer.json').write_text(json.dumps(report,indent=2))
print(json.dumps({'files':len(rows),'bytes':sum(x['bytes'] for x in rows),'maxFile':max(x['bytes'] for x in rows)}))
