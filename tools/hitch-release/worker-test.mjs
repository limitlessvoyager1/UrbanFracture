import fs from 'node:fs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
import worker from '../../dist/server/index.js';
const json=p=>JSON.parse(fs.readFileSync(p));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const plan=json('release567/upload-plan.json'),prior=json('release561/upload-plan.json');
const previousRoster=json('release565/asset-manifest.json');
const last=json('release565/upload-plan.json');
const objects=new Map();
for(const q of Object.values(last.files))objects.set(q.storageKey,{body:fs.readFileSync(q.file),metadata:{sha256:q.sha256}});
objects.set('releases/'+previousRoster.storageRelease+'/__READY_'+previousRoster.release,{body:Buffer.from('ready'),metadata:{}});
for(const q of Object.values(prior.files).filter(q=>q.file.startsWith("release561/objects/")))objects.set(q.storageKey,{body:fs.readFileSync(q.file),metadata:{sha256:q.sha256}});
const previous=json('release561/asset-manifest.json');
objects.set('releases/'+previous.storageRelease+'/__READY_'+previous.release,{body:Buffer.from('ready'),metadata:{}});
const bucket={
 head:async k=>objects.has(k)?{size:objects.get(k).body.length,customMetadata:objects.get(k).metadata}:null,
 get:async k=>objects.has(k)?{size:objects.get(k).body.length,customMetadata:objects.get(k).metadata,body:new Uint8Array(objects.get(k).body)}:null,
 put:async (k,b,o)=>objects.set(k,{body:Buffer.from(b instanceof ArrayBuffer?new Uint8Array(b):b),metadata:o.customMetadata||{}}),
 list:async ({prefix})=>({objects:[...objects].filter(([k])=>k.startsWith(prefix)).map(([key,value])=>({key,size:value.body.length,customMetadata:value.metadata})),truncated:false})
};
const key='test-asset-key'.padEnd(48,'x');
const env={BUCKET:bucket,UF_HITCH567_WRITE_KEY:key};
const req=(path,options)=>new Request('https://playtest.invalid'+path,options);
const get=(path,options)=>worker.fetch(req(path,options),env);
const headers={'X-UF-Asset-Write-Key':key};
for(const [path,name] of [['/','index.html'],['/original-game.html','original-game.html'],
 ['/downtown360.html','index.html'],['/__source342-manifest.json','__source342-manifest.json']]){
 const response=await get(path);
 assert.equal(response.status,200,path);
 assert.equal(sha(Buffer.from(await response.arrayBuffer())),(last.files[name]??prior.files[name]).sha256,path);
}
assert.equal((await get('/__uf_assets567/status')).status,403);
assert.equal((await get('/__uf_assets567/commit',{method:'POST',headers})).status,409);
for(const [name,q] of Object.entries(plan.files)){
 const body=fs.readFileSync(q.file);
 assert.equal(body.length,q.size);
 assert.equal(sha(body),q.sha256);
 const r=await get('/__uf_assets567/object?path='+encodeURIComponent(name),{method:'PUT',headers,body});
 assert.equal(r.status,200,name);
}
assert.match(await (await get('/')).text(),/Build 565/);
assert.equal((await get('/__uf_assets567/commit',{method:'POST',headers})).status,200);
for(const [name,q] of Object.entries(plan.files)){
 const result=await get('/'+name);
 assert.equal(result.status,200,name);
 assert.equal(sha(Buffer.from(await result.arrayBuffer())),q.sha256,name);
}
const page=await (await get('/')).text();
assert.match(page,/Build 567/);
assert.match(page,/city-map\.css/);
assert.match(page,/UF342\("hero-bosses-view\.js"\)/);
const source=json('release567/objects/__source342-manifest.json');
const loader=fs.readFileSync('release567/objects/'+source.loaderFile,'utf8');
const supplied={[source.baseSource]:fs.readFileSync('release516/site/'+source.baseSource),[source.sourceFile]:fs.readFileSync('release567/objects/'+source.sourceFile)};
const actual={};
const ctx=vm.createContext({URL,TextDecoder,setTimeout,
 document:{currentScript:{src:'https://playtest.invalid/'+source.loaderFile},write(s){const name=s.match(/sourceURL=([^<]+)</)?.[1]?.trim();if(name)actual[name]=s;}},
 XMLHttpRequest:class{open(_,url){this.name=new URL(url).pathname.slice(1);}overrideMimeType(){}send(){this.status=supplied[this.name]?200:404;this.responseText=supplied[this.name]?.toString('latin1')||'';}}
});
vm.runInContext(loader,ctx);
const names=new Set([...page.matchAll(/UF342\("([^"]+)"\)/g)].map(m=>m[1]));
for(const name of names){
 ctx.UF342(name);
 const stagedRepairs=new Set(['forest-grab501-view.js','forest504-view.js','legthrow-view286.js','niko-view185.js','orion-view384.js','hero-bosses-view.js']);
 const file=stagedRepairs.has(name)?execFileSync('git',['show','98cb9d08:dist/'+name],{encoding:'utf8'}):fs.readFileSync('dist/'+name,'utf8');
 const expected=file.replace('  if(globalThis.LegThrowView286?.participant565(c,f,t,scale))return true;\n','').replaceAll('\r\n','\n').replace(/<\/script/gi,'<\\/script');
 assert.equal(sha(Buffer.from(actual[name])),sha(Buffer.from('<script>'+expected+'\n//# sourceURL='+name+'</script>')),name);
}
console.log('PASS567 exact Build 565 fallback, verified activation, 5 objects and '+names.size+' installed modules');
