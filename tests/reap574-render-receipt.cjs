'use strict';
const {test}=require('node:test'),A=require('node:assert/strict'),fs=require('fs'),crypto=require('crypto');
const H=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
test('current Reap default and alternate receipt binds actual source and foreground',()=>{
 const q=JSON.parse(fs.readFileSync('reports574/render/reap-result.json'));A.equal(q.fullCertification,false);A.equal(q.counts.cases,204);A.equal(q.counts.renderFailures,0);A.equal(q.counts.nativeFailures,0);A(q.counts.contactSamples>100);
 for(const[p,h]of Object.entries(q.pins))A.equal(H(p),h,'changed fixture/source '+p);for(const[p,h]of Object.entries({...q.source.sourcePins,...q.source.rendererSourcePins}))A.equal(H('dist/'+p),h,'changed installed source '+p);
 for(const outfit of ['royal-uniform','pheasant-kimono','pheasant-kimono-blue']){const rows=q.rows.filter(x=>x.outfit===outfit);A(rows.length>100,'missing costume captures '+outfit);A(rows.every(x=>x.actualOutfit===outfit),'labelled costume not actually selected '+outfit);A(rows.some(x=>x.contact),'no costume contact '+outfit);A(rows.filter(x=>x.contact).every(x=>x.renderedEndpointGap<2));}
 A(q.rows.filter(x=>x.contact).every(x=>x.renderedEndpointGap<2));A(q.rows.some(x=>!x.actionTime&&x.down>0),'native recovery not captured');
 A(fs.readFileSync('dist/game360.js','utf8').includes('globalThis.Reap574View?.foreground(ctx,game);'),'shipping foreground hook absent');
});

test('worker and Hitch recovery receipts include actual forearm and kneel frames',()=>{const q=JSON.parse(fs.readFileSync('reports574/render/recovery.json'));A.equal(q.fullCertification,false);A.equal(q.rows.length,24);for(const[p,h]of Object.entries(q.pins))A.equal(H(p),h);for(const id of ['ethan','nora','hitch'])for(const dir of [-1,1]){const rows=q.rows.filter(x=>x.id===id&&x.dir===dir);A.deepEqual(rows.map(x=>x.stage),[0,1,2,3]);A(rows.every(x=>x.nativeUnchanged));A(rows[1].framesPainted.includes(id==='hitch'?6:10));A(rows[2].framesPainted.includes(id==='hitch'?7:11));}});
