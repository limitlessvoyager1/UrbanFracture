from pathlib import Path
import json,gzip,shutil
R=Path(__file__).resolve().parents[2]
s=(R/'tools/repair555/package.py').read_text(encoding='utf8').replace('release555','release556').replace('reports555','reports556').replace('repair555-','repair556-').replace('Build 555','Build 556').replace("'build':555,'baseBuild':554","'build':556,'baseBuild':555")
a=s.index('prior554=json.loads');b=s.index("(O/'index.js').write_text(worker)",a)
s=s[:a]+'''priors=[json.loads((R/('release'+str(n)+'/asset-manifest.json')).read_text()) for n in [555,554]]
worker="""import previous from './previous553.js';
import {createGateway} from './previous545.js';
const manifests=__MANIFESTS__,gateways=manifests.map(createGateway),ready=manifests.map(m=>'releases/'+m.storageRelease+'/__READY_'+m.release),active=manifests.map(()=>false);
export default {async fetch(request,env){const url=new URL(request.url),p=url.pathname.slice(1)||'index.html';
if(url.pathname.startsWith('/__uf_assets556/')){url.pathname=url.pathname.replace('/__uf_assets556/','/__uf_assets516/');return gateways[0].fetch(new Request(url,request),{...env,UF_ASSET_WRITE_KEY:env.UF_REPAIR548_WRITE_KEY});}
if(request.method==='GET'||request.method==='HEAD'){
for(let i=0;i<ready.length;i++)if(!active[i])active[i]=!!await env.BUCKET?.head(ready[i]);
const n=p==='downtown360.html'?'index.html':p,i=manifests.findIndex((m,i)=>active[i]&&m.files[n]);
if(i>=0){url.pathname='/'+n;return gateways[i].fetch(new Request(url,request),env);}}
return previous.fetch(request,env);}};
""".replace('__MANIFESTS__',J([manifest]+priors))
''' +s[b:]
exec(compile(s,__file__,'exec'))
shutil.copyfile(R/'release556/index.js',R/'dist/server/index.js')
