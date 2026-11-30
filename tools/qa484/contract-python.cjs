'use strict';
const path=require('node:path'),cp=require('node:child_process');
require('./preserved.cjs').verify();
const preload=path.resolve(__dirname,'preload.cjs').split(path.sep).join('/');
const result=cp.spawnSync('python',process.argv.slice(2),{stdio:'inherit',env:{...process.env,NODE_OPTIONS:[process.env.NODE_OPTIONS||'',`--require "${preload}"`].join(' ').trim()}});
if(result.error)throw result.error;
process.exitCode=result.status??2;
