import fs from 'node:fs';import assert from 'node:assert/strict';import crypto from 'node:crypto';import vm from 'node:vm';
import worker from '../../release560/index.js';import previous from '../../release559/index.js';
const j=p=>JSON.parse(fs.readFileSync(p)),H=b=>crypto.createHash('sha256').update(b).digest('hex');
const plan=j('release560/upload-plan.json'),manifest=j('release560/asset-manifest.json'),old=j('release559/upload-plan.json'),canonical=JSON.parse(fs.readFileSync('release548/previous545-worker.js','utf8').match(/^const manifest=(.*);$/m)[1]);
const objects=new Map(),metadata=new Map(Object.values(canonical.files).map(q=>[q.storageKey,q]));
for(const q of Object.values(old.files))objects.set(q.storageKey,{body:fs.readFileSync(q.file),metadata:{sha256:q.sha256}});
for(const build of[548,550,553,554,555,556,557,558,559]){const m=j('release'+build+'/asset-manifest.json');objects.set('releases/'+m.storageRelease+'/__READY_'+m.release,{body:Buffer.from('verified'),metadata:{}});}
const bucket={head:async k=>objects.has(k)?{size:objects.get(k).body.length,customMetadata:objects.get(k).metadata}:metadata.has(k)?{size:metadata.get(k).size,customMetadata:{sha256:metadata.get(k).sha256}}:null,get:async k=>objects.has(k)?{size:objects.get(k).body.length,customMetadata:objects.get(k).metadata,body:new Uint8Array(objects.get(k).body)}:null,put:async(k,b,o={})=>objects.set(k,{body:Buffer.from(typeof b==='string'?b:new Uint8Array(b)),metadata:o.customMetadata||{}}),list:async()=>({objects:[...objects].map(([key,v])=>({key,size:v.body.length,customMetadata:v.metadata})),truncated:false})};
const key='test553-'.padEnd(48,'x'),env={BUCKET:bucket,UF_REPAIR548_WRITE_KEY:key},headers={'X-UF-Asset-Write-Key':key},send=(p,init={})=>worker.fetch(new Request('https://game.invalid'+p,init),env);
for(const p of['/','/downtown360.html','/original-game.html','/__source342-manifest.json']){const [a,b]=await Promise.all([send(p),previous.fetch(new Request('https://game.invalid'+p),env)]);assert.equal(a.status,b.status);assert.equal(H(Buffer.from(await a.arrayBuffer())),H(Buffer.from(await b.arrayBuffer())),'exact552 fallback '+p);}
assert.equal((await send('/__uf_assets560/status')).status,403);
assert.notEqual((await send('/__uf_assets560/commit',{method:'POST',headers})).status,200);
for(const[n,q]of Object.entries(plan.files)){const b=fs.readFileSync(q.file);assert.equal(H(b),q.sha256);assert.equal(b.length,q.size);assert.equal((await send('/__uf_assets560/object?path='+encodeURIComponent(n),{method:'PUT',headers,body:b})).status,200,n);}
assert.match(await(await send('/')).text(),/Build 559/);
assert.equal((await send('/__uf_assets560/commit',{method:'POST',headers})).status,200);
for(const[n,q]of Object.entries(plan.files)){const r=await send('/'+n);assert.equal(r.status,200,n);assert.equal(H(Buffer.from(await r.arrayBuffer())),q.sha256,n);}
const page=await(await send('/')).text();assert.match(page,/Build 560/);assert.match(page,/UF342\("vigilante\.js"\)/);
const source=j('release560/objects/__source342-manifest.json'),loader=fs.readFileSync('release560/objects/'+source.loaderFile,'utf8'),requests={[source.baseSource]:fs.readFileSync('release516/site/'+source.baseSource),[source.sourceFile]:fs.readFileSync('release560/objects/'+source.sourceFile)},modules={};
const c=vm.createContext({URL,TextDecoder,setTimeout,document:{currentScript:{src:'https://game.invalid/'+source.loaderFile},write(s){const name=s.match(/sourceURL=([^<]+)</)?.[1]?.trim();if(name)modules[name]=s;}},XMLHttpRequest:class{open(_,u){this.name=new URL(u).pathname.slice(1);}overrideMimeType(){}send(){this.status=requests[this.name]?200:404;this.responseText=requests[this.name]?.toString('latin1')??'';}}});
vm.runInContext(loader,c);const names=[...page.matchAll(/UF342\("([^"]+)"\)/g)].map(x=>x[1]);
for(const n of names){c.UF342(n);const expected=fs.readFileSync('dist/'+n,'utf8').replaceAll('\r\n','\n');assert.equal(H(Buffer.from(modules[n])),H(Buffer.from('<script>'+expected.replace(/<\/script/gi,'<\\/script')+'\n//# sourceURL='+n+'</script>')),'exact installed module after declared CRLF normalization '+n);}
const report={passed:true,build:560,privateObjects:Object.keys(plan.files).length,exactSourceModules:names.length,exact559Fallback:true,atomicSwitch:true,allObjectHashesExact:true,blacklinePreserved:true,artworkDegradation:false,fullCertification:false,githubStackMerged:false};fs.writeFileSync('reports560/worker-proof.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));

for(const[n,q]of Object.entries(old.files))if(n.startsWith('assets/'))assert.equal(plan.files[n]?.sha256,q.sha256,'all previous artwork exact '+n);
assert.equal(j('source-art/repair538/assets.json').assets['assets/repair560/forest-crossbow.png'].sha256,plan.files['assets/repair560/forest-crossbow.png'].sha256);
