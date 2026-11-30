const fs=require('fs'),A=require('assert/strict'),crypto=require('crypto');const q=JSON.parse(fs.readFileSync('reports548/regression/pose-evidence.json'));
for(const name of ['niko-view185.js','enemy-feedback-view497.js'])A.equal(q.sourcePins[name],crypto.createHash('sha256').update(fs.readFileSync('dist/'+name)).digest('hex'),'stale pose evidence '+name);
A.equal(q.rows.length,48);A.equal(q.rows.filter(x=>x.label.startsWith('Marcus leg')).length,16);for(const row of q.rows){A(row.pixels>1000);A(row.bottom<=302);if(row.label.startsWith('Marcus leg'))A.equal(row.body.family,'marcusLeg');else if(!/\/(0|11)$/.test(row.label))A(row.draws>0,'exact motion source '+row.label);}
const registry=JSON.parse(fs.readFileSync('source-art/repair538/assets.json')).assets;for(const logical of ['assets/repair540/nikoMotion.webp','assets/repair540/marcusLeg.webp']){const receipt=q.imageResolution.images.find(x=>x.path===logical);A(receipt,'missing runtime asset '+logical);A.equal(receipt.sha256,registry[logical].sha256);A.equal(receipt.origin,'unpublished-candidate-artwork');}
console.log('PASS48actual body-source samples; technical scope only, no full choreography/art certificate');

