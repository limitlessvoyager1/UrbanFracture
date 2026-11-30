const fs=require('fs'),A=require('assert/strict'),crypto=require('crypto'),H=b=>crypto.createHash('sha256').update(b).digest('hex');
const result=JSON.parse(fs.readFileSync('reports557/reviewed/result.json'));
A.equal(result.fullCertification,false);A.deepEqual(result.rows.map(x=>[x.name,x.status]),[['proof','pass'],['core-proof','pass'],['forest-proof','pass'],['niko-proof','pass'],['contact-proof','pass'],['ankle-proof','pass'],['held-proof','pass'],['dog-proof','pass'],['wet-proof','pass'],['sequence-proof','pass'],['forest-body','pass'],['rear-maul','pass'],['marcus-kick','pass']]);
const pins={...result.source.sourcePins,...result.source.rendererSourcePins};
for(const name of ['enemy-feedback-view497.js','pcbi-view316.js','forest-grab501-view.js','legthrow-view286.js','niko-view283.js','forest-downtown-art.js','gunner505-view.js','maul175.js'])A.equal(H(fs.readFileSync('dist/'+name)),pins[name],'stale installed source '+name);
const gait=JSON.parse(fs.readFileSync('reports557/reviewed/render-proof.json')),core=JSON.parse(fs.readFileSync('reports557/reviewed/core-proof.json')),forest=JSON.parse(fs.readFileSync('reports557/reviewed/forest-installed/report.json'));
A.equal(gait.rows.length,224);A.equal(core.rows.length,10);A.equal(forest.cases.length,20);A.equal(forest.rows.length,154);
for(const running of [false,true])A.equal(gait.rows.filter(x=>x.running===running).length,112);
const assets=JSON.parse(fs.readFileSync('source-art/repair538/assets.json')).assets;
for(const [name,q]of Object.entries(assets).filter(([name,q])=>q.file.startsWith('artwork/assets/repair552/'))){A.equal(H(fs.readFileSync(q.file)),q.sha256);A(gait.imageResolution.images.some(r=>r.path===name&&r.sha256===q.sha256),'rendered asset receipt '+name);}
for(const [file,hash]of Object.entries(JSON.parse(fs.readFileSync('source-art/repair550/historical-pins.json')).sha256))A.equal(H(fs.readFileSync(file)),hash,'historical evidence changed '+file);
const niko=JSON.parse(fs.readFileSync('reports557/reviewed/niko/marcus-render543.json'));
for(const frame of [31,34,35,39]){const q=niko.rows.find(x=>x.frame===frame);A.equal(q.reaction.source.src,'assets/repair551/marcus-turn.webp');}
console.log('PASS557 bridge552 source-bound installed animation diagnostics; visual/contact/full certification remain separate');

const dog=JSON.parse(fs.readFileSync('reports557/reviewed/dog-proof.json')),held=JSON.parse(fs.readFileSync('reports557/reviewed/held-proof.json')),maul=JSON.parse(fs.readFileSync('reports557/reviewed/maul/report.json'));A.equal(dog.rows.length,4);A.equal(held.rows.length,4);A.equal(maul.tasks.length,12);A.equal(maul.skipped.length,0);A(maul.productionApproach&&!maul.nativeReadinessFixtureOverride);

const wet=JSON.parse(fs.readFileSync('reports557/reviewed/wet-proof.json'));A.equal(wet.rows.length,39);A.equal(wet.source.bodyRouter.wet552.size,1024);

const contact=JSON.parse(fs.readFileSync('reports557/reviewed/niko/front-contact-matrix.json'));A.equal(contact.rows.length,520);A(contact.rows.every(x=>x.textureDensity===3&&x.textureWidth===x.bodyWidth*3&&x.textureHeight===x.bodyHeight*3),'actual3x reaction textures with unchanged logical body geometry');

A.equal(H(fs.readFileSync('dist/game360.js')),result.source.bodyRouter.sourceSHA256,'actual game360 source pin');
const authored=require('../tools/publish516/published-render.cjs').authoredFunction;A.equal(H(authored(fs.readFileSync('dist/game360.js','utf8'),'drawWetSprite')),result.source.bodyRouter.helpers.drawWetSprite,'exact shipping wet helper');

const ground=require('../source-art/repair552/registry552-clean.json').families.thug.ground;A.equal(ground.frames.length,4);A(ground.frames.every(x=>x.path.includes('ground552-clean-')));

A.equal(contact.unresolved.length,0,'unchanged punch/lift contact tolerances');const ankles=JSON.parse(fs.readFileSync('reports557/reviewed/niko/opponent-contact-matrix.json'));A.equal(ankles.unresolved.length,0,'unchanged ankle contact tolerances');

const extra=JSON.parse(fs.readFileSync('reports557/reviewed/maul-result.json'));A.equal(extra.status,'pass');for(const[n,h]of Object.entries({...extra.source.sourcePins,...extra.source.rendererSourcePins}))A.equal(H(fs.readFileSync('dist/'+n)),h,'current native maul '+n);
