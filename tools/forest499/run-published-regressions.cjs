'use strict';
// Run the existing assertions unchanged, with the actual published Native factory.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),Module=require('node:module'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../..'),targets=[
 'tests/gunner499.test.cjs','tests/gunner499-movement-preservation.cjs',
 'tests/broxton497.test.cjs','tests/broxton497-throws.cjs',
 'tests/defense496.test.cjs','tests/nightshade-counters496.test.cjs'
];
if(process.argv[2]==='--child'){
 const file=process.argv[3];if(!targets.includes(file))throw Error('Unreviewed published regression target');
 process.chdir(root);const r=require('./published-runtime.cjs').load(499),full=path.join(root,file),source=fs.readFileSync(full,'utf8');
 if(!r.sb.NightshadeWorld348?.visualFighterScale)throw Error('Published visual scale prerequisite missing');
 const m=new Module(full);m.filename=full;m.paths=Module._nodeModulePaths(path.dirname(full));const realRequire=m.require.bind(m);
 m.require=function(id){if(id==='./broxton497-runtime.cjs'||id==='./defense496-runtime.cjs')return()=>({N:r.N,context:r.sb});return realRequire(id);};
 console.log('PUBLISHED_NATIVE_ENTRY',r.publishedMetadata.entrypoint||r.publishedMetadata.entrySource||'downtown360.html');
 m._compile(source,full);
}else{
 const output=process.argv[2];if(!output||!path.isAbsolute(output))throw Error('Supply an absolute evidence directory.');fs.mkdirSync(output,{recursive:true});
 const results=[];
 for(const file of targets){
  const basename=path.basename(file),result=cp.spawnSync(process.execPath,[__filename,'--child',file],{cwd:root,encoding:'utf8',timeout:300000,maxBuffer:20*1024*1024,env:{...process.env,BROXTON497_THROW_REPORT:path.join(output,basename+'.receipt.json')}});
  const log=(result.stdout||'')+(result.stderr||'');fs.writeFileSync(path.join(output,basename+'.log'),log);
  const last=pattern=>[...log.matchAll(pattern)].at(-1)?.[1];
  results.push({file,sourceSHA256:crypto.createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex'),status:result.status,signal:result.signal,error:result.error?.message||null,passed:last(/^# pass (\d+)/gm)||null,failed:last(/^# fail (\d+)/gm)||null,log:basename+'.log'});
  console.log(JSON.stringify(results.at(-1)));
 }
 fs.writeFileSync(path.join(output,'report.json'),JSON.stringify({scope:'Original regression assertions with published Native dependency injection; isolated child per suite, no expectations removed. Not rendered gameplay, hardware or full-world certification.',results},null,2)+'\n');
 if(results.some(q=>q.status!==0))process.exitCode=1;
}
