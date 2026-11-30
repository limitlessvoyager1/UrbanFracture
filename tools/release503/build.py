"""Full saved495-derived repair, with explicit registration-only asset retirement."""
from pathlib import Path
import json,hashlib,lzma,re,shutil,importlib.util,datetime
R=Path(__file__).resolve().parents[2];E=(R/'../../../outputs/Release503').resolve();sha=lambda b:hashlib.sha256(b).hexdigest()
old=json.loads((R/'tools/repair500/package-contract.json').read_text());proof=json.loads((E/'registration-final-PASSED.json').read_text());assert proof['status']=='passed' and all(not q['changed'] for q in proof['rows'].values())
source={p.relative_to(R/'dist').as_posix():p.read_bytes().decode('utf8') for p in (R/'dist').rglob('*.js')}
assert sha((R/'dist/reina-registration502.js').read_bytes())==json.loads((R/'tools/release502/package-contract.json').read_text())['sourceJS']['reina-registration502.js']
assert {n:sha(s.encode()) for n,s in source.items() if n not in ['reina-registration502.js','reina-registration503.js']}==old['sourceJSFingerprints'],'all713 saved original JS unchanged'
order=lambda n:(int(re.search(r'\d+',n).group()) if re.search(r'\d+',n) else 0,n);source={n:source[n] for n in sorted(source,key=order)}
raw=json.dumps(source,ensure_ascii=False,separators=(',',':')).encode();packed=lzma.compress(raw,format=lzma.FORMAT_ALONE,filters=[{'id':lzma.FILTER_LZMA1,'preset':9|lzma.PRESET_EXTREME,'lc':4,'pb':0}]);rev=sha(packed)[:20];sf='__source342-'+rev+'.lzma';lf='__code342-'+rev+'.js'
prior=(R/'../../../outputs/Release501/retained-full-repair500-20261124T023257Z').resolve();assert prior.is_dir();stage=E/('candidate-'+rev);assert not stage.exists();shutil.copytree(prior,stage)
m=json.loads((stage/'__source342-manifest.json').read_text());loader=(stage/m['loaderFile']).read_text();assert loader.count(m['sourceFile'])==1
for n in [m['sourceFile'],m['loaderFile']]:
 p=(stage/n).resolve();assert p.parent==stage; p.unlink()
(stage/sf).write_bytes(packed);(stage/lf).write_text(loader.replace(m['sourceFile'],sf),encoding='utf8',newline='\n');(stage/'__source342-manifest.json').write_text(json.dumps({'revision':rev,'sourceFile':sf,'loaderFile':lf,'sha256':sha(packed)},indent=2)+'\n')
spec=importlib.util.spec_from_file_location('v',R/'tools/defense496/package-verify.py');v=importlib.util.module_from_spec(spec);spec.loader.exec_module(v);excluded=set(json.loads((R/'qa/system242/published-downtown-render.json').read_text())['excluded']);entry=(R/'dist/downtown360.html').read_text(encoding='utf8');built=v.authored_entry(entry,excluded,lf).encode()
for n in ['index.html','downtown360.html']:(stage/n).write_bytes(built)
records=json.loads((R/'source-art/registration502/provenance.json').read_text())['records']+json.loads((R/'source-art/registration503/provenance.json').read_text())['records'];retired=[]
for row in records:
 p=(stage/row['originalPath']).resolve();assert p.is_relative_to(stage/'assets/sprites') and p.is_file() and sha(p.read_bytes())==row['originalSHA'];p.unlink()
 q=stage/row['registrationPath'];q.parent.mkdir(exist_ok=True);shutil.copyfile(R/'dist'/row['registrationPath'],q);assert sha(q.read_bytes())==row['maskSHA'];retired.append(row)
cost=lambda p:((p.stat().st_size+511)//512)*512+512 if p.is_file() else 512
expanded=sum(cost(p) for p in stage.rglob('*'))+1024
c={'schema':1,'id':'repair503-registration-only','baseBuild':495,'stagedLiveCommit':'8dbe598fc9b639c840d8df3f4ab1f501b65c15fc','savedRepairCommit':'0ecd6e25b8b827b26e96e15b13c111b02848d571','abandoned496Used':False,'historicalContractSHA256':sha((R/'tools/repair500/package-contract.json').read_bytes()),'priorAssetsSHA256':sha((R/'tools/repair500/prior-assets.json').read_bytes()),'registrationOnlyRetirements':retired,'newArtwork':old['requiredNewAssets'],'offAssets':old['offCandidateAssets'],'sourceJS':{n:sha(s.encode()) for n,s in source.items()},'entrySources':{n:sha((R/'dist'/n).read_bytes()) for n in ['index.html','downtown360.html']},'sourceRevision':rev,'sourceBankSHA256':sha(packed),'expandedBytes':expanded,'expandedCap':268435456,'providerInputCap':268435456,'stage':str(stage),'proofInputs':{n:sha((E/n).read_bytes()) for n in ['registration-final-baseline.json','registration-final-masks.json','registration-final-PASSED.json']},'fullImpactExecuted':False,'certified':False,'holds':['original diagnostic2 cold-context differences preserved; final fresh-context proof passes','charge141 and controller144 remain failed','full impact/profile and physical hardware, performance, manual visual acceptance pending','Forest new animation/Gunner pair and Broxton499 walk/Marcus source candidates remain OFF']}
(R/'tools/release503/package-contract.json').write_text(json.dumps(c,indent=2)+'\n');print(json.dumps({'stage':str(stage),'sourceStrings':len(source),'expandedBytes':expanded,'registrationSavings':sum(x['originalBytes']-x['maskBytes'] for x in records),'originalDisplayedArtworkUnchanged':True}))
