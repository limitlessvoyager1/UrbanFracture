'use strict';
// Versioned reconciliation receipt. Never rewrite the tested 5346 production receipt.
const fs=require('fs'),cp=require('child_process'),path=require('path'),A=require('assert/strict'),crypto=require('crypto');
const root=path.resolve(__dirname,'../..'),H=b=>crypto.createHash('sha256').update(b).digest('hex');
const prior=JSON.parse(fs.readFileSync(path.join(__dirname,'production.json'))),upstream='b0f38dc6cc6cf6ce46f195e0d830e2d26513c74b';
const paths=cp.execFileSync('git',['diff','--name-only',prior.baseCommit,upstream],{cwd:root,encoding:'utf8'}).trim().split('\n').filter(p=>p.startsWith('dist/'));
A.equal(paths.length,11,'bounded upstream runtime delta');
const allowed=new Set([...paths,'dist/downtown-view351.js']),changes=[];
for(const [p,sha] of Object.entries(prior.files)){
 const b=fs.readFileSync(path.join(root,p)),actual=H(b);if(actual===sha)continue;
 A(allowed.has(p),'unapproved combined production delta '+p);
 const upstreamBlob=cp.execFileSync('git',['rev-parse',upstream+':'+p],{cwd:root,encoding:'utf8'}).trim();
 changes.push({path:p,previousSHA256:sha,sha256:actual,upstreamBlob,reason:'Preserve the newer approved grab/AI update alongside the tested Nightshade repair; native Carmen spray retains its renderer owner.'});
}
for(const p of paths)A(changes.some(q=>q.path===p),'upstream change must remain explicit '+p);
const receipt={schema:1,priorTestedCommit:'5346c19f3fe01c9ff2910765244e069e5cc35942',upstreamCommit:upstream,priorReceiptSHA256:H(fs.readFileSync(path.join(__dirname,'production.json'))),changes,gameCertified:false};
fs.writeFileSync(path.join(__dirname,'combined-production.json'),JSON.stringify(receipt,null,2)+'\n');console.log(JSON.stringify({upstream,explicitChanges:changes.length}));
