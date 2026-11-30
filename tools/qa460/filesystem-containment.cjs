'use strict';
// Real filesystem integration. An unavailable junction/symlink is Blocked, never Passed.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),A=require('node:assert/strict');
const E=require('../qa242/evidence.cjs'),{executeSuite}=require('../qa242/run.cjs');
function check(){
 const base=path.resolve(os.tmpdir()),outer=fs.mkdtempSync(path.join(base,'uf-containment460-')),
  root=path.join(outer,'workspace'),outside=path.join(outer,'outside');let checks=0;
 try{
  fs.mkdirSync(path.join(root,'dist'),{recursive:true});fs.mkdirSync(outside);
  const source=path.join(root,'dist/source.js');fs.writeFileSync(source,'preserved');
  const links=[['reports-gameplay',path.join(root,'dist')],['reports-outside',outside]];
  for(const [name,target]of links){
   try{fs.symlinkSync(target,path.join(root,name),process.platform==='win32'?'junction':'dir');}
   catch(error){if(['EPERM','EACCES','ENOTSUP'].includes(error.code))return{status:'blocked',checks,reason:'Real filesystem link creation denied: '+error.code,platform:process.platform,node:process.version};throw error;}
   A(fs.lstatSync(path.join(root,name)).isSymbolicLink(),'actual reparse point/symlink exists');
   A.equal(fs.realpathSync(path.join(root,name)),fs.realpathSync(target));checks+=2;
  }
  const runDir=path.join(root,'reports242/runs/containment');fs.mkdirSync(runDir,{recursive:true});
  for(const file of ['reports-gameplay/source.js','reports-outside/file.json']){
   A.throws(()=>E.safeReportPath(root,file),/symlink|junction/);checks++;
   let spawned=false;
   A.throws(()=>executeSuite({id:'reject-linked-output',command:['node','-e',''],generatedArtifacts:[file]},
    {root,runDir,spawn:()=>{spawned=true;throw Error('Guard did not run before process');}}),/symlink|junction/);
   A.equal(spawned,false,'unsafe report rejected before spawning or artifact writes');checks+=2;
  }
  A.equal(fs.readFileSync(source,'utf8'),'preserved');A.equal(fs.readdirSync(outside).length,0);checks+=2;
  const good=E.safeReportPath(root,'reports-safe/result.json');fs.mkdirSync(path.dirname(good));fs.writeFileSync(good,'allowed');A.equal(fs.readFileSync(good,'utf8'),'allowed');checks++;
  return{status:'passed',checks,platform:process.platform,node:process.version,realFilesystem:true};
 }finally{
  // Only disposable fixtures beneath the verified OS temp root may be removed.
  A.equal(path.dirname(path.resolve(outer)),base);A(path.basename(outer).startsWith('uf-containment460-'));
  fs.rmSync(outer,{recursive:true,force:true});
 }
}
if(require.main===module){try{const result=check();console.log(JSON.stringify(result));process.exitCode=result.status==='passed'?0:2;}catch(error){console.error(error);process.exitCode=1;}}
module.exports={check};
