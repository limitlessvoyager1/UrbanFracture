'use strict';
// Source coverage only: this deliberately does not label an asset visually passed.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../..'),dist=path.join(root,'dist');
const html=fs.readFileSync(path.join(dist,'index.html'),'utf8');
const files=[...html.matchAll(/<script\s+src="([^"?]+)(?:\?[^\"]*)?"/g)].map(m=>m[1]);
const names=['reina','broxton','nova','orion','forest','gunner','niko','jack','nightshade','marcus','kevin','bruno','saito','sato','akari','frankie','flint'];
const hash=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const bindings=[];
for(const file of [...new Set(files)]){
 const full=path.join(dist,file);if(!fs.existsSync(full))throw Error('Missing production module '+file);
 const bytes=fs.readFileSync(full),text=bytes.toString('utf8');
 const refs=[...new Set([...text.matchAll(/assets\/[A-Za-z0-9_./-]+\.(?:webp|png|avif|jpg)/g)].map(m=>m[0]))];
 const entities=names.filter(name=>new RegExp('(?:^|[^a-z])'+name+'(?:[^a-z]|$)','i').test(file+' '+refs.join(' ')));
 if(!entities.length)continue;
 bindings.push({module:file,moduleSHA256:hash(bytes),entities,assets:refs.map(asset=>{
  const p=path.join(dist,asset);return{path:asset,exists:fs.existsSync(p),...(fs.existsSync(p)?{bytes:fs.statSync(p).size,sha256:hash(fs.readFileSync(p))}:{})};
 }),status:'needs-visual-review'});
}
const report={schema:1,scope:'Literal production asset references and named module owners; excludes dynamically assembled paths and does not enumerate every pose. Source coverage is not visual acceptance.',productionIndexSHA256:hash(Buffer.from(html)),modules:bindings,knownFamilyGaps:{forest:'Modern idle, legacy movement/defense/recovery/grapples; replacement candidates unapproved.',gunner:'Modern idle and legacy action families require paired rendered review.',bruno:'Modern guard dispatch/source gap.',marcus:'Ground/recovery source detail and lethal-maul repeated fall.',saito:'Modern idle with older locomotion/martial owners.'},allCharacterVisualCertification:'not-complete'};
const output=process.argv[2];if(!output)throw Error('Supply an explicit output JSON path.');
fs.mkdirSync(path.dirname(path.resolve(output)),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({modules:bindings.length,assetReferences:bindings.reduce((n,q)=>n+q.assets.length,0),output,decision:'needs-visual-review'}));
