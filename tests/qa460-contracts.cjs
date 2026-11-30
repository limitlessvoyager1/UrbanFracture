'use strict';const fs=require('fs'),A=require('assert/strict'),crypto=require('crypto');
const m=require('../qa/system242/contracts460.json'),catalog=require('../qa/system242/suites.json'),registry=require('../qa/system242/features.json'),hash=b=>crypto.createHash('sha256').update(b).digest('hex');let checks=0;
for(const c of m.contracts){
 const original=fs.readFileSync(c.original);A.equal(hash(original),c.originalSha256,'frozen original preserved '+c.id);
 A.equal(hash(fs.readFileSync(c.current)),c.currentSha256,'reviewable current adapter pinned');
 A.deepEqual(catalog.suites.find(s=>s.id===c.id).command,c.command,'active ID uses explicit current contract');
 A.equal(c.historical.status,'failed');A.equal(hash(fs.readFileSync(c.historical.log)),c.historical.sha256,'actual failed evidence retained');
 for(const id of c.companions){const s=catalog.suites.find(s=>s.id===id);A(s?.critical!==false&&s?.profiles.includes('release'),'companion retained '+id);}
 const changed=Buffer.from(original);changed[0]^=1;A.notEqual(hash(changed),c.originalSha256,'mutated original rejected');checks++;
}
A.equal(m.contracts.length,7);A.equal(m.policy.integrationRequired,true);
A.equal(hash(fs.readFileSync(m.policy.original)),m.policy.sha256);
A.equal(hash(fs.readFileSync(m.policy.integration)),m.policy.integrationSha256);
A.equal(hash(fs.readFileSync(m.policy.portable)),m.policy.portableSha256);
for(const id of ['qa242-filesystem-containment','qa460-contracts']){A(registry.mandatorySmoke.includes(id));const s=catalog.suites.find(s=>s.id===id);A(s.critical&&s.profiles.includes('initial')&&s.profiles.includes('release'));}
A.deepEqual(catalog.suites.find(s=>s.id==='qa242-policy').command,['node',m.policy.portable]);
A.deepEqual(catalog.suites.find(s=>s.id==='qa242-filesystem-containment').command,['node',m.policy.integration]);
A.equal(m.approval.gameCertified,false);A.equal(m.approval.ownerEvidence,'pending');
console.log('PASS460',checks,'current contracts, immutable failed evidence, required companions and non-waived filesystem integration');
