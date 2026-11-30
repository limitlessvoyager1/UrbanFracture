from pathlib import Path
import json
def load(p):return json.loads(Path(p).read_text())
def save(p,d):Path(p).write_text(json.dumps(d,indent=2)+'\n')
new=[('repair554-native',['node','--test','tests/repair554-native.cjs']),('repair554-installed',['node','tests/repair554-installed.cjs'])]
d=load('qa/system242/suites.json')
for id,cmd in new:
 if not any(q['id']==id for q in d['suites']):d['suites'].append({'id':id,'command':cmd,'framework':'versioned554-native-and-installed','profiles':['initial','release'],'critical':True,'timeoutMs':180000})
save('qa/system242/suites.json',d)
d=load('qa/system242/features.json');f=next(q for q in d['features'] if q['id']=='repair538')
for p in ['tools/repair553/**','release553/**','tools/repair554/**','release554/**','source-art/repair554/**','artwork/assets/repair554/**','tests/repair554-native.cjs','tests/repair554-installed.cjs','qa/system242/repair554-spec.md']:
 if p not in f['sources']:f['sources'].append(p)
for id,_ in new:
 if id not in f['suites']:f['suites'].append(id)
if 'qa/system242/repair554-spec.md' not in f['specs']:f['specs'].append('qa/system242/repair554-spec.md')
save('qa/system242/features.json',d)
d=load('qa/system242/qa500/content500.json')
for id,type in [('repair554-rear-marcus-art','asset'),('repair554-forest-ground-blade','asset'),('repair554-crowd-projection','mechanic'),('repair554-home-world','mechanic'),('repair554-niko-held-cleanup','asset')]:
 if not any(q['id']==id for q in d['records']):d['records'].append({'id':id,'type':type,'spec':'qa/system242/repair554-spec.md','suites':[q[0] for q in new],'visualScenarios':['repair554-ground-size','repair554-rear-maul','repair554-home-window-states','normal-crowd-readability']})
save('qa/system242/qa500/content500.json',d)
print('Registered two current554 gates and provisional content; all original commands and failures preserved')
