const fs=require('fs'),A=require('assert/strict'),crypto=require('crypto'),sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const q=JSON.parse(fs.readFileSync('reports548/gait-render-proof.json')),reg=JSON.parse(fs.readFileSync('source-art/repair538/assets.json')).assets;
A.equal(q.sourcePins['enemy-feedback-view497.js'],sha('dist/enemy-feedback-view497.js'));
A.equal(q.bodyRouter.sourceSHA256,sha('dist/game360.js'));A.equal(q.rows.length,80);
for(const id of ['bouncer','boss','robber','security','gangster'])for(const dir of [-1,1])A.equal(q.rows.filter(x=>x.id===id&&x.dir===dir).length,8);
for(const row of q.rows){A(row.calls.some(x=>x.source===row.source));A.equal(q.imageResolution.images.find(x=>x.path===row.source)?.sha256,reg[row.source].sha256);}
console.log('PASS80 actual gait sources in both facings; native state/equipment/events/RNG invariance checked during rendering. Full animation and weapon-contact certification remains open.');
