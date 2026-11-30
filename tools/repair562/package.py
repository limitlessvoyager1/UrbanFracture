"""Build562 proportional hero-size overlay; preserve exact561 City Map and every artwork byte."""
from pathlib import Path
import json,lzma,hashlib,gzip,re
R=Path(__file__).resolve().parents[2]; B=R/'release561';O=R/'release562';(O/'objects').mkdir(parents=True,exist_ok=True)
J=lambda v:json.dumps(v,ensure_ascii=False,separators=(',',':'))
H=lambda b:hashlib.sha256(b).hexdigest()
old=json.loads((B/'objects/__source342-manifest.json').read_text())
base=json.loads(lzma.decompress((R/'release516/site'/old['baseSource']).read_bytes()))
overrides=json.loads(lzma.decompress((B/'objects'/old['sourceFile']).read_bytes()))
existing=base|overrides;changes=[]
for name in existing:
 p=R/'dist'/name
 if p.is_file() and p.read_text()!=existing[name]:changes.append(name);overrides[name]=p.read_text()
assert set(changes)=={'forest504-view.js','forest-grab501-view.js','legthrow-view286.js','niko-view185.js','orion-view384.js'},changes
packed=lzma.compress(J(overrides).encode(),format=lzma.FORMAT_ALONE,preset=6);sig=H(packed)
source=dict(old,revision=sig[:20],sha256=sig,sourceFile=f'__source342-{sig[:20]}.lzma',loaderFile=f'__code342-{sig[:20]}.js')
prior=json.loads((B/'asset-manifest.json').read_text());pp=json.loads((B/'upload-plan.json').read_text());storage=prior['storageRelease']
# Git may check text out as CRLF. Restore only the exact hash-matching published bytes.
for n,q in pp['files'].items():
 b=(R/q['file']).read_bytes()
 if H(b)!=q['sha256']:
  b=b.replace(b'\r\n',b'\n');assert H(b)==q['sha256'],n
  p=O/'objects'/n;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(b);q['file']=p.relative_to(R).as_posix()
removed={old['sourceFile'],old['loaderFile'],'__source342-manifest.json','index.html','original-game.html'}
files={n:q for n,q in prior['files'].items() if n not in removed};plan={n:q for n,q in pp['files'].items() if n not in removed}
def obj(n,typ,b):
 p=O/'objects'/n;p.write_bytes(b);q=dict(size=len(b),type=typ,sha256=H(b),storageKey=f'releases/{storage}/objects/{H(b)}');files[n]=q;plan[n]=dict(q,file=p.relative_to(R).as_posix())
obj(source['sourceFile'],'application/octet-stream',packed)
loader=(B/'objects'/old['loaderFile']).read_text();assert loader.count(old['sourceFile'])==1
obj(source['loaderFile'],'text/javascript; charset=utf-8',loader.replace(old['sourceFile'],source['sourceFile']).encode())
obj('__source342-manifest.json','application/json; charset=utf-8',J(source).encode())
for n in ['index.html','original-game.html']:
 html=(B/'objects'/n).read_text();assert old['loaderFile'] in html
 obj(n,'text/html; charset=utf-8',html.replace(old['loaderFile'],source['loaderFile']).replace('Build 561','Build 562').encode())
release='hero-size562-'+H(J(files).encode())[:20];manifest=dict(release=release,storageRelease=storage,files=files)
(O/'asset-manifest.json').write_text(J(manifest)+'\n');(O/'upload-plan.json').write_text(J(dict(release=release,files=plan))+'\n')
server=R/'dist/server';previous=(O/'base561.mjs').read_text().replace("'../dist/server/city-map-base560.js'","'./city-map-base560.js'").replace("'../dist/server/previous545.js'","'./previous545.js'") if (O/'base561.mjs').exists() else (server/'index.js').read_text();assert 'UF_CITY_MAP561_WRITE_KEY' in previous and 'hero-size562' not in previous
(O/'base561.mjs').write_text(previous.replace("'./city-map-base560.js'","'../dist/server/city-map-base560.js'").replace("'./previous545.js'","'../dist/server/previous545.js'"))
worker="""import base from './city-map-base560.js';
import {createGateway} from './previous545.js';
const manifests=MANIFESTS,gateways=manifests.map(createGateway),ready=manifests.map(m=>'releases/'+m.storageRelease+'/__READY_'+m.release),active=manifests.map(()=>false);
export default {async fetch(req,env){const url=new URL(req.url);
for(const [prefix,i,key]of[['/__uf_assets562/',0,'UF_HERO_SIZE562_WRITE_KEY'],['/__uf_assets561/',1,'UF_CITY_MAP561_WRITE_KEY']])if(url.pathname.startsWith(prefix)){url.pathname=url.pathname.replace(prefix,'/__uf_assets516/');return gateways[i].fetch(new Request(url,req),{...env,UF_ASSET_WRITE_KEY:env[key]});}
if(req.method==='GET'||req.method==='HEAD'){for(let i=0;i<ready.length;i++)if(!active[i])active[i]=!!await env.BUCKET?.head(ready[i]);const name=url.pathname==='/'||url.pathname==='/downtown360.html'?'index.html':url.pathname.slice(1),i=manifests.findIndex((m,i)=>active[i]&&Object.hasOwn(m.files,name));if(i>=0){url.pathname='/'+name;return gateways[i].fetch(new Request(url,req),env);}}
return base.fetch(req,env);}};
""".replace('MANIFESTS',J([manifest,prior]));(server/'index.js').write_text(worker)
size=sum(len(gzip.compress(p.read_bytes(),mtime=0)) for p in server.glob('*.js'));assert size<3*1024*1024,size
(O/'package-report.json').write_text(json.dumps(dict(build=562,baseBuild=561,changedModules=changes,files=len(files),compressedWorkerBytes=size,artworkChanged=False,fullCertification=False),indent=2)+'\n')
print(f'{release}, {len(files)} objects, {size} compressed Worker bytes; all artwork exact')
