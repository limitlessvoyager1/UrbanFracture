from pathlib import Path
import json,hashlib,lzma,sys,importlib.util
from PIL import Image
R=Path(__file__).resolve().parents[2];D=Path(sys.argv[1]).resolve();c=json.loads((R/'tools/release503/package-contract.json').read_text());sha=lambda b:hashlib.sha256(b).hexdigest()
assert c['baseBuild']==495 and not c['abandoned496Used'] and not c['certified']
assert sha((R/'tools/repair500/package-contract.json').read_bytes())==c['historicalContractSHA256'];assert sha((R/'tools/repair500/prior-assets.json').read_bytes())==c['priorAssetsSHA256']
retired={r['originalPath']:r for r in c['registrationOnlyRetirements']};assert set(retired)=={'assets/sprites/reina-v1.webp','assets/sprites/reina-walk-v1.webp','assets/sprites/reina-refined-v1.webp'}
prior=json.loads((R/'tools/repair500/prior-assets.json').read_text());assert len(prior)==1428
for n,h in prior.items():
 if n not in retired:assert sha((D/n).read_bytes())==h,('prior art changed',n)
 else:
  row=retired[n];assert not(D/n).exists() and h==row['originalSHA'];assert sha((R/'dist'/n).read_bytes())==row.get('sourceSHA',h);assert 'retainedOriginal' not in row or sha((R/row['retainedOriginal']).read_bytes())==h,'exact prior delivered RGB archive'
for row in c['newArtwork']:assert sha((D/row['path']).read_bytes())==row['sha256'],('new artwork changed',row['path'])
for row in retired.values():
 original=Image.open(R/'dist'/row['originalPath']).convert('RGBA');mask=Image.open(D/row['registrationPath']).convert('RGBA');assert list(original.size)==list(mask.size)==row['dimensions'];assert original.getchannel('A').tobytes()==mask.getchannel('A').tobytes();assert sha(mask.getchannel('A').tobytes())==row['alphaSHA'];assert sha((D/row['registrationPath']).read_bytes())==row['maskSHA'];assert (D/row['registrationPath']).read_bytes()==(R/'dist'/row['registrationPath']).read_bytes()
expected={n for n in prior if n.startswith('assets/') and n not in retired}|{r['path'] for r in c['newArtwork']}|{r['registrationPath'] for r in retired.values()}
assert {p.relative_to(D).as_posix() for p in (D/'assets').rglob('*') if p.is_file()}==expected,'exact asset set'
assert all(not(D/r['path']).exists() for r in c['offAssets'])
m=json.loads((D/'__source342-manifest.json').read_text());assert m['revision']==c['sourceRevision'];packed=(D/m['sourceFile']).read_bytes();assert sha(packed)==m['sha256']==c['sourceBankSHA256'];bank=json.loads(lzma.decompress(packed,format=lzma.FORMAT_ALONE));assert {n:sha(s.encode()) for n,s in bank.items()}==c['sourceJS']
assert {p.relative_to(R/'dist').as_posix():sha(p.read_bytes()) for p in (R/'dist').rglob('*.js')}==c['sourceJS'];assert all(sha((R/'dist'/n).read_bytes())==h for n,h in c['entrySources'].items())
text=(R/'dist/downtown360.html').read_text(encoding='utf8');assert text.index('reina-registration502.js')<text.index('<script src="sprites.js');assert text.index('reina-registration503.js')<text.index('<script src="sprites.js');assert 'reina-registration502.js' in json.loads((R/'tools/fighter-render/manifest.json').read_text())['dataModules']
spec=importlib.util.spec_from_file_location('v',R/'tools/defense496/package-verify.py');v=importlib.util.module_from_spec(spec);spec.loader.exec_module(v);excluded=set(json.loads((R/'qa/system242/published-downtown-render.json').read_text())['excluded']);entry=v.authored_entry(text,excluded,m['loaderFile']).encode()
for n in ['index.html','downtown360.html']:assert (D/n).read_bytes()==entry
cost=lambda p:((p.stat().st_size+511)//512)*512+512 if p.is_file() else 512
expanded=sum(cost(p) for p in D.rglob('*'))+1024;assert expanded==c['expandedBytes'] and expanded<c['expandedCap'];print(json.dumps({'status':'passed','baseBuild':495,'sourceStrings':len(bank),'priorAssetsExact':1425,'newArtworkExact':len(c['newArtwork']),'explicitRegistrationReferences':3,'expandedBytes':expanded,'providerUploadSizeMustStillBeChecked':True,'stableCertification':False}))
