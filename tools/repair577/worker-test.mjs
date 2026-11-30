import fs from 'node:fs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import vm from 'node:vm';
import worker from '../../dist/server/index.js';
import base from '../../dist/server/previous575.js';
const json=p=>JSON.parse(fs.readFileSync(p));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const plan=json('release577/upload-plan.json'),prior=json('release575/upload-plan.json');
const objects=new Map();
for(const q of Object.values(prior.files)){let body=fs.readFileSync(q.file);if(sha(body)!==q.sha256)body=Buffer.from(body.toString('utf8').replaceAll('\r\n','\n'));assert.equal(sha(body),q.sha256,'exact prior fixture bytes');objects.set(q.storageKey,{body,metadata:{sha256:q.sha256}});}
const previous=json('release575/asset-manifest.json');
objects.set('releases/'+previous.storageRelease+'/__READY_'+previous.release,{body:Buffer.from('ready'),metadata:{}});
const bucket={
 head:async k=>objects.has(k)?{size:objects.get(k).body.length,customMetadata:objects.get(k).metadata}:null,
 get:async k=>objects.has(k)?{size:objects.get(k).body.length,customMetadata:objects.get(k).metadata,body:new Uint8Array(objects.get(k).body)}:null,
 put:async (k,b,o)=>objects.set(k,{body:Buffer.from(b instanceof ArrayBuffer?new Uint8Array(b):b),metadata:o.customMetadata||{}}),
 list:async ({prefix})=>({objects:[...objects].filter(([k])=>k.startsWith(prefix)).map(([key,value])=>({key,size:value.body.length,customMetadata:value.metadata})),truncated:false})
};
const key='test-asset-key'.padEnd(48,'x');
const env={BUCKET:bucket,UF_REINA577_WRITE_KEY:key};
const req=(path,options)=>new Request('https://playtest.invalid'+path,options);
const get=(path,options)=>worker.fetch(req(path,options),env);
const headers={'X-UF-Asset-Write-Key':key};
for(const path of ['/','/original-game.html','/downtown360.html','/__source342-manifest.json']){
 const a=await get(path),b=await base.fetch(req(path),env);
 assert.equal(a.status,b.status);
 assert.equal(sha(Buffer.from(await a.arrayBuffer())),sha(Buffer.from(await b.arrayBuffer())),path+' exact Build 575 fallback');
}
assert.equal((await get('/__uf_assets577/status')).status,403);
assert.equal((await get('/__uf_assets577/commit',{method:'POST',headers})).status,409);
for(const [name,q] of Object.entries(plan.files)){
 const body=fs.readFileSync(q.file);
 assert.equal(body.length,q.size);
 assert.equal(sha(body),q.sha256);
 const r=await get('/__uf_assets577/object?path='+encodeURIComponent(name),{method:'PUT',headers,body});
 assert.equal(r.status,200,name);
}
assert.match(await (await get('/')).text(),/Build 575/);
assert.equal((await get('/__uf_assets577/commit',{method:'POST',headers})).status,200);
for(const [name,q] of Object.entries(plan.files)){
 const result=await get('/'+name);
 assert.equal(result.status,200,name);
 assert.equal(sha(Buffer.from(await result.arrayBuffer())),q.sha256,name);
}
const page=await (await get('/')).text();
assert.match(page,/Build 577/);
assert.match(page,/city-map\.css/);
assert.match(page,/UF342\("city-map-view\.js"\)/);
const source=json('release577/objects/__source342-manifest.json');
const loader=fs.readFileSync('release577/objects/'+source.loaderFile,'utf8');
const supplied={[source.baseSource]:fs.readFileSync('release516/site/'+source.baseSource),[source.sourceFile]:fs.readFileSync('release577/objects/'+source.sourceFile)};
const actual={};
const ctx=vm.createContext({URL,TextDecoder,setTimeout,
 document:{currentScript:{src:'https://playtest.invalid/'+source.loaderFile},write(s){const name=s.match(/sourceURL=([^<]+)</)?.[1]?.trim();if(name)actual[name]=s;}},
 XMLHttpRequest:class{open(_,url){this.name=new URL(url).pathname.slice(1);}overrideMimeType(){}send(){this.status=supplied[this.name]?200:404;this.responseText=supplied[this.name]?.toString('latin1')||'';}}
});
vm.runInContext(loader,ctx);
const names=new Set([page,await (await get('/original-game.html')).text()].flatMap(html=>[...html.matchAll(/UF342\("([^"]+)"\)/g)].map(m=>m[1])));
for(const name of names){
 ctx.UF342(name);
 const expected=fs.readFileSync('dist/'+name,'utf8').replaceAll('\r\n','\n').replace(/<\/script/gi,'<\\/script');
 assert.equal(sha(Buffer.from(actual[name])),sha(Buffer.from('<script>'+expected+'\n//# sourceURL='+name+'</script>')),name);
}
console.log('PASS577 exact Build 575 fallback, verified activation, '+Object.keys(plan.files).length+' objects and '+names.size+' installed modules');

for(const [name,q]of Object.entries(prior.files))if(name.startsWith('assets/')||name==='city-map.css')assert.equal(plan.files[name]?.sha256,q.sha256,'prior artwork/map exact '+name);

fs.writeFileSync('reports577/publication/delivery.json',JSON.stringify({status:'pass',objects:Object.keys(plan.files).length,installedModules:names.size,exactPriorFallback:true,atomicActivation:true,published:false,fullCertification:false},null,2)+'\n');
