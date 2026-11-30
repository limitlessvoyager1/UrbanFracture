"""Explicit 495-based staged release. Original art and repair500 candidate retained."""
from pathlib import Path
import subprocess,json,hashlib,lzma,re,tarfile,io,shutil,datetime,importlib.util
R=Path(__file__).resolve().parents[2];E=(R/'../../../outputs/Release501').resolve();E.mkdir(exist_ok=True)
BASE='8f919ce7236a9595940048b6ed7fc1ba451a623a'
sha=lambda b:hashlib.sha256(b).hexdigest()
rows=subprocess.check_output(['git','ls-tree','-rz',BASE,'dist'],cwd=R).split(b'\0');selected=[]
for row in rows:
 if not row:continue
 meta,name=row.split(b'\t');n=name.decode()
 if n.endswith(('.js','.html')):selected.append((n,meta.split()[2].decode()))
data=subprocess.check_output(['git','cat-file','--batch'],input=('\n'.join(h for n,h in selected)+'\n').encode(),cwd=R);at=0;baseline={}
for n,h in selected:
 end=data.index(b'\n',at);header=data[at:end].split();size=int(header[2]);at=end+1;baseline[n[5:]]=data[at:at+size];at+=size+1
current=['counters248.js','jack-taylor.js','jack-protocols.js','nightshade-counter264.js','nightshade-drone351.js','energy-ui316.js','game.js','game360.js','enemies210.js','martial212.js']
new=['defense496.js','nightshade-counters496.js','nightshade-counter-view496.js','enemy-feedback497.js','enemy-feedback-view497.js','forest-ground499.js']
sources={n:b.decode('utf8') for n,b in baseline.items() if n.endswith('.js')}
for n in current+new:sources[n]=(R/'dist'/n).read_text(encoding='utf8')
entries={}
for n in ['index.html','downtown360.html']:
 text=baseline[n].decode('utf8')
 def before(anchor,names):
  global text
  target=re.search(r'<script src="'+re.escape(anchor)+r'(?:\?[^\"]*)?"\s*></script>',text)
  assert target,(n,anchor)
  text=text[:target.start()]+''.join('<script src="'+v+'?v=staged501"></script>' for v in names)+text[target.start():]
 before('woods139.js',['forest-ground499.js'])
 before('nightshade-skin360.js',['nightshade-counter-view496.js'])
 before('game360.js' if n=='downtown360.html' else 'game.js',['enemy-feedback-view497.js','defense496.js','nightshade-counters496.js','enemy-feedback497.js'])
 text=text.replace('Block and counter disabled for this experimental move set.','Block and counter enabled. Punch counter: press Attack for kick and drone missile.')
 entries[n]=text
order=lambda n:(int(re.search(r'\d+',n).group()) if re.search(r'\d+',n) else 0,n)
sources={n:sources[n] for n in sorted(sources,key=order)}
raw=json.dumps(sources,ensure_ascii=False,separators=(',',':')).encode();packed=lzma.compress(raw,format=lzma.FORMAT_ALONE,filters=[{'id':lzma.FILTER_LZMA1,'preset':9|lzma.PRESET_EXTREME,'lc':4,'pb':0}]);assert json.loads(lzma.decompress(packed,format=lzma.FORMAT_ALONE))==sources
revision=sha(packed)[:20];sf='__source342-'+revision+'.lzma';lf='__code342-'+revision+'.js'
prior=(R/'../../../outputs/Repair500/out-before-500-20261123T221241Z').resolve();assert prior.is_dir()
stage=E/('candidate-'+revision);assert not stage.exists(),'retain previous stage'
shutil.copytree(prior,stage)
old=json.loads((stage/'__source342-manifest.json').read_text());loader=(stage/old['loaderFile']).read_text();assert loader.count(old['sourceFile'])==1
for name in [old['sourceFile'],old['loaderFile']]:
 p=(stage/name).resolve();assert p.parent==stage.resolve();p.unlink()
(stage/sf).write_bytes(packed);(stage/lf).write_text(loader.replace(old['sourceFile'],sf),encoding='utf8',newline='\n')
(stage/'__source342-manifest.json').write_text(json.dumps({'revision':revision,'sourceFile':sf,'loaderFile':lf,'sha256':sha(packed)},indent=2)+'\n')
spec=importlib.util.spec_from_file_location('v',R/'tools/defense496/package-verify.py');v=importlib.util.module_from_spec(spec);spec.loader.exec_module(v)
excluded=set(json.loads((R/'qa/system242/published-downtown-render.json').read_text())['excluded'])
for n,text in entries.items():(stage/n).write_bytes(v.authored_entry(text,excluded,lf).encode())
# Both delivery entries are the actual published Downtown source, as in495.
(stage/'index.html').write_bytes(v.authored_entry(entries['downtown360.html'],excluded,lf).encode())
assets=json.loads((R/'tools/repair500/prior-assets.json').read_text())
for n,h in assets.items():assert sha((stage/n).read_bytes())==h,('prior asset',n)
cost=lambda p:((p.stat().st_size+511)//512)*512+512 if p.is_file() else 512
expanded=sum(cost(p) for p in stage.rglob('*'))+1024;assert expanded<256*1024*1024,expanded
plan={'schema':1,'baseCommit':BASE,'abandoned496Used':False,'artworkDeferred':True,'stableCertification':False,'currentModules':current,'newModules':new,'sources':{n:sha(s.encode()) for n,s in sources.items()},'entries':entries,'sourceRevision':revision,'sourceBankSHA256':sha(packed),'priorAssetsSHA256':sha((R/'tools/repair500/prior-assets.json').read_bytes()),'priorAssetsExact':len(assets),'expandedBytes':expanded,'capBytes':256*1024*1024,'stage':str(stage),'sourceBank':str(stage/sf),'frozenRepairCandidate':'0ecd6e25b8b827b26e96e15b13c111b02848d571','qaHolds':['full impact selection not rerun','manual animation and physical controller acceptance pending','historical failures remain visible','Broxton/Forest/Marcus artwork repair candidates deferred']}
(R/'tools/release501/selection.json').write_text(json.dumps(plan,indent=2)+'\n',encoding='utf8')
print(json.dumps({k:plan[k] for k in ['baseCommit','sourceRevision','priorAssetsExact','expandedBytes','capBytes','stage']}))
