'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const root=path.resolve(__dirname,'../..'),out=path.join(root,'qa/system242/frozen460');fs.mkdirSync(out,{recursive:true});
const base='54f15a3519f116576bf5185da0d092c762493166';
const mapping=[
 ['lab-scientists166','tests/lab-fighters166.cjs','tools/repair456/scientists.cjs',['repair456-native'],'Padded cells are not opaque body bounds; retain combat assertions and measure real opaque soles.'],
 ['home339-replay','tests/home339-replay.cjs','tools/repair456/home-replay.cjs',['home339-interactions','home339-integration','home455-native','home455-ui','home455-balcony'],'Current Home434 geometry requires the explicit2358-state current replay;339history remains unavailable.'],
 ['remaining455-uptown','tests/remaining455-uptown.cjs','tools/repair456/uptown-current.cjs',['repair456-native'],'Whole mirrored lab source panels replace mid-room cuts; other districts remain unmirrored.'],
 ['uptown455-native','tests/uptown-rebuild.cjs','tools/repair456/uptown-native.cjs',['repair456-native'],'User-approved bottom escape and clipped final source panel; retain campaign handoff and coverage assertions.'],
 ['lab455-workers','tests/lab-workers165.cjs','tools/repair456/worker-ground.cjs',['repair456-native'],'Native245 scale replaces obsolete205 fixture value; actual opaque grounding and identity retained.'],
 ['park455-frozen','tests/park158.cjs','tools/repair456/park.cjs',['repair456-native'],'Both physically distinct fork labels remain visible; actual route admission is tested separately.'],
 ['controller455-frozen','tests/controller144.cjs','tools/repair456/controller.cjs',['gamepad-current','controller157-current'],'Current one-second Reina/Forest threshold; full current controls run in addition to the legacy harness.']
];
const historical=JSON.parse(fs.readFileSync(path.resolve(root,'../../..','outputs/Repair456/qa-result-combined.json'),'utf8'));
const contracts=[];
for(const [id,original,current,companions,reason]of mapping){
 const bytes=fs.readFileSync(path.join(root,original)),row=historical.results.find(x=>x.id===id);
 if(row?.status!=='failed')throw Error('Missing actual historical failure '+id);
 const evidenceRoot=path.resolve(root,'../../..','outputs/Repair456/evidence'),log=fs.readFileSync(path.join(evidenceRoot,row.log));
 if(hash(log)!==row.logSha256)throw Error('Frozen log mismatch '+id);
 const rel='qa/system242/frozen460/'+id+'.log';fs.writeFileSync(path.join(root,rel),log);
 contracts.push({id,original,originalSha256:hash(bytes),current,command:['node',current],currentSha256:hash(fs.readFileSync(path.join(root,current))),companions,reason,historical:{status:'failed',testedCommit:historical.testedCommit,log:rel,sha256:hash(log)}});
}
const policy=fs.readFileSync(path.join(root,'tests/qa242-policy.cjs'));
const manifest={schema:1,base,scope:'QA contract modernization, not game or owner certification',contracts,policy:{original:'tests/qa242-policy.cjs',sha256:hash(policy),portable:'tools/qa460/policy.cjs',integration:'tools/qa460/filesystem-containment.cjs',integrationRequired:true},approval:{gameCertified:false,ownerEvidence:'pending'}};
fs.writeFileSync(path.join(root,'qa/system242/contracts460.json'),JSON.stringify(manifest,null,2)+'\n');
const catalogPath=path.join(root,'qa/system242/suites.json'),catalog=JSON.parse(fs.readFileSync(catalogPath));
for(const c of contracts){const suite=catalog.suites.find(s=>s.id===c.id);if(!suite)throw Error(c.id);suite.command=c.command;suite.framework='current-contract460';}
catalog.suites.find(s=>s.id==='qa242-policy').command=['node','tools/qa460/policy.cjs'];
for(const [id,file]of [['qa242-filesystem-containment','tools/qa460/filesystem-containment.cjs'],['qa460-contracts','tests/qa460-contracts.cjs']])if(!catalog.suites.some(s=>s.id===id))catalog.suites.push({id,command:['node',file],profiles:['initial','release'],critical:true,timeoutMs:120000,framework:'qa460-policy',generatedArtifacts:[]});
fs.writeFileSync(catalogPath,JSON.stringify(catalog,null,2)+'\n');
const featurePath=path.join(root,'qa/system242/features.json'),registry=JSON.parse(fs.readFileSync(featurePath));
for(const id of ['qa242-filesystem-containment','qa460-contracts'])if(!registry.mandatorySmoke.includes(id))registry.mandatorySmoke.push(id);
const feature=registry.features.find(f=>f.id==='qa242');
feature.sources=[...new Set([...feature.sources,'tools/qa460/**','tests/qa460-contracts.cjs','qa/system242/contracts460.json','qa/system242/frozen460/**','qa/system242/qa460-spec.md','reports460/**','.github/workflows/qa242-containment.yml'])];
feature.suites=[...new Set([...feature.suites,'qa242-filesystem-containment','qa460-contracts',...contracts.map(x=>x.id),...contracts.flatMap(x=>x.companions)])];
fs.writeFileSync(featurePath,JSON.stringify(registry,null,2)+'\n');
console.log('Migrated seven active contracts; frozen originals/failures retained; real filesystem integration mandatory.');
