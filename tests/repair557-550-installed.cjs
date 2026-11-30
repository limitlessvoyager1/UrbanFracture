const fs=require('fs'),A=require('assert/strict'),crypto=require('crypto'),H=b=>crypto.createHash('sha256').update(b).digest('hex');
const result=JSON.parse(fs.readFileSync('reports557/reviewed/result.json'));
A.equal(result.fullCertification,false);A.deepEqual(result.rows.map(x=>[x.name,x.status]),[['proof','pass'],['core-proof','pass'],['forest-proof','pass'],['niko-proof','pass'],['contact-proof','pass'],['ankle-proof','pass'],['held-proof','pass'],['dog-proof','pass'],['wet-proof','pass'],['sequence-proof','pass'],['forest-body','pass'],['rear-maul','pass'],['marcus-kick','pass']]);
for(const name of ['enemy-feedback-view497.js','pcbi-view316.js','forest-grab501-view.js'])A.equal(H(fs.readFileSync('dist/'+name)),result.source.rendererSourcePins[name],'stale installed source '+name);
const gait=JSON.parse(fs.readFileSync('reports557/reviewed/render-proof.json')),core=JSON.parse(fs.readFileSync('reports557/reviewed/core-proof.json')),forest=JSON.parse(fs.readFileSync('reports557/reviewed/forest-installed/report.json'));
A.equal(gait.rows.length,224);A.equal(core.rows.length,10);A.equal(forest.cases.length,20);A.equal(forest.rows.length,154);
const assets=JSON.parse(fs.readFileSync('source-art/repair538/assets.json')).assets;
for(const [name,q]of Object.entries(assets).filter(([name])=>name.startsWith('assets/repair550/'))){A.equal(H(fs.readFileSync(q.file)),q.sha256);A(gait.imageResolution.images.some(r=>r.path===name&&r.sha256===q.sha256),'rendered registry receipt '+name);}
for(const [file,hash]of Object.entries(JSON.parse(fs.readFileSync('source-art/repair550/historical-pins.json')).sha256))A.equal(H(fs.readFileSync(file)),hash,'historical evidence changed '+file);
const inventory=JSON.parse(fs.readFileSync('reports557/campaign-inventory.json'));A.equal(inventory.rows.length,8);A(inventory.rows.every(x=>x.inNativeEncounter&&x.families.length===29));A.equal(inventory.fullCertification,false);
console.log('PASS557 bridge550 exact local source,224 gait/10 core/20 Forest cases; eight campaign identities inventoried; historical failures retained; no full certification');
