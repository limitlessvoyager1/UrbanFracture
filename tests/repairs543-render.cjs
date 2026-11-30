const fs=require('fs'),A=require('assert/strict'),crypto=require('crypto'),sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const q=JSON.parse(fs.readFileSync('reports548/regression/marcus-render543.json')),pins=JSON.parse(fs.readFileSync('reports548/regression/front-contact-matrix.json')).sourcePins;
A.equal(q.bodyRouter?.sourceSHA256,sha('dist/game360.js'),'stale actual top-level body routing');
for(const name of['legthrow-view286.js','enemy-feedback-view497.js'])A.equal(pins[name],sha('dist/'+name),'stale installed recovery');
for(const [frame,index]of[[220,4],[250,5],[260,6],[272,7]]){const row=q.rows.find(x=>x.frame===frame);A(row,'missing native recovery frame');A.equal(row.recovery?.index,index,'later source owner must not replace the new recovery');A.equal(row.recovery.source,'assets/repair543/marcusFamily.webp');}
for(const [frame,index]of[[40,1],[70,3],[119,4],[137,5],[149,6],[174,7]])A.equal(q.rows.find(x=>x.frame===frame)?.source?.index,index,'new hero family missing');
const reg=JSON.parse(fs.readFileSync('source-art/repair538/assets.json')).assets,receipt=JSON.parse(fs.readFileSync('reports548/regression/opponent-contact-matrix.json')).imageResolution;
for(const name of['nikoFamily','marcusFamily']){const path='assets/repair543/'+name+'.webp';A.equal(receipt.images.find(x=>x.path===path)?.sha256,reg[path].sha256,'actual image registration mismatch');}
console.log('PASS native-clock prone/elbow/kneel/standing recovery and authored hero phase source; visual acceptance remains separate');
