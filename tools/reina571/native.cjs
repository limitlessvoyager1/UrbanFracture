'use strict';
const M=require('../reina570/matrix.cjs');
const{r,rows}=M.run(),counts={cases:rows.length,started:rows.filter(x=>x.started).length,rejected:rows.filter(x=>x.rejection).length,failed:rows.filter(x=>x.failures.length).length};
M.save({source:r.publishedMetadata,counts,rows,scope:'Controlled fixture openings at60Hz across81identities/variants and39routes. Capture-field clearing in these fixtures does not certify legal capture lifecycle; held-input389regressions are separate. Full campaign/phase/art/hardware certification remains open.',fullCertification:false},'reports571/native-final.json');console.log(JSON.stringify(counts));if(counts.failed)process.exitCode=1;
