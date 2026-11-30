'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),Module=require('node:module');
module.exports=function loadDefense496(){
const root=path.resolve(__dirname,'..'),deferred=['nightshade-video493-combat.js','defense496.js','nightshade-counters496.js','enemy-feedback497.js','broxton497.js'];
const file=path.join(__dirname,'enemy-rework-runtime.cjs'),loader=new Module(file);loader.filename=file;loader.paths=Module._nodeModulePaths(__dirname);const req=loader.require.bind(loader);loader.require=id=>id==='node:fs'?{...fs,readFileSync(p,...a){if(deferred.includes(path.basename(String(p)))||path.basename(String(p))==='broxton-costume.js')return a[0]==='utf8'?'':Buffer.from('');return fs.readFileSync(p,...a);}}:req(id);loader._compile(fs.readFileSync(file,'utf8'),file);const {N,context}=loader.exports();
for(const p of ['broxton-chokeslam497-data.js','grab-contact497-data.js','nightshade-art344.js','nightshade-art349.js','nightshade-blitz352-data.js','downtown-rooms350.js','downtown345.js','nightshade-drone351.js','nightshade-finish350.js','nightshade-combat349.js','nightshade-repair353.js',...deferred])if(fs.existsSync(path.join(root,'dist',p)))vm.runInContext(fs.readFileSync(path.join(root,'dist',p),'utf8'),context,{filename:p});
return {N,context};
};
