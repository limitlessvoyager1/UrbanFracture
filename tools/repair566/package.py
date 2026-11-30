"""Build566 candidate preserving exact live565 source and existing artwork."""
from pathlib import Path
import json,lzma,hashlib,gzip,re
R=Path(__file__).resolve().parents[2]; B=R/'release565';O=R/'release566';(O/'objects').mkdir(parents=True,exist_ok=True)
J=lambda v:json.dumps(v,ensure_ascii=False,separators=(',',':'))
H=lambda b:hashlib.sha256(b).hexdigest()
old=json.loads((B/'objects/__source342-manifest.json').read_text())
base=json.loads(lzma.decompress((R/'release516/site'/old['baseSource']).read_bytes()))
overrides=json.loads(lzma.decompress((B/'objects'/old['sourceFile']).read_bytes()))
existing=base|overrides;changes=[]
for name in existing:
 p=R/'dist'/name
 if p.is_file() and p.read_text()!=existing[name]:changes.append(name);overrides[name]=p.read_text()
assert set(changes)=={'forest504-view.js','forest-grab501-view.js','legthrow-view286.js','niko-view185.js','orion-view384.js','game360.js','hero-bosses-view.js'},changes
packed=lzma.compress(J(overrides).encode(),format=lzma.FORMAT_ALONE,preset=6);sig=H(packed)
source=dict(old,revision=sig[:20],sha256=sig,sourceFile=f'__source342-{sig[:20]}.lzma',loaderFile=f'__code342-{sig[:20]}.js')
prior=json.loads((B/'asset-manifest.json').read_text());pp=json.loads((B/'upload-plan.json').read_text());storage=prior['storageRelease']
# Git may check text out as CRLF. Restore only the exact hash-matching published bytes.
for n,q in pp['files'].items():
 b=(R/q['file']).read_bytes()
 if H(b)!=q['sha256']:
  b=b.replace(b'\r\n',b'\n');assert H(b)==q['sha256'],n
  p=O/'objects'/n;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(b);q['file']=p.relative_to(R).as_posix()
removed={old['sourceFile'],old['loaderFile'],'__source342-manifest.json','index.html'}
files={n:q for n,q in prior['files'].items() if n not in removed};plan={n:q for n,q in pp['files'].items() if n not in removed}
def obj(n,typ,b):
 p=O/'objects'/n;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(b);q=dict(size=len(b),type=typ,sha256=H(b),storageKey=f'releases/{storage}/objects/{H(b)}');files[n]=q;plan[n]=dict(q,file=p.relative_to(R).as_posix())
obj(source['sourceFile'],'application/octet-stream',packed)
loader=(B/'objects'/old['loaderFile']).read_text();assert loader.count(old['sourceFile'])==1
obj(source['loaderFile'],'text/javascript; charset=utf-8',loader.replace(old['sourceFile'],source['sourceFile']).encode())
obj('__source342-manifest.json','application/json; charset=utf-8',J(source).encode())
for n in ['index.html']:
 html=(B/'objects'/n).read_text();assert old['loaderFile'] in html
 obj(n,'text/html; charset=utf-8',html.replace(old['loaderFile'],source['loaderFile']).replace('Build 565','Build 566').encode())
for n in ['assets/repair563/niko-stomp.png','assets/repair563/niko-catch.png','assets/repair565/ground-reactions.png']:
 obj(n,'image/png',(R/'artwork'/n).read_bytes())
release='size-contact566-'+H(J(files).encode())[:20];manifest=dict(release=release,storageRelease=storage,files=files)
(O/'asset-manifest.json').write_text(J(manifest)+'\n');(O/'upload-plan.json').write_text(J(dict(release=release,files=plan))+'\n')
server=R/'dist/server'
import subprocess
previous=subprocess.check_output(['git','show','98cb9d08ae8c16b29a6c67df193f50f3a83ec2e6:dist/server/index.js'])
(server/'previous565.js').write_bytes(previous)
worker="""import base from './previous565.js';
import {createGateway} from './previous545.js';
const manifest=MANIFEST,gateway=createGateway(manifest),ready='releases/'+manifest.storageRelease+'/__READY_'+manifest.release;let active=false;
export default {async fetch(req,env){const url=new URL(req.url);
if(url.pathname.startsWith('/__uf_assets566/')){url.pathname=url.pathname.replace('/__uf_assets566/','/__uf_assets516/');return gateway.fetch(new Request(url,req),{...env,UF_ASSET_WRITE_KEY:env.UF_SIZE_CONTACT566_WRITE_KEY});}
if(req.method==='GET'||req.method==='HEAD'){if(!active)active=!!await env.BUCKET?.head(ready);const name=url.pathname==='/'||url.pathname==='/downtown360.html'?'index.html':url.pathname.slice(1);if(active&&Object.hasOwn(manifest.files,name)){url.pathname='/'+name;return gateway.fetch(new Request(url,req),env);}}
return base.fetch(req,env);}};
""".replace('MANIFEST',J(manifest));(server/'index.js').write_text(worker)
size=sum(len(gzip.compress(p.read_bytes(),mtime=0)) for p in server.glob('*.js'));assert size<3*1024*1024,size
(O/'package-report.json').write_text(json.dumps(dict(build=566,baseBuild=565,changedModules=changes,files=len(files),compressedWorkerBytes=size,existingArtworkChanged=False,newArtworkFiles=3,fullCertification=False),indent=2)+'\n')
print(f'{release}, {len(files)} objects, {size} compressed Worker bytes; all artwork exact')
