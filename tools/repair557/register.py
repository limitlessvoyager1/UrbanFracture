from pathlib import Path
import json
R=Path(__file__).resolve().parents[2]
def edit(p,fn):
 d=json.loads((R/p).read_text(encoding='utf8'));fn(d);(R/p).write_text(json.dumps(d,indent=2)+'\n',encoding='utf8',newline='\n')
checks=[('repair557-native',['node','--test','tests/repair557-native.cjs']),('repair557-installed',['node','tests/repair557-installed.cjs']),('repair557-delivery',['node','tools/repair557/worker-test.mjs'])]
def suites(d):
 for id,cmd in checks:
  if not any(q['id']==id for q in d['suites']):d['suites'].append(dict(id=id,command=cmd,framework='versioned557-current-contract',profiles=['initial','release'],critical=True,timeoutMs=180000))
edit('qa/system242/suites.json',suites)
spec='qa/system242/repair557-spec.md'
def features(d):
 f=next(q for q in d['features'] if q['id']=='campaign-world')
 for p in ['tools/repair557/**','release557/**','reports557/**','source-art/repair557/**','artwork/assets/repair557/**','tests/repair557-native.cjs','tests/repair557-installed.cjs',spec]:
  if p not in f['sources']:f['sources'].append(p)
 for id,_ in checks:
  if id not in f['suites']:f['suites'].append(id)
 if spec not in f['specs']:f['specs'].append(spec)
edit('qa/system242/features.json',features)
def content(d):
 if not any(q['id']=='repair557-current' for q in d['records']):d['records'].append(dict(id='repair557-current',type='mechanic',spec=spec,suites=[id for id,_ in checks],visualScenarios=['marcus-low-kick','current-full-render-proof','live-home-weather']))
edit('qa/system242/qa500/content500.json',content)
