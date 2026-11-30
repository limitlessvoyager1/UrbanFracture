const fs=require('fs'),A=require('assert/strict'),crypto=require('crypto'),H=b=>crypto.createHash('sha256').update(b).digest('hex');
const result=JSON.parse(fs.readFileSync('reports557/reviewed/result.json'));
A.equal(result.fullCertification,false);A.deepEqual(result.rows.map(x=>[x.name,x.status]),[['proof','pass'],['core-proof','pass'],['forest-proof','pass'],['niko-proof','pass'],['contact-proof','pass'],['ankle-proof','pass'],['held-proof','pass'],['dog-proof','pass'],['wet-proof','pass'],['sequence-proof','pass'],['forest-body','pass'],['rear-maul','pass'],['marcus-kick','pass']]);
const pins={...result.source.sourcePins,...result.source.rendererSourcePins};
for(const name of ['enemy-feedback-view497.js','pcbi-view316.js','forest-grab501-view.js','legthrow-view286.js'])A.equal(H(fs.readFileSync('dist/'+name)),pins[name],'stale installed source '+name);
const gait=JSON.parse(fs.readFileSync('reports557/reviewed/render-proof.json')),core=JSON.parse(fs.readFileSync('reports557/reviewed/core-proof.json')),forest=JSON.parse(fs.readFileSync('reports557/reviewed/forest-installed/report.json'));
A.equal(gait.rows.length,224);A.equal(core.rows.length,10);A.equal(forest.cases.length,20);A.equal(forest.rows.length,154);
for(const running of [false,true])A.equal(gait.rows.filter(x=>x.running===running).length,112);
const assets=JSON.parse(fs.readFileSync('source-art/repair538/assets.json')).assets;
for(const [name,q]of Object.entries(assets).filter(([name])=>name.startsWith('assets/repair551/'))){A.equal(H(fs.readFileSync(q.file)),q.sha256);A(gait.imageResolution.images.some(r=>r.path===name&&r.sha256===q.sha256),'rendered asset receipt '+name);}
for(const [file,hash]of Object.entries(JSON.parse(fs.readFileSync('source-art/repair550/historical-pins.json')).sha256))A.equal(H(fs.readFileSync(file)),hash,'historical evidence changed '+file);
const niko=JSON.parse(fs.readFileSync('reports557/reviewed/niko/marcus-render543.json'));
for(const frame of [31,34,35,39]){const q=niko.rows.find(x=>x.frame===frame);A.equal(q.reaction.source.src,'assets/repair551/marcus-turn.webp');}
console.log('PASS557 bridge551 source-bound installed animation diagnostics; visual/contact/full certification remain separate');
