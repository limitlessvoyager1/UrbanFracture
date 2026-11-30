'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),A=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const m=JSON.parse(fs.readFileSync(path.join(__dirname,'production.json')));
const bridge=JSON.parse(fs.readFileSync(path.join(__dirname,'combined-production.json')));
A.equal(bridge.priorReceiptSHA256,hash(fs.readFileSync(path.join(__dirname,'production.json'))),'tested receipt remains frozen');
A.equal(bridge.upstreamCommit,'b0f38dc6cc6cf6ce46f195e0d830e2d26513c74b');
const combined=new Map(bridge.changes.map(x=>[x.path,x]));
for(const x of bridge.changes){A.equal(x.previousSHA256,m.files[x.path]);A(x.reason);}
A.equal(m.baseCommit,'639ad56a2a3dc2b3c851271619b6ef3c5d0d94f3');
A.equal(hash(fs.readFileSync(path.join(root,'tools/qa484/published491.json'))),m.frozen491SHA256,'historical receipt remains frozen');
function files(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(path.join(dir,e.name)):[path.relative(root,path.join(dir,e.name)).replaceAll('\\','/')]);}
const actual=['dist','source-art',...fs.readdirSync(root).filter(n=>n.startsWith('art-source'))].filter(n=>fs.existsSync(path.join(root,n))).flatMap(n=>files(path.join(root,n))).sort();
A.deepEqual(actual,Object.keys(m.files).sort(),'complete authored runtime/art file universe');
for(const p of actual)A.equal(hash(fs.readFileSync(path.join(root,p))),combined.get(p)?.sha256||m.files[p],p+' exact combined candidate bytes');
const old=JSON.parse(fs.readFileSync(path.join(root,'tools/qa484/published491.json'))),delta=new Map(m.authorizedDelta.map(x=>[x.path,x]));
for(const [p,prior]of Object.entries(old.files)){A(p in m.files,'historical production file retained '+p);if(delta.has(p)){A.equal(delta.get(p).beforeSHA256,prior.sha256,'explicit prioridentity '+p);}else if(combined.has(p)){A.equal(combined.get(p).previousSHA256,prior.sha256,'explicit upstream bridge '+p);}else{let b=fs.readFileSync(path.join(root,p));A.equal(hash(b),prior.sha256,'unrelated historical production preserved '+p);}}
for(const [p,x]of delta){A.equal(x.afterSHA256,m.files[p]);A(x.reason,'explicit authorization rationale');if(!(p in old.files))A.equal(x.beforeSHA256,null);}
for(const p of actual)if(!(p in old.files))A(delta.has(p),'new production explicitly declared '+p);
console.log(JSON.stringify({pass:true,base:m.baseCommit,files:actual.length,authorizedDelta:m.authorizedDelta.length,historicalReceiptsUnchanged:true,gameCertified:false}));
