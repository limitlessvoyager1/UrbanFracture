from pathlib import Path
import json
R=Path(__file__).resolve().parents[2]
def edit(p,fn):
 d=json.loads((R/p).read_text(encoding='utf8'));fn(d);(R/p).write_text(json.dumps(d,indent=2)+'\n',encoding='utf8',newline='\n')
checks=[('repair556-native',['node','--test','tests/repair556-native.cjs']),('home556-ui',['node','tests/home556-ui.cjs']),('niko556-air',['node','tests/niko556-air.cjs']),('repair556-delivery',['node','tools/repair556/worker-test.mjs']),('repair556-preservation',['node','tests/repair556-preservation.cjs']),('repair556-render',['node','tests/repair556-render.cjs'])]
def suites(d):
 for id,cmd in checks:
  if not any(q['id']==id for q in d['suites']):d['suites'].append(dict(id=id,command=cmd,framework='versioned556-current-contract',profiles=['initial','release'],critical=True,timeoutMs=180000))
edit('qa/system242/suites.json',suites)
spec='qa/system242/repair556-spec.md'
def features(d):
 f=next(q for q in d['features'] if q['id']=='campaign-world')
 for p in ['tools/repair556/**','release556/**','reports556/**','source-archive/repair556/**','tests/repair556-native.cjs','tests/home556-ui.cjs','tests/niko556-air.cjs','tests/repair556-preservation.cjs','tests/repair556-render.cjs',spec]:
  if p not in f['sources']:f['sources'].append(p)
 for id,_ in checks:
  if id not in f['suites']:f['suites'].append(id)
 if spec not in f['specs']:f['specs'].append(spec)
edit('qa/system242/features.json',features)
def content(d):
 if not any(q['id']=='repair556-current' for q in d['records']):d['records'].append(dict(id='repair556-current',type='mechanic',spec=spec,suites=[id for id,_ in checks],visualScenarios=['marcus-current-attacks','home-window-preview','settled-support-wait']))
edit('qa/system242/qa500/content500.json',content)
