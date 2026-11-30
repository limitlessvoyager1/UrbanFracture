'use strict';
// Preserve every590 delivery assertion against the exact590 Worker/source.
// The separate592 delivery suite tests the current candidate and fallback.
const fs=require('fs'),path=require('path'),crypto=require('crypto'),cp=require('child_process'),H=b=>crypto.createHash('sha256').update(b).digest('hex');
const sourceFile='tools/repair590/worker-test.mjs',pins=JSON.parse(fs.readFileSync('tools/reina592/fixture-pins.json')),source=fs.readFileSync(sourceFile,'utf8');if(H(Buffer.from(source))!==pins[sourceFile])throw Error('Frozen590 delivery assertions changed');
const names=['reina-grip587-view.js','reina-view382.js','reina-view383.js','downtown360.html'],receipt=JSON.parse(fs.readFileSync('reports591/receipt.json'));for(const[p,h]of Object.entries(receipt.sourcePins)){const n=path.basename(p),target=names.includes(n)?'reports592/baseline-sources/'+n:p;if(H(fs.readFileSync(target))!==h)throw Error('Missing exact590 source '+p);}
if(!fs.readFileSync('dist/server/previous590.js').equals(fs.readFileSync('reports592/baseline-sources/worker590.js')))throw Error('Archived590 Worker changed');
const oldImport="import worker from '../../dist/server/index.js';",oldRead="fs.readFileSync('dist/'+name,'utf8')";if(source.split(oldImport).length!==2||source.split(oldRead).length!==2)throw Error('Unknown590 delivery binding');
fs.mkdirSync('reports592/preservation',{recursive:true});
const changed=JSON.stringify(names),current=source.replace(oldImport,"import worker from '../../dist/server/previous590.js';").replace(oldRead,"fs.readFileSync(("+changed+".includes(name)?'reports592/baseline-sources/':'dist/')+name,'utf8')").replace("'reports590/publication/delivery.json'","'reports592/preservation/delivery590.json'"),tmp=path.resolve('tools/repair590/.reina592-delivery-'+process.pid+'.mjs');
console.log('PRESERVATION ONLY: all frozen590 delivery assertions, exact archived590 Worker/source; current592 delivery remains separate.');try{fs.writeFileSync(tmp,current,{flag:'wx'});const out=cp.spawnSync(process.execPath,[tmp],{stdio:'inherit'});process.exitCode=out.status??1;}finally{if(fs.existsSync(tmp))fs.unlinkSync(tmp);}
