"""Package the full Practice roster as an overlay over live Build 564."""
from pathlib import Path
import gzip
import hashlib
import json
import lzma
import subprocess

ROOT = Path(__file__).resolve().parents[2]
BASE = ROOT / 'release565'
OUT = ROOT / 'release567'
OBJECTS = OUT / 'objects'
OBJECTS.mkdir(parents=True, exist_ok=True)

def compact(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':'))

def sha(content):
    return hashlib.sha256(content).hexdigest()

base_manifest = json.loads((BASE / 'objects/__source342-manifest.json').read_text())
overrides = json.loads(lzma.decompress((BASE/'objects'/base_manifest['sourceFile']).read_bytes()))
changed_scripts = ('hitch.js', 'hitch-view.js', 'conquer-city.js', 'conquer-city-ui.js',
                   'game360.js', 'items319.js', 'practice278.js', 'syndicate-base.js', 'vigilante.js')
for name in changed_scripts:
    content = (ROOT/'dist'/name).read_text()
    # Pack Hitch's render hooks over the currently published fighter renderer.
    if name == 'game360.js':
        content = content.replace('  if(globalThis.LegThrowView286?.participant565(c,f,t,scale))return true;\n', '')
    overrides[name] = content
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
    html = html.replace('Build 565', 'Build 567')
    entry = '<script>UF342("conquer-city-ui.js");</script>'
    assert html.count(entry) == 1
    html = html.replace(entry, '<script>UF342("hitch.js");</script><script>UF342("hitch-view.js");</script>'+entry)
    obj(name, 'text/html; charset=utf-8', html.encode())
add('assets/hitch/poses.webp', 'image/webp', ROOT/'artwork/assets/hitch/poses.webp')
assert len(files) == 5
release = 'hitch567-' + sha(compact(files).encode())[:20]
manifest = dict(release=release, storageRelease=storage, files=files)
(OUT/'asset-manifest.json').write_text(compact(manifest)+'\n')
(OUT/'upload-plan.json').write_text(compact(dict(release=release,files=plan))+'\n')
server = ROOT/'dist/server'
# Delegate all existing routes to the previous Worker, including its staged repair.
worker = """import base from './hitch-base566.js';
import {createGateway} from './previous545.js';
const manifest=MANIFEST,gateway=createGateway(manifest),ready='releases/'+manifest.storageRelease+'/__READY_'+manifest.release;
let active=false;
export default {async fetch(req,env){
 const url=new URL(req.url),p=url.pathname;
 if(p.startsWith('/__uf_assets567/')){
  url.pathname=p.replace('/__uf_assets567/','/__uf_assets516/');
  return gateway.fetch(new Request(url,req),{...env,UF_ASSET_WRITE_KEY:env.UF_HITCH567_WRITE_KEY});
 }
 if(req.method==='GET'||req.method==='HEAD'){
  const name=p==='/'||p==='/downtown360.html'?'index.html':p.slice(1);
  if(Object.hasOwn(manifest.files,name)){
   if(!active)active=!!await env.BUCKET?.head(ready);
   if(active){
    url.pathname='/'+name;
    return gateway.fetch(new Request(url,req),env);
   }
  }
 }
 return base.fetch(req,env);
}};
""".replace('MANIFEST',compact(manifest))
(server/'hitch-base566.js').write_bytes(subprocess.check_output(
    ['git','show','9ca26050254bbedca815ee5803ea85d6124703b8:dist/server/index.js'],cwd=ROOT))
(server/'index.js').write_text(worker)
size = sum(len(gzip.compress(path.read_bytes(),mtime=0)) for path in server.glob('*.js'))
assert size < 3*1024*1024, size
print(f'{release}, {len(files)} exact private objects, {size} compressed Worker bytes')
