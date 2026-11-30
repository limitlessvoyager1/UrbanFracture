'use strict';
const fs=require('fs'),cp=require('child_process'),path=require('path'),Module=require('module'),A=require('assert/strict'),crypto=require('crypto');
require('./preserved.cjs').verify();
const file='tests/qa460-preservation.cjs',pins=require('./preservation-pins.json');
let s=fs.readFileSync(file,'utf8');A.equal(crypto.createHash('sha256').update(s).digest('hex'),pins[file]);
const commit='919b558a752f8469b58aba1e73779d4d987e2053',parent=cp.execFileSync('git',['rev-parse',commit+'^'],{encoding:'utf8'}).trim();
const changes=cp.execFileSync('git',['diff','--name-only',parent,commit,'--','dist'],{encoding:'utf8'}).trim();A.equal(changes,'dist/industrial-plants428-view.js');
const needle="const base='54f15a3519f116576bf5185da0d092c762493166'";A.equal(s.split(needle).length,2);s=s.replace(needle,`const base='${parent}'`);
const read=fs.readFileSync,exec=cp.execFileSync;fs.readFileSync=function(p,...args){const rel=path.relative(process.cwd(),path.resolve(String(p))).split(path.sep).join('/');if(rel.startsWith('dist/')){const b=exec('git',['show',commit+':'+rel],{maxBuffer:64e6});return args[0]==='utf8'?b.toString():b;}return read.call(this,p,...args);};
cp.execFileSync=function(cmd,args,...opts){if(cmd==='git'&&args[0]==='diff'&&args.includes('--name-only')){const i=args.indexOf('--');if(i===3)args=[...args.slice(0,i),commit,...args.slice(i)];}return exec.call(this,cmd,args,...opts);};
const m=new Module(path.resolve(file));m.filename=path.resolve(file);m.paths=Module._nodeModulePaths(path.dirname(m.filename));try{m._compile(s,m.filename);}finally{fs.readFileSync=read;cp.execFileSync=exec;}
console.log('HISTORICAL484 doorway-only commit checked against its authentic immediate parent '+parent+'; original older-base failure retained separately. Current source is independently pinned.');

require('./preserved.cjs').verify();
