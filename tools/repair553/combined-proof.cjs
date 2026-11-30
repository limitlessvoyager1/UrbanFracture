const fs=require('fs'),A=require('assert/strict'),H=b=>require('crypto').createHash('sha256').update(b).digest('hex');
exports.run=async function(r){const rows=[];for(const name of['held-proof','dog-proof','wet-proof']){try{await require('../repair552/'+name+'.cjs').run(r);rows.push({name,status:'pass'});}catch(e){rows.push({name,status:'failed',error:e.stack});}}
 A(r.sb.NeonCombat.Vigilante,'current Blackline Native loaded');A(r.sb.PolishedSprites,'sprite renderer loaded');
 const old=require('../../reports552/reviewed/installed-result.json'),pins={...old.source.sourcePins,...old.source.rendererSourcePins};
 for(const n of['enemy-feedback-view497.js','pcbi-view316.js','forest-grab501-view.js','legthrow-view286.js','niko-view283.js','forest-downtown-art.js','gunner505-view.js','maul175.js'])A.equal(H(fs.readFileSync('dist/'+n)),pins[n],'saved repair retained '+n);
 const result={rows,source:r.renderMetadata.published,savedRepairSourcePinsPreserved:true,blacklineNativeLoaded:true,fullCertification:false,githubStackMerged:false};fs.writeFileSync('reports553/reviewed/combined-result.json',JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result.rows));process.exitCode=rows.some(x=>x.status==='failed')?1:0;
};
