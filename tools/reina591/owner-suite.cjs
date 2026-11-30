'use strict';
const cp=require('node:child_process');
// Retain all current renderer/ownership checks from the original583 suite.
for(const args of[['--test','tests/reina583-render-owner.cjs','tests/reina582-grip.cjs','tests/reina582-crowd.cjs','tests/reina580-landing.cjs','tests/reina581-transition.cjs'],['tools/reina591/historical-fixture.cjs','tests/reina583-receipts.cjs']]){
 const r=cp.spawnSync(process.execPath,args,{stdio:'inherit'});if(r.status!==0){process.exitCode=r.status||1;break;}
}
