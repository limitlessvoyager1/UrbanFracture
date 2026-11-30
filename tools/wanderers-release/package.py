"""Package Wanderers Build 564 as an overlay over live Build 563."""
from pathlib import Path
import gzip
import hashlib
import json
import lzma

ROOT = Path(__file__).resolve().parents[2]
BASE = ROOT / 'release563'
OUT = ROOT / 'release564'
OBJECTS = OUT / 'objects'
OBJECTS.mkdir(parents=True, exist_ok=True)

def compact(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':'))

def sha(content):
    return hashlib.sha256(content).hexdigest()

base_manifest = json.loads((BASE / 'objects/__source342-manifest.json').read_text())
overrides = json.loads(lzma.decompress((BASE/'objects'/base_manifest['sourceFile']).read_bytes()))
changed_scripts = ('wanderers.js', 'wanderers-view.js', 'game360.js', 'practice278.js', 'syndicate-base.js')
for name in changed_scripts:
    overrides[name] = (ROOT/'dist'/name).read_text()
packed = lzma.compress(compact(overrides).encode(), format=lzma.FORMAT_ALONE, preset=6)
digest = sha(packed)
revision = digest[:20]
source = dict(base_manifest, revision=revision, sha256=digest, sourceFile=f'__source342-{revision}.lzma', loaderFile=f'__code342-{revision}.js')
files, plan = {}, {}
storage = json.loads((BASE/'asset-manifest.json').read_text())['storageRelease']

def add(name, mime, file):
    data = file.read_bytes()
    digest = sha(data)
    files[name] = dict(size=len(data), type=mime, sha256=digest, storageKey=f'releases/{storage}/objects/{digest}')
    plan[name] = dict(files[name], file=file.relative_to(ROOT).as_posix())

def obj(name, mime, data):
    path = OBJECTS / name
    path.write_bytes(data)
    add(name, mime, path)

obj(source['sourceFile'], 'application/octet-stream', packed)
loader = (BASE/'objects'/base_manifest['loaderFile']).read_text()
assert loader.count(base_manifest['sourceFile']) == 1
loader = loader.replace(base_manifest['sourceFile'], source['sourceFile'])
obj(source['loaderFile'], 'text/javascript; charset=utf-8', loader.encode())
obj('__source342-manifest.json','application/json; charset=utf-8',compact(source).encode())
for name in ['index.html']:
    html = (BASE/'objects'/name).read_text().replace(base_manifest['loaderFile'], source['loaderFile'])
    html = html.replace('Build 563', 'Build 564')
    entry = '<script>UF342("conquer-city-ui.js");</script>'
    assert html.count(entry) == 1, name
    additions = ''.join(f'<script>UF342("{script}");</script>' for script in changed_scripts[:2])
    obj(name, 'text/html; charset=utf-8', html.replace(entry, additions+entry).encode())
for file in sorted((ROOT/'artwork/assets/wanderers').glob('*.webp')):
    add('assets/wanderers/'+file.name, 'image/webp', file)
assert len(files) == 8
release = 'wanderers564-' + sha(compact(files).encode())[:20]
manifest = dict(release=release, storageRelease=storage, files=files)
(OUT/'asset-manifest.json').write_text(compact(manifest)+'\n')
(OUT/'upload-plan.json').write_text(compact(dict(release=release,files=plan))+'\n')
server = ROOT/'dist/server'
# Preserve all prior published overlays and their upload routes for rollback.
old_scripts = [('561', ROOT/'release561', 'UF_CITY_MAP561_WRITE_KEY'),
               ('562', ROOT/'release562', 'UF_HERO_BOSSES562_WRITE_KEY'),
               ('563', BASE, 'UF_PRACTICE_ROSTER563_WRITE_KEY'),
               ('564', OUT, 'UF_WANDERERS564_WRITE_KEY')]
overlays = []
for number, folder, secret in old_scripts:
    m = json.loads((folder/'asset-manifest.json').read_text())
    files_for_worker = {key: [item['size'], item['type'], item['sha256']] for key, item in m['files'].items()}
    overlays.append([number, secret, m['release'], m['storageRelease'], files_for_worker])
worker = """import base from './city-map-base560.js';
import {createGateway} from './previous545.js';
const overlays=OVERLAYS.reverse().map(([number,secret,release,storageRelease,rows])=>{
 const prefix='releases/'+storageRelease+'/';
 const files=Object.fromEntries(Object.entries(rows).map(([name,[size,type,sha256]])=>
  [name,{size,type,sha256,storageKey:prefix+'objects/'+sha256}]));
 return {path:'/__uf_assets'+number+'/',secret,ready:prefix+'__READY_'+release,files,
  gateway:createGateway({release,storageRelease,files}),active:false};
});
export default {async fetch(req,env){
 const url=new URL(req.url),route=overlays.find(o=>url.pathname.startsWith(o.path));
 if(route){
  url.pathname=url.pathname.replace(route.path,'/__uf_assets516/');
  return route.gateway.fetch(new Request(url,req),{...env,UF_ASSET_WRITE_KEY:env[route.secret]});
 }
 if(req.method==='GET'||req.method==='HEAD'){
  const name=url.pathname==='/'||url.pathname==='/downtown360.html'?'index.html':url.pathname.slice(1);
  for(const o of overlays){
   if(!Object.hasOwn(o.files,name))continue;
   if(!o.active)o.active=!!await env.BUCKET?.head(o.ready);
   if(o.active){
    url.pathname='/'+name;
    return o.gateway.fetch(new Request(url,req),env);
   }
  }
 }
 return base.fetch(req,env);
}};
""".replace('OVERLAYS', compact(overlays))
(server/'index.js').write_text(worker)
size = sum(len(gzip.compress(path.read_bytes(),mtime=0)) for path in server.glob('*.js'))
assert size < 3*1024*1024, size
print(f'{release}, {len(files)} exact private objects, {size} compressed Worker bytes')
