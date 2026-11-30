const fs=require('fs');const write=fs.writeFileSync,read=fs.readFileSync,plan=JSON.parse(read('release553/upload-plan.json'));
// Preserve the exact existing private overlay asset resolution used by559.
fs.readFileSync=function(p,options){if(String(p).replaceAll('\\','/').endsWith('source-art/repair538/assets.json')){const value=JSON.parse(read.apply(this,arguments)),q=plan.files['assets/vigilante/blackline.avif'];value.assets['assets/vigilante/blackline.avif']={file:q.file,sha256:q.sha256};const b=Buffer.from(JSON.stringify(value));return typeof options==='string'?b.toString(options):options?.encoding?b.toString(options.encoding):b;}return read.apply(this,arguments);};
fs.writeFileSync=function(p,...args){if(typeof p==='string')p=p.replace('reports552/reviewed','reports560/audit');return write.call(this,p,...args);};
require.cache[require.resolve('../repair552/run-proofs.cjs')]={exports:require('./crossbow-audit.cjs')};
require('../repair552/render-worker.cjs');
