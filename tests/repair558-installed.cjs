const fs=require('fs'),A=require('assert/strict'),H=b=>require('crypto').createHash('sha256').update(b).digest('hex');
const q=JSON.parse(fs.readFileSync('reports558/reconciled/result.json'));
A.equal(q.fullCertification,false);A.equal(q.rows.length,15);A(q.rows.every(x=>x.status==='pass'));
for(const[n,h]of Object.entries({...q.source.sourcePins,...q.source.rendererSourcePins}))A.equal(H(fs.readFileSync('dist/'+n)),h,'current source '+n);
const p=JSON.parse(fs.readFileSync('reports558/reconciled/primary-contact.json'));A.equal(p.rows.length,12);A.equal(p.native.length,6);A.equal(p.cleanup.length,8);
for(const r of p.rows.filter(x=>x.errors))A(Math.max(...r.errors)<=5);
for(const r of p.native){A.equal(new Set(r.poses).size,6);A(r.damage>0);}
const registry=JSON.parse(fs.readFileSync('source-art/repair538/assets.json')).assets;
for(const[n,r]of Object.entries(registry))A.equal(H(fs.readFileSync(r.file)),r.sha256,'exact art '+n);
const old=JSON.parse(fs.readFileSync('release557/upload-plan.json')).files,current=JSON.parse(fs.readFileSync('release558/upload-plan.json')).files;
for(const[n,r]of Object.entries(old).filter(([n])=>n.startsWith('assets/')))A.equal(current[n].sha256,r.sha256,'all previous artwork exact '+n);
for(const[p,h]of Object.entries(JSON.parse(fs.readFileSync('source-art/repair550/historical-pins.json')).sha256))A.equal(H(fs.readFileSync(p)),h,'frozen evidence '+p);
console.log('PASS558 current15-module render and actual primary-combo/contact proof; prior artwork/frozen evidence exact; artistic and historical holds remain separate');
