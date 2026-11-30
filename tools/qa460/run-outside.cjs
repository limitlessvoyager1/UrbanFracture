'use strict';
const fs=require('fs'),path=require('path'),cp=require('child_process'),A=require('assert/strict'),{run}=require('../qa242/run.cjs');
(async()=>{
 const expected=process.argv[process.argv.indexOf('--expected')+1];A(/^[a-f0-9]{40}$/.test(expected),'Exact expected commit required');
 const root=path.resolve(__dirname,'../..');process.chdir(root);
 const head=cp.execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();A.equal(head,expected,'Candidate changed; stop and request a refreshed command');
 const selection=new Set(['qa242-policy','qa242-filesystem-containment','qa460-contracts']);
 const result=await run({root,profile:'release',selection,baseCommit:'54f15a3519f116576bf5185da0d092c762493166'});
 A.equal(cp.execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),expected,'Candidate changed during QA');
 const rows=result.report.results.filter(r=>selection.has(r.id)),passed=rows.length===3&&rows.every(r=>r.status==='passed')&&!result.report.sourceChangedDuringTests&&result.report.uncommittedInputs.length===0;
 const out=path.resolve(root,'../../../outputs/QA460');fs.mkdirSync(out,{recursive:true});
 fs.writeFileSync(path.join(out,'outside-policy-result.json'),JSON.stringify({testedCommit:head,runId:result.report.runId,sourceFingerprint:result.report.sourceFingerprint,automatedPolicyPassed:passed,qaExitCode:result.exitCode,rows,gameCertified:false},null,2)+'\n');
 console.log(passed?'REAL POLICY CHECKS PASSED; release/owner certification remains separate.':'POLICY CHECKS NOT CLEARED. Preserve this report and error.');
 console.log('Report: '+path.join(root,'reports242/runs',result.report.runId,'report.json'));
 process.exitCode=result.exitCode;
})().catch(e=>{console.error(e);process.exitCode=1;});
