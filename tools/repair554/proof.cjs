const fs=require('fs'),A=require('assert/strict');
exports.run=async function(r){const rows=[];
 for(const name of['forest-proof','niko-proof','contact-proof','ankle-proof','held-proof','dog-proof','wet-proof']){try{await require('../repair552/'+name+'.cjs').run(r);rows.push({name,status:'pass'});}catch(e){rows.push({name,status:'failed',error:e.stack});console.error(name,e.stack);}}
 for(const name of['forest-body','rear-maul']){try{await require('./'+name+'.cjs').run(r);rows.push({name,status:'pass'});}catch(e){rows.push({name,status:'failed',error:e.stack});console.error(name,e.stack);}}
fs.writeFileSync('reports554/reviewed/result.json',JSON.stringify({rows,source:r.renderMetadata.published,fullCertification:false},null,2)+'\n');console.log(JSON.stringify(rows));process.exitCode=rows.some(q=>q.status==='failed')?1:0;};
