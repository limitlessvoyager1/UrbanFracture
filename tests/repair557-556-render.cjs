const fs=require('fs'),A=require('assert/strict'),H=b=>require('crypto').createHash('sha256').update(b).digest('hex'),q=JSON.parse(fs.readFileSync('reports557/reviewed/marcus-result.json'));
A.equal(q.rows.length,54);A.equal(q.fullCertification,false);
// The capture loader pins raw bytes before loading; preserve that exact convention.
for(const[n,h]of Object.entries(q.source.rendererSourcePins))A.equal(H(fs.readFileSync('dist/'+n)),h,'current renderer '+n);
for(const row of q.rows)A.match(row.source,/^assets\/repair(?:539|557)\//);
A(fs.readFileSync('reports557/reviewed/marcus.png').length>100000);
console.log('PASS557 bridge556 current-source54-capture receipt; continuous choreography and all-enemy certification remain open');
