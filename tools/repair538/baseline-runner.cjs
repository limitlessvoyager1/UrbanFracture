// Run an unchanged test against the exact prior Native files, without changing
// the checkout or treating historical fixture failures as current regressions.
const fs=require('fs'),cp=require('child_process'),path=require('path'),read=fs.readFileSync;
const files=Object.fromEntries(['crowd303.js','niko185.js'].map(f=>[f,cp.execFileSync('git',['show','6825ae4d38c3c88f5836d46f8aadeab2e64d4962:dist/'+f],{maxBuffer:2e6})]));
fs.readFileSync=function(p,options){const q=files[path.basename(String(p))];return q?(typeof options==='string'?q.toString(options):options?.encoding?q.toString(options.encoding):q):read.apply(this,arguments);};require(path.resolve(process.argv[2]));
