"""Private repair overlay on the exact Build552 fallback; no artwork transcoding."""
from pathlib import Path
import json,lzma,hashlib,re,gzip,shutil,subprocess
R=Path(__file__).resolve().parents[2];O=R/'release555';O.mkdir(exist_ok=True);(R/'reports555').mkdir(exist_ok=True)
J=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':'))
H=lambda b:hashlib.sha256(b).hexdigest()
old=json.loads((R/'release550/objects/__source342-manifest.json').read_text())
base=json.loads(lzma.decompress((R/'release516/site'/old['baseSource']).read_bytes()))
delta=json.loads(lzma.decompress((R/'release550/objects'/old['sourceFile']).read_bytes()))
names=set(base)|set(delta)|{'vigilante.js','vigilante-view.js'}
overrides={};changed=[]
for n in sorted(names):
 p=R/'dist'/n
 if p.exists():
  text=p.read_text();before=base.get(n)
  if text!=before:overrides[n]=text
  if n in delta or text!=before:changed.append(n)
packed=lzma.compress(J(overrides).encode(),format=lzma.FORMAT_ALONE,preset=6);sig=H(packed)
m={**old,'revision':sig[:20],'sourceFile':'__source342-'+sig[:20]+'.lzma','loaderFile':'__code342-'+sig[:20]+'.js','sha256':sig}
storage=json.loads((R/'release550/asset-manifest.json').read_text())['storageRelease'];prefix='releases/'+storage+'/'
assets={};plan={}
def add(n,typ,b,file):
 q={'size':len(b),'sha256':H(b),'type':typ,'storageKey':prefix+'objects/'+H(b)};assets[n]=q;plan[n]={**q,'file':file}
def obj(n,typ,b):
 p=O/'objects'/n;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(b);add(n,typ,b,p.relative_to(R).as_posix())
for n,q in json.loads((R/'source-art/repair538/assets.json').read_text())['assets'].items():
 b=(R/q['file']).read_bytes();assert H(b)==q['sha256'];add(n,'image/webp',b,q['file'])
add('assets/vigilante/blackline.avif','image/avif',(R/'artwork/assets/vigilante/blackline.avif').read_bytes(),'artwork/assets/vigilante/blackline.avif')
obj(m['sourceFile'],'application/octet-stream',packed)
loader=(R/'release550/objects'/old['loaderFile']).read_text();assert loader.count(old['sourceFile'])==1
obj(m['loaderFile'],'text/javascript; charset=utf-8',loader.replace(old['sourceFile'],m['sourceFile']).encode())
obj('__source342-manifest.json','application/json; charset=utf-8',J(m).encode())
for n in ['index.html','original-game.html']:
 html=(R/'release550/objects'/n).read_text();assert old['loaderFile'] in html
 html=html.replace(old['loaderFile'],m['loaderFile']);html=re.sub(r'Build \d+','Build 555',html)
 if n=='index.html':
  for name in ['vigilante.js','vigilante-view.js']:
   anchor='rival-blades-view.js' if '-view' in name else 'rival-blades.js'
   tag='<script>UF342("'+anchor+'");</script>';assert html.count(tag)==1
   html=html.replace(tag,tag+'<script>UF342("'+name+'");</script>')
 obj(n,'text/html; charset=utf-8',html.encode())
release='repair555-'+H(J(assets).encode())[:20];manifest={'release':release,'storageRelease':storage,'files':assets};ready=prefix+'__READY_'+release
(O/'asset-manifest.json').write_text(J(manifest)+'\n');(O/'upload-plan.json').write_text(J({'release':release,'files':plan})+'\n')
prior=subprocess.check_output(['git','show','f1eb085ffd0b024200897ee95559e09587615af6:dist/server/index.js'],cwd=R)
(O/'previous553.js').write_bytes(prior)
for p in (R/'dist/server').glob('*.js'):
 if p.name not in ['index.js','previous553.js']:shutil.copyfile(p,O/p.name)
prior554=json.loads((R/'release554/asset-manifest.json').read_text())
oldready=prefix+'__READY_'+prior554['release']
worker="""import previous from './previous553.js';
import {createGateway} from './previous545.js';
const manifest=MANIFEST,prior=PRIOR,gateway=createGateway(manifest),fallback=createGateway(prior),readyKey=__NEW_KEY__,oldKey=__OLD_KEY__;
let active=false,oldActive=false;
export default {async fetch(request,env){const url=new URL(request.url),p=url.pathname.slice(1)||'index.html';
if(url.pathname.startsWith('/__uf_assets555/')){url.pathname=url.pathname.replace('/__uf_assets555/','/__uf_assets516/');return gateway.fetch(new Request(url,request),{...env,UF_ASSET_WRITE_KEY:env.UF_REPAIR548_WRITE_KEY});}
if(request.method==='GET'||request.method==='HEAD'){
if(!active)active=!!await env.BUCKET?.head(readyKey);if(!oldActive)oldActive=!!await env.BUCKET?.head(oldKey);
const n=p==='downtown360.html'?'index.html':p,chosen=active&&manifest.files[n]?gateway:oldActive&&prior.files[n]?fallback:null;
if(chosen){url.pathname='/'+n;return chosen.fetch(new Request(url,request),env);}}
return previous.fetch(request,env);}};
""".replace('MANIFEST',J(manifest)).replace('PRIOR',J(prior554)).replace('__NEW_KEY__',J(ready)).replace('__OLD_KEY__',J(oldready))
(O/'index.js').write_text(worker)
size=sum(len(gzip.compress(p.read_bytes(),mtime=0)) for p in O.glob('*.js'))
receipt={'build':555,'baseBuild':554,'release':release,'privateObjects':len(assets),'artworkObjects':len(assets)-5,'compressedWorkerBytes':size,'workerCap':3*1024*1024,'sourceManifest':m,'sourceModules':len(names),'overrideModules':len(overrides),'artworkDegradation':False,'fullCertification':False,'githubStackMerged':False}
(R/'reports555/package.json').write_text(json.dumps(receipt,indent=2)+'\n');print(J(receipt));assert size<3*1024*1024,size
