'use strict';const fs=require('fs'),cp=require('child_process');const p='qa/system242/suites.json',r=JSON.parse(fs.readFileSync(p));const entries={
 'repair456-native':['node','tests/repair456.cjs'],
 'repair456-fixtures':['node','tests/repair456-fixtures.cjs'],
 'repair456-uptown':['node','tools/repair456/uptown-current.cjs'],
 'repair456-uptown-native':['node','tools/repair456/uptown-native.cjs'],
 'repair456-scientists':['node','tools/repair456/scientists.cjs'],
 'repair456-flint-preserved':['node','tests/flint-grip.test.cjs'],
 'repair456-jesse-preserved':['node','tests/jesse-firearm.test.cjs'],
 'repair456-industrial':['node','tests/repair456-industrial.cjs'],
 'repair456-worker-ground':['node','tools/repair456/worker-ground.cjs'],
 'repair456-park':['node','tools/repair456/park.cjs'],
 'repair456-controller':['node','tools/repair456/controller.cjs'],
 'repair456-home-replay':['node','tools/repair456/home-replay.cjs'],
 'repair456-direct-admission':['node','tools/repair456/direct-start-director-admission.cjs'],
 'repair456-knockdown-admission':['node','tools/repair456/knockdown-admission.cjs'],
 'repair456-package':['python','tools/repair456/verify.py']};
for(const [id,command]of Object.entries(entries))if(!r.suites.some(s=>s.id===id))r.suites.push({id,command,profiles:['initial','release'],critical:true,framework:'repair456-current-contracts',timeoutMs:360000,generatedArtifacts:id==='repair456-package'?['reports456/package-verification.json']:[]});fs.writeFileSync(p,JSON.stringify(r,null,2)+'\n');
const f='qa/system242/features.json',v=JSON.parse(fs.readFileSync(f));for(const feature of v.features){if(['qa242','campaign-world','shared-fighter-rendering'].includes(feature.id)){feature.sources=[...new Set([...feature.sources,'tools/repair456/**','tests/repair456.cjs','tests/repair456-industrial.cjs','tests/repair456-fixtures.cjs','qa/system242/repair456-spec.md','qa/system242/fixtures/home456-replay.json','source-art/lab456/**','dist/assets/lab456/**','dist/assets/sprites/lab-gait456.webp','reports456/**','qa/system242/changes/repair456.json'])];feature.suites=[...new Set([...feature.suites,...Object.keys(entries)])];}}fs.writeFileSync(f,JSON.stringify(v,null,2)+'\n');
const old=JSON.parse(fs.readFileSync(fs.existsSync('qa/system242/changes/repair456.json')?'qa/system242/changes/repair456.json':'qa/system242/changes/remaining455.json'));Object.assign(old,{id:'repair456',description:'User-requested cabin bottom escape, fire and laboratory gait presentation; source-textured Industrial machinery; six explicit current QA contracts retaining frozen failures.',files:old.files,issues:['REPAIR456-CABIN-INDUSTRIAL']});old.entities.levels=[...new Set([...old.entities.levels,'uptown-lab-workroom','uptown-lab-storage','industrial-chemical','industrial-smelter','industrial-assembly'])];old.risks.majorIntegration=true;fs.writeFileSync('qa/system242/changes/repair456.json',JSON.stringify(old,null,2)+'\n');
