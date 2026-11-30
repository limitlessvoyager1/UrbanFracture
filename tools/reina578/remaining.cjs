'use strict';
const M=require('../reina576/matrix.cjs'),r=require('../publish577/published-runtime.cjs').load(578),roster=M.roster(r),ids=roster.filter(x=>!['thug','hitch','ethan'].includes(x.id));
const {rows}=M.run({r,ids});
M.save({source:r.publishedMetadata,sourceHash:r.loadHash,scope:'Fresh exact-source native 39-family, both-facing controlled-open-target checks; includes protected/civilian negative responses. Not natural AI or rendered artistic certification.',roster:ids,moves:M.specs,rows,counts:{identities:ids.length,cases:rows.length,started:rows.filter(x=>x.started).length,rejected:rows.filter(x=>x.rejection).length,failed:rows.filter(x=>x.failures.length).length},fullCertification:false},'reports578/remaining-native.json');
console.log(JSON.stringify({identities:ids.length,cases:rows.length,failed:rows.filter(x=>x.failures.length).length,errors:rows.filter(x=>x.error).slice(0,2)}));
