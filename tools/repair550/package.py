"""Stage550 using private objects, exact548 fallback, and lossless metadata compaction."""
from pathlib import Path
import json,lzma,hashlib,re,gzip
R=Path(__file__).resolve().parents[2];D=R/'dist';O=R/'release550';O.mkdir(exist_ok=True);reports=R/'reports550'
J=lambda v:json.dumps(v,ensure_ascii=False,separators=(',',':'))
H=lambda b:hashlib.sha256(b).hexdigest()
oldmanifest=json.loads((R/'release548/asset-manifest.json').read_text());oldplan=json.loads((R/'release548/upload-plan.json').read_text())['files'];storage=oldmanifest['storageRelease'];prefix='releases/'+storage+'/'
oldsource=json.loads((R/'release548/objects/__source342-manifest.json').read_text());live=json.loads((R/'release548/current-bank.json').read_text())
overrides=json.loads(lzma.decompress((R/oldplan[oldsource['sourceFile']]['file']).read_bytes()))
changes=[]
for n,old in live.items():
 p=D/n
 if p.exists() and p.read_text().replace('\r\n','\n')!=old.replace('\r\n','\n'):
  overrides[n]=p.read_text();changes.append(n)
assert set(changes)=={'enemy-feedback-view497.js','pcbi-view316.js','forest-grab501-view.js'},changes
packed=lzma.compress(J(overrides).encode(),format=lzma.FORMAT_ALONE,preset=6);sig=H(packed);revision=sig[:20]
m={**oldsource,'revision':revision,'sourceFile':'__source342-'+revision+'.lzma','loaderFile':'__code342-'+revision+'.js','sha256':sig}
loader=(R/oldplan[oldsource['loaderFile']]['file']).read_text();assert loader.count(oldsource['sourceFile'])==1
assets={};plan={}
def add(n,typ,b,file):
 meta={'size':len(b),'sha256':H(b),'type':typ,'storageKey':prefix+'objects/'+H(b)}
 assets[n]=meta;plan[n]={**meta,'file':file}
def objectfile(n,typ,b):
 p=O/'objects'/n;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(b);add(n,typ,b,p.relative_to(R).as_posix())
for n,q in json.loads((R/'source-art/repair538/assets.json').read_text())['assets'].items():
 b=(R/q['file']).read_bytes();assert H(b)==q['sha256'];add(n,'image/webp',b,q['file'])
objectfile(m['sourceFile'],'application/octet-stream',packed)
objectfile(m['loaderFile'],'text/javascript; charset=utf-8',loader.replace(oldsource['sourceFile'],m['sourceFile']).encode())
objectfile('__source342-manifest.json','application/json; charset=utf-8',J(m).encode())
fallback=oldmanifest
for n in ['index.html','original-game.html']:
 html=(R/oldplan[n]['file']).read_text();assert 'Build 548' in html and oldsource['loaderFile'] in html
 objectfile(n,'text/html; charset=utf-8',html.replace('Build 548','Build 550').replace(oldsource['loaderFile'],m['loaderFile']).encode())
release='repair550-'+H(J(assets).encode())[:20];manifest={'release':release,'storageRelease':storage,'files':assets};ready=prefix+'__READY_'+release
(O/'asset-manifest.json').write_text(J(manifest)+'\n');(O/'upload-plan.json').write_text(J({'release':release,'files':plan})+'\n')
# Storage keys almost always equal prefix+logical filename. Encode that fact,
# then reconstruct the exact manifest objects before invoking unchanged gateway code.
old=(R/'release548/previous545-worker.js').read_text();canonical=json.loads(re.search(r'^const manifest=(.*);$',old,re.M)[1]);types=list(dict.fromkeys(q['type'] for q in canonical['files'].values()));compact={**canonical,'files':{}}
for n,q in canonical['files'].items():
 suffix=q['storageKey'][len(prefix):];assert q['storageKey'].startswith(prefix)
 compact['files'][n]=[q['size'],q['sha256'],types.index(q['type']),None if suffix==n else suffix]
rebuilt={n:{'size':v[0],'sha256':v[1],'type':types[v[2]],'storageKey':prefix+(n if v[3] is None else v[3])} for n,v in compact['files'].items()}
assert rebuilt==canonical['files']
line='const manifest='+J(compact)+';\nconst assetTypes550='+J(types)+';\nmanifest.files=Object.fromEntries(Object.entries(manifest.files).map(([n,[size,sha256,type,key]])=>[n,{size,sha256,type:assetTypes550[type],storageKey:'+J(prefix)+'+(key===null?n:key)}]));'
previous=re.sub(r'^const manifest=.*;$',lambda _:line,old,flags=re.M)+'\nexport {createGateway};\n'
worker="""import previous,{createGateway} from './previous545.js';
const manifest=MANIFEST,gateway=createGateway(manifest),priorManifest=FALLBACK,priorGateway=createGateway(priorManifest),readyKey=READY;
let active=false;
async function ready(env){if(!active)active=!!await env.BUCKET?.head(readyKey);return active;}
export default {async fetch(request,env){const url=new URL(request.url),path=url.pathname.slice(1)||'index.html';
if(url.pathname.startsWith('/__uf_assets550/')){url.pathname=url.pathname.replace('/__uf_assets550/','/__uf_assets516/');return gateway.fetch(new Request(url,request),{...env,UF_ASSET_WRITE_KEY:env.UF_REPAIR548_WRITE_KEY});}
if(request.method==='GET'||request.method==='HEAD'){const key=path==='downtown360.html'?'index.html':path;url.pathname='/'+key;if(!await ready(env)&&priorManifest.files[key])return priorGateway.fetch(new Request(url,request),env);if(manifest.files[key])return gateway.fetch(new Request(url,request),env);if(priorManifest.files[key])return priorGateway.fetch(new Request(url,request),env);}
return previous.fetch(request,env);}};
""".replace('MANIFEST',J(manifest)).replace('FALLBACK',J(fallback)).replace('READY',J(ready))
size=sum(len(gzip.compress(b)) for b in [worker.encode(),previous.encode(),(D/'server/rival545-files.js').read_bytes()])
receipt={'build':550,'baseBuild':548,'changedModules':changes,'unchangedModules':len(live)-len(changes),'privateObjects':len(assets),'artworkObjects':len([n for n in assets if n.startswith('assets/')]),'release':release,'readyKey':ready,'compressedWorkerBytes':size,'workerCap':3*1024*1024,'canonicalMetadataExact':rebuilt==canonical['files'],'canonicalFiles':len(rebuilt),'artworkDegradation':False,'sourceManifest':m,'publication':'not published','qaCertification':False}
(reports/'package550.json').write_text(json.dumps(receipt,indent=2)+'\n');assert size<3*1024*1024,('Worker cap',size)
(O/'index.js').write_text(worker);(O/'previous545.js').write_text(previous)
print(J(receipt))
