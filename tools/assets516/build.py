from pathlib import Path
import hashlib,json,lzma,shutil,mimetypes
R=Path(__file__).resolve().parents[2];FULL=Path('C:/Users/spiri/Documents/Codex/2026-11-15/ca/outputs/Release516/Urban_Fracture_Build_515_Repaired');SITE=R/'release516/site';SITE.mkdir(parents=True,exist_ok=True)
previous=json.loads((R/'release516/manifest.json').read_bytes()) if (R/'release516/manifest.json').exists() else {'files':{}}
sha=lambda b:hashlib.sha256(b).hexdigest()
old=json.loads((FULL/'__source342-manifest.json').read_bytes());names=sorted(json.loads(lzma.decompress((FULL/old['sourceFile']).read_bytes())))
bank={n:(R/'dist'/n).read_text(encoding='utf8')for n in names};packed=lzma.compress(json.dumps(bank,sort_keys=True,ensure_ascii=False,separators=(',',':')).encode(),format=lzma.FORMAT_ALONE,preset=4);h=sha(packed);new={'revision':h[:20],'sourceFile':'__source342-'+h[:20]+'.lzma','loaderFile':'__code342-'+h[:20]+'.js','sha256':h}
assert json.loads(lzma.decompress(packed))==bank
for p in FULL.iterdir():
 if p.is_file()and p.name not in [old['sourceFile'],old['loaderFile'],'__source342-manifest.json']:shutil.copyfile(p,SITE/p.name)
loader=(FULL/old['loaderFile']).read_text(encoding='utf8');assert loader.count(old['sourceFile'])==1
(SITE/new['sourceFile']).write_bytes(packed);(SITE/new['loaderFile']).write_text(loader.replace(old['sourceFile'],new['sourceFile']),encoding='utf8',newline='\n');(SITE/'__source342-manifest.json').write_text(json.dumps(new,indent=2)+'\n')
for n in ['index.html','downtown360.html','original-game.html']:
 text=(SITE/n).read_text(encoding='utf8');assert text.count(old['loaderFile'])==1;(SITE/n).write_text(text.replace(old['loaderFile'],new['loaderFile']),encoding='utf8',newline='\n')
CANON=R/'artwork/assets';assert CANON.is_dir(),'Canonical artwork must be retained outside Worker build output'
files={};upload={}
def add(name,p):
 data=p.read_bytes();typ={'.webp':'image/webp','.avif':'image/avif','.png':'image/png','.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.ogg':'audio/ogg','.lzma':'application/octet-stream','.json':'application/json'}.get(p.suffix,mimetypes.guess_type(name)[0]or'application/octet-stream');item={'size':len(data),'sha256':sha(data),'type':typ};files[name]=item;upload[name]={**item,'file':p.relative_to(R).as_posix()}
for p in (FULL/'assets').rglob('*'):
 if p.is_file():
  name=p.relative_to(FULL).as_posix();q=CANON/p.relative_to(FULL/'assets');assert q.is_file()and q.read_bytes()==p.read_bytes(),('Artwork changed',name);add(name,q)
for p in SITE.iterdir():
 if p.is_file():add(p.name,p)
for p in (R/'dist').iterdir():
 if p.is_file() and p.suffix in ['.webp','.png','.avif','.jpg','.ogg','.mp3','.wav','.gif','.svg','.woff','.woff2']:add(p.name,p)
extras=R/'tools/assets516/additional-assets.json'
if extras.exists():
 for item in json.loads(extras.read_bytes()):
  assert item['path'].startswith('assets/') and '..' not in Path(item['path']).parts
  p=R/'artwork'/item['path'];assert p.resolve().is_relative_to(CANON.resolve()) and sha(p.read_bytes())==item['sha256'];add(item['path'],p)
storage='releases/84d1034a936ee41f85ec652e/'
for name,item in files.items():
 oldItem=previous['files'].get(name)
 item['storageKey']=oldItem.get('storageKey',storage+name) if oldItem and oldItem['sha256']==item['sha256'] else storage+'objects/'+item['sha256']
release=sha(json.dumps(files,sort_keys=True,separators=(',',':')).encode())[:24];manifest={'release':release,'storageRelease':'84d1034a936ee41f85ec652e','files':files};(R/'release516/manifest.json').write_text(json.dumps(manifest,indent=2)+'\n');(R/'release516/upload-plan.json').write_text(json.dumps({'release':release,'files':upload},indent=2)+'\n')
source=(R/'worker/assets516.mjs').read_text(encoding='utf8').replace('export function createGateway','function createGateway');destination=R/'dist/server';destination.mkdir(parents=True,exist_ok=True);(destination/'index.js').write_text(source+'\nconst manifest='+json.dumps(manifest,separators=(',',':'))+';\nexport default createGateway(manifest);\n',encoding='utf8',newline='\n')
hosting=json.loads((R/'.openai/hosting.json').read_bytes());hosting.pop('static',None);hosting['r2']='BUCKET';hosting.setdefault('d1',None);(R/'.openai/hosting.json').write_text(json.dumps(hosting,indent=2)+'\n');(R/'dist/.openai').mkdir(exist_ok=True);(R/'dist/.openai/hosting.json').write_text(json.dumps(hosting,indent=2)+'\n')
assert not(R/'dist/assets').exists(),'Materialized QA assets must be retained outside deployment output before packaging'
size=sum(p.stat().st_size for p in (R/'dist').rglob('*')if p.is_file());report={'release':release,'files':len(files),'assetBytes':sum(i['size']for i in files.values()),'workerOutputBytes':size,'allArtworkExact':True,'samePrivateSite':hosting['project_id'],'readyForUpload':True,'seeded':False};(R/'reports516/storage-build.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
