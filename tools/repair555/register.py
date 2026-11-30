from pathlib import Path
import json
R=Path(__file__).resolve().parents[2]
def read(p):return json.loads((R/p).read_text(encoding='utf8'))
def save(p,d):(R/p).write_text(json.dumps(d,indent=2)+'\n',encoding='utf8',newline='\n')
new=[('weather555-native',['node','--test','tests/weather555.cjs']),('weather555-ui',['node','tests/weather555-ui.cjs']),('weather555-delivery',['node','tools/repair555/worker-test.mjs'])]
d=read('qa/system242/suites.json')
for id,cmd in new:
 if not any(q['id']==id for q in d['suites']):d['suites'].append({'id':id,'command':cmd,'framework':'versioned555-world-forecast','profiles':['initial','release'],'critical':True,'timeoutMs':180000})
save('qa/system242/suites.json',d)
d=read('qa/system242/features.json');f=next(q for q in d['features'] if q['id']=='campaign-world')
for n in ['tools/repair555/**','release555/**','reports555/**','tests/weather555.cjs','tests/weather555-ui.cjs','qa/system242/weather555-spec.md']:
 if n not in f['sources']:f['sources'].append(n)
for id,_ in new:
 if id not in f['suites']:f['suites'].append(id)
if 'qa/system242/weather555-spec.md' not in f['specs']:f['specs'].append('qa/system242/weather555-spec.md')
save('qa/system242/features.json',d)
d=read('qa/system242/qa500/content500.json')
if not any(q['id']=='weather555-phone' for q in d['records']):d['records'].append({'id':'weather555-phone','type':'mechanic','spec':'qa/system242/weather555-spec.md','suites':[id for id,_ in new],'visualScenarios':['phone-weather-hourly','home-weather-current']})
save('qa/system242/qa500/content500.json',d)
print('Registered forecast checks and provisional content; earlier gates unchanged.')
