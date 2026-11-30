'use strict';const fs=require('fs'),path=require('path'),Module=require('module');const root=path.resolve(__dirname,'../..');
async function fixture(kind,before=false){
 const file=root+'/tests/'+kind+'-rebuild.cjs',s=fs.readFileSync(file,'utf8'),start=s.indexOf('async function rendering() {'),end=s.indexOf('  let positions =',start);if(start<0||end<0)throw Error('Fixture bootstrap changed');
 const binding={government:['G','sb.GovernmentArt','sb.NeonGovernmentView182','c.canvas'],casino:['casino','sb.CasinoArt','sb.CasinoView192','ctx.canvas'],chinatown:['H','sb.ChinatownArt','sb.ChinatownView235','c.canvas']}[kind];
 let code=s.slice(0,start)+s.slice(start,end)+`return {N,sb,L:${binding[0]},A:${binding[1]},V:${binding[2]},canvas:${binding[3]},render};}\nmodule.exports=rendering();`;
 if(before){const pre=`const baselineFS=require('node:fs'),baselineCP=require('node:child_process');const baselineReader={...baselineFS,readFileSync(file,...args){if(typeof file==='string'&&/^dist\\/.*\\.js$/.test(file))return baselineCP.execFileSync('git',['show','1de5d470a6b67584722f99051ef0a0fada76b009:'+file],{encoding:args[0]==='utf8'?'utf8':undefined,maxBuffer:30000000});return baselineFS.readFileSync(file,...args);}};\n`;
  code=pre+code.replace("const fs = require('node:fs');",'const fs = baselineReader;');
 }
 const m=new Module(file);m.filename=file;m.paths=Module._nodeModulePaths(path.dirname(file));m._compile(code,file);return await m.exports;
}
module.exports={fixture,root};
