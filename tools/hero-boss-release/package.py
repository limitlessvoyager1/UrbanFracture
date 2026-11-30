"""Package Hero Boss Build 562 as an overlay over the live Build 561."""
from pathlib import Path
import gzip
import hashlib
import json
import lzma
import subprocess

ROOT = Path(__file__).resolve().parents[2]
BASE = ROOT / 'release561'
OUT = ROOT / 'release562'
OBJECTS = OUT / 'objects'
OBJECTS.mkdir(parents=True, exist_ok=True)

def compact(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':'))

def sha(content):
    return hashlib.sha256(content).hexdigest()

base_manifest = json.loads((BASE / 'objects/__source342-manifest.json').read_text())
overrides = json.loads(lzma.decompress((BASE/'objects'/base_manifest['sourceFile']).read_bytes()))
changed_scripts = ('conquer-city.js', 'conquer-city-ui.js', 'syndicate-base.js',
                   'game360.js', 'practice278.js', 'hero-bosses.js', 'hero-bosses-view.js')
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
    html = html.replace('Build 561', 'Build 562')
    entry = '<script>UF342("conquer-city-ui.js");</script>'
    assert html.count(entry) == 1, name
    additions = ''.join(f'<script>UF342("{script}");</script>' for script in changed_scripts[-2:])
    obj(name, 'text/html; charset=utf-8', html.replace(entry, additions+entry).encode())
release = 'hero-bosses562-' + sha(compact(files).encode())[:20]
manifest = dict(release=release, storageRelease=storage, files=files)
(OUT/'asset-manifest.json').write_text(compact(manifest)+'\n')
(OUT/'upload-plan.json').write_text(compact(dict(release=release,files=plan))+'\n')
server = ROOT/'dist/server'
worker = subprocess.check_output(['git', 'show', '06c8db0950973b3e7c95407cd267f4a99cd794af:dist/server/index.js'], cwd=ROOT, text=True)
worker = worker.replace('let active=false;', """const heroManifest=HERO_MANIFEST,heroGateway=createGateway(heroManifest);
const heroReadyKey='releases/'+heroManifest.storageRelease+'/__READY_'+heroManifest.release;
let active=false,heroActive=false;""".replace('HERO_MANIFEST',compact(manifest)))
worker = worker.replace(" if(url.pathname.startsWith('/__uf_assets561/')){", """ if(url.pathname.startsWith('/__uf_assets562/')){
  url.pathname=url.pathname.replace('/__uf_assets562/','/__uf_assets516/');
  return heroGateway.fetch(new Request(url,req),{...env,UF_ASSET_WRITE_KEY:env.UF_HERO_BOSSES562_WRITE_KEY});
 }
 if(url.pathname.startsWith('/__uf_assets561/')){""")
worker = worker.replace('  if(active&&Object.hasOwn(manifest.files,name)){', """  if(!heroActive)heroActive=!!await env.BUCKET?.head(heroReadyKey);
  if(heroActive&&Object.hasOwn(heroManifest.files,name)){
   url.pathname='/'+name;
   return heroGateway.fetch(new Request(url,req),env);
  }
  if(active&&Object.hasOwn(manifest.files,name)){""")
assert '/__uf_assets562/' in worker and 'heroActive&&' in worker
(server/'index.js').write_text(worker)
size = sum(len(gzip.compress(path.read_bytes(),mtime=0)) for path in server.glob('*.js'))
assert size < 3*1024*1024, size
print(f'{release}, {len(files)} exact private objects, {size} compressed Worker bytes')
