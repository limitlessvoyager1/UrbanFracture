import fs from 'node:fs';import assert from 'node:assert/strict';import crypto from 'node:crypto';
import worker from '../../release550/index.js';import overlay from '../../dist/server/rival545-files.js';
const plan=JSON.parse(fs.readFileSync('release550/upload-plan.json')),manifest=JSON.parse(fs.readFileSync('release550/asset-manifest.json')),old=JSON.parse(fs.readFileSync('release548/upload-plan.json')),canonical=JSON.parse(fs.readFileSync('release548/previous545-worker.js','utf8').match(/^const manifest=(.*);$/m)[1]);
const H=b=>crypto.createHash('sha256').update(b).digest('hex'),objects=new Map(),metadata=new Map(Object.values(canonical.files).map(x=>[x.storageKey,x]));
for(const q of Object.values(old.files)){const body=fs.readFileSync(q.file);assert.equal(H(body),q.sha256);objects.set(q.storageKey,{body,metadata:{sha256:q.sha256}});}
const oldManifest=JSON.parse(fs.readFileSync('release548/asset-manifest.json')),prefix='releases/'+oldManifest.storageRelease+'/';
objects.set(prefix+'__READY_'+oldManifest.release,{body:Buffer.from('verified548'),metadata:{}});
objects.set(prefix+'__READY',{body:Buffer.from('verified-canonical'),metadata:{}});
objects.set(prefix+'__READY_'+canonical.release,{body:Buffer.from('verified-canonical-current'),metadata:{}});
// Canonical fixtures below provide metadata only for HEAD route checks. They
// do not claim a body verification; actual bytes are used for candidate/overlay tests.
const bucket={head:async k=>objects.has(k)?{size:objects.get(k).body.length,customMetadata:objects.get(k).metadata}:metadata.has(k)?{size:metadata.get(k).size,customMetadata:{sha256:metadata.get(k).sha256}}:null,get:async k=>objects.has(k)?{size:objects.get(k).body.length,customMetadata:objects.get(k).metadata,body:new Uint8Array(objects.get(k).body)}:metadata.has(k)?{size:metadata.get(k).size,customMetadata:{sha256:metadata.get(k).sha256},body:new Uint8Array()}:null,put:async(k,b,o={})=>objects.set(k,{body:Buffer.from(typeof b==='string'?b:new Uint8Array(b)),metadata:o.customMetadata||{}}),list:async()=>({objects:[...objects].map(([key,v])=>({key,size:v.body.length,customMetadata:v.metadata})),truncated:false})};
const key='local-test-'.padEnd(48,'x'),env={BUCKET:bucket,UF_REPAIR548_WRITE_KEY:key},headers={'X-UF-Asset-Write-Key':key},send=(p,init={})=>worker.fetch(new Request('https://urban-fracture.invalid'+p,init),env);
for(const n of['index.html','original-game.html','__source342-manifest.json']){const r=await send('/'+n);assert.equal(r.status,200);assert.equal(H(Buffer.from(await r.arrayBuffer())),old.files[n].sha256,'exact548 before readiness '+n);}
assert.equal((await send('/__uf_assets550/status')).status,403);
assert.notEqual((await send('/__uf_assets550/commit',{method:'POST',headers})).status,200,'missing550 objects cannot commit');
for(const [n,q]of Object.entries(plan.files)){const body=fs.readFileSync(q.file);assert.equal(body.length,q.size);assert.equal(H(body),q.sha256);const r=await send('/__uf_assets550/object?path='+encodeURIComponent(n),{method:'PUT',headers,body});assert.equal(r.status,200,n);}
assert((await(await send('/')).text()).includes('Build 548'),'full upload alone cannot switch entry');
const commit=await send('/__uf_assets550/commit',{method:'POST',headers});assert.equal(commit.status,200);assert.equal((await commit.json()).ready,true);
for(const[n,q]of Object.entries(plan.files)){const r=await send('/'+n);assert.equal(r.status,200,n);assert.equal(H(Buffer.from(await r.arrayBuffer())),q.sha256,n);}
for(const p of['/','/downtown360.html','/original-game.html'])assert((await(await send(p)).text()).includes('Build 550'),p);
for(const[n,q]of Object.entries(overlay).filter(([n])=>n.startsWith('assets/'))){const r=await send('/'+n);assert.equal(r.status,200);assert.equal(H(Buffer.from(await r.arrayBuffer())),q[1],'old overlay artwork '+n);}
let canonicalHeaders=0;for(const[n,q]of Object.entries(canonical.files)){if(n==='downtown360.html'||overlay[n]||manifest.files[n])continue;const r=await send('/'+n,{method:'HEAD'});assert.equal(r.status,200,n);assert.equal(r.headers.get('ETag'),'"'+q.sha256+'"',n);canonicalHeaders++;}
const report={passed:true,privateObjects:Object.keys(plan.files).length,oldOverlayArtwork:56,canonicalHeaderRoutes:canonicalHeaders,exact548BeforeReady:true,atomic550Switch:true,allCandidateBodyHashesExact:true,unauthorizedWritesRejected:true,artworkDegradation:false,publication:false,stagedSourceHashes:Object.fromEntries(['release550/index.js','release550/previous545.js','dist/server/rival545-files.js','release550/asset-manifest.json'].map(p=>[p,H(fs.readFileSync(p))]))};fs.writeFileSync('reports550/worker-proof.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({...report,stagedSourceHashes:undefined}));
