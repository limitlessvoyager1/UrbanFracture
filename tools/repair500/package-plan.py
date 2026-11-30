"""Read-only package500 projection. Never mutates existing out or production."""
from pathlib import Path
import json,hashlib,lzma,re,importlib.util
R=Path(__file__).resolve().parents[2];D=R/'dist';O=R/'out';OUT=R/'../../../outputs/Repair500';OUT.mkdir(parents=True,exist_ok=True)
sha=lambda b:hashlib.sha256(b).hexdigest();cost=lambda b:((len(b)+511)//512)*512+512
contract=json.loads((R/'tools/defense496/package-contract.json').read_text());m=json.loads((O/'__source342-manifest.json').read_text())
source={p.relative_to(D).as_posix():p.read_bytes().decode('utf8') for p in D.rglob('*.js')};order=lambda n:(int(re.search(r'\d+',n).group()) if re.search(r'\d+',n) else 0,n);source={n:source[n] for n in sorted(source,key=order)}
raw=json.dumps(source,ensure_ascii=False,separators=(',',':')).encode();packed=lzma.compress(raw,format=lzma.FORMAT_ALONE,filters=[{'id':lzma.FILTER_LZMA1,'preset':9|lzma.PRESET_EXTREME,'lc':4,'pb':0}]);assert lzma.decompress(packed,format=lzma.FORMAT_ALONE)==raw
rev=sha(packed)[:20];sf='__source342-'+rev+'.lzma';lf='__code342-'+rev+'.js';loader=(O/m['loaderFile']).read_text();assert loader.count(m['sourceFile'])==1;loader=loader.replace(m['sourceFile'],sf)
excluded=set(json.loads((R/'qa/system242/published-downtown-render.json').read_text())['excluded']);spec=importlib.util.spec_from_file_location('v',R/'tools/defense496/package-verify.py');v=importlib.util.module_from_spec(spec);spec.loader.exec_module(v)
writes={sf:packed,lf:loader.encode(),'__source342-manifest.json':(json.dumps({'revision':rev,'sourceFile':sf,'loaderFile':lf,'sha256':sha(packed)},indent=2)+'\n').encode()}
for name,src in contract['entrySources'].items():writes[name]=v.authored_entry((D/src).read_text(encoding='utf8'),excluded,lf).encode()
# Explicit reviewed entry closure, NOT inferred by unreferenced-file wildcard.
keep=['assets/broxton497/chokeslam-burgundy.avif','assets/broxton497/chokeslam-navy.avif','assets/broxton498/arena-pin-hd.webp','assets/broxton498/necklace-patches.png','assets/forest499/bruno-guard.webp']
keep+=['assets/broxton497/'+color+'-'+str(n)+'.webp' for color in ['navy','burgundy'] for n in range(4)]
off=['assets/forest499/'+n+'.webp' for n in ['forest-block','getup','hurt','locomotion','primary134','supine']]+['assets/gunner499/poses-v1.webp']
entry=(D/'downtown360.html').read_text();active=set(re.findall(r'<script src="([^"?]+)',entry))-excluded
assert 'broxton-view497.js' in active,'review dynamic closure if owner changes'
for p in off:
 assert p not in contract['requiredAssets'] and not (O/p).exists(),'cannot omit required or existing asset'
 refs=[n for n,s in source.items() if p in s];assert not set(refs)&active,('OFF path now active',p,refs)
for p in keep:writes[p]=(D/p).read_bytes()
removed={m['sourceFile'],m['loaderFile']}-{sf,lf};current=sum(cost(p.read_bytes()) if p.is_file() else 512 for p in O.rglob('*'))+1024
projected=current-sum(cost((O/n).read_bytes()) for n in removed)
for n,b in writes.items():projected+=cost(b)-(cost((O/n).read_bytes()) if (O/n).exists() else 0)
newdirs=set()
for n in writes:
 p=(O/n).parent
 while p!=O:
  if not p.exists():newdirs.add(p)
  p=p.parent
projected+=512*len(newdirs)
rows=lambda ns:[{'path':p,'bytes':(D/p).stat().st_size,'tarBytes':cost((D/p).read_bytes()),'sha256':sha((D/p).read_bytes())} for p in ns]
report={'scope':'Dry-run only, no output deletion/write; all current JS retained; all existing delivered assets preserved with unchanged transforms. Explicit OFF new candidate list only. Not visual certification.','cap':256*1024*1024,'currentExpandedBytes':current,'projectedExpandedBytes':projected,'overCapBytes':max(0,projected-256*1024*1024),'fits':projected<256*1024*1024,'sourceStrings':len(source),'bankBytes':len(packed),'oldBankBytes':(O/m['sourceFile']).stat().st_size,'revision':rev,'keep':rows(keep),'omitNewOffOnly':rows(off),'addedAssetTarBytes':sum(cost((D/p).read_bytes()) for p in keep),'omittedCandidateTarBytes':sum(cost((D/p).read_bytes()) for p in off),'newDirectoryBytes':len(newdirs)*512,'blocker':'Enabled exact art exceeds available headroom. OFF omissions save nothing from existing out because none are packaged. Need explicit reviewed subset or specifically authorized existing asset transformation/removal; no cap increase/recompression applied.'}
(OUT/'package-projection.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps({k:report[k] for k in ['currentExpandedBytes','projectedExpandedBytes','overCapBytes','fits','sourceStrings','bankBytes','oldBankBytes','addedAssetTarBytes','omittedCandidateTarBytes']}))


# Explicit opt-in concrete staging. Intentionally retains the FAIL cap decision.
if '--stage' in __import__('sys').argv:
 import shutil,datetime
 stamp=datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%dT%H%M%SZ')
 stage=OUT/('candidate-'+stamp+'-'+rev)
 assert not stage.exists(),'new staging only; never overwrite'
 before={p.relative_to(O).as_posix():sha(p.read_bytes()) for p in O.rglob('*') if p.is_file()}
 sourcePins={n:sha(s.encode('utf8')) for n,s in source.items()}
 entryPins={n:sha((D/n).read_bytes()) for n in {'index.html',*contract['entrySources'].values()}}
 shutil.copytree(O,stage)
 for n in removed:
  target=(stage/n).resolve();assert target.parent==stage.resolve() and n in {m['sourceFile'],m['loaderFile']};target.unlink()
 for n,b in writes.items():
  target=stage/n;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(b)
 after={p.relative_to(stage).as_posix():sha(p.read_bytes()) for p in stage.rglob('*') if p.is_file()}
 priorUnchanged=set(before)-set(writes)-removed
 assert all(before[n]==after[n] for n in priorUnchanged),'prior delivery byte preservation'
 priorAssets={n:h for n,h in before.items() if n.startswith('assets/') or n.endswith(('.webp','.avif','.png','.jpg','.ogg','.css'))}
 assert all(after[n]==h for n,h in priorAssets.items()),'ALL prior assets identical'
 assert all(not(stage/n).exists() for n in off),'OFF assets omitted'
 assert json.loads(lzma.decompress((stage/sf).read_bytes(),format=lzma.FORMAT_ALONE))==source,'all713 current source strings exact'
 for name,src in contract['entrySources'].items():
  assert (stage/name).read_bytes()==v.authored_entry((D/src).read_text(encoding='utf8'),excluded,lf).encode(),'exact actual authored entry'
 for n in keep:assert (stage/n).read_bytes()==(D/n).read_bytes(),'new asset byte identity'
 actual=sum(cost(p.read_bytes()) if p.is_file() else 512 for p in stage.rglob('*'))+1024
 assert actual==projected,'exact expanded512block size'
 assert before=={p.relative_to(O).as_posix():sha(p.read_bytes()) for p in O.rglob('*') if p.is_file()},'EXISTING out untouched'
 assert sourcePins=={p.relative_to(D).as_posix():sha(p.read_bytes()) for p in D.rglob('*.js')},'no concurrent productionJS change'
 assert all(sha((D/n).read_bytes())==h for n,h in entryPins.items()),'no concurrent HTML change'
 receipt={**report,'scope':'Concrete OUTPUTS-only full current candidate; no deployment or existing out mutations. Prior assets exact, no image encoding changes; OFF7 omitted. Not a full art/gameplay/physical-controller/performance certificate.',
 'stagingDirectory':str(stage.resolve()),'capStatus':'PASS' if actual<report['cap'] else 'FAIL','publishableUnderExistingCap':actual<report['cap'],'expandedTarBytes512Blocks':actual,'differenceFromExistingOut':actual-current,
 'allPriorAssetSHAEquality':True,'priorAssetCount':len(priorAssets),'priorUnchangedFileCount':len(priorUnchanged),'existingOutUnchanged':True,
 'replacedSourceContainerFiles':sorted(removed),'changedFiles':sorted(n for n in writes if before.get(n)!=after[n]),'addedFiles':sorted(set(after)-set(before)),
 'sourceJSFingerprints':sourcePins,'authoredHTMLFingerprints':entryPins,'stagedFileFingerprints':after,'priorAssetFingerprints':priorAssets,
 'checks':{'allCurrentSourceStrings':True,'actualPublishedEntryTransform':True,'all13NewAssetsExact':True,'allPriorAssetsExact':True,'off7Absent':True,'existingOutUntouched':True,'concurrentSourceGuard':True},
 'holds':['Existing256MiBcap FAIL; no cap exception requested or applied.','Manual visual/art/source coverage holds remain; new Broxton walk HOLD not registered or included.','Not a formal broad QA/whole-game/browser/hardware/performance certificate.','Historical defense496 contract unchanged; old failed receipts preserved.']}
 receiptPath=OUT/('candidate-'+stamp+'-'+rev+'-receipt.json');receiptPath.write_text(json.dumps(receipt,indent=2)+'\n')
 (OUT/'latest-candidate.json').write_text(json.dumps({'stagingDirectory':str(stage.resolve()),'receipt':str(receiptPath.resolve()),'receiptSHA256':sha(receiptPath.read_bytes()),'capStatus':receipt['capStatus'],'expandedBytes':actual},indent=2)+'\n')
 print(json.dumps({'stagingDirectory':str(stage.resolve()),'receipt':str(receiptPath.resolve()),'capStatus':receipt['capStatus'],'expandedBytes':actual,'priorAssetsExact':len(priorAssets)}))
