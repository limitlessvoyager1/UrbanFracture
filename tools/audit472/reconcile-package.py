"""Reconcile the tested sky candidate with exact f79 arena additions, retaining shipping artwork."""
from pathlib import Path
import json,lzma,hashlib,re,shutil,subprocess
R=Path(__file__).resolve().parents[2];O=R/'out';V=R/'reports472'
hash=lambda b:hashlib.sha256(b).hexdigest()
m=json.loads((O/'__source342-manifest.json').read_text());assert m['revision']=='3b02397a7d4e18f13160'
old=json.loads(lzma.decompress((O/m['sourceFile']).read_bytes(),format=lzma.FORMAT_ALONE))
current={p.relative_to(R/'dist').as_posix():p.read_bytes().decode('utf8') for p in sorted((R/'dist').rglob('*.js'))}
assert old.keys()==current.keys()
changes={k for k in current if current[k]!=old[k]};expected={'game.js','game360.js','items319.js','wrestling-arena.js','wrestling-arena-view.js'};assert changes==expected,changes
before={p.relative_to(O).as_posix():hash(p.read_bytes()) for p in O.rglob('*') if p.is_file()}
# Use the concurrent publisher's exact revision ordering, preserving runtime parser order in HTML.
key=lambda name:(int(re.search(r'\d+',name).group()) if re.search(r'\d+',name) else 0,name)
current={k:current[k] for k in sorted(current,key=key)}
raw=json.dumps(current,ensure_ascii=False,separators=(',',':')).encode();packed=lzma.compress(raw,format=lzma.FORMAT_ALONE,filters=[{'id':lzma.FILTER_LZMA1,'preset':9|lzma.PRESET_EXTREME,'lc':4,'pb':0}]);assert lzma.decompress(packed,format=lzma.FORMAT_ALONE)==raw
rev=hash(packed)[:20];source='__source342-'+rev+'.lzma';loader='__code342-'+rev+'.js';code=(O/m['loaderFile']).read_text();assert code.count(m['sourceFile'])==1
(O/source).write_bytes(packed);(O/loader).write_text(code.replace(m['sourceFile'],source));html=[]
for p in O.rglob('*.html'):
 text=p.read_text(encoding='utf8');new=text.replace(m['loaderFile'],loader).replace('r342='+m['revision'],'r342='+rev)
 if new!=text:p.write_text(new,encoding='utf8');html.append(p.relative_to(O).as_posix())
for rel in [m['sourceFile'],m['loaderFile']]:
 target=O/rel;assert target.resolve().parent==O.resolve();target.unlink()
(O/'__source342-manifest.json').write_text(json.dumps({'revision':rev,'sourceFile':source,'loaderFile':loader,'sha256':hash(packed)},indent=2)+'\n')
assets=['pin-brandon.avif','pin-heroes.avif','pin-ref.avif','pinfall.ogg','ringside.avif']
for name in assets:
 rel='assets/wrestling-arena/'+name;assert rel not in before
 src=R/'dist'/rel;data=subprocess.check_output(['git','show','f79dfd85c406ae7ffda36d49fed47ae0f1990e4a:dist/'+rel],cwd=R);assert src.read_bytes()==data;shutil.copy2(src,O/rel)
after={p.relative_to(O).as_posix():hash(p.read_bytes()) for p in O.rglob('*') if p.is_file()};unchanged=set(before)-set(html)-{m['sourceFile'],m['loaderFile'],'__source342-manifest.json'};assert all(before[k]==after[k] for k in unchanged)
size=sum(((p.stat().st_size+511)//512)*512+512 if p.is_file() else 512 for p in O.rglob('*'))+1024;assert size<268435456,size
proof={'passed':True,'revision':rev,'priorCandidate':m['revision'],'arenaSource':'f79dfd85c406ae7ffda36d49fed47ae0f1990e4a','changedRemoteModules':sorted(expected),'newExactAssets':assets,'oldOutputFilesRetained':len(unchanged),'expandedBytes':size,'artReencoded':False}
(V/'reconciled-package.json').write_text(json.dumps(proof,indent=2)+'\n');print(json.dumps(proof))
