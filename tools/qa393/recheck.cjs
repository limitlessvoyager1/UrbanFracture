'use strict';
// Preserve the complete initial run; record corrective reruns separately.
const fs=require('node:fs'),cp=require('node:child_process'),{fingerprint}=require('../qa242/fingerprint.cjs');
const original=JSON.parse(fs.readFileSync('reports393/broad-initial/report.json'));
const spec=require('../../qa/system242/suites.json');
const dependent=['flint351','nightshade351','nightshade351-combat','effects351','aerial351'];
const required=new Set([...original.results.filter(x=>x.status==='failed').map(x=>x.id),...dependent]);
const requested=process.argv.slice(2),selected=spec.suites.filter(x=>requested.length?requested.includes(x.id):required.has(x.id));
const before=fingerprint(),rows=[];
for(const q of selected){
 console.log('Recheck393 '+q.id);const begin=Date.now();
 const r=cp.spawnSync(q.command[0],q.command.slice(1),{encoding:'utf8',timeout:300000,maxBuffer:30*1024*1024,env:{...process.env,PYTHONDONTWRITEBYTECODE:'1'}});
 const log='reports393/recheck-'+Date.now()+'-'+q.id+'.log';fs.writeFileSync(log,(r.stdout||'')+(r.stderr||'')+(r.error?'\n'+r.error.message:''));
 const row={id:q.id,command:q.command,status:r.status===0&&!r.error?'passed':'failed',exitCode:r.status,signal:r.signal,durationMs:Date.now()-begin,log,sourceFingerprint:before};rows.push(row);console.log(row.status);
}
const report={createdAt:new Date().toISOString(),scope:'Corrected contracts and affected shared-fixture consumers; not a new complete initial/release profile',originalInitialCounts:original.counts,originalInitialSourceUnchanged:!original.sourceChangedDuringTests,sourceFingerprint:before,sourceChangedDuringTests:fingerprint()!==before,results:rows};
const name=(requested.length?'targeted-rerun-':'corrective-rerun-')+Date.now();fs.writeFileSync('reports393/'+name+'.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({report:name,passed:rows.filter(x=>x.status==='passed').length,failed:rows.filter(x=>x.status==='failed').length,changed:report.sourceChangedDuringTests}));
process.exitCode=report.sourceChangedDuringTests||rows.some(x=>x.status==='failed')?1:0;
