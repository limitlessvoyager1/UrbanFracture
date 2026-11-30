'use strict';
const cp=require('node:child_process'),path=require('node:path'),spec=require('../reina592/retained-suites.json')['reina590-effects'],history='tests/reina590-preservation.cjs';
for(const args of [['--test',...spec.filter(p=>p!==history)],['-r',path.resolve(__dirname,'history-preload.cjs'),'tools/reina592/historical-fixture.cjs',history]]){console.log(args.includes('--test')?'CURRENT594 effect regressions':'PRESERVATION ONLY: exact590 receipt/source');const q=cp.spawnSync(process.execPath,args,{stdio:'inherit'});if(q.status!==0){process.exitCode=q.status??1;break;}}
