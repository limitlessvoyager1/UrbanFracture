"""Package Practice roster Build 563 as an overlay over live Build 562."""
from pathlib import Path
import gzip
import hashlib
import json
import lzma
import subprocess

ROOT = Path(__file__).resolve().parents[2]
BASE = ROOT / 'release562'
OUT = ROOT / 'release563'
OBJECTS = OUT / 'objects'
OBJECTS.mkdir(parents=True, exist_ok=True)

def compact(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':'))

def sha(content):
    return hashlib.sha256(content).hexdigest()

base_manifest = json.loads((BASE / 'objects/__source342-manifest.json').read_text())
overrides = json.loads(lzma.decompress((BASE/'objects'/base_manifest['sourceFile']).read_bytes()))
changed_scripts = (
    'bulkheads.js', 'bulkheads-view.js', 'chinatown235.js', 'conquer-city.js',
    'conquer-city-ui.js', 'defector-bosses.js', 'game360.js', 'jackal100.js',
    'pool-boss193.js', 'practice278.js', 'practice282.js', 'rival-blades.js',
    'syndicate-base.js', 'valor-facility.js', 'vigilante.js', 'wrestling-arena.js',
    'yacht195.js',
)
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
    html = html.replace('Build 562', 'Build 563')
    entry = '<script>UF342("conquer-city-ui.js");</script>'
    assert html.count(entry) == 1, name
    additions = ''.join(f'<script>UF342("{script}");</script>' for script in changed_scripts[:2])
    obj(name, 'text/html; charset=utf-8', html.replace(entry, additions+entry).encode())
for file in sorted((ROOT/'artwork/assets/bulkheads').glob('*.webp')):
    add('assets/bulkheads/'+file.name, 'image/webp', file)
assert len(files) == 7
release = 'practice-roster563-' + sha(compact(files).encode())[:20]
manifest = dict(release=release, storageRelease=storage, files=files)
(OUT/'asset-manifest.json').write_text(compact(manifest)+'\n')
(OUT/'upload-plan.json').write_text(compact(dict(release=release,files=plan))+'\n')
server = ROOT/'dist/server'
worker = subprocess.check_output(
    ['git', 'show', 'dc27764ef44bffbbf5af61c34559a086da33a3aa:dist/server/index.js'], cwd=ROOT, text=True)
worker = worker.replace('let active=false,heroActive=false;', """const rosterManifest=ROSTER_MANIFEST,rosterGateway=createGateway(rosterManifest);
const rosterReadyKey='releases/'+rosterManifest.storageRelease+'/__READY_'+rosterManifest.release;
let active=false,heroActive=false,rosterActive=false;""".replace('ROSTER_MANIFEST',compact(manifest)))
worker = worker.replace(" if(url.pathname.startsWith('/__uf_assets562/')){", """ if(url.pathname.startsWith('/__uf_assets563/')){
  url.pathname=url.pathname.replace('/__uf_assets563/','/__uf_assets516/');
  return rosterGateway.fetch(new Request(url,req),{...env,UF_ASSET_WRITE_KEY:env.UF_PRACTICE_ROSTER563_WRITE_KEY});
 }
 if(url.pathname.startsWith('/__uf_assets562/')){""")
worker = worker.replace('  if(heroActive&&Object.hasOwn(heroManifest.files,name)){', """  if(!rosterActive)rosterActive=!!await env.BUCKET?.head(rosterReadyKey);
  if(rosterActive&&Object.hasOwn(rosterManifest.files,name)){
   url.pathname='/'+name;
   return rosterGateway.fetch(new Request(url,req),env);
  }
  if(heroActive&&Object.hasOwn(heroManifest.files,name)){""")
assert '/__uf_assets563/' in worker and 'rosterActive&&' in worker
(server/'index.js').write_text(worker)
size = sum(len(gzip.compress(path.read_bytes(),mtime=0)) for path in server.glob('*.js'))
assert size < 3*1024*1024, size
print(f'{release}, {len(files)} exact private objects, {size} compressed Worker bytes')
