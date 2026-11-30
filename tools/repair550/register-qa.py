from pathlib import Path
import json,hashlib
H=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
spec=Path('qa/system242/suites.json');d=json.loads(spec.read_text(encoding='utf-8'))
new=[('enemy-realistic550-native',['node','--test','tests/enemy-realistic550.cjs']),('repair550-delivery',['node','--test','tests/repair550-delivery.cjs']),('repair550-direct-current',['node','tests/direct-admission550.cjs']),('repair550-installed',['node','tests/repair550-installed.cjs']),('repair550-worker',['node','tools/repair550/worker-test.mjs'])]
for id,cmd in new:
 if not any(x['id']==id for x in d['suites']):d['suites'].append({'id':id,'command':cmd,'framework':'versioned-source-bound-repair550','profiles':['initial','release'],'critical':True,'timeoutMs':180000})
spec.write_text(json.dumps(d,indent=2)+'\n',encoding='utf-8')
p=Path('qa/system242/features.json');d=json.loads(p.read_text(encoding='utf-8'));f=next(x for x in d['features'] if x['id']=='repair538')
for path in ['tools/repair550/**','source-art/repair550/**','artwork/assets/repair550/**','release550/**','qa/system242/repair550-spec.md','qa/system242/cloudflare-html550.json','tests/enemy-realistic550.cjs','tests/repair550-delivery.cjs','tests/direct-admission550.cjs','tests/niko-air550.cjs','tests/repair550-installed.cjs']:
 if path not in f['sources']:f['sources'].append(path)
for id,_ in new:
 if id not in f['suites']:f['suites'].append(id)
p.write_text(json.dumps(d,indent=2)+'\n',encoding='utf-8')
originals=['tests/direct-start-director-admission.cjs','tests/government190.cjs','tests/niko-air191.cjs','tests/qa460-contracts.cjs','qa/system242/contracts460.json','reports518/exact-evidence.json','reports519/exact-evidence.json']
Path('source-art/repair550/historical-pins.json').write_text(json.dumps({'scope':'Immutable earlier failures/receipts. New550 checks do not certify historical fixtures or waive full-release holds.','sha256':{p:H(p) for p in originals}},indent=2)+'\n',encoding='utf-8')
print('Registered four550 suites; all old suite commands and frozen evidence retained')
