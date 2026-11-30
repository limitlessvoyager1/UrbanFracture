from pathlib import Path
import json,hashlib
H=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
previous='reports242/runs/20261128T015353363Z-6e5bd69e/report.json';q=json.loads(Path(previous).read_text())
rows=[]
for id,old,current,command,reason in [
 ('direct-start-director-admission','tests/direct-start-director-admission.cjs','tests/direct-admission550.cjs',['node','tests/direct-admission550.cjs'],'Saito generic kick is rejected before admission; retain seven generic families and add actual Martial212 Saito admission plus explicit obsolete-action rejection.'),
 ('qa460-contracts','tests/qa460-contracts.cjs','tools/repair550/policy-contract.cjs',['node','tools/repair550/policy-contract.cjs'],'Honor existing explicit484 lab mapping; compare original pinned bytes through LF/CRLF only where exact original digest is recovered. Frozen originals and raw logs remain unchanged.')]:
 r=next(x for x in q['results'] if x['id']==id);assert r['status']=='failed'
 rows.append({'id':id,'original':old,'originalSHA256':H(old),'current':current,'currentSHA256':H(current),'command':command,'reason':reason,'failedLog':r['log'],'failedLogSHA256':H(r['log'])})
record={'schema':1,'scope':'Versioned550 QA fixture corrections; not game/owner certification','priorReport':previous,'priorReportSHA256':H(previous),'mappings':rows,'gameCertified':False}
Path('qa/system242/contracts550.json').write_text(json.dumps(record,indent=2)+'\n',encoding='utf-8')
p=Path('qa/system242/suites.json');catalog=json.loads(p.read_text());
for row in rows:next(x for x in catalog['suites'] if x['id']==row['id'])['command']=row['command']
catalog['suites'].append({'id':'repair550-contracts','command':['node','tests/repair550-contracts.cjs'],'framework':'versioned-preservation','profiles':['initial','release'],'critical':True}) if not any(x['id']=='repair550-contracts' for x in catalog['suites']) else None
p.write_text(json.dumps(catalog,indent=2)+'\n',encoding='utf-8')
p=Path('qa/system242/features.json');d=json.loads(p.read_text());f=next(x for x in d['features'] if x['id']=='repair538')
for file in ['qa/system242/contracts550.json','tests/repair550-contracts.cjs','.gitattributes']:
 if file not in f['sources']:f['sources'].append(file)
if 'repair550-contracts'not in f['suites']:f['suites'].append('repair550-contracts')
p.write_text(json.dumps(d,indent=2)+'\n',encoding='utf-8')
print('Two current QA commands explicitly versioned; original failed receipts retained')
