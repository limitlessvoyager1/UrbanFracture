"""Exact-byte repair candidate checker; old256MiBcontract remains unchanged."""
from pathlib import Path
import argparse,json,hashlib,lzma,importlib.util
R=Path(__file__).resolve().parents[2];p=argparse.ArgumentParser();p.add_argument('directory',type=Path);a=p.parse_args();D=a.directory.resolve();c=json.loads((R/'tools/repair500/package-contract.json').read_text());sha=lambda b:hashlib.sha256(b).hexdigest()
assert c['expandedTarCapBytes']==276824064 and c['authorization']['date']=='2026-11-23'
for section in ['historicalContract','priorAssets']:
 q=c[section];assert sha((R/q['path']).read_bytes())==q['sha256'],section+' frozen bytes'
prior=json.loads((R/c['priorAssets']['path']).read_text());assert len(prior)==1428
for name,h in prior.items():assert sha((D/name).read_bytes())==h,('prior asset changed',name)
for q in c['requiredNewAssets']:assert sha((D/q['path']).read_bytes())==q['sha256'],('new asset changed',q['path'])
assert all(not(D/q['path']).exists() for q in c['offCandidateAssets'])
manifest=json.loads((D/'__source342-manifest.json').read_text());assert manifest['revision']==c['sourceRevision'];packed=(D/manifest['sourceFile']).read_bytes();assert sha(packed)==manifest['sha256'];bank=json.loads(lzma.decompress(packed,format=lzma.FORMAT_ALONE))
assert {n:sha(s.encode()) for n,s in bank.items()}==c['sourceJSFingerprints'],'bank exact current source'
assert {p.relative_to(R/'dist').as_posix():sha(p.read_bytes()) for p in (R/'dist').rglob('*.js')}==c['sourceJSFingerprints'],'current JS changed'
assert all(sha((R/'dist'/n).read_bytes())==h for n,h in c['authoredHTMLFingerprints'].items()),'authored HTML changed'
spec=importlib.util.spec_from_file_location('old_transform',R/'tools/defense496/package-verify.py');v=importlib.util.module_from_spec(spec);spec.loader.exec_module(v);old=json.loads((R/'tools/defense496/package-contract.json').read_text());excluded=set(json.loads((R/'qa/system242/published-downtown-render.json').read_text())['excluded'])
for name,src in old['entrySources'].items():assert (D/name).read_bytes()==v.authored_entry((R/'dist'/src).read_text(encoding='utf8'),excluded,manifest['loaderFile']).encode(),'authored entry transform'
cost=lambda size:((size+511)//512)*512+512
expanded=sum(cost(q.stat().st_size) if q.is_file() else 512 for q in D.rglob('*'))+1024
assert expanded==c['expectedExpandedTarBytes'] and expanded<c['expandedTarCapBytes'],('approved cap',expanded,c['expandedTarCapBytes'])
print(json.dumps({'status':'passed','sourceStrings':len(bank),'priorAssetsExact':len(prior),'newAssetsExact':len(c['requiredNewAssets']),'expandedBytes':expanded,'capBytes':c['expandedTarCapBytes'],'stableCertification':False}))
