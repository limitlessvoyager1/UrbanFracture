const fs=require('fs'),A=require('assert/strict'),crypto=require('crypto'),hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const q=JSON.parse(fs.readFileSync('reports548/regression/front-choreography-review.json'));
for(const name of ['legthrow286.js','legthrow-view286.js','niko-view185.js','enemy-feedback-view497.js','downtown-view351.js'])A.equal(hash(fs.readFileSync('dist/'+name)),q.sourcePins[name],'stale choreography inspection '+name);
A.equal(hash(fs.readFileSync(q.evidence.path)),q.evidence.sha256,'inspection image changed');
const unresolved=q.findings.filter(x=>x.status!=='resolved');console.log(JSON.stringify({scope:q.scope,status:q.status,unresolved:unresolved.map(x=>({id:x.id,frames:x.frames,observation:x.observation}))}));
A.equal(unresolved.length,0,'Visible throw choreography failures remain blocking; geometry-only pass cannot certify them');
A.equal(q.status,'accepted','Human visual review remains unaccepted');

