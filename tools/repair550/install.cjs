const fs=require('fs'),A=require('assert/strict'),H=b=>require('crypto').createHash('sha256').update(b).digest('hex'),q=JSON.parse(fs.readFileSync('reports550/worker-proof.json')),p=JSON.parse(fs.readFileSync('reports550/package550.json'));
A.equal(q.passed,true);A.equal(q.privateObjects,39);A(p.compressedWorkerBytes<p.workerCap);A.equal(p.canonicalMetadataExact,true);
for(const [path,sha]of Object.entries(q.stagedSourceHashes))A.equal(H(fs.readFileSync(path)),sha,'staging changed '+path);
for(const name of ['index.js','previous545.js'])fs.copyFileSync('release550/'+name,'dist/server/'+name);
console.log('Installed exact tested550 Worker; verified548 remains active until private-object readiness');
