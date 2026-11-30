'use strict';
const assert=require('node:assert/strict'),cp=require('node:child_process');
for(const kind of ['route','hospital','glass','industrial','levels']){
 const p=cp.spawnSync(process.execPath,['-e',`require('./tools/qa484/scene-adapter.cjs').run(${JSON.stringify(kind)})`],{encoding:'utf8',env:process.env});
 process.stdout.write(p.stdout);process.stderr.write(p.stderr);assert.equal(p.status,0,kind+' complete inherited scene checks');
}
