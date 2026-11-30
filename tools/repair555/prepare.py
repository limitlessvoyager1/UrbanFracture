from pathlib import Path
R=Path(__file__).resolve().parents[2]
s=(R/'tools/repair554/package.py').read_text().replace("O=R/'release554'","O=R/'release555'").replace("R/'reports554'","R/'reports555'").replace('Build 554','Build 555').replace("release='repair554-'","release='repair555-'").replace("'build':554,'baseBuild':553","'build':555,'baseBuild':554")
# Keep the exact 554 manifest as the pre-commit fallback in the SAME Worker file.
# The two manifests gzip together instead of duplicating the server module bank.
s=s.replace('reports554/','reports555/')
start=s.index('worker="""');end=s.index("(O/'index.js').write_text(worker)",start)
s=s[:start]+'''prior554=json.loads((R/'release554/asset-manifest.json').read_text())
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
''' +s[end:]
(R/'tools/repair555/package.py').write_text(s,newline='\n')
up=(R/'release554/upload.mjs').read_text().replace('release554/','release555/').replace('__uf_assets554','__uf_assets555').replace('build:554','build:555').replace('Build 554','Build 555')
(R/'release555').mkdir(exist_ok=True);(R/'release555/upload.mjs').write_text(up,newline='\n')
print('Prepared 555 builder with exact 554 fallback; no artwork changes.')
