'use strict';const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),assert=require('node:assert/strict'),prior=require('../qa242/run-subway238.cjs'),index=require('../../qa/system242/coverage-source-index.json');
function prepare(raw){return prior.prepare(raw.replace(/\r\n/g,'\n'),index);}
function main(){const file=path.resolve(__dirname,'../../tests/subway238.cjs'),raw=fs.readFileSync(file,'utf8');assert.throws(()=>prepare(raw+' '));const m=new Module(file);m.filename=file;m.paths=Module._nodeModulePaths(path.dirname(file));m._compile(prepare(raw),file);console.log('PASS444 canonical pinned Subway route assertions; only CRLF/LF host adaptation, all code changes rejected');}
if(require.main===module)main();module.exports={prepare};
