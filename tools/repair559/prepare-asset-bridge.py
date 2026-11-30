from pathlib import Path
import json,hashlib
R=Path(__file__).resolve().parents[2];H=lambda b:hashlib.sha256(b).hexdigest()
paths=['tools/forest504/phase.test.cjs','tools/forest504/provider.test.cjs','tools/forest504/high-quality-idle.test.cjs']
assets=[]
for a in json.loads((R/'source-art/forest504/provider-data.json').read_text())['assets']:
 if not a['archivePath'].startswith('dist/assets/'):continue
 p=a['archivePath'].replace('dist/','artwork/',1);assert H((R/p).read_bytes())==a['sha256'];assets.append(dict(original=a['archivePath'],canonical=p,sha256=a['sha256']))
catalog=json.loads((R/'qa/system242/suites.json').read_text());s=next(q for q in catalog['suites'] if q['id']=='forest504-safe-families');old=s['command'];command=['node','--test','tools/repair559/forest504-bridge.cjs'];log='reports242/runs/20261128T131048647Z-f349aa99/logs/forest504-safe-families.log'
q=dict(schema=1,id=s['id'],previousCommand=old,command=command,originals=[dict(path=p,sha256LF=H((R/p).read_text().replace('\r\n','\n').encode())) for p in paths],assets=assets,failedLog=log,failedLogSHA256=H((R/log).read_bytes()),scope='QA-only exact-byte private-asset relocation; all original tests, missing-source negative cases and pure phase/body assertions execute unchanged. No readiness or body substitutions.',gameCertified=False)
(R/'qa/system242/contracts559-assets.json').write_text(json.dumps(q,indent=2)+'\n',encoding='utf8',newline='\n');s['command']=command;(R/'qa/system242/suites.json').write_text(json.dumps(catalog,indent=2)+'\n',encoding='utf8',newline='\n')
f=json.loads((R/'qa/system242/features.json').read_text());target=next(q for q in f['features'] if q['id']=='campaign-world');p='qa/system242/contracts559-assets.json'
if p not in target['sources']:target['sources'].append(p)
(R/'qa/system242/features.json').write_text(json.dumps(f,indent=2)+'\n',encoding='utf8',newline='\n')
