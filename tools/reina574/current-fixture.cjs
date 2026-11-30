'use strict';
// Versioned prerequisite bridge: retain every authored assertion and input.
// The old QA242 runtime omits WrestlingArena/HeroBosses now required by Practice.
const fs=require('fs'),path=require('path'),Module=require('module'),crypto=require('crypto'),cp=require('child_process');
const files=['tests/reina378.cjs','tests/reina381.cjs','tests/reina389-input.cjs','tests/reina390-native.cjs','tests/reina279.cjs'];
const supplied=process.argv[2];
if(supplied==='--all'){
 let failed=0;for(const file of files){const q=cp.spawnSync(process.execPath,[__filename,file],{encoding:'utf8',maxBuffer:16*1024*1024});fs.mkdirSync('reports574/bridged-regressions',{recursive:true});fs.writeFileSync('reports574/bridged-regressions/'+path.basename(file)+'.log',(q.stdout||'')+(q.stderr||''));console.log(file,q.status===0?'passed':'FAILED');if(q.status!==0)failed++;}process.exitCode=failed?1:0;
}else{
 if(!files.includes(supplied))throw Error('Unregistered frozen fixture');const file=path.resolve(supplied),source=fs.readFileSync(file,'utf8'),pins=JSON.parse(fs.readFileSync(path.join(__dirname,'fixture-pins.json')));if(crypto.createHash('sha256').update(source.replaceAll('\r\n','\n')).digest('hex')!==pins[supplied])throw Error('Frozen assertion fixture changed');
 const fixture=new Module(file,module);fixture.filename=file;fixture.paths=Module._nodeModulePaths(path.dirname(file));const original=fixture.require.bind(fixture),runtime=path.resolve('tools/qa242/runtime.cjs');fixture.require=id=>path.resolve(path.dirname(file),id)===runtime?require('../publish574/published-runtime.cjs'):original(id);fixture._compile(source,file);
}
