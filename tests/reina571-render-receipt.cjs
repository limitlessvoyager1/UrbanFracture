'use strict';
const{test}=require('node:test'),A=require('node:assert/strict'),fs=require('fs'),crypto=require('crypto');
const H=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
test('actual reaction render receipt binds current source, assets and affected matchups without certifying art',()=>{
 const q=JSON.parse(fs.readFileSync('reports571/render/result.json'));A.equal(q.fullCertification,false);A.equal(q.counts.cases,312);A.equal(q.counts.nativeFailures,0);A.equal(q.counts.renderFailures,0);A.equal(q.counts.registeredPoseCells,64);A(q.counts.captures>=1000);for(const[p,h]of Object.entries(q.pins))A.equal(H(p),h,'changed proof input '+p);for(const[p,h]of Object.entries({...q.source.sourcePins,...q.source.rendererSourcePins}))A.equal(H('dist/'+p),h,'changed installed source '+p);
 const d=JSON.parse(fs.readFileSync('source-art/reina571/registration.json'));for(const v of [...Object.values(d.workers).flatMap(x=>Object.values(x)),d.hitch]){A.equal(H('artwork/'+v.path),v.sha256);A(v.scale>0);for(const f of v.frames){A(f.anchor.every(Number.isFinite));A(f.rect.every(Number.isFinite));}}
 for(const p of['dist/index.html','dist/downtown360.html']){const s=fs.readFileSync(p,'utf8');A(s.indexOf('reaction571-data.js')<s.indexOf('reaction571-view.js'));A(s.indexOf('reaction571-view.js')<s.indexOf('game360.js'));}
});
