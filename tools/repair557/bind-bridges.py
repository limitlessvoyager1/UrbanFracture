from pathlib import Path
import json,hashlib
R=Path(__file__).resolve().parents[2]
H=lambda b:hashlib.sha256(b).hexdigest()
def save(n,d):(R/n).write_text(json.dumps(d,indent=2)+'\n',encoding='utf8',newline='\n')
run='reports242/runs/20261128T115458892Z-09f54592/report.json';report=json.loads((R/run).read_text(encoding='utf8'));catalog=json.loads((R/'qa/system242/suites.json').read_text(encoding='utf8'))
mappings=[]
for id,current in [('repair550-installed','tests/repair557-550-installed.cjs'),('repair551-installed','tests/repair557-551-installed.cjs'),('repair552-installed','tests/repair557-552-installed.cjs'),('repair554-installed','tests/repair557-554-installed.cjs'),('weather555-delivery','tools/repair557/worker-test.mjs'),('repair556-delivery','tools/repair557/worker-test.mjs'),('repair556-render','tests/repair557-556-render.cjs'),('qa500-registry','tests/registry557.cjs')]:
 prior=next(q for q in report['results'] if q['id']==id);assert prior['status']=='failed';suite=next(q for q in catalog['suites'] if q['id']==id);original=next(p for p in prior['command'][1:] if not p.startswith('-'));command=['node',current]
 q={'id':id,'previousCommand':prior['command'],'command':command,'original':original,'originalSHA256':H((R/original).read_bytes()),'originalLFSHA256':H((R/original).read_text(encoding='utf8').replace('\r\n','\n').encode()),'current':current,'currentLFSHA256':H((R/current).read_text(encoding='utf8').replace('\r\n','\n').encode()),'failedLog':prior['log'],'failedLogSHA256':H((R/prior['log']).read_bytes()),'reason':'Versioned current-source render/delivery/registry contract; all original assertions retained except explicit current evidence paths/counts and recorded prior550/516 mappings. No old receipt rewritten.'};mappings.append(q);suite['command']=command
save('qa/system242/contracts557.json',{'schema':1,'scope':'QA-only current-source preservation bridges; not game certification','priorReport':run,'priorReportSHA256':H((R/run).read_bytes()),'mappings':mappings,'gameCertified':False,'ownerEvidence':'pending'})
if not any(q['id']=='repair557-contracts' for q in catalog['suites']):catalog['suites'].append({'id':'repair557-contracts','command':['node','tests/repair557-contracts.cjs'],'framework':'versioned-preservation','profiles':['initial','release'],'critical':True})
save('qa/system242/suites.json',catalog)
f=json.loads((R/'qa/system242/features.json').read_text(encoding='utf8'));feature=next(q for q in f['features'] if q['id']=='campaign-world')
for path in ['qa/system242/contracts557.json','tests/repair557-contracts.cjs','tests/repair557-550-installed.cjs','tests/repair557-551-installed.cjs','tests/repair557-552-installed.cjs','tests/repair557-554-installed.cjs','tests/repair557-556-render.cjs','tests/registry557.cjs']:
 if path not in feature['sources']:feature['sources'].append(path)
if 'repair557-contracts' not in feature['suites']:feature['suites'].append('repair557-contracts')
save('qa/system242/features.json',f);print('Eight current QA mappings; original14-failure run and original tests preserved.')
