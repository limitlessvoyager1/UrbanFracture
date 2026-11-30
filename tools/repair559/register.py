from pathlib import Path
import json
R=Path(__file__).resolve().parents[2]
def edit(p,fn):
 d=json.loads((R/p).read_text(encoding='utf8'));fn(d);(R/p).write_text(json.dumps(d,indent=2)+'\n',encoding='utf8',newline='\n')
checks=[('repair559-native',['node','--test','tests/repair559-native.cjs']),('repair559-installed',['node','tests/repair559-installed.cjs']),('repair559-delivery',['node','tools/repair559/worker-test.mjs'])]
def suites(d):
 for id,cmd in checks:
  if not any(q['id']==id for q in d['suites']):d['suites'].append(dict(id=id,command=cmd,framework='source-bound559',profiles=['initial','release'],critical=True,timeoutMs=180000))
edit('qa/system242/suites.json',suites)
spec='qa/system242/repair559-spec.md'
def feature(d):
 f=next(q for q in d['features'] if q['id']=='campaign-world')
 for p in ['tools/repair559/**','release558/**','reports558/**','source-art/repair559/**','artwork/assets/repair559/**','tests/repair559-native.cjs','tests/repair559-installed.cjs',spec]:
  if p not in f['sources']:f['sources'].append(p)
 for id,_ in checks:
  if id not in f['suites']:f['suites'].append(id)
 if spec not in f['specs']:f['specs'].append(spec)
edit('qa/system242/features.json',feature)
def content(d):
 if not any(q['id']=='repair559-current' for q in d['records']):d['records'].append(dict(id='repair559-current',type='mechanic',spec=spec,suites=[id for id,_ in checks],visualScenarios=['niko-ankle-release-cleanup','marcus-uppercut']))
edit('qa/system242/qa500/content500.json',content)
