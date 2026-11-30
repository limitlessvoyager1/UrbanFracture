'use strict';
const cp=require('node:child_process'),path=require('node:path'),manifest=require('./history-manifest.json'),id=process.argv[2],command=manifest.suites[id];
if(!command||command[0]!=='node')throw Error('Unknown frozen pre594 suite');
console.log('PRESERVATION ONLY: exact pre594 crowd source with unchanged historical assertions; current594 tests are separate.');
const q=cp.spawnSync(process.execPath,['-r',path.resolve(__dirname,'history-preload.cjs'),...command.slice(1)],{stdio:'inherit',env:{...process.env,NODE_OPTIONS:[process.env.NODE_OPTIONS||'','--require="'+path.resolve(__dirname,'history-preload.cjs').replaceAll('\\','/')+'"'].join(' ')}});process.exitCode=q.status??1;
