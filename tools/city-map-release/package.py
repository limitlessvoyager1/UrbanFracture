"""Package City Map Build 561 as a verified overlay over the live Build 560."""
from pathlib import Path
import gzip
import hashlib
import json
import lzma
import re
import shutil

ROOT = Path(__file__).resolve().parents[2]
BASE = ROOT / 'release560'
OUT = ROOT / 'release561'
OBJECTS = OUT / 'objects'
OBJECTS.mkdir(parents=True, exist_ok=True)

def compact(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':'))

def sha(content):
    return hashlib.sha256(content).hexdigest()

base_manifest = json.loads((BASE / 'objects/__source342-manifest.json').read_text())
base_code = json.loads(lzma.decompress((ROOT/'release516/site'/base_manifest['baseSource']).read_bytes()))
overrides = json.loads(lzma.decompress((BASE/'objects'/base_manifest['sourceFile']).read_bytes()))
existing = base_code | overrides
changes = set()
for name in sorted(existing.keys() | {'city-map.js', 'city-map-view.js'}):
    file = ROOT / 'dist' / name
    if file.is_file():
        code = file.read_text()
        if code != existing.get(name):
            changes.add(name)
            overrides[name] = code
expected = {'city-map.js','city-map-view.js','messages-ui335.js','game360.js','phone323.js','environment217.js','environment-ui156.js'}
assert changes == expected, changes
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
for name in ['index.html','original-game.html']:
    html = (BASE/'objects'/name).read_text().replace(base_manifest['loaderFile'], source['loaderFile'])
    html = re.sub(r'Build 560', 'Build 561', html)
    entry = '<script>UF342("messages-ui335.js");</script>'
    assert html.count(entry) == 1
    additions = '<link rel="stylesheet" href="city-map.css?v=1"><script>UF342("city-map.js");</script><script>UF342("city-map-view.js");</script>'
    obj(name,'text/html; charset=utf-8',html.replace(entry, additions+entry).encode())
add('city-map.css','text/css; charset=utf-8',ROOT/'dist/city-map.css')
atlas_dir = ROOT / 'artwork/assets/city-map'
for file in sorted(atlas_dir.iterdir()):
    mime = {'webp':'image/webp','json':'application/json; charset=utf-8'}[file.suffix[1:]]
    add('assets/city-map/'+file.name,mime,file)
release = 'city-map561-' + sha(compact(files).encode())[:20]
manifest = dict(release=release, storageRelease=storage, files=files)
(OUT/'asset-manifest.json').write_text(compact(manifest)+'\n')
(OUT/'upload-plan.json').write_text(compact(dict(release=release,files=plan))+'\n')
server = ROOT/'dist/server'
shutil.copyfile(BASE/'index.js', server/'city-map-base560.js')
worker = """import base from './city-map-base560.js';
import {createGateway} from './previous545.js';
const manifest=MANIFEST,gateway=createGateway(manifest);
const readyKey='releases/'+manifest.storageRelease+'/__READY_'+manifest.release;
let active=false;
export default {async fetch(req,env){
 const url=new URL(req.url);
 if(url.pathname.startsWith('/__uf_assets561/')){
  url.pathname=url.pathname.replace('/__uf_assets561/','/__uf_assets516/');
  return gateway.fetch(new Request(url,req),{...env,UF_ASSET_WRITE_KEY:env.UF_CITY_MAP561_WRITE_KEY});
 }
 if(req.method==='GET'||req.method==='HEAD'){
  if(!active)active=!!await env.BUCKET?.head(readyKey);
  const name=url.pathname==='/'||url.pathname==='/downtown360.html'?'index.html':url.pathname.slice(1);
  if(active&&Object.hasOwn(manifest.files,name)){
   url.pathname='/'+name;
   return gateway.fetch(new Request(url,req),env);
  }
 }
 return base.fetch(req,env);
}};
""".replace('MANIFEST', compact(manifest))
(server/'index.js').write_text(worker)
size = sum(len(gzip.compress(path.read_bytes(),mtime=0)) for path in server.glob('*.js'))
assert size < 3*1024*1024, size
print(f'{release}, {len(files)} exact private objects, {size} compressed Worker bytes')
