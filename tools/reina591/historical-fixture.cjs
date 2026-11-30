'use strict';
// Execute immutable historical assertions against their exact archived sources.
// This is preservation evidence only. Current-source render tests run separately.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),Module=require('node:module');
const files=['tests/reina583-receipts.cjs','tests/reina584-frames.cjs'],file=process.argv[2];
if(!files.includes(file))throw Error('Unregistered historical fixture');
const read=fs.readFileSync,root=path.resolve(__dirname,'../..'),pins=JSON.parse(read(path.join(__dirname,'fixture-pins.json'))),hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const source=read(file);if(hash(source)!==pins[file])throw Error('Historical assertion changed');
const mapped=new Map();for(const n of[583,584]){const r=JSON.parse(read('reports'+n+'/receipt.json'));for(const[p,h]of Object.entries(r.pins)){let target=p;if(['dist/downtown360.html','dist/sprite-edge577.js','dist/reina-grip582-view.js'].includes(p))target='reports587/baseline-sources/'+path.basename(p);if(['dist/reina-view382.js','dist/reina-view383.js'].includes(p))target='reports592/baseline-sources/'+path.basename(p);if(p==='dist/hitch-view.js')target='reports590/baseline-sources/hitch-view.js';if(hash(read(target))!==h)throw Error('Missing exact historical source '+n+' '+p);mapped.set(path.resolve(p),target);}}
const proxy=Object.create(fs);proxy.readFileSync=(p,...args)=>read(mapped.get(path.resolve(String(p)))||p,...args);
const m=new Module(path.resolve(file),module);m.filename=path.resolve(file);m.paths=Module._nodeModulePaths(path.dirname(m.filename));const original=m.require.bind(m);m.require=id=>id==='fs'||id==='node:fs'?proxy:original(id);
console.log('PRESERVATION ONLY: frozen583/584 assertions use exact historical source; current591 captures are separate.');m._compile(source.toString(),m.filename);
