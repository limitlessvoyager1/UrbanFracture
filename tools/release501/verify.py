from pathlib import Path
import json,hashlib,lzma,sys,importlib.util
R=Path(__file__).resolve().parents[2];D=Path(sys.argv[1]).resolve();c=json.loads((R/'tools/release501/selection.json').read_text());sha=lambda b:hashlib.sha256(b).hexdigest()
assert c['baseCommit']=='8f919ce7236a9595940048b6ed7fc1ba451a623a' and not c['abandoned496Used'] and c['artworkDeferred']
assert sha((R/'tools/repair500/prior-assets.json').read_bytes())==c['priorAssetsSHA256']
assets=json.loads((R/'tools/repair500/prior-assets.json').read_text())
for n,h in assets.items():assert sha((D/n).read_bytes())==h,('changed495art',n)
assert len(assets)==1428
assert {p.relative_to(D).as_posix() for p in (D/'assets').rglob('*') if p.is_file()}=={n for n in assets if n.startswith('assets/')},'no new artwork enters staged release'
m=json.loads((D/'__source342-manifest.json').read_text());assert m['revision']==c['sourceRevision'];b=(D/m['sourceFile']).read_bytes();assert sha(b)==c['sourceBankSHA256']==m['sha256'];sources=json.loads(lzma.decompress(b,format=lzma.FORMAT_ALONE));assert {n:sha(s.encode()) for n,s in sources.items()}==c['sources']
for n in c['currentModules']+c['newModules']:assert sha((R/'dist'/n).read_text(encoding='utf8').encode())==c['sources'][n],('current module changed',n)
spec=importlib.util.spec_from_file_location('v',R/'tools/defense496/package-verify.py');v=importlib.util.module_from_spec(spec);spec.loader.exec_module(v);excluded=set(json.loads((R/'qa/system242/published-downtown-render.json').read_text())['excluded'])
expected=v.authored_entry(c['entries']['downtown360.html'],excluded,m['loaderFile']).encode()
for n in ['index.html','downtown360.html']:assert (D/n).read_bytes()==expected
for deferred in ['broxton497.js','broxton-view497.js','broxton-chokeslam497-data.js','bruno499-view.js','gunner499.js']:assert deferred not in sources and ('UF342("'+deferred+'")').encode() not in expected
cost=lambda p:((p.stat().st_size+511)//512)*512+512 if p.is_file() else 512
expanded=sum(cost(p) for p in D.rglob('*'))+1024;assert expanded==c['expandedBytes'] and expanded<c['capBytes']
E=(R/'../../../outputs/Release501').resolve();(E/'verified-sources.json').write_text(json.dumps(sources,ensure_ascii=False),encoding='utf8')
print(json.dumps({'status':'passed','base':'495','sourceStrings':len(sources),'assetsExact':len(assets),'expandedBytes':expanded,'deferredArtwork':True,'stableCertification':False}))
